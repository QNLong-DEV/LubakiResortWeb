package com.lubaki.repository;

import com.lubaki.dto.BookingDetailDTO;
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

    @Query(
            value = """

                    SELECT\s
    b.bookingID AS bookingID,
    b.status AS bookingStatus,
    COALESCE(i.status, 'Chưa thanh toán') AS paymentStatus,
    COALESCE(b.nameOfCustomer, CONCAT(a.lastName, ' ', a.firstName)) AS customerName,
    b.accountID AS customerID,
    COALESCE(b.emailOfCustomer, a.email) AS customerEmail,
    COALESCE(b.phoneOfCustomer, a.phone) AS customerPhone,
    r.roomNumber AS roomNumber,
    rt.typeName AS roomTypeName,
    (SELECT ri.imgUrl FROM RoomImages ri WHERE ri.roomID = r.roomID LIMIT 1) AS roomImageUrl,
    bd.numberOfNight AS numberOfNight,
    (SELECT MIN(d.checkInDate) FROM BookingDetails d WHERE d.bookingID = b.bookingID) AS checkInDate,
    (SELECT MAX(d.checkOutDate) FROM BookingDetails d WHERE d.bookingID = b.bookingID) AS checkOutDate,
    bd.pricePerNight AS pricePerNight,
    (bd.pricePerNight * bd.numberOfNight) AS roomTotalAmount,
    COALESCE((SELECT SUM(bs.quantity * bs.unitPrice) FROM BookingServices bs WHERE bs.bookingID = b.bookingID), 0) AS serviceTotalAmount,
    COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID), 0) AS extraFeeTotalAmount,
    b.discountAmount AS discountAmount,
    b.totalOfBooking AS totalOfBooking,
    b.createdAt AS createdAt
FROM Bookings b
LEFT JOIN Accounts a ON b.accountID = a.accountID
LEFT JOIN BookingDetails bd ON bd.bookingID = b.bookingID
LEFT JOIN Rooms r ON bd.roomID = r.roomID
LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
LEFT JOIN Invoices i ON b.bookingID = i.bookingID
WHERE b.bookingID = ?
LIMIT 1;

"""
,nativeQuery = true)
    BookingDetailDTO findByIdBookId(@Param("bookingID")Integer id);

}
