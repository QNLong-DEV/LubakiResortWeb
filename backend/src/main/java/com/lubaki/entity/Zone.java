package com.lubaki.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "RoomTypes")
@Data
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


}