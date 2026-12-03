package com.lubaki.service.manager;

import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.CreateCustomerRequest;
import com.lubaki.dto.CustomerDTO;
import com.lubaki.entity.Account;
import com.lubaki.enums.AccountStatus;

import java.util.List;

public interface CustomerManagerService {
    // 1. Lấy danh sách tất cả khách hàng
    List<CustomerDTO> getAllCustomers();

    // 2. Lấy chi tiết 1 khách hàng theo ID
    CustomerDTO getCustomerById(Integer id);

    // 3. Lấy lịch sử đặt phòng của khách hàng
    List<BookingDTO> getCustomerBookings(Integer customerId);

    // 4. Cập nhật trạng thái (ACTIVE / LOCKED)
    void updateCustomerStatus(Integer id, AccountStatus status);

    // 5. Cập nhật thông tin khách hàng
    CustomerDTO updateCustomer(Integer id, Account c);

    // 6. Tạo nhanh tài khoản khách hàng mới tại quầy
    CustomerDTO createCustomer(CreateCustomerRequest request);
}
