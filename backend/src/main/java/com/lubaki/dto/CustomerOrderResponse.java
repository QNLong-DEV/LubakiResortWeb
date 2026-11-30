package com.lubaki.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Đơn đặt phòng của khách (API #8 lịch sử, API #9 chi tiết).
 * Hình dạng trùng với đơn mà các trang phía khách đang dùng (orderStore) để frontend sửa ít nhất.
 *
 * totalOfBooking: giá trị đơn chưa thuế. total: tổng khách phải trả = các hóa đơn + phụ thu chưa lập hóa đơn.
 * invoice: hóa đơn đặt phòng (BOOKING); invoices: mọi hóa đơn của đơn (gồm phụ thu EXTRA_FEE).
 * paymentReported: khách đã báo chuyển khoản (hóa đơn BOOKING UNPAID đã có thông tin người chuyển).
 * isModified: đơn đã dùng lượt chỉnh sửa duy nhất chưa (QTE-02).
 */
public record CustomerOrderResponse(
        Integer id,
        String bookingCode,
        Integer accountId,
        String status,
        LocalDateTime createdAt,
        LocalDateTime holdExpiresAt,
        Integer amountOfPeople,
        boolean isModified,
        Contact contact,
        List<RoomLine> rooms,
        List<ServiceLine> services,
        List<FeeLine> fees,
        String voucherCode,
        BigDecimal discountAmount,
        BigDecimal totalOfBooking,
        BigDecimal taxAmount,
        BigDecimal total,
        BigDecimal paidAmount,
        boolean paymentReported,
        InvoiceLine invoice,
        List<InvoiceLine> invoices,
        Cancellation cancellation
) {
    public record Contact(String fullName, String phone, String email) {}

    /**
     * id = mã phòng ("Phòng 101"), roomId = id phòng trong database.
     * reviewId / rating / reviewComment: đánh giá của phòng này trong đơn (null = chưa đánh giá),
     * dùng để mở sẵn nội dung cũ khi khách sửa đánh giá.
     */
    public record RoomLine(Integer detailId, String id, Integer roomId, String name, LocalDate checkIn,
                           LocalDate checkOut, Integer numberOfNight, BigDecimal pricePerNight, BigDecimal cost,
                           Integer reviewId, Integer rating, String reviewComment) {}

    public record ServiceLine(Integer serviceId, String serviceName, Integer quantity, BigDecimal unitPrice,
                              BigDecimal cost) {}

    public record FeeLine(Integer id, String typeName, BigDecimal amountOfFee, String note, Integer invoiceId) {}

    public record InvoiceLine(Integer id, String invoiceType, BigDecimal taxPercent, BigDecimal amount,
                              String paymentMethod, String note, String status, LocalDateTime createAt,
                              String payerBankName, String payerAccountLast4, String payerAccountHolder) {}

    public record Cancellation(LocalDateTime cancelledAt, String reason, String note, BigDecimal penaltyPercent,
                               BigDecimal penaltyAmount, BigDecimal paidAmount, BigDecimal refundAmount,
                               String refundStatus, LocalDateTime refundedAt) {}
}
