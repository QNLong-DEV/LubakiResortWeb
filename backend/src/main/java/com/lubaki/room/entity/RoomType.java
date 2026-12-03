package com.lubaki.room.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "RoomTypes")
public class RoomType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "roomTypeID")
    private Integer id;

    @Column(name = "typeName", nullable = false, length = 100)
    private String typeName;

    @Column(name = "maxCapacity", nullable = false)
    private Integer maxCapacity;

    @Column(name = "basePriceOfRoomType", nullable = false, precision = 12, scale = 2)
    private BigDecimal basePriceOfRoomType;

    @Column(name = "areaM2")
    private Integer areaM2;

    @Column(name = "bedInfo", length = 150)
    private String bedInfo;

    public RoomType() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTypeName() { return typeName; }
    public void setTypeName(String typeName) { this.typeName = typeName; }

    public Integer getMaxCapacity() { return maxCapacity; }
    public void setMaxCapacity(Integer maxCapacity) { this.maxCapacity = maxCapacity; }

    public BigDecimal getBasePriceOfRoomType() { return basePriceOfRoomType; }
    public void setBasePriceOfRoomType(BigDecimal basePriceOfRoomType) { this.basePriceOfRoomType = basePriceOfRoomType; }

    public Integer getAreaM2() { return areaM2; }
    public void setAreaM2(Integer areaM2) { this.areaM2 = areaM2; }

    public String getBedInfo() { return bedInfo; }
    public void setBedInfo(String bedInfo) { this.bedInfo = bedInfo; }
}