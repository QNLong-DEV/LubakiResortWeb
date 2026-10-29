package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "RoomImages")
public class RoomImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "imageID")
    private Integer id;

    @Column(name = "imgUrl", nullable = false, length = 1000)
    private String imgUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roomID", nullable = false, foreignKey = @ForeignKey(name = "FK_RoomImages_Rooms"))
    @JsonIgnore
    private Room room;

    public RoomImage() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getImgUrl() { return imgUrl; }
    public void setImgUrl(String imgUrl) { this.imgUrl = imgUrl; }

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }
}
