package com.lubaki.booking.dto;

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
    // Giá trị đơn chưa thuế: phòng + dịch vụ - giảm giá + phụ thu
    BigDecimal getTotalOfBooking();
    // Tổng khách phải trả: mọi hóa đơn (đã có thuế) + phụ thu chưa lập hóa đơn
    BigDecimal getGrandTotalAmount();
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
