package com.lubaki.payment.entity;

import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.payment.enums.InvoiceType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.lubaki.booking.entity.Booking;

@Entity
@Table(name = "Invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "invoiceID")
    private Integer id;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "invoiceType", length = 50)
    private InvoiceType invoiceType;

    @Column(name = "taxPercent", precision = 5, scale = 2)
    private BigDecimal taxPercent;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "paymentMethod", length = 50)
    private PaymentMethod paymentMethod;

    @Column(name = "note", columnDefinition = "LONGTEXT")
    private String note;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private InvoiceStatus status;

    @Column(name = "createAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createAt;


    @Column(name = "payerBankName", length = 100)
    private String payerBankName;

    @Column(name = "payerAccountLast4", length = 4, columnDefinition = "CHAR(4)")
    private String payerAccountLast4;

    @Column(name = "payerAccountHolder", length = 150)
    private String payerAccountHolder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", nullable = false, foreignKey = @ForeignKey(name = "FK_Invoices_Bookings"))
    @JsonIgnore
    private Booking booking;

    public Invoice() {}

    @PrePersist
    protected void onCreate() {
        if (createAt == null) {
            createAt = LocalDateTime.now();
        }
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public InvoiceType getInvoiceType() { return invoiceType; }
    public void setInvoiceType(InvoiceType invoiceType) { this.invoiceType = invoiceType; }

    public BigDecimal getTaxPercent() { return taxPercent; }
    public void setTaxPercent(BigDecimal taxPercent) { this.taxPercent = taxPercent; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public InvoiceStatus getStatus() { return status; }
    public void setStatus(InvoiceStatus status) { this.status = status; }

    public LocalDateTime getCreateAt() { return createAt; }
    public void setCreateAt(LocalDateTime createAt) { this.createAt = createAt; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }

    public String getPayerBankName() { return payerBankName; }
    public void setPayerBankName(String payerBankName) { this.payerBankName = payerBankName; }

    public String getPayerAccountLast4() { return payerAccountLast4; }
    public void setPayerAccountLast4(String payerAccountLast4) { this.payerAccountLast4 = payerAccountLast4; }

    public String getPayerAccountHolder() { return payerAccountHolder; }
    public void setPayerAccountHolder(String payerAccountHolder) { this.payerAccountHolder = payerAccountHolder; }
}
