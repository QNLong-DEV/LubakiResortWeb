package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "BookingDetails")
public class BookingDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "detailID")
    private Integer id;

    @Column(name = "pricePerNight", nullable = false, precision = 12, scale = 2)
    private BigDecimal pricePerNight;

    @Column(name = "numberOfNight", nullable = false)
    private Integer numberOfNight;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roomID", nullable = false, foreignKey = @ForeignKey(name = "FK_BookingDetails_Rooms"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", nullable = false, foreignKey = @ForeignKey(name = "FK_BookingDetails_Bookings"))
    @JsonIgnore
    private Booking booking;

    public BookingDetail() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public BigDecimal getPricePerNight() { return pricePerNight; }
    public void setPricePerNight(BigDecimal pricePerNight) { this.pricePerNight = pricePerNight; }

    public Integer getNumberOfNight() { return numberOfNight; }
    public void setNumberOfNight(Integer numberOfNight) { this.numberOfNight = numberOfNight; }

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }
}
