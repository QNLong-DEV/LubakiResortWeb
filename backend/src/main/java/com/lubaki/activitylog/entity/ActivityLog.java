package com.lubaki.activitylog.entity;

import com.lubaki.activitylog.enums.ActivityLogStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

/**
 * Nhật ký thao tác của nhân viên quản lý (tài liệu mục 2.3.2).
 * Chỉ backend ghi log qua ActivityLogManagerService.record(...); không có API thêm / sửa / xóa log.
 * @Immutable: Hibernate không cập nhật bản ghi log sau khi đã ghi.
 */
@Entity
@Immutable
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
    private String performedBy = "Quản lý hệ thống"; // Tên người thực hiện

    // ID tài khoản người thực hiện. Hiện để trống vì backend chưa có phiên đăng nhập (chờ hạng mục K1)
    @Column(name = "performerId")
    private Integer performerId;

    // Dữ liệu trước và sau khi thay đổi (null khi thêm mới / không có dữ liệu sau)
    @Column(name = "beforeData", columnDefinition = "TEXT")
    private String beforeData;

    @Column(name = "afterData", columnDefinition = "TEXT")
    private String afterData;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private ActivityLogStatus status = ActivityLogStatus.SUCCESS;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}