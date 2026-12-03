package com.lubaki.booking.dto;

import com.lubaki.booking.enums.RefundStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Bảng tính xem trước phí hủy và số tiền hoàn lại theo quy tắc QTD-01 (UC16). */
public record CancellationQuoteResponse(
        Integer bookingId,
        LocalDate checkInDate,
        long daysBeforeCheckIn,
        String tierId,
        String paymentState,
        BigDecimal orderTotal,
        BigDecimal paidAmount,
        BigDecimal penaltyPercent,
        BigDecimal penaltyAmount,
        BigDecimal refundAmount,
        RefundStatus refundStatus,
        String refundProcessingTime,
        String payerBankName,
        String payerAccountLast4,
        String payerAccountHolder
) {}
