package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "PromotionalProgramImages")
public class PromotionalProgramImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "promotionalProgramImgID")
    private Integer id;

    @Column(name = "imgUrl", nullable = false, length = 1000)
    private String imgUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "voucherID", nullable = false, foreignKey = @ForeignKey(name = "FK_PromotionalProgramImages_Vouchers"))
    @JsonIgnore
    private Voucher voucher;

    public PromotionalProgramImage() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getImgUrl() { return imgUrl; }
    public void setImgUrl(String imgUrl) { this.imgUrl = imgUrl; }

    public Voucher getVoucher() { return voucher; }
    public void setVoucher(Voucher voucher) { this.voucher = voucher; }
}
