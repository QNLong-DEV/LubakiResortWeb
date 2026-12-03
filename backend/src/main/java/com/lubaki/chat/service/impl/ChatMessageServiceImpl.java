package com.lubaki.chat.service.impl;

import com.lubaki.chat.realtime.ChatPayloadBuilder;
import com.lubaki.chat.realtime.ChatPushEvent;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.booking.enums.TimeChangeStatus;
import com.lubaki.booking.enums.TimeChangeType;
import com.lubaki.chat.dto.ChatMessageDTO;
import com.lubaki.chat.dto.ConversationDTO;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.chat.entity.ChatMessage;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.booking.entity.TimeChangeRequest;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.chat.repository.ChatMessageRepository;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.booking.repository.TimeChangeRequestRepository;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.chat.service.ChatMessageService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ChatMessageServiceImpl implements ChatMessageService {

    private static final Set<BookingStatus> LOCKED_STATUSES = Set.of(
            BookingStatus.CHECKED_OUT, BookingStatus.CANCELLED, BookingStatus.REJECTED, BookingStatus.EXPIRED
    );
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final AccountRepository accountRepository;
    private final TimeChangeRequestRepository timeChangeRequestRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final ActivityLogManagerService activityLogManagerService;
    private final ChatPayloadBuilder payloadBuilder;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public List<ConversationDTO> getAllConversations() {
        return conversationRepository.getAllConversations();
    }

    @Override
    public List<ChatMessageDTO> getMessagesByConversationId(Integer conversationId) {
        return chatMessageRepository.getMessagesByConversationId(conversationId);
    }

    @Override
    @Transactional
    public ChatMessage sendMessage(Integer conversationId, Integer senderAccountId, String content) {
        if (content == null || content.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nội dung tin nhắn không được để trống!");
        }

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc hội thoại ID: " + conversationId));

        // Không truyền người gửi thì mặc định là quản lý phụ trách cuộc hội thoại
        Account sender;
        if (senderAccountId == null) {
            sender = conversation.getManager();
            if (sender == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cuộc hội thoại chưa có quản lý phụ trách, cần truyền senderId!");
            }
        } else {
            Account found = accountRepository.findById(senderAccountId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản #" + senderAccountId));
            boolean isCustomerOfConv = senderAccountId.equals(conversation.getCustomer().getId());
            boolean isManager = found.getRole() == AccountRole.MANAGER;
            if (!isCustomerOfConv && !isManager) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản " + senderAccountId + " không thuộc cuộc hội thoại này!");
            }
            // Nếu hội thoại chưa có người phụ trách thì gán quản lý đang trả lời vào luôn
            if (isManager && conversation.getManager() == null) {
                conversation.setManager(found);
            }
            sender = found;
        }

        // Khách nhắn -> chờ phản hồi; quản lý trả lời hội thoại đang chờ -> đang xử lý
        boolean fromCustomer = sender.getId().equals(conversation.getCustomer().getId());
        if (fromCustomer) {
            conversation.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        } else if (conversation.getStatus() == ConversationStatus.WAITING_FOR_REPLY) {
            conversation.setStatus(ConversationStatus.PROCESSING);
        }

        ChatMessage message = new ChatMessage();
        message.setContent(content.trim());
        message.setIsRead(false);
        message.setCreatedAt(LocalDateTime.now());
        message.setConversation(conversation);
        message.setAccount(sender);

        ChatMessage saved = chatMessageRepository.save(message);

        // Đẩy tin tới khách qua WebSocket (gửi thật sự sau khi transaction commit - ChatEventPublisher)
        eventPublisher.publishEvent(new ChatPushEvent(ChatPushEvent.MESSAGE, conversationId,
                conversation.getCustomer().getId(), payloadBuilder.toMessage(saved), payloadBuilder.toConversation(conversation)));
        return saved;
    }

    @Override
    @Transactional
    public void markAsRead(Integer conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc hội thoại ID: " + conversationId));
        // Quản lý mở hội thoại thì các tin của khách hàng được tính là đã đọc
        chatMessageRepository.markCustomerMessagesAsRead(conversationId, conversation.getCustomer().getId());
    }

    @Override
    @Transactional
    public void updateConversationStatus(Integer conversationId, ConversationStatus status) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc hội thoại ID: " + conversationId));
        conversation.setStatus(status);
        conversationRepository.save(conversation);
    }

    @Override
    @Transactional
    public TimeChangeRequest handleTimeChangeRequest(Integer requestId, boolean approved, Integer managerId) {
        TimeChangeRequest req = timeChangeRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu đổi giờ #" + requestId));

        if (req.getStatus() != TimeChangeStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Yêu cầu đổi giờ này đã được xử lý trước đó.");
        }

        BookingDetail detail = req.getBookingDetail();
        Integer bookingId = detail.getBooking().getId();
        BookingStatus bookingStatus = detail.getBooking().getStatus();

        if (approved) {
            if (LOCKED_STATUSES.contains(bookingStatus)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn đã kết thúc, không thể đổi giờ nhận/trả phòng.");
            }
            boolean isEarly = req.getType() == TimeChangeType.EARLY_CHECKIN;
            checkSameDayTimeConflict(detail, isEarly, req.getRequestedTime());
            String oldTime = isEarly ? String.valueOf(detail.getCheckInTime()) : String.valueOf(detail.getCheckOutTime());
            if (isEarly) {
                detail.setCheckInTime(req.getRequestedTime());
            } else {
                detail.setCheckOutTime(req.getRequestedTime());
            }
            bookingDetailRepository.save(detail);
            req.setStatus(TimeChangeStatus.APPROVED);
            activityLogManagerService.record("Duyệt yêu cầu đổi giờ", "Đơn #" + bookingId,
                    (isEarly ? "Nhận phòng sớm " : "Trả phòng muộn ") + req.getRequestedTime().format(TIME_FMT),
                    "time=" + oldTime, "time=" + req.getRequestedTime().format(TIME_FMT));
        } else {
            req.setStatus(TimeChangeStatus.DECLINED);
            activityLogManagerService.record("Từ chối yêu cầu đổi giờ", "Đơn #" + bookingId,
                    "Từ chối đổi giờ lúc " + req.getRequestedTime().format(TIME_FMT),
                    "status=PENDING", "status=DECLINED");
        }

        TimeChangeRequest saved = timeChangeRequestRepository.save(req);

        // Nhắn phản hồi tự động vào hội thoại để khách nhận thông báo ngay qua WebSocket
        String label = req.getType() == TimeChangeType.EARLY_CHECKIN ? "nhận phòng sớm" : "trả phòng muộn";
        String reply = String.format("Quản lý đã %s yêu cầu %s lúc %s (Phòng %s).",
                approved ? "chấp nhận" : "từ chối",
                label,
                req.getRequestedTime().format(TIME_FMT),
                detail.getRoom().getRoomNumber());
        sendMessage(req.getMessage().getConversation().getId(), managerId, reply);
        return saved;
    }

    private void checkSameDayTimeConflict(BookingDetail detail, boolean isEarly, LocalTime requestedTime) {
        Integer roomId = detail.getRoom().getId();
        String roomNumber = detail.getRoom().getRoomNumber();
        if (isEarly) {
            var departures = bookingDetailRepository.findSameDayDepartures(
                    roomId, detail.getCheckInDate(), detail.getId(), BookingStatus.HOLDING_ROOM);
            for (BookingDetail other : departures) {
                LocalTime otherOut = other.getCheckOutTime() != null ? other.getCheckOutTime() : LocalTime.of(12, 0);
                if (!requestedTime.isAfter(otherOut)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, String.format(
                            "Phòng %s có đơn #%d trả phòng lúc %s cùng ngày, không thể duyệt nhận phòng sớm lúc %s.",
                            roomNumber, other.getBooking().getId(), otherOut.format(TIME_FMT), requestedTime.format(TIME_FMT)));
                }
            }
        } else {
            var arrivals = bookingDetailRepository.findSameDayArrivals(
                    roomId, detail.getCheckOutDate(), detail.getId(), BookingStatus.HOLDING_ROOM);
            for (BookingDetail other : arrivals) {
                LocalTime otherIn = other.getCheckInTime() != null ? other.getCheckInTime() : LocalTime.of(14, 0);
                if (!requestedTime.isBefore(otherIn)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, String.format(
                            "Phòng %s có đơn #%d nhận phòng lúc %s cùng ngày, không thể duyệt trả phòng muộn lúc %s.",
                            roomNumber, other.getBooking().getId(), otherIn.format(TIME_FMT), requestedTime.format(TIME_FMT)));
                }
            }
        }
    }
}
