package com.lubaki;

import com.lubaki.notification.dto.NotificationDtos.NotificationPush;
import com.lubaki.notification.entity.BookingNotification;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.booking.event.BookingChangedEvent.Actor;
import com.lubaki.booking.event.BookingChangedEvent.Type;
import com.lubaki.notification.mail.BookingMailComposer;
import com.lubaki.notification.mail.BookingMailComposer.MailView;
import com.lubaki.receipt.ReceiptKind;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.notification.repository.BookingNotificationRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.notification.service.impl.NotificationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import com.lubaki.notification.dto.NotificationDtos;

/** Đợt 2: thông báo trên Navbar (yêu cầu 8) và chọn loại email / phiếu (yêu cầu 5, 6), không cần database */
class BookingNotificationMailTest {

    private BookingNotificationRepository notifications;
    private SimpMessagingTemplate messaging;
    private NotificationServiceImpl service;

    @BeforeEach
    void setUp() {
        notifications = mock(BookingNotificationRepository.class);
        messaging = mock(SimpMessagingTemplate.class);
        service = new NotificationServiceImpl(notifications, mock(BookingRepository.class), mock(AccountRepository.class), messaging);
    }

    private static BookingChangedEvent event(BookingStatus from, BookingStatus to, Type type, Actor actor) {
        return new BookingChangedEvent(24, 5, from, to, type, actor, LocalDateTime.now());
    }

    @Test
    void managerStatusChangeIsSavedAndPushedWithUnreadCount() {
        when(notifications.findUnreadBookingIds(5)).thenReturn(List.of(24, 17));

        service.recordAndPush(event(BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, Type.STATUS_CHANGED, Actor.MANAGER));

        verify(notifications).save(argThat((BookingNotification n) -> n.getToStatus() == BookingStatus.CHECKED_IN
                && n.getFromStatus() == BookingStatus.CONFIRMED && "STATUS_CHANGED".equals(n.getEventType()) && n.getReadAt() == null));
        verify(messaging).convertAndSend(eq("/topic/customers/5"),
                eq(new NotificationPush("BOOKING_NOTIFICATION", 24, "CHECKED_IN", 2)));
    }

    @Test
    void systemExpiryAlsoNotifies() {
        when(notifications.findUnreadBookingIds(5)).thenReturn(List.of(24));
        service.recordAndPush(event(BookingStatus.PENDING, BookingStatus.EXPIRED, Type.EXPIRED, Actor.SYSTEM));
        verify(notifications).save(any());
    }

    @Test
    void customerOwnActionsAndContentOnlyChangesDoNotNotify() {
        service.recordAndPush(event(BookingStatus.PENDING, BookingStatus.CANCELLED, Type.CANCELLED, Actor.CUSTOMER));
        service.recordAndPush(event(BookingStatus.CONFIRMED, BookingStatus.CONFIRMED, Type.MODIFIED, Actor.CUSTOMER));
        verify(notifications, never()).save(any());
        verifyNoInteractions(messaging);
    }

    @Test
    void emailKindFollowsTheAgreedFourMoments() {
        assertEquals(Optional.of(ReceiptKind.PAYMENT),
                BookingMailComposer.kindFor(event(BookingStatus.PENDING, BookingStatus.CONFIRMED, Type.PAYMENT_CONFIRMED, Actor.SYSTEM)));
        assertEquals(Optional.of(ReceiptKind.MODIFICATION),
                BookingMailComposer.kindFor(event(BookingStatus.CONFIRMED, BookingStatus.CONFIRMED, Type.MODIFIED, Actor.CUSTOMER)));
        assertEquals(Optional.of(ReceiptKind.CANCELLATION),
                BookingMailComposer.kindFor(event(BookingStatus.CONFIRMED, BookingStatus.CANCELLED, Type.CANCELLED, Actor.CUSTOMER)));
        assertEquals(Optional.of(ReceiptKind.CHECKOUT),
                BookingMailComposer.kindFor(event(BookingStatus.CHECKED_IN, BookingStatus.CHECKED_OUT, Type.STATUS_CHANGED, Actor.MANAGER)));
        // Xác nhận tay, nhận phòng, hết hạn: chỉ thông báo trên Navbar, không gửi email
        assertTrue(BookingMailComposer.kindFor(event(BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, Type.STATUS_CHANGED, Actor.MANAGER)).isEmpty());
        assertTrue(BookingMailComposer.kindFor(event(BookingStatus.PENDING, BookingStatus.EXPIRED, Type.EXPIRED, Actor.SYSTEM)).isEmpty());
    }

    @Test
    void mailTemplateRendersRowsButtonAndAttachmentNote() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding("UTF-8");
        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);

        MailView view = new MailView("[Lubaki Resort] Xác nhận thanh toán đơn #24", "Thanh toán thành công", "Nguyễn Minh Anh",
                "Lubaki Resort đã nhận được thanh toán cho đơn #24.",
                List.of(new String[]{"Mã đơn", "#24"}, new String[]{"Số tiền đã thanh toán", "10.152.000đ"}),
                "Giờ nhận phòng từ 14:00.", "Xem chi tiết đơn", "http://localhost:5173/bookings/24", true,
                "Lubaki Resort", "0297 555 0199", "Phú Quốc");
        Context ctx = new Context();
        ctx.setVariable("m", view);
        String html = engine.process("mail/booking-mail", ctx);

        assertTrue(html.contains("Thanh toán thành công"));
        assertTrue(html.contains("Nguyễn Minh Anh"));
        assertTrue(html.contains("10.152.000đ"));
        assertTrue(html.contains("href=\"http://localhost:5173/bookings/24\""));
        assertTrue(html.contains("được đính kèm"));
        assertTrue(html.contains("LUBAKI RESORT"));
    }
}
