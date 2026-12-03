package com.lubaki.room.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ZoneImgs")
@Data
@AllArgsConstructor
@NoArgsConstructor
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


}
