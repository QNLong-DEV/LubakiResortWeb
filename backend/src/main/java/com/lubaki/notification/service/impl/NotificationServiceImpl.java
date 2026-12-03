package com.lubaki.notification.service.impl;

import com.lubaki.chat.realtime.ChatTopics;
import com.lubaki.notification.dto.NotificationDtos.NotificationPush;
import com.lubaki.notification.dto.NotificationDtos.UnreadNotifications;
import com.lubaki.notification.entity.BookingNotification;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.notification.repository.BookingNotificationRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import com.lubaki.notification.dto.NotificationDtos;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final BookingNotificationRepository notificationRepository;
    private final BookingRepository bookingRepository;
    private final AccountRepository accountRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Gọi từ listener AFTER_COMMIT: transaction gốc đã xong nên phải mở transaction mới để ghi.
     * Chỉ báo những thay đổi khách không tự làm; khách tự hủy / tự sửa đơn thì khách đã biết.
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordAndPush(BookingChangedEvent event) {
        if (event.actor() == BookingChangedEvent.Actor.CUSTOMER || !event.statusChanged() || event.accountId() == null) {
            return;
        }
        BookingNotification notification = new BookingNotification();
        notification.setBooking(bookingRepository.getReferenceById(event.bookingId()));
        notification.setAccount(accountRepository.getReferenceById(event.accountId()));
        notification.setFromStatus(event.fromStatus());
        notification.setToStatus(event.toStatus());
        notification.setEventType(event.type().name());
        notification.setCreatedAt(event.occurredAt());
        notificationRepository.save(notification);
        notificationRepository.flush();

        int unread = notificationRepository.findUnreadBookingIds(event.accountId()).size();
        messagingTemplate.convertAndSend(ChatTopics.customer(event.accountId()),
                new NotificationPush(NotificationPush.TYPE, event.bookingId(), event.toStatus().name(), unread));
    }

    @Override
    @Transactional(readOnly = true)
    public UnreadNotifications getUnread(Integer accountId) {
        List<Integer> bookingIds = notificationRepository.findUnreadBookingIds(accountId);
        return new UnreadNotifications(bookingIds.size(), bookingIds);
    }

    @Override
    @Transactional
    public void markAllRead(Integer accountId) {
        notificationRepository.markAllRead(accountId, LocalDateTime.now());
    }
}
