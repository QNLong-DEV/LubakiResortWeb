package com.lubaki.repository;

import com.lubaki.dto.BookingDTO;
import com.lubaki.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Integer> {

    @Query(value = """
        SELECT 
            b.bookingID AS bookingID,
            b.checkInTime AS checkInTime,
            b.checkOutTime AS checkOutTime,
            COALESCE(NULLIF(bd.checkInDate, '0000-00-00'), b.checkInDate) AS checkInDate,
            COALESCE(NULLIF(bd.checkOutDate, '0000-00-00'), b.checkOutDate) AS checkOutDate,
            b.amountOfRoom AS amountOfRoom,
            b.amountOfPeople AS amountOfPeople,
            b.discountAmount AS discountAmount,
            b.totalOfBooking AS totalOfBooking,
            b.isModified AS isModified,
            b.status AS status,
            b.nameOfCustomer AS nameOfCustomer,
            b.phoneOfCustomer AS phoneOfCustomer,
            b.emailOfCustomer AS emailOfCustomer,
            b.createdAt AS createdAt,
            b.accountID AS accountID,
            b.voucherID AS voucherID,
            r.roomNumber AS roomNumber,
            rt.typeName AS roomTypeName
        FROM Bookings b
        LEFT JOIN BookingDetails bd ON bd.bookingID = b.bookingID
        LEFT JOIN Rooms r ON bd.roomID = r.roomID
        LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
        GROUP BY b.bookingID
        ORDER BY b.bookingID DESC
        """, nativeQuery = true)
    List<BookingDTO> getAll();

    @Query(value = """
        SELECT 
            b.bookingID AS bookingID,
            b.checkInTime AS checkInTime,
            b.checkOutTime AS checkOutTime,
            COALESCE(NULLIF(bd.checkInDate, '0000-00-00'), b.checkInDate) AS checkInDate,
            COALESCE(NULLIF(bd.checkOutDate, '0000-00-00'), b.checkOutDate) AS checkOutDate,
            b.amountOfRoom AS amountOfRoom,
            b.amountOfPeople AS amountOfPeople,
            b.discountAmount AS discountAmount,
            b.totalOfBooking AS totalOfBooking,
            b.isModified AS isModified,
            b.status AS status,
            b.nameOfCustomer AS nameOfCustomer,
            b.phoneOfCustomer AS phoneOfCustomer,
            b.emailOfCustomer AS emailOfCustomer,
            b.createdAt AS createdAt,
            b.accountID AS accountID,
            b.voucherID AS voucherID,
            r.roomNumber AS roomNumber,
            rt.typeName AS roomTypeName
        FROM Bookings b
        LEFT JOIN BookingDetails bd ON bd.bookingID = b.bookingID
        LEFT JOIN Rooms r ON bd.roomID = r.roomID
        LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
        WHERE b.accountID = :accountId
        GROUP BY b.bookingID
        ORDER BY b.bookingID DESC
        """, nativeQuery = true)
    List<BookingDTO> findBookingsByAccountId(@Param("accountId") Integer accountId);

    @Modifying
    @Transactional
    @Query(value = """
        UPDATE Bookings SET status = :status WHERE bookingID = :bookingID
        """, nativeQuery = true)
    int updateStatus(@Param("bookingID") Integer bookingId, @Param("status") String status);

    @Query(value = """
        SELECT typeOfFeeID AS id, typeName AS name FROM TypeOfFees
        """, nativeQuery = true)
    List<Map<String, Object>> getTypeOfFees();

    @Query(value = """
        SELECT 
            ef.feeID AS id,
            ef.amountOfFee AS amount,
            ef.note AS note,
            tf.typeName AS typeName
        FROM ExtraFees ef
        JOIN TypeOfFees tf ON ef.typeOfFeeID = tf.typeOfFeeID
        WHERE ef.bookingID = :bookingID
        ORDER BY ef.feeID DESC
        """, nativeQuery = true)
    List<Map<String, Object>> getExtraFeesByBookingId(@Param("bookingID") Integer bookingId);

    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO ExtraFees (amountOfFee, note, typeOfFeeID, bookingID)
        VALUES (:amount, :note, :typeOfFeeID, :bookingID)
        """, nativeQuery = true)
    int addExtraFee(
        @Param("bookingID") Integer bookingId,
        @Param("typeOfFeeID") Integer typeOfFeeId,
        @Param("amount") BigDecimal amount,
        @Param("note") String note
    );

    @Modifying
    @Transactional
    @Query(value = """
        UPDATE Bookings SET totalOfBooking = totalOfBooking + :amount WHERE bookingID = :bookingID
        """, nativeQuery = true)
    int increaseTotalBooking(@Param("bookingID") Integer bookingId, @Param("amount") BigDecimal amount);

    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO Bookings (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, accountID, checkInDate, checkOutDate, createdAt)
        VALUES (:amountOfRoom, :amountOfPeople, 0, :totalOfBooking, 0, :status, :nameOfCustomer, :phoneOfCustomer, :emailOfCustomer, :accountID, :checkInDate, :checkOutDate, NOW())
        """, nativeQuery = true)
    int insertBooking(
        @Param("amountOfRoom") Integer amountOfRoom,
        @Param("amountOfPeople") Integer amountOfPeople,
        @Param("totalOfBooking") BigDecimal totalOfBooking,
        @Param("status") String status,
        @Param("nameOfCustomer") String nameOfCustomer,
        @Param("phoneOfCustomer") String phoneOfCustomer,
        @Param("emailOfCustomer") String emailOfCustomer,
        @Param("accountID") Integer accountId,
        @Param("checkInDate") LocalDate checkInDate,
        @Param("checkOutDate") LocalDate checkOutDate
    );

    @Query(value = "SELECT LAST_INSERT_ID()", nativeQuery = true)
    Integer getLastInsertId();

    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO BookingDetails (pricePerNight, numberOfNight, checkInDate, checkOutDate, roomID, bookingID)
        VALUES (:pricePerNight, :numberOfNight, :checkInDate, :checkOutDate, :roomID, :bookingID)
        """, nativeQuery = true)
    int insertBookingDetail(
        @Param("pricePerNight") BigDecimal pricePerNight,
        @Param("numberOfNight") Integer numberOfNight,
        @Param("checkInDate") LocalDate checkInDate,
        @Param("checkOutDate") LocalDate checkOutDate,
        @Param("roomID") Integer roomId,
        @Param("bookingID") Integer bookingId
    );

    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO Invoices (invoiceType, taxPercent, amount, paymentMethod, status, bookingID, createAt)
        VALUES ('BOOKING', 8, :amount, 'CASH', 'PAID', :bookingID, NOW())
        """, nativeQuery = true)
    int insertInvoice(
        @Param("amount") BigDecimal amount,
        @Param("bookingID") Integer bookingId
    );
}
