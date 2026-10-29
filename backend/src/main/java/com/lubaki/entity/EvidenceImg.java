package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "EvidenceImgs")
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

    public EvidenceImg() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getImgUrl() { return imgUrl; }
    public void setImgUrl(String imgUrl) { this.imgUrl = imgUrl; }

    public ExtraFee getExtraFee() { return extraFee; }
    public void setExtraFee(ExtraFee extraFee) { this.extraFee = extraFee; }
}
