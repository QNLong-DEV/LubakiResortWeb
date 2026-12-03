package com.lubaki.room.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.lubaki.voucher.entity.Voucher;

@Entity
@Table(name = "PromotionalProgramImages")
@Data
@AllArgsConstructor
@NoArgsConstructor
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


}
