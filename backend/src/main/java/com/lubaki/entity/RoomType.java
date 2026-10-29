package com.lubaki.entity;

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

    public RoomType() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTypeName() { return typeName; }
    public void setTypeName(String typeName) { this.typeName = typeName; }

    public Integer getMaxCapacity() { return maxCapacity; }
    public void setMaxCapacity(Integer maxCapacity) { this.maxCapacity = maxCapacity; }

    public BigDecimal getBasePriceOfRoomType() { return basePriceOfRoomType; }
    public void setBasePriceOfRoomType(BigDecimal basePriceOfRoomType) { this.basePriceOfRoomType = basePriceOfRoomType; }
}
