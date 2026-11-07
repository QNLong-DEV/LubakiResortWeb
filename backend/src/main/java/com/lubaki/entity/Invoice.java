package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "Invoices")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "invoiceID")
    private Integer id;

    @Column(name = "invoiceType", length = 50)
    private String invoiceType;

    @Column(name = "taxPercent", precision = 5, scale = 2)
    private BigDecimal taxPercent;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "paymentMethod", length = 50)
    private String paymentMethod;

    @Column(name = "note", columnDefinition = "LONGTEXT")
    private String note;

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @Column(name = "createAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", nullable = false, foreignKey = @ForeignKey(name = "FK_Invoices_Bookings"))
    @JsonIgnore
    private Booking booking;


    @PrePersist
    protected void onCreate() {
        if (createAt == null) {
            createAt = LocalDateTime.now();
        }
    }


}
