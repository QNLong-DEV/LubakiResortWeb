package com.lubaki.room.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "ZoneAmenities")
public class ZoneAmenity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zoneAmenityID")
    private Integer id;

    @Column(name = "amenityName", nullable = false, length = 255)
    private String amenityName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zoneID", nullable = false, foreignKey = @ForeignKey(name = "FK_ZoneAmenities_Zones"))
    @JsonIgnore
    private Zone zone;

    public ZoneAmenity() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getAmenityName() { return amenityName; }
    public void setAmenityName(String amenityName) { this.amenityName = amenityName; }

    public Zone getZone() { return zone; }
    public void setZone(Zone zone) { this.zone = zone; }
}
