package com.lubaki.chat.realtime;

import com.lubaki.chat.dto.CustomerChatMessageResponse;
import com.lubaki.chat.dto.CustomerChatMessageResponse.TimeChangeView;
import com.lubaki.chat.dto.CustomerConversationResponse;
import com.lubaki.chat.dto.CustomerConversationResponse.RoomRef;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.chat.entity.ChatMessage;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.booking.entity.TimeChangeRequest;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.chat.enums.ChatMessageType;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.chat.repository.ChatMessageRepository;
import com.lubaki.booking.repository.TimeChangeRequestRepository;
import com.lubaki.booking.service.impl.CustomerBookingServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Đổi entity chat sang dữ liệu trả về cho khách. REST API và WebSocket dùng chung để hai bên cùng một dạng.
 * Phải gọi trong transaction (đọc các quan hệ LAZY như account, booking).
 */
@Component
@RequiredArgsConstructor
public class ChatPayloadBuilder {

    /** Đơn còn hiệu lực: khách vẫn nhắn được trong hộp thoại của đơn */
    public static final Set<BookingStatus> ACTIVE_BOOKING_STATUSES =
            Set.of(BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN);

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private final ChatMessageRepository chatMessageRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final TimeChangeRequestRepository timeChangeRequestRepository;

    // ---------------------- Tin nhắn ----------------------

    public CustomerChatMessageResponse toMessage(ChatMessage message) {
        TimeChangeRequest request = message.getMessageType() == ChatMessageType.TIME_CHANGE
                ? timeChangeRequestRepository.findByMessage_Id(message.getId()).orElse(null)
                : null;
        return toMessage(message, request);
    }

    /** Đổi nhiều tin một lần, lấy các yêu cầu đổi giờ bằng một câu truy vấn */
    public List<CustomerChatMessageResponse> toMessages(List<ChatMessage> messages) {
        List<Integer> timeChangeIds = messages.stream()
                .filter(m -> m.getMessageType() == ChatMessageType.TIME_CHANGE)
                .map(ChatMessage::getId)
                .toList();
        Map<Integer, TimeChangeRequest> requests = timeChangeIds.isEmpty() ? Map.of()
                : timeChangeRequestRepository.findByMessage_IdIn(timeChangeIds).stream()
                .collect(Collectors.toMap(r -> r.getMessage().getId(), Function.identity()));
        return messages.stream().map(m -> toMessage(m, requests.get(m.getId()))).toList();
    }

    public CustomerChatMessageResponse toMessage(ChatMessage message, TimeChangeRequest request) {
        Account sender = message.getAccount();
        boolean fromCustomer = sender.getId().equals(message.getConversation().getCustomer().getId());
        return new CustomerChatMessageResponse(
                message.getId(),
                message.getConversation().getId(),
                message.getClientMessageId(),
                message.getMessageType().name(),
                message.getContent(),
                fromCustomer,
                fromCustomer ? fullName(sender) : "Nhân viên Lubaki",
                Boolean.TRUE.equals(message.getIsRead()),
                message.getCreatedAt(),
                request == null ? null : toTimeChange(request)
        );
    }

    private TimeChangeView toTimeChange(TimeChangeRequest request) {
        BookingDetail detail = request.getBookingDetail();
        LocalDate date = switch (request.getType()) {
            case EARLY_CHECKIN -> detail.getCheckInDate();
            case LATE_CHECKOUT -> detail.getCheckOutDate();
        };
        return new TimeChangeView(
                request.getId(),
                request.getType().name(),
                detail.getId(),
                roomLabel(detail),
                date.toString(),
                request.getRequestedTime().format(TIME),
                request.getReason(),
                request.getStatus().name()
        );
    }

    // ---------------------- Hộp thoại ----------------------

    public CustomerConversationResponse toConversation(Conversation conversation) {
        Integer customerId = conversation.getCustomer().getId();
        ChatMessage last = chatMessageRepository.findFirstByConversation_IdOrderByIdDesc(conversation.getId()).orElse(null);
        long unread = chatMessageRepository.countByConversation_IdAndIsReadFalseAndAccount_IdNot(conversation.getId(), customerId);

        Booking booking = conversation.getBooking();
        List<BookingDetail> details = booking == null ? List.of()
                : bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(booking.getId()));
        List<RoomRef> rooms = details.stream()
                .map(d -> new RoomRef(d.getId(), roomLabel(d), d.getCheckInDate(), d.getCheckOutDate()))
                .toList();

        return new CustomerConversationResponse(
                conversation.getId(),
                booking == null ? null : booking.getId(),
                booking == null ? null : CustomerBookingServiceImpl.formatBookingCode(booking),
                booking == null ? null : booking.getStatus().name(),
                details.stream().map(BookingDetail::getCheckInDate).min(Comparator.naturalOrder()).orElse(null),
                details.stream().map(BookingDetail::getCheckOutDate).max(Comparator.naturalOrder()).orElse(null),
                rooms,
                booking == null || ACTIVE_BOOKING_STATUSES.contains(booking.getStatus()),
                conversation.getStatus().name(),
                last == null ? null : last.getContent(),
                last == null ? null : last.getAccount().getId().equals(customerId),
                last == null ? null : last.getCreatedAt(),
                unread
        );
    }

    // ---------------------- Hàm phụ ----------------------

    public static String roomLabel(BookingDetail detail) {
        return "Phòng " + detail.getRoom().getRoomNumber() + " · " + detail.getRoom().getRoomName();
    }

    private static String fullName(Account account) {
        String name = Objects.toString(account.getFirstName(), "") + " " + Objects.toString(account.getLastName(), "");
        return name.isBlank() ? account.getUserName() : name.trim();
    }
}
