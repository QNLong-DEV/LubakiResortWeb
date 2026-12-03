package com.lubaki.booking.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import com.lubaki.room.entity.Room;

@Entity
@Table(
    name = "BookingDetails",
    indexes = {
        @Index(name = "IX_BookingDetails_room_dates", columnList = "roomID, checkInDate, checkOutDate")
    }
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookingDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "detailID")
    private Integer id;

    @Column(name = "pricePerNight", nullable = false, precision = 12, scale = 2)
    private BigDecimal pricePerNight;

    @Column(name = "numberOfNight", nullable = false)
    private Integer numberOfNight;

    @Column(name = "checkInTime")
    private LocalTime checkInTime;

    @Column(name = "checkOutTime")
    private LocalTime checkOutTime;

    @Column(name = "checkInDate", nullable = false)
    private LocalDate checkInDate;

    @Column(name = "checkOutDate", nullable = false)
    private LocalDate checkOutDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roomID", nullable = false, foreignKey = @ForeignKey(name = "FK_BookingDetails_Rooms"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", nullable = false, foreignKey = @ForeignKey(name = "FK_BookingDetails_Bookings"))
    @JsonIgnore
    private Booking booking;

}
