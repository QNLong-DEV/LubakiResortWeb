package com.lubaki.review.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.BookingDetail;

@Entity
@Table(
    name = "Reviews",
    // Mỗi phòng trong một đơn (BookingDetails) chỉ được đánh giá một lần
    uniqueConstraints = @UniqueConstraint(name = "UQ_Reviews_bookingDetail", columnNames = {"bookingDetailID"})
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "reviewID")
    private Integer id;

    @Column(name = "rating", nullable = false)
    private Integer rating;

    @Column(name = "comment", columnDefinition = "LONGTEXT")
    private String comment;

    @Column(name = "createAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createAt;

    /** Lần sửa gần nhất; null = chưa từng sửa (giao diện hiện nhãn "Đã chỉnh sửa" khi có giá trị) */
    @Column(name = "updatedAt")
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accountID", nullable = false, foreignKey = @ForeignKey(name = "FK_Reviews_Accounts"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
    private Account account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingDetailID", nullable = false, foreignKey = @ForeignKey(name = "FK_Reviews_BookingDetails"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private BookingDetail bookingDetail;



    @PrePersist
    protected void onCreate() {
        if (createAt == null) {
            createAt = LocalDateTime.now();
        }
    }


}
