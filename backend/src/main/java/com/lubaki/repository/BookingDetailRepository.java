package com.lubaki.repository;

import com.lubaki.entity.BookingDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;

@Repository
public interface BookingDetailRepository extends JpaRepository<BookingDetail, Integer> {

    // Trả phòng và nhận phòng cùng một ngày không bị tính là trùng lịch
    @Query("""
            SELECT COUNT(d) > 0 FROM BookingDetail d
            WHERE d.room.id = :roomId
              AND d.booking.status <> 'CANCELLED'
              AND d.checkInDate < :checkOut
              AND d.checkOutDate > :checkIn
            """)
    boolean existsOverlap(@Param("roomId") Integer roomId,
                          @Param("checkIn") LocalDate checkIn,
                          @Param("checkOut") LocalDate checkOut);
}
