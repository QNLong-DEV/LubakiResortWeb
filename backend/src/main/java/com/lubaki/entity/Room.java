package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(
    name = "Rooms",
    uniqueConstraints = {
        @UniqueConstraint(name = "UQ_Rooms_roomNumber", columnNames = {"roomNumber"})
    }
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "roomID")
    private Integer id;

    @Column(name = "roomNumber", nullable = false, length = 20, unique = true)
    private String roomNumber;

    @Column(name = "roomName", length = 150)
    private String roomName;

    @Column(name = "description", columnDefinition = "LONGTEXT")
    private String description;

    @Column(name = "basePrice", nullable = false, precision = 12, scale = 2)
    private BigDecimal basePrice;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "AVAILABLE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "floorID", nullable = false, foreignKey = @ForeignKey(name = "FK_Rooms_Floors"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Floor floor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roomTypeID", nullable = false, foreignKey = @ForeignKey(name = "FK_Rooms_RoomTypes"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private RoomType roomType;

    @Transient
    @JsonProperty("imageUrl")
    private String imageUrl;



    @JsonProperty("roomTypeName")
    public String getRoomTypeName() {
        return roomType != null ? roomType.getTypeName() : null;
    }

    @JsonProperty("floorId")
    public Integer getFloorId() {
        return floor != null ? floor.getId() : null;
    }

    @JsonProperty("floorId")
    public void setFloorId(Integer floorId) {
        if (floorId != null) {
            Floor f = new Floor();
            f.setId(floorId);
            this.floor = f;
        }
    }

    @JsonProperty("roomTypeId")
    public Integer getRoomTypeId() {
        return roomType != null ? roomType.getId() : null;
    }

    @JsonProperty("roomTypeId")
    public void setRoomTypeId(Integer roomTypeId) {
        if (roomTypeId != null) {
            RoomType rt = new RoomType();
            rt.setId(roomTypeId);
            this.roomType = rt;
        }
    }
}
