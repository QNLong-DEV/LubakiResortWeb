package com.lubaki.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "Zones")
@Data
@AllArgsConstructor
@NoArgsConstructor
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

    @Column(name = "badge", length = 100)
    private String badge;

    @Column(name = "subtitle", length = 255)
    private String subtitle;

    @Column(name = "serviceHours", length = 100)
    private String serviceHours;

    @Column(name = "capacityInfo", length = 100)
    private String capacityInfo;

    @Column(name = "galleryCaption", length = 150)
    private String galleryCaption;
}
