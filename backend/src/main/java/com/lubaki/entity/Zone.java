package com.lubaki.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "Zones")
public class Zone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "zoneID")
    private Integer id;

    @Column(name = "zoneName", nullable = false, length = 150)
    private String zoneName;

    @Column(name = "zoneDescription", columnDefinition = "LONGTEXT")
    private String zoneDescription;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "ACTIVE";

    public Zone() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getZoneName() { return zoneName; }
    public void setZoneName(String zoneName) { this.zoneName = zoneName; }

    public String getZoneDescription() { return zoneDescription; }
    public void setZoneDescription(String zoneDescription) { this.zoneDescription = zoneDescription; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
