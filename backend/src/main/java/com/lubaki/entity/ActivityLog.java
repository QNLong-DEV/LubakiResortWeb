package com.lubaki.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "ActivityLogs")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "action", nullable = false, length = 150)
    private String action; // Ví dụ: Cập nhật phòng, Tạo voucher, Xác nhận đặt phòng...

    @Column(name = "target", length = 150)
    private String target; // Ví dụ: Phòng A101, Voucher SUMMER20, Đơn #1...

    @Column(name = "description", columnDefinition = "TEXT")
    private String description; // Chi tiết thao tác

    @Column(name = "performedBy", nullable = false, length = 100)
        private String performedBy = "Quản lý hệ thống"; // Người thực hiện

    @Column(name = "status", nullable = false, length = 30)
    private String status = "SUCCESS"; // SUCCESS hoặc FAILED

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}