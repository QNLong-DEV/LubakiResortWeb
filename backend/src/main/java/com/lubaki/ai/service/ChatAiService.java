package com.lubaki.ai.service;

import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.chat.dto.ChatMessageDTO;
import com.lubaki.service.dto.ServiceDTO;
import com.lubaki.account.entity.Account;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.chat.repository.ChatMessageRepository;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.service.repository.ServiceRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import com.lubaki.ai.dto.AiChatSuggestResponse;

/**
 * Dịch vụ AI gợi ý trả lời chat cho quản lý (package riêng com.lubaki.ai).
 */
@Service
@Slf4j
public class ChatAiService {

    private static final int MAX_MESSAGES = 10;
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter MSG_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM");

    private final ObjectProvider<ChatClient> chatClientProvider;
    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final BookingRepository bookingRepository;
    private final ServiceRepository serviceRepository;
    private final RoomRepository roomRepository;
    private final VoucherRepository voucherRepository;

    public ChatAiService(
            @Qualifier("managerChatSuggestClient") ObjectProvider<ChatClient> chatClientProvider,
            ConversationRepository conversationRepository,
            ChatMessageRepository chatMessageRepository,
            BookingRepository bookingRepository,
            ServiceRepository serviceRepository,
            RoomRepository roomRepository,
            VoucherRepository voucherRepository) {
        this.chatClientProvider = chatClientProvider;
        this.conversationRepository = conversationRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.bookingRepository = bookingRepository;
        this.serviceRepository = serviceRepository;
        this.roomRepository = roomRepository;
        this.voucherRepository = voucherRepository;
    }

    @Transactional(readOnly = true)
    public AiChatSuggestResponse suggestReplies(Integer conversationId, String extraInstruction) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy cuộc hội thoại ID: " + conversationId));

        ChatClient chatClient = chatClientProvider.getIfAvailable();
        if (chatClient == null) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình GEMINI_API_KEY cho tính năng gợi ý AI.");
        }

        String prompt = buildPrompt(conversation, extraInstruction);
        try {
            AiChatSuggestResponse res = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .entity(AiChatSuggestResponse.class);

            if (res == null || res.drafts() == null || res.drafts().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI không trả về gợi ý hợp lệ.");
            }
            return res;
        } catch (Exception ex) {
            throw AiHelper.translateException(ex, log, "chat-suggest conv=" + conversationId);
        }
    }

    String buildPrompt(Conversation conv, String extraInstruction) {
        StringBuilder sb = new StringBuilder();
        Account customer = conv.getCustomer();
        String customerName = String.join(" ",
                customer.getFirstName() != null ? customer.getFirstName().trim() : "",
                customer.getLastName() != null ? customer.getLastName().trim() : "").trim();
        if (customerName.isEmpty()) customerName = customer.getUserName();

        sb.append("Khách hàng: ").append(customerName).append(" (KH-").append(customer.getId()).append(")\n");

        // 1. Lấy 10 tin nhắn gần nhất (ẩn PII, giữ thứ tự cũ -> mới)
        List<ChatMessageDTO> allMsgs = chatMessageRepository.getMessagesByConversationId(conv.getId());
        List<ChatMessageDTO> recentMsgs = allMsgs.subList(Math.max(0, allMsgs.size() - MAX_MESSAGES), allMsgs.size());
        sb.append("\n=== TIN NHẮN GẦN NHẤT ===\n");
        for (ChatMessageDTO m : recentMsgs) {
            String role = "CUSTOMER".equalsIgnoreCase(m.getSenderRole()) ? "KHÁCH" : "QUẢN LÝ";
            String time = m.getCreatedAt() != null ? m.getCreatedAt().format(MSG_FMT) : "";
            sb.append("- [").append(role).append(" ").append(time).append("]: ").append(m.getContent());
            if (m.getTimeChangeRequestId() != null) {
                sb.append(" [Đổi giờ: ").append(m.getTimeChangeType())
                        .append(" ").append(m.getTimeChangeTime())
                        .append(" - ").append(m.getTimeChangeStatus()).append("]");
            }
            sb.append("\n");
        }

        // 2. Đơn đặt phòng liên quan (ưu tiên bookingID gắn với hội thoại, fallback 2 đơn gần nhất của khách)
        Integer linkedId = conv.getBooking() != null ? conv.getBooking().getId() : null;
        List<BookingDTO> bookings = bookingRepository.findBookingsByAccountId(customer.getId()).stream()
                .sorted((a, b) -> Boolean.compare(Objects.equals(b.getBookingID(), linkedId), Objects.equals(a.getBookingID(), linkedId)))
                .limit(2)
                .toList();
        sb.append("\n=== ĐƠN ĐẶT PHÒNG CỦA KHÁCH ===\n");
        if (bookings.isEmpty()) {
            sb.append("(Chưa có đơn)\n");
        } else {
            for (BookingDTO b : bookings) {
                sb.append("- Đơn #").append(b.getBookingID())
                        .append(" | ").append(b.getStatus())
                        .append(" | Phòng ").append(b.getRoomNumber())
                        .append(" (").append(b.getRoomTypeName()).append(")")
                        .append(" | ").append(b.getCheckInDate()).append(" ").append(fmtTime(b.getCheckInTime(), "14:00"))
                        .append(" -> ").append(b.getCheckOutDate()).append(" ").append(fmtTime(b.getCheckOutTime(), "12:00"))
                        .append(" | Tổng ").append(AiHelper.fmtMoney(b.getGrandTotalAmount() != null ? b.getGrandTotalAmount() : b.getTotalOfBooking()))
                        .append("\n");
            }
        }

        // 3. Dịch vụ ACTIVE & tạm ngưng
        sb.append("\n=== DỊCH VỤ RESORT ===\n");
        for (ServiceDTO s : serviceRepository.getAllServiceManager()) {
            if ("ACTIVE".equalsIgnoreCase(s.getStatus())) {
                sb.append("- ").append(s.getServiceName())
                        .append(": ").append(AiHelper.fmtMoney(s.getServicePrice()))
                        .append(s.getServiceDescription() != null ? " (" + s.getServiceDescription() + ")" : "")
                        .append("\n");
            } else {
                sb.append("- ").append(s.getServiceName()).append(" [").append(s.getStatus()).append("]\n");
            }
        }

        // 4. Hạng phòng
        sb.append("\n=== LOẠI PHÒNG ===\n");
        for (Map<String, Object> rt : roomRepository.getRoomTypesMetadata()) {
            sb.append("- ").append(rt.get("name"))
                    .append(" (tối đa ").append(rt.get("maxCapacity")).append(" khách, giá cơ bản ")
                    .append(AiHelper.fmtMoney(rt.get("basePrice"))).append("/đêm)\n");
        }

        // 5. Voucher ACTIVE
        List<Voucher> vouchers = voucherRepository.findAvailable(LocalDateTime.now());
        sb.append("\n=== VOUCHER HIỆU LỰC ===\n");
        if (vouchers.isEmpty()) {
            sb.append("(Không có)\n");
        } else {
            for (Voucher v : vouchers) {
                sb.append("- ").append(v.getVoucherCode()).append(": giảm ").append(v.getDiscountPercent()).append("%")
                        .append(v.getMaxDiscountValue() != null ? " (tối đa " + AiHelper.fmtMoney(v.getMaxDiscountValue()) + ")" : "")
                        .append(v.getMinValueOfBooking() != null ? ", đơn từ " + AiHelper.fmtMoney(v.getMinValueOfBooking()) : "")
                        .append("\n");
            }
        }

        sb.append("""
                
                === QUY ĐỊNH RESORT ===
                - Giá đêm: T2-T5 100%, T6-CN 120%, lễ/Tết 150%; VAT 8%. Check-in 14:00, check-out 12:00.
                - Hủy đơn trước >=7 ngày miễn phí, 3-6 ngày phạt 50%, <3 ngày phạt 100% (nếu đã thanh toán).
                """);

        if (extraInstruction != null && !extraInstruction.isBlank()) {
            sb.append("\nLưu ý thêm: ").append(extraInstruction.trim()).append("\n");
        }

        sb.append("\nTrả về JSON gồm: summary (1-2 câu), intent (nhãn ngắn), urgency (HIGH/NORMAL/LOW), drafts (2 bản nháp: Ngắn gọn & Chi tiết).");
        return sb.toString();
    }

    private static String fmtTime(LocalTime time, String fallback) {
        return time != null ? time.format(TIME_FMT) : fallback;
    }
}
