package com.lubaki.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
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
    BigDecimal getPricePerNight();

        // Tiền tệ
    BigDecimal getRoomTotalAmount();
    BigDecimal getServiceTotalAmount();
    BigDecimal getExtraFeeTotalAmount(); // Phí phát sinh
    BigDecimal getDiscountAmount();
    BigDecimal getTotalOfBooking();

    // Thời gian
    LocalDateTime getCreatedAt();
}
