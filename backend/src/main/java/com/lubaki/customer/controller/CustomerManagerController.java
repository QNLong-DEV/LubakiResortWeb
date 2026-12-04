package com.lubaki.customer.controller;

import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.customer.dto.CreateCustomerRequest;
import com.lubaki.customer.dto.CustomerDTO;
import com.lubaki.customer.service.CustomerManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/customers")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "13. Manager - Customers", description = "Quản lý tài khoản khách hàng, lịch sử đặt phòng và khóa/mở tài khoản")
public class CustomerManagerController {

    private final CustomerManagerService customerManagerService;

    // 1. GET /api/manager/customers: Lấy danh sách toàn bộ khách hàng
    @GetMapping
    public List<CustomerDTO> getAll() {
        return customerManagerService.getAllCustomers();
    }

    // 2. GET /api/manager/customers/{id}: Lấy thông tin chi tiết một khách hàng
    @GetMapping("/{id}")
    public CustomerDTO getById(@PathVariable("id") Integer id) {
        return customerManagerService.getCustomerById(id);
    }

    // 3. GET /api/manager/customers/{id}/bookings: Lấy lịch sử đặt phòng của khách hàng
    @GetMapping("/{id}/bookings")
    public List<BookingDTO> getCustomerBookings(@PathVariable("id") Integer id) {
        return customerManagerService.getCustomerBookings(id);
    }

    // 4. PUT /api/manager/customers/{id}/status: Khóa hoặc mở khóa tài khoản khách hàng
    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> updateStatus(
            @PathVariable("id") Integer id,
            @RequestParam("status") AccountStatus status
    ) {
        customerManagerService.updateCustomerStatus(id, status);
        return ResponseEntity.ok(Map.of("message", "Cập nhật trạng thái khách hàng thành công"));
    }

    // 5. PUT /api/manager/customers/{id}: Cập nhật thông tin khách hàng
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(
            @PathVariable("id") Integer id,
            @RequestBody Account c
    ) {
        CustomerDTO updated = customerManagerService.updateCustomer(id, c);

        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "message", "Cập nhật thông tin khách hàng thành công",
                "customer", updated
        ));
    }

    // 6. POST /api/manager/customers: Tạo nhanh tài khoản khách hàng mới tại quầy
    @PostMapping
    public ResponseEntity<CustomerDTO> createCustomer(@Valid @RequestBody CreateCustomerRequest request) {
        CustomerDTO created = customerManagerService.createCustomer(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
