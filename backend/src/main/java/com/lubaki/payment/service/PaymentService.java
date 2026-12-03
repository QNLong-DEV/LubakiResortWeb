package com.lubaki.payment.service;

import com.lubaki.payment.dto.PaymentDtos.CreateVnPayResponse;
import com.lubaki.payment.dto.PaymentDtos.PaymentResultResponse;

import java.util.List;
import java.util.Map;
import com.lubaki.payment.dto.PaymentDtos;

/**
 * Thanh toán online qua VNPay (UC17) và tự hết hạn đơn chưa thanh toán (QTC-01).
 *
 * Có 3 đường để biết khách đã trả tiền, cả 3 đều đi qua cùng một chỗ xử lý (applyResult) nên
 * không bao giờ ghi nhận tiền hai lần:
 *   - IPN      : máy chủ VNPay gọi thẳng backend (đáng tin nhất)
 *   - Return   : trình duyệt khách quay về, mang theo kết quả có chữ ký VNPay
 *   - QueryDR  : backend tự hỏi VNPay (lúc đối soát trước khi cho đơn hết hạn)
 */
public interface PaymentService {

    /** Khách bấm "Thanh toán qua VNPay": kiểm tra đơn, tạo giao dịch, trả URL sang VNPay */
    CreateVnPayResponse createVnPayPayment(Integer bookingId, Integer accountId, String clientIp);

    /** VNPay gọi IPN: trả về {RspCode, Message} đúng định dạng VNPay yêu cầu */
    Map<String, String> handleVnPayIpn(Map<String, String> params);

    /** Trang kết quả gửi lại tham số VNPay trả về trình duyệt: kiểm chữ ký, ghi nhận, trả kết quả cho khách */
    PaymentResultResponse handleVnPayReturn(Map<String, String> params, Integer accountId);

    /** Mã các đơn PENDING đã quá thời gian giữ phòng (15 phút) */
    List<Integer> findOverdueBookingIds();

    /** Đối soát với VNPay rồi cho đơn hết hạn nếu thật sự chưa thanh toán (mỗi đơn một transaction) */
    void expireIfStillUnpaid(Integer bookingId);
}
