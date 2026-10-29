package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "Bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bookingID")
    private Integer id;

    @Column(name = "checkInTime")
    private LocalTime checkInTime;

    @Column(name = "checkOutTime")
    private LocalTime checkOutTime;

    @Column(name = "checkInDate", nullable = false)
    private LocalDate checkInDate;

    @Column(name = "checkOutDate", nullable = false)
    private LocalDate checkOutDate;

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

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @Column(name = "nameOfCustomer", length = 200)
    private String nameOfCustomer;

    @Column(name = "phoneOfCustomer", length = 30)
    private String phoneOfCustomer;

    @Column(name = "emailOfCustomer", length = 255)
    private String emailOfCustomer;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accountID", nullable = false, foreignKey = @ForeignKey(name = "FK_Bookings_Accounts"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
    private Account account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "voucherID", foreignKey = @ForeignKey(name = "FK_Bookings_Vouchers"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Voucher voucher;

    public Booking() {}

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

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public LocalTime getCheckInTime() { return checkInTime; }
    public void setCheckInTime(LocalTime checkInTime) { this.checkInTime = checkInTime; }

    public LocalTime getCheckOutTime() { return checkOutTime; }
    public void setCheckOutTime(LocalTime checkOutTime) { this.checkOutTime = checkOutTime; }

    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }

    public LocalDate getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; }

    public Integer getAmountOfRoom() { return amountOfRoom; }
    public void setAmountOfRoom(Integer amountOfRoom) { this.amountOfRoom = amountOfRoom; }

    public Integer getAmountOfPeople() { return amountOfPeople; }
    public void setAmountOfPeople(Integer amountOfPeople) { this.amountOfPeople = amountOfPeople; }

    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }

    public BigDecimal getTotalOfBooking() { return totalOfBooking; }
    public void setTotalOfBooking(BigDecimal totalOfBooking) { this.totalOfBooking = totalOfBooking; }

    public Boolean getIsModified() { return isModified; }
    public void setIsModified(Boolean isModified) { this.isModified = isModified; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNameOfCustomer() { return nameOfCustomer; }
    public void setNameOfCustomer(String nameOfCustomer) { this.nameOfCustomer = nameOfCustomer; }

    public String getPhoneOfCustomer() { return phoneOfCustomer; }
    public void setPhoneOfCustomer(String phoneOfCustomer) { this.phoneOfCustomer = phoneOfCustomer; }

    public String getEmailOfCustomer() { return emailOfCustomer; }
    public void setEmailOfCustomer(String emailOfCustomer) { this.emailOfCustomer = emailOfCustomer; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Account getAccount() { return account; }
    public void setAccount(Account account) { this.account = account; }

    public Voucher getVoucher() { return voucher; }
    public void setVoucher(Voucher voucher) { this.voucher = voucher; }
}
