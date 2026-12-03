package com.lubaki.booking.dto;

import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.booking.enums.RefundStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record BookingCancellationResponse(
        Integer bookingId,
        String reason,
        String note,
        LocalDateTime cancelledAt,
        BigDecimal penaltyPercent,
        BigDecimal penaltyAmount,
        BigDecimal paidAmount,
        BigDecimal refundAmount,
        RefundStatus refundStatus
) {
    public static BookingCancellationResponse from(BookingCancellation cancellation) {
        return new BookingCancellationResponse(
                cancellation.getBooking().getId(),
                cancellation.getReason(),
                cancellation.getNote(),
                cancellation.getCancelledAt(),
                cancellation.getPenaltyPercent(),
                cancellation.getPenaltyAmount(),
                cancellation.getPaidAmount(),
                cancellation.getRefundAmount(),
                cancellation.getRefundStatus()
        );
    }
}
