package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "ZoneImgs")
public class ZoneImg {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zoneImgID")
    private Integer id;

    @Column(name = "imgUrl", nullable = false, length = 1000)
    private String imgUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zoneID", nullable = false, foreignKey = @ForeignKey(name = "FK_ZoneImgs_Zones"))
    @JsonIgnore
    private Zone zone;

    public ZoneImg() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getImgUrl() { return imgUrl; }
    public void setImgUrl(String imgUrl) { this.imgUrl = imgUrl; }

    public Zone getZone() { return zone; }
    public void setZone(Zone zone) { this.zone = zone; }
}
