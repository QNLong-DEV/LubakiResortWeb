package com.lubaki.booking.service;

import com.lubaki.booking.dto.BookingModificationResponse;
import com.lubaki.booking.dto.UpdateBookingRequest;
import com.lubaki.booking.entity.Booking;

/**
 * Quy tắc và tính toán cho chức năng khách cập nhật đơn đặt phòng (UC13).
 *
 * Controller chỉ gọi preview() và apply(). checkEditable() và buildModification() là các bước bên trong,
 * phải được gọi trong một @Transactional (preview/apply đã có sẵn).
 */
public interface BookingModificationService {

    /** Bước 5 - xem trước: kiểm tra quy tắc rồi tính đơn mới và chênh lệch. Không ghi database. */
    BookingModificationResponse preview(Integer bookingId, UpdateBookingRequest request);

    /**
     * Bước 6 - xác nhận: khóa đơn và phòng, kiểm tra và tính lại từ đầu, rồi ghi đơn mới,
     * đặt isModified = true nếu đơn đã thanh toán (đơn chưa thanh toán được sửa nhiều lần) và xử lý hóa đơn (QTE-05).
     */
    BookingModificationResponse apply(Integer bookingId, UpdateBookingRequest request);

    /**
     * Bước 3: kiểm tra đơn còn được phép cập nhật không. Vi phạm thì ném ResponseStatusException:
     * 404 đơn không thuộc tài khoản (BM-06); 409 sai trạng thái, đang chờ đối soát chuyển khoản,
     * còn dưới 72 giờ (QTE-01) hoặc đã sửa (QTE-02).
     */
    void checkEditable(Booking booking, Integer accountId);

    /**
     * Bước 4: tính đơn sau khi cập nhật và phần chênh lệch. Không ghi gì vào database.
     * 400 dữ liệu mới sai quy định (ngày, số khách); 409 có phòng không còn trống (QTE-03).
     */
    BookingModificationResponse buildModification(Booking booking, UpdateBookingRequest request);
}
