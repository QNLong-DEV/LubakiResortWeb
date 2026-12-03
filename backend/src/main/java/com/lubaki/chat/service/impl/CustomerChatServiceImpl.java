package com.lubaki.chat.service.impl;

import com.lubaki.chat.realtime.ChatPayloadBuilder;
import com.lubaki.chat.realtime.ChatPushEvent;
import com.lubaki.chat.dto.ChatMessagePage;
import com.lubaki.chat.dto.CustomerChatMessageResponse;
import com.lubaki.chat.dto.CustomerConversationResponse;
import com.lubaki.chat.dto.SendChatMessageRequest;
import com.lubaki.chat.dto.TimeChangeRequestBody;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.chat.entity.ChatMessage;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.booking.entity.TimeChangeRequest;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.chat.enums.ChatMessageType;
import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.booking.enums.TimeChangeStatus;
import com.lubaki.booking.enums.TimeChangeType;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.chat.repository.ChatMessageRepository;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.booking.repository.TimeChangeRequestRepository;
import com.lubaki.chat.service.CustomerChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomerChatServiceImpl implements CustomerChatService {

    private static final int PAGE_SIZE = 30;
    /** Khung giờ nhận yêu cầu (giờ tiêu chuẩn: nhận phòng 14:00, trả phòng 12:00 - QTA-03) */
    private static final LocalTime EARLY_MIN = LocalTime.of(6, 0);
    private static final LocalTime EARLY_MAX = LocalTime.of(13, 30);
    private static final LocalTime LATE_MIN = LocalTime.of(12, 30);
    private static final LocalTime LATE_MAX = LocalTime.of(18, 0);
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private final AccountRepository accountRepository;
    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final TimeChangeRequestRepository timeChangeRequestRepository;
    private final ChatPayloadBuilder payloadBuilder;
    private final ApplicationEventPublisher eventPublisher;

    // ======================= Danh sách hộp thoại =======================

    @Override
    @Transactional
    public List<CustomerConversationResponse> getConversations(Integer accountId) {
        Account customer = findCustomer(accountId);

        // Hộp "Trao đổi chung" luôn có; hộp của đơn còn hiệu lực tạo sẵn để khách mở là nhắn được ngay.
        // Đơn đã kết thúc chỉ hiện nếu trước đó đã có hộp thoại (để xem lại).
        conversationRepository.findFirstByCustomer_IdAndBookingIsNullOrderByIdAsc(accountId)
                .orElseGet(() -> createConversation(customer, null));
        for (Booking booking : bookingRepository.findByAccount_IdOrderByCreatedAtDescIdDesc(accountId)) {
            if (ChatPayloadBuilder.ACTIVE_BOOKING_STATUSES.contains(booking.getStatus())) {
                conversationRepository.findByCustomer_IdAndBooking_Id(accountId, booking.getId())
                        .orElseGet(() -> createConversation(customer, booking));
            }
        }

        return conversationRepository.findByCustomer_IdOrderByIdAsc(accountId).stream()
                .map(payloadBuilder::toConversation)
                .toList();
    }

    // ======================= Lịch sử tin nhắn =======================

    @Override
    @Transactional(readOnly = true)
    public ChatMessagePage getMessages(Integer conversationId, Integer accountId, Integer beforeId) {
        findOwnedConversation(conversationId, accountId);

        // Lấy dư 1 tin để biết còn tin cũ hơn không
        PageRequest page = PageRequest.of(0, PAGE_SIZE + 1);
        List<ChatMessage> newestFirst = beforeId == null
                ? chatMessageRepository.findByConversation_IdOrderByIdDesc(conversationId, page)
                : chatMessageRepository.findByConversation_IdAndIdLessThanOrderByIdDesc(conversationId, beforeId, page);

        boolean hasMore = newestFirst.size() > PAGE_SIZE;
        List<ChatMessage> messages = new ArrayList<>(newestFirst.subList(0, Math.min(PAGE_SIZE, newestFirst.size())));
        Collections.reverse(messages); // hiển thị cũ đến mới
        return new ChatMessagePage(payloadBuilder.toMessages(messages), hasMore);
    }

    // ======================= Gửi tin =======================

    @Override
    @Transactional
    public CustomerChatMessageResponse sendMessage(Integer conversationId, SendChatMessageRequest request) {
        Conversation conversation = findOwnedConversation(conversationId, request.accountId());

        // Gửi lại (cùng clientMessageId) thì trả tin đã lưu, không tạo tin mới
        Optional<CustomerChatMessageResponse> duplicate = findDuplicate(request.clientMessageId(), conversation);
        if (duplicate.isPresent()) {
            return duplicate.get();
        }
        requireActiveBooking(conversation);

        ChatMessage message = newMessage(conversation, ChatMessageType.TEXT, request.content().trim(), request.clientMessageId());
        message = chatMessageRepository.save(message);
        return publishMessage(conversation, message, null);
    }

    // ======================= Đã đọc =======================

    @Override
    @Transactional
    public CustomerConversationResponse markAsRead(Integer conversationId, Integer accountId) {
        Conversation conversation = findOwnedConversation(conversationId, accountId);
        int updated = chatMessageRepository.markStaffMessagesAsRead(conversationId, accountId);

        CustomerConversationResponse summary = payloadBuilder.toConversation(conversation);
        if (updated > 0) {
            eventPublisher.publishEvent(new ChatPushEvent(ChatPushEvent.READ, conversationId, accountId, null, summary));
        }
        return summary;
    }

    // ======================= Yêu cầu đổi giờ =======================

    @Override
    @Transactional
    public CustomerChatMessageResponse createTimeChangeRequest(Integer conversationId, TimeChangeRequestBody body) {
        Conversation conversation = findOwnedConversation(conversationId, body.accountId());

        Optional<CustomerChatMessageResponse> duplicate = findDuplicate(body.clientMessageId(), conversation);
        if (duplicate.isPresent()) {
            return duplicate.get();
        }

        Booking booking = conversation.getBooking();
        if (booking == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Vui lòng gửi yêu cầu đổi giờ trong hộp thoại của đơn đặt phòng.");
        }
        requireActiveBooking(conversation);

        // Phòng phải thuộc đúng đơn của hộp thoại
        BookingDetail detail = bookingDetailRepository.findById(body.bookingDetailId())
                .filter(d -> d.getBooking().getId().equals(booking.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phòng không thuộc đơn này."));

        validateRequestedTime(body.type(), body.requestedTime());

        String reason = body.reason() == null || body.reason().isBlank() ? null : body.reason().trim();
        ChatMessage message = newMessage(conversation, ChatMessageType.TIME_CHANGE,
                describeTimeChange(body.type(), body.requestedTime(), detail, reason), body.clientMessageId());
        message = chatMessageRepository.save(message);

        TimeChangeRequest request = new TimeChangeRequest();
        request.setMessage(message);
        request.setBookingDetail(detail);
        request.setType(body.type());
        request.setRequestedTime(body.requestedTime());
        request.setReason(reason);
        request.setStatus(TimeChangeStatus.PENDING);
        request = timeChangeRequestRepository.save(request);

        return publishMessage(conversation, message, request);
    }

    // ======================= Hàm phụ =======================

    /** Chỉ tài khoản khách hàng đang hoạt động mới dùng chat */
    private Account findCustomer(Integer accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản."));
        if (account.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ khách hàng thành viên mới dùng được chức năng này.");
        }
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản đang bị khóa hoặc ngưng hoạt động.");
        }
        return account;
    }

    /** BM-06: hộp thoại của người khác trả 404 như không tồn tại */
    private Conversation findOwnedConversation(Integer conversationId, Integer accountId) {
        return conversationRepository.findById(conversationId)
                .filter(c -> c.getCustomer().getId().equals(accountId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hộp thoại."));
    }

    /**
     * Hộp thoại mới chưa có tin nên để COMPLETED (không hiện "Chờ phản hồi" bên quản lý).
     * Gán sẵn quản lý đang hoạt động làm người phụ trách để màn hình quản lý hiện tại trả lời được.
     */
    private Conversation createConversation(Account customer, Booking booking) {
        Conversation conversation = new Conversation();
        conversation.setCustomer(customer);
        conversation.setBooking(booking);
        conversation.setStatus(ConversationStatus.COMPLETED);
        conversation.setManager(accountRepository
                .findFirstByRoleAndStatusOrderByIdAsc(AccountRole.MANAGER, AccountStatus.ACTIVE)
                .orElse(null));
        return conversationRepository.save(conversation);
    }

    /** Đơn đã kết thúc (trả phòng, hủy, từ chối, hết hạn): hộp thoại chỉ để xem lại */
    private void requireActiveBooking(Conversation conversation) {
        Booking booking = conversation.getBooking();
        if (booking != null && !ChatPayloadBuilder.ACTIVE_BOOKING_STATUSES.contains(booking.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đơn này đã kết thúc. Vui lòng nhắn ở hộp thoại Trao đổi chung.");
        }
    }

    private Optional<CustomerChatMessageResponse> findDuplicate(String clientMessageId, Conversation conversation) {
        if (clientMessageId == null || clientMessageId.isBlank()) {
            return Optional.empty();
        }
        return chatMessageRepository.findByClientMessageId(clientMessageId).map(existing -> {
            if (!existing.getConversation().getId().equals(conversation.getId())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã tin nhắn đã được dùng.");
            }
            return payloadBuilder.toMessage(existing);
        });
    }

    private ChatMessage newMessage(Conversation conversation, ChatMessageType type, String content, String clientMessageId) {
        ChatMessage message = new ChatMessage();
        message.setConversation(conversation);
        message.setAccount(conversation.getCustomer());
        message.setMessageType(type);
        message.setContent(content);
        message.setClientMessageId(clientMessageId == null || clientMessageId.isBlank() ? null : clientMessageId);
        message.setIsRead(false);
        message.setCreatedAt(LocalDateTime.now());
        return message;
    }

    /** Khách nhắn thì hội thoại chuyển "Chờ phản hồi"; dựng payload rồi phát sự kiện để đẩy qua WebSocket */
    private CustomerChatMessageResponse publishMessage(Conversation conversation, ChatMessage message, TimeChangeRequest request) {
        conversation.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        CustomerChatMessageResponse payload = payloadBuilder.toMessage(message, request);
        eventPublisher.publishEvent(new ChatPushEvent(ChatPushEvent.MESSAGE, conversation.getId(),
                conversation.getCustomer().getId(), payload, payloadBuilder.toConversation(conversation)));
        return payload;
    }

    private void validateRequestedTime(TimeChangeType type, LocalTime time) {
        boolean early = type == TimeChangeType.EARLY_CHECKIN;
        LocalTime min = early ? EARLY_MIN : LATE_MIN;
        LocalTime max = early ? EARLY_MAX : LATE_MAX;
        if (time.isBefore(min) || time.isAfter(max)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    (early ? "Nhận phòng sớm" : "Trả phòng muộn") + " chỉ nhận yêu cầu từ "
                            + min.format(TIME) + " đến " + max.format(TIME) + ".");
        }
    }

    /** Nội dung dạng chữ, để màn hình quản lý hiện tại (chỉ đọc content) vẫn hiểu được yêu cầu */
    private String describeTimeChange(TimeChangeType type, LocalTime time, BookingDetail detail, String reason) {
        boolean early = type == TimeChangeType.EARLY_CHECKIN;
        LocalDate date = early ? detail.getCheckInDate() : detail.getCheckOutDate();
        return "[Yêu cầu đổi giờ] " + (early ? "Nhận phòng sớm" : "Trả phòng muộn")
                + " lúc " + time.format(TIME) + " ngày " + date.format(DATE)
                + " · " + ChatPayloadBuilder.roomLabel(detail)
                + (reason == null ? "" : " · Lý do: " + reason);
    }
}
