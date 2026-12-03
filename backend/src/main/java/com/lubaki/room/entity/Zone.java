package com.lubaki.room.entity;

import com.lubaki.room.enums.ZoneStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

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

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private ZoneStatus status = ZoneStatus.ACTIVE;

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

    public Zone() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getZoneName() { return zoneName; }
    public void setZoneName(String zoneName) { this.zoneName = zoneName; }

    public String getZoneDescription() { return zoneDescription; }
    public void setZoneDescription(String zoneDescription) { this.zoneDescription = zoneDescription; }

    public ZoneStatus getStatus() { return status; }
    public void setStatus(ZoneStatus status) { this.status = status; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }

    public String getServiceHours() { return serviceHours; }
    public void setServiceHours(String serviceHours) { this.serviceHours = serviceHours; }

    public String getCapacityInfo() { return capacityInfo; }
    public void setCapacityInfo(String capacityInfo) { this.capacityInfo = capacityInfo; }

    public String getGalleryCaption() { return galleryCaption; }
    public void setGalleryCaption(String galleryCaption) { this.galleryCaption = galleryCaption; }
}