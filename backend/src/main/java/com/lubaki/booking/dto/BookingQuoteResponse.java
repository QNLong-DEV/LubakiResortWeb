package com.lubaki.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record BookingQuoteResponse(
        List<RoomLine> rooms,
        List<ServiceLine> services,
        BigDecimal roomTotal,
        BigDecimal serviceTotal,
        BigDecimal subtotal,
        String voucherCode,
        String voucherError,
        BigDecimal discountAmount,
        BigDecimal taxPercent,
        BigDecimal taxAmount,
        BigDecimal total,
        boolean payable
) {

    // problem khác null nghĩa là phòng này không đặt được và không được tính tiền
    public record RoomLine(
            Integer roomId,
            String roomNumber,
            String roomName,
            LocalDate checkInDate,
            LocalDate checkOutDate,
            long numberOfNight,
            BigDecimal pricePerNight,
            BigDecimal cost,
            String problem
    ) {}

    public record ServiceLine(
            Integer serviceId,
            String serviceName,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal cost
    ) {}
}
