package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(
    name = "Floors",
    uniqueConstraints = {
        @UniqueConstraint(name = "UQ_Floors_zone_floor", columnNames = {"zoneID", "floorNumber"})
    }
)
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

    public Floor() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    @JsonIgnore
    public Zone getZone() { return zone; }
    public void setZone(Zone zone) { this.zone = zone; }
}
