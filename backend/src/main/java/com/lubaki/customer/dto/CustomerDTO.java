package com.lubaki.customer.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public interface CustomerDTO {
    // 1. Thông tin cơ bản của tài khoản khách hàng
    Integer getAccountID();
    String getUserName();
    String getFirstName();
    String getLastName();
    String getCustomerName();
    String getPhone();
    String getEmail();
    LocalDate getDateBorn();
    String getGender();
    String getStatus();
    LocalDateTime getCreatedAt();

    // 2. Thống kê nghỉ dưỡng của khách tại resort
    Integer getTotalBookings();
    BigDecimal getTotalSpent();
}
