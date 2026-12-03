package com.lubaki.payment.job;

import com.lubaki.payment.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * TÁC VỤ CHẠY NỀN: mỗi phút tìm đơn PENDING quá 15 phút chưa thanh toán và cho hết hạn (QTC-01).
 * Mỗi đơn xử lý trong một transaction riêng (gọi qua PaymentService) để một đơn lỗi không chặn các đơn khác.
 * Trước khi cho hết hạn, service còn hỏi VNPay (QueryDR) để không hủy nhầm đơn khách vừa trả tiền.
 */
@Component
public class BookingExpiryJob {

    private static final Logger log = LoggerFactory.getLogger(BookingExpiryJob.class);

    private final PaymentService paymentService;

    public BookingExpiryJob(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Chạy lần đầu sau 30 giây kể từ khi backend khởi động, sau đó cứ 60 giây (tính từ lúc lần trước chạy xong)
    @Scheduled(initialDelayString = "${booking.expiry.initial-delay-ms:30000}",
               fixedDelayString = "${booking.expiry.interval-ms:60000}")
    public void expireOverdueBookings() {
        for (Integer bookingId : paymentService.findOverdueBookingIds()) {
            try {
                paymentService.expireIfStillUnpaid(bookingId);
            } catch (Exception ex) {
                log.warn("Không xử lý được hết hạn cho đơn #{}: {}", bookingId, ex.getMessage());
            }
        }
    }
}
