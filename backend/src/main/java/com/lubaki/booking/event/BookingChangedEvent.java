package com.lubaki.booking.event;

import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.enums.BookingStatus;

import java.time.LocalDateTime;

/**
 * Sự kiện "đơn đặt phòng vừa thay đổi", phát ra ở mọi chỗ làm đổi trạng thái hoặc nội dung đơn.
 * Các nơi phát chỉ việc publish; việc phản ứng (thông báo trên Navbar, gửi email kèm phiếu PDF...)
 * nằm ở BookingEventListener và chạy SAU KHI transaction commit, nên một thay đổi bị rollback
 * không bao giờ sinh thông báo hay email.
 *
 * fromStatus = toStatus khi chỉ đổi nội dung (khách sửa đơn).
 */
public record BookingChangedEvent(
        Integer bookingId,
        Integer accountId,
        BookingStatus fromStatus,
        BookingStatus toStatus,
        Type type,
        Actor actor,
        LocalDateTime occurredAt
) {

    /** Chuyện gì đã xảy ra với đơn */
    public enum Type {
        PAYMENT_CONFIRMED,   // VNPay báo thanh toán thành công: PENDING -> CONFIRMED
        EXPIRED,             // quá 15 phút chưa thanh toán: PENDING -> EXPIRED (BookingExpiryJob)
        CANCELLED,           // khách tự hủy, hoặc quản lý ghi nhận khách không đến
        MODIFIED,            // khách sửa đơn (UC13), trạng thái giữ nguyên
        STATUS_CHANGED,      // quản lý đổi trạng thái: xác nhận, từ chối, nhận phòng, trả phòng
        REACTIVATED          // khách thanh toán lại đơn hết hạn (UC18): EXPIRED -> PENDING
    }

    /** Ai làm thay đổi. Thông báo trên Navbar chỉ dành cho thay đổi khách không tự làm (SYSTEM, MANAGER) */
    public enum Actor { CUSTOMER, MANAGER, SYSTEM }

    public static BookingChangedEvent of(Booking booking, BookingStatus fromStatus, BookingStatus toStatus,
                                         Type type, Actor actor) {
        Integer accountId = booking.getAccount() != null ? booking.getAccount().getId() : null;
        return new BookingChangedEvent(booking.getId(), accountId, fromStatus, toStatus, type, actor, LocalDateTime.now());
    }

    public boolean statusChanged() {
        return fromStatus != toStatus;
    }
}
