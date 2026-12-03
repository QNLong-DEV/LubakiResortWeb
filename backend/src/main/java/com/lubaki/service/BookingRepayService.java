package com.lubaki.service;

import com.lubaki.dto.BookingQuoteResponse;
import com.lubaki.dto.CreateBookingResponse;
import com.lubaki.dto.RepayBookingRequest;

/** UC18 / QTC-02: thanh toán lại đơn EXPIRED khi phòng còn trống */
public interface BookingRepayService {

    /** Xem trước giá mới (giá phòng, dịch vụ hiện tại; voucher đang chọn) mà chưa đổi gì trong database */
    BookingQuoteResponse previewRepay(Integer bookingId, RepayBookingRequest request);

    /** Đưa đơn về PENDING với giá mới và giữ phòng thêm 15 phút; sau đó khách thanh toán VNPay như đơn mới */
    CreateBookingResponse repay(Integer bookingId, RepayBookingRequest request);
}
