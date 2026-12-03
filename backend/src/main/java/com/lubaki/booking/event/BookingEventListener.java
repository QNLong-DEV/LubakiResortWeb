package com.lubaki.booking.event;

import com.lubaki.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Phản ứng khi đơn thay đổi (xem BookingChangedEvent): ghi thông báo cho Navbar và đẩy qua WebSocket.
 * Chạy AFTER_COMMIT: dữ liệu đã nằm chắc trong database; lỗi ở đây chỉ ghi log,
 * không làm hỏng thao tác của khách / quản lý (giao dịch gốc đã commit xong).
 * Email kèm phiếu PDF chạy riêng ở BookingMailListener (bất đồng bộ, vì gửi mail chậm).
 */
@Component
@RequiredArgsConstructor
public class BookingEventListener {

    private static final Logger log = LoggerFactory.getLogger(BookingEventListener.class);

    private final NotificationService notificationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onBookingChanged(BookingChangedEvent event) {
        log.info("Đơn #{} ({}): {} -> {} bởi {}", event.bookingId(), event.type(),
                event.fromStatus(), event.toStatus(), event.actor());
        try {
            notificationService.recordAndPush(event);
        } catch (RuntimeException ex) {
            log.warn("Không ghi được thông báo cho đơn #{}: {}", event.bookingId(), ex.getMessage());
        }
    }
}
