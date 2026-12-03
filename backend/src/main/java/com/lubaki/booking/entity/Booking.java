package com.lubaki.booking.entity;

import com.lubaki.booking.enums.BookingStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.lubaki.account.entity.Account;
import com.lubaki.voucher.entity.Voucher;

@Entity
@Table(name = "Bookings")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bookingID")
    private Integer id;

    @Column(name = "amountOfRoom", nullable = false)
    private Integer amountOfRoom;

    @Column(name = "amountOfPeople", nullable = false)
    private Integer amountOfPeople;

    @Column(name = "discountAmount", nullable = false, precision = 12, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(name = "totalOfBooking", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalOfBooking;

    @Column(name = "isModified", nullable = false)
    private Boolean isModified = false;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private BookingStatus status;

    @Column(name = "nameOfCustomer", length = 200)
    private String nameOfCustomer;

    @Column(name = "phoneOfCustomer", length = 30)
    private String phoneOfCustomer;

    @Column(name = "emailOfCustomer", length = 255)
    private String emailOfCustomer;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * UC18: lúc bắt đầu giữ phòng lần gần nhất. null = tính từ createdAt (đơn chưa thanh toán lại lần nào).
     * Thanh toán lại đơn hết hạn đặt cột này = now, nên ngày đặt (createdAt) khách thấy không đổi.
     */
    @Column(name = "holdStartedAt")
    private LocalDateTime holdStartedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accountID", nullable = false, foreignKey = @ForeignKey(name = "FK_Bookings_Accounts"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
//    @JsonIgnore
    private Account account;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "voucherID", foreignKey = @ForeignKey(name = "FK_Bookings_Vouchers"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Voucher voucher;
    /** Mốc bắt đầu giữ phòng 15 phút (QTC-01): lần thanh toán lại gần nhất, nếu chưa có thì lúc tạo đơn */
    public LocalDateTime holdStart() {
        return holdStartedAt != null ? holdStartedAt : createdAt;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (discountAmount == null) {
            discountAmount = BigDecimal.ZERO;
        }
        if (isModified == null) {
            isModified = false;
        }
    }

}
