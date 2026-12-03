package com.lubaki.fee.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import com.lubaki.booking.entity.Booking;
import com.lubaki.payment.entity.Invoice;

@Entity
@Table(name = "ExtraFees")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ExtraFee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "feeID")
    private Integer id;

    @Column(name = "amountOfFee", nullable = false, precision = 12, scale = 2)
    private BigDecimal amountOfFee;

    @Column(name = "note", columnDefinition = "LONGTEXT")
    private String note;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "typeOfFeeID", nullable = false, foreignKey = @ForeignKey(name = "FK_ExtraFees_TypeOfFees"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private TypeOfFee typeOfFee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", nullable = false, foreignKey = @ForeignKey(name = "FK_ExtraFees_Bookings"))
    @JsonIgnore
    private Booking booking;

    // Hóa đơn phụ thu chứa khoản phí này; null = chưa lập hóa đơn (sẽ gom khi khách trả phòng)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invoiceID", foreignKey = @ForeignKey(name = "FK_ExtraFees_Invoices"))
    @JsonIgnore
    private Invoice invoice;


}
