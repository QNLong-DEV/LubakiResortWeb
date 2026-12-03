package com.lubaki.booking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public interface BookingDetailDTO {
    Integer getBookingID();
    String getBookingStatus();
    String getPaymentStatus();

    // Khách hàng
    String getCustomerName();
    Integer getCustomerID();
    String getCustomerEmail();
    String getCustomerPhone();

    // Lưu trú
    String getRoomNumber();
    String getRoomTypeName();
    String getRoomImageUrl();
    Integer getNumberOfNight();
    LocalDate getCheckInDate();
    LocalDate getCheckOutDate();
    LocalTime getCheckInTime();
    LocalTime getCheckOutTime();
    BigDecimal getPricePerNight();

        // Tiền tệ
    BigDecimal getRoomTotalAmount();
    BigDecimal getServiceTotalAmount();
    BigDecimal getExtraFeeTotalAmount(); // Phí phát sinh
    BigDecimal getDiscountAmount();
    BigDecimal getTotalOfBooking();          // Giá trị đơn chưa thuế (gồm phụ thu)
    BigDecimal getTaxAmount();               // Thuế trên hóa đơn đặt phòng
    BigDecimal getUninvoicedExtraFeeAmount(); // Phụ thu chưa lập hóa đơn (thu khi trả phòng)
    BigDecimal getGrandTotalAmount();        // Tổng khách phải trả
    BigDecimal getPaidAmount();              // Tổng các hóa đơn đã thanh toán

    // Thời gian
    LocalDateTime getCreatedAt();
}
