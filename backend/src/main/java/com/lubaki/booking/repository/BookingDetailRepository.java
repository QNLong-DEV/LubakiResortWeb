package com.lubaki.booking.repository;

import org.springframework.data.jpa.repository.EntityGraph;

import java.time.LocalTime;
import java.util.List;
import com.lubaki.room.dto.StayRange;
import com.lubaki.booking.enums.BookingStatus;
import java.util.Collection;
import com.lubaki.booking.dto.BookingDetailDTO;
import com.lubaki.booking.entity.BookingDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;

@Repository
public interface BookingDetailRepository extends JpaRepository<BookingDetail, Integer> {

    // Trả phòng và nhận phòng cùng một ngày không bị tính là trùng lịch.
    // Chỉ đơn đang giữ phòng mới chặn (đơn hủy, bị từ chối, hết hạn, đã trả phòng thì không)
    @Query("""
            SELECT COUNT(d) > 0 FROM BookingDetail d
            WHERE d.room.id = :roomId
              AND d.booking.status IN (com.lubaki.booking.enums.BookingStatus.PENDING,
                                       com.lubaki.booking.enums.BookingStatus.CONFIRMED,
                                       com.lubaki.booking.enums.BookingStatus.CHECKED_IN)
              AND d.checkInDate < :checkOut
              AND d.checkOutDate > :checkIn
            """)
    boolean existsOverlap(@Param("roomId") Integer roomId,
                          @Param("checkIn") LocalDate checkIn,
                          @Param("checkOut") LocalDate checkOut);

    // QTG-03, QTH-01: kiểm tra phòng có khách đang ở (CHECKED_IN, kể cả quá hạn) hoặc đơn sắp tới (PENDING/CONFIRMED)
    @Query("""
            SELECT COUNT(d) > 0 FROM BookingDetail d
            WHERE d.room.id = :roomId
              AND (d.booking.status = com.lubaki.booking.enums.BookingStatus.CHECKED_IN
                   OR (d.booking.status IN (com.lubaki.booking.enums.BookingStatus.PENDING,
                                            com.lubaki.booking.enums.BookingStatus.CONFIRMED)
                       AND d.checkOutDate >= :today))
            """)
    boolean hasActiveOrUpcomingBookings(@Param("roomId") Integer roomId,
                                        @Param("today") LocalDate today);

    // UC38 (5.2): lấy danh sách mã đơn chưa hoàn tất để thông báo cho quản lý
    @Query("""
            SELECT DISTINCT d.booking.id FROM BookingDetail d
            WHERE d.room.id = :roomId
              AND (d.booking.status = com.lubaki.booking.enums.BookingStatus.CHECKED_IN
                   OR (d.booking.status IN (com.lubaki.booking.enums.BookingStatus.PENDING,
                                            com.lubaki.booking.enums.BookingStatus.CONFIRMED)
                       AND d.checkOutDate >= :today))
            ORDER BY d.booking.id
            """)
    List<Integer> findActiveOrUpcomingBookingIds(@Param("roomId") Integer roomId,
                                                 @Param("today") LocalDate today);

    // UC13: xóa các dòng phòng cũ trước khi lưu danh sách phòng mới của đơn
    @Modifying
    @Query("DELETE FROM BookingDetail d WHERE d.booking.id = :bookingId")
    int deleteByBookingId(@Param("bookingId") Integer bookingId);

    // Giống existsOverlap nhưng bỏ qua một đơn: khi khách cập nhật đơn (UC13),
    // lịch cũ của chính đơn đó không được tính là trùng
    @Query("""
            SELECT COUNT(d) > 0 FROM BookingDetail d
            WHERE d.room.id = :roomId
              AND d.booking.id <> :excludeBookingId
              AND d.booking.status IN (com.lubaki.booking.enums.BookingStatus.PENDING,
                                       com.lubaki.booking.enums.BookingStatus.CONFIRMED,
                                       com.lubaki.booking.enums.BookingStatus.CHECKED_IN)
              AND d.checkInDate < :checkOut
              AND d.checkOutDate > :checkIn
            """)
    boolean existsOverlapExcludingBooking(@Param("roomId") Integer roomId,
                                          @Param("checkIn") LocalDate checkIn,
                                          @Param("checkOut") LocalDate checkOut,
                                          @Param("excludeBookingId") Integer excludeBookingId);

    // Các khoảng ngày còn giữ phòng tính từ fromDate (checkOut sau fromDate)
    @Query("""
            SELECT new com.lubaki.room.dto.StayRange(d.checkInDate, d.checkOutDate) FROM BookingDetail d
            WHERE d.room.id = :roomId
              AND d.booking.status IN :statuses
              AND d.checkOutDate > :fromDate
            ORDER BY d.checkInDate
            """)
    List<StayRange> findHoldingStays(@Param("roomId") Integer roomId,
                                     @Param("statuses") Collection<BookingStatus> statuses,
                                     @Param("fromDate") LocalDate fromDate);

    // Các phòng đã bị giữ trong khoảng [checkIn, checkOut)
    @Query("""
            SELECT DISTINCT d.room.id FROM BookingDetail d
            WHERE d.booking.status IN :statuses
              AND d.checkInDate < :checkOut
              AND d.checkOutDate > :checkIn
            """)
    List<Integer> findHeldRoomIds(@Param("checkIn") LocalDate checkIn,
                                  @Param("checkOut") LocalDate checkOut,
                                  @Param("statuses") Collection<BookingStatus> statuses);

    @Query(
            value = """

                    SELECT\s
    b.bookingID AS bookingID,
    b.status AS bookingStatus,
    COALESCE((SELECT i.status FROM Invoices i WHERE i.bookingID = b.bookingID AND i.invoiceType = 'BOOKING' ORDER BY i.invoiceID LIMIT 1), 'Chưa thanh toán') AS paymentStatus,
    COALESCE(b.nameOfCustomer, CONCAT(a.lastName, ' ', a.firstName)) AS customerName,
    b.accountID AS customerID,
    COALESCE(b.emailOfCustomer, a.email) AS customerEmail,
    COALESCE(b.phoneOfCustomer, a.phone) AS customerPhone,
    (SELECT GROUP_CONCAT(r2.roomNumber ORDER BY r2.roomNumber SEPARATOR ', ')
     FROM BookingDetails d2 JOIN Rooms r2 ON d2.roomID = r2.roomID
     WHERE d2.bookingID = b.bookingID) AS roomNumber,
    (SELECT GROUP_CONCAT(DISTINCT rt2.typeName ORDER BY rt2.typeName SEPARATOR ', ')
     FROM BookingDetails d2 JOIN Rooms r2 ON d2.roomID = r2.roomID JOIN RoomTypes rt2 ON r2.roomTypeID = rt2.roomTypeID
     WHERE d2.bookingID = b.bookingID) AS roomTypeName,
    (SELECT ri.imgUrl FROM RoomImages ri WHERE ri.roomID = r.roomID LIMIT 1) AS roomImageUrl,
    bd.numberOfNight AS numberOfNight,
    (SELECT MIN(d.checkInDate) FROM BookingDetails d WHERE d.bookingID = b.bookingID) AS checkInDate,
    (SELECT MAX(d.checkOutDate) FROM BookingDetails d WHERE d.bookingID = b.bookingID) AS checkOutDate,
    bd.checkInTime AS checkInTime,
    bd.checkOutTime AS checkOutTime,
    COALESCE((SELECT SUM(d2.pricePerNight) FROM BookingDetails d2 WHERE d2.bookingID = b.bookingID), bd.pricePerNight) AS pricePerNight,
    COALESCE((SELECT SUM(d2.pricePerNight * d2.numberOfNight) FROM BookingDetails d2 WHERE d2.bookingID = b.bookingID), 0) AS roomTotalAmount,
    COALESCE((SELECT SUM(bs.quantity * bs.unitPrice) FROM BookingServices bs WHERE bs.bookingID = b.bookingID), 0) AS serviceTotalAmount,
    COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID), 0) AS extraFeeTotalAmount,
    b.discountAmount AS discountAmount,
    b.totalOfBooking AS totalOfBooking,
    COALESCE((SELECT ROUND(SUM(i.amount * i.taxPercent / (100 + i.taxPercent)), 0) FROM Invoices i WHERE i.bookingID = b.bookingID AND i.taxPercent > 0), 0) AS taxAmount,
    COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID AND ef.invoiceID IS NULL), 0) AS uninvoicedExtraFeeAmount,
    COALESCE((SELECT SUM(i.amount) FROM Invoices i WHERE i.bookingID = b.bookingID), 0)
        + COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID AND ef.invoiceID IS NULL), 0) AS grandTotalAmount,
    COALESCE((SELECT SUM(i.amount) FROM Invoices i WHERE i.bookingID = b.bookingID AND i.status = 'PAID'), 0) AS paidAmount,
    b.createdAt AS createdAt
FROM Bookings b
LEFT JOIN Accounts a ON b.accountID = a.accountID
LEFT JOIN BookingDetails bd ON bd.bookingID = b.bookingID
LEFT JOIN Rooms r ON bd.roomID = r.roomID
LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
WHERE b.bookingID = ?
LIMIT 1;

"""
,nativeQuery = true)
    BookingDetailDTO findByIdBookId(@Param("bookingID")Integer id);


    @EntityGraph(attributePaths = "room")
    List<BookingDetail> findByBooking_IdInOrderByIdAsc(Collection<Integer> bookingIds);

    @Modifying
    @Query(value = "UPDATE BookingDetails b\n" +
            "SET b.checkInDate = :checkInDate,\n" +
            "    b.checkInTime = :checkInTime,\n" +
            "    b.checkOutDate = :checkOutDate,\n" +
            "    b.checkOutTime = :checkOutTime,\n" +
            "    b.numberOfNight = GREATEST(DATEDIFF(:checkOutDate, :checkInDate), 1)\n" +
            "WHERE b.bookingID = :bookingId",nativeQuery = true)
    int updateCheckInCheckOutTime(@Param("checkInDate")LocalDate checkInDate, @Param("checkInTime") LocalTime checkInTime, @Param("checkOutDate")LocalDate checkOutDate, @Param("checkOutTime")LocalTime checkOutTime, @Param("bookingId")Integer bookingId);

    @Query("SELECT bd FROM BookingDetail bd JOIN FETCH bd.booking " +
           "WHERE bd.room.id = :roomId AND bd.checkOutDate = :targetDate " +
           "AND bd.id <> :excludeDetailId AND bd.booking.status IN :statuses")
    List<BookingDetail> findSameDayDepartures(@Param("roomId") Integer roomId,
                                              @Param("targetDate") LocalDate targetDate,
                                              @Param("excludeDetailId") Integer excludeDetailId,
                                              @Param("statuses") Collection<BookingStatus> statuses);

    @Query("SELECT bd FROM BookingDetail bd JOIN FETCH bd.booking " +
           "WHERE bd.room.id = :roomId AND bd.checkInDate = :targetDate " +
           "AND bd.id <> :excludeDetailId AND bd.booking.status IN :statuses")
    List<BookingDetail> findSameDayArrivals(@Param("roomId") Integer roomId,
                                            @Param("targetDate") LocalDate targetDate,
                                            @Param("excludeDetailId") Integer excludeDetailId,
                                            @Param("statuses") Collection<BookingStatus> statuses);

}
