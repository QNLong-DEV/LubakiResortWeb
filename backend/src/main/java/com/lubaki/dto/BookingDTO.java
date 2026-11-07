package com.lubaki.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public interface BookingDTO {
    Integer getBookingID();
    LocalTime getCheckInTime();
    LocalTime getCheckOutTime();
    LocalDate getCheckInDate();
    LocalDate getCheckOutDate();
    Integer getAmountOfRoom();
    Integer getAmountOfPeople();
    BigDecimal getDiscountAmount();
    BigDecimal getTotalOfBooking();
    Boolean getIsModified();
    String getStatus();
    String getNameOfCustomer();
    String getPhoneOfCustomer();
    String getEmailOfCustomer();
    LocalDateTime getCreatedAt();
    Integer getAccountID();
    Integer getVoucherID();
    String getRoomNumber();
    String getRoomTypeName();
}
