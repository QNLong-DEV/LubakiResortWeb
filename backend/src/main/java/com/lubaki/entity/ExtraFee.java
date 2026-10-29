package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "ExtraFees")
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

    public ExtraFee() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public BigDecimal getAmountOfFee() { return amountOfFee; }
    public void setAmountOfFee(BigDecimal amountOfFee) { this.amountOfFee = amountOfFee; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public TypeOfFee getTypeOfFee() { return typeOfFee; }
    public void setTypeOfFee(TypeOfFee typeOfFee) { this.typeOfFee = typeOfFee; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }
}
