package com.lubaki.room.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(
    name = "Floors",
    uniqueConstraints = {
        @UniqueConstraint(name = "UQ_Floors_zone_floor", columnNames = {"zoneID", "floorNumber"})
    }
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Floor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "floorID")
    private Integer id;

    @Column(name = "floorNumber", nullable = false)
    private Integer floorNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zoneID", nullable = false, foreignKey = @ForeignKey(name = "FK_Floors_Zones"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @JsonIgnore
    private Zone zone;




}
