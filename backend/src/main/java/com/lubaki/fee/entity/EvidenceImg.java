package com.lubaki.fee.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "EvidenceImgs")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class EvidenceImg {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "evidenceID")
    private Integer id;

    @Column(name = "imgUrl", nullable = false, length = 1000)
    private String imgUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feeID", nullable = false, foreignKey = @ForeignKey(name = "FK_EvidenceImgs_ExtraFees"))
    @JsonIgnore
    private ExtraFee extraFee;


}
