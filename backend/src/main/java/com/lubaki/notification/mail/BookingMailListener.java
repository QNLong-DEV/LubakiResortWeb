package com.lubaki.notification.mail;

import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.notification.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Gửi email (kèm phiếu PDF) khi đơn thay đổi. Chạy sau khi commit và trên luồng riêng (@Async):
 * dựng PDF và gửi SMTP mất vài giây nhưng khách không phải chờ, mail lỗi cũng không ảnh hưởng đơn.
 */
@Component
@RequiredArgsConstructor
public class BookingMailListener {

    private static final Logger log = LoggerFactory.getLogger(BookingMailListener.class);

    private final BookingMailComposer composer;
    private final EmailService emailService;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onBookingChanged(BookingChangedEvent event) {
        if (BookingMailComposer.kindFor(event).isEmpty()) {
            return;
        }
        if (!emailService.isConfigured()) {
            log.info("[Email] Chưa cấu hình SMTP, bỏ qua email cho đơn #{} ({})", event.bookingId(), event.type());
            return;
        }
        try {
            composer.compose(event).ifPresent(mail -> {
                boolean sent = emailService.send(mail.to(), mail.subject(), mail.html(), mail.attachmentName(), mail.attachment());
                if (sent && mail.cancellationId() != null) {
                    composer.markCancellationEmailSent(mail.cancellationId());
                }
            });
        } catch (RuntimeException ex) {
            log.warn("[Email] Không soạn được email cho đơn #{} ({}): {}", event.bookingId(), event.type(), ex.getMessage());
        }
    }
}
