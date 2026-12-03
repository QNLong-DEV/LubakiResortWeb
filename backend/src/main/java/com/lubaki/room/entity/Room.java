package com.lubaki.room.entity;

import com.lubaki.room.enums.RoomStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;

@Entity
@Table(
        name = "Rooms",
        uniqueConstraints = {
                @UniqueConstraint(name = "UQ_Rooms_roomNumber", columnNames = {"roomNumber"})
        }
)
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

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private RoomStatus status = RoomStatus.ACTIVE;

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

    public Room() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getRoomName() { return roomName; }
    public void setRoomName(String roomName) { this.roomName = roomName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getBasePrice() { return basePrice; }
    public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }

    public RoomStatus getStatus() { return status; }
    public void setStatus(RoomStatus status) { this.status = status; }

    @JsonIgnore
    public Floor getFloor() { return floor; }
    public void setFloor(Floor floor) { this.floor = floor; }

    @JsonIgnore
    public RoomType getRoomType() { return roomType; }
    public void setRoomType(RoomType roomType) { this.roomType = roomType; }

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

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}