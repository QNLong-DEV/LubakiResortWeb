package com.lubaki.booking.repository;

import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.enums.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Integer> {

    // QTC-01: đơn ở trạng thái cho trước đã giữ phòng từ trước cutoff (đơn PENDING quá 15 phút).
    // Mốc giữ phòng là holdStartedAt (lần thanh toán lại, UC18), chưa có thì là createdAt.
    @Query("SELECT b FROM Booking b WHERE b.status = :status AND COALESCE(b.holdStartedAt, b.createdAt) < :cutoff")
    java.util.List<Booking> findHoldExpired(@Param("status") com.lubaki.booking.enums.BookingStatus status,
                                            @Param("cutoff") java.time.LocalDateTime cutoff);

    // UC13: khóa đơn khi khách xác nhận cập nhật, để hai lần bấm cùng lúc không cùng sửa được (QTE-02)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    java.util.Optional<Booking> lockById(@Param("id") Integer id);

    // QTB-02: tài khoản đã có đơn dùng voucher này ở một trong các trạng thái cho trước hay chưa
    boolean existsByAccount_IdAndVoucher_IdAndStatusIn(Integer accountId, Integer voucherId,
                                                      Collection<BookingStatus> statuses);

    boolean existsByVoucher_Id(Integer voucherId);

    boolean existsByVoucher_IdAndStatusIn(Integer voucherId, Collection<BookingStatus> statuses);

    @Query(value = """
        SELECT 
            b.bookingID AS bookingID,
            MIN(bd.checkInTime) AS checkInTime,
            MAX(bd.checkOutTime) AS checkOutTime,
            MIN(bd.checkInDate) AS checkInDate,
            MAX(bd.checkOutDate) AS checkOutDate,
            b.amountOfRoom AS amountOfRoom,
            b.amountOfPeople AS amountOfPeople,
            b.discountAmount AS discountAmount,
            b.totalOfBooking AS totalOfBooking,
            COALESCE((SELECT SUM(i.amount) FROM Invoices i WHERE i.bookingID = b.bookingID), 0)
                + COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID AND ef.invoiceID IS NULL), 0)
                AS grandTotalAmount,
            b.isModified AS isModified,
            b.status AS status,
            b.nameOfCustomer AS nameOfCustomer,
            b.phoneOfCustomer AS phoneOfCustomer,
            b.emailOfCustomer AS emailOfCustomer,
            b.createdAt AS createdAt,
            b.accountID AS accountID,
            b.voucherID AS voucherID,
            GROUP_CONCAT(DISTINCT r.roomNumber ORDER BY r.roomNumber SEPARATOR ', ') AS roomNumber,
            GROUP_CONCAT(DISTINCT rt.typeName ORDER BY rt.typeName SEPARATOR ', ') AS roomTypeName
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
            MIN(bd.checkInTime) AS checkInTime,
            MAX(bd.checkOutTime) AS checkOutTime,
            MIN(bd.checkInDate) AS checkInDate,
            MAX(bd.checkOutDate) AS checkOutDate,
            b.amountOfRoom AS amountOfRoom,
            b.amountOfPeople AS amountOfPeople,
            b.discountAmount AS discountAmount,
            b.totalOfBooking AS totalOfBooking,
            COALESCE((SELECT SUM(i.amount) FROM Invoices i WHERE i.bookingID = b.bookingID), 0)
                + COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID AND ef.invoiceID IS NULL), 0)
                AS grandTotalAmount,
            b.isModified AS isModified,
            b.status AS status,
            b.nameOfCustomer AS nameOfCustomer,
            b.phoneOfCustomer AS phoneOfCustomer,
            b.emailOfCustomer AS emailOfCustomer,
            b.createdAt AS createdAt,
            b.accountID AS accountID,
            b.voucherID AS voucherID,
            GROUP_CONCAT(DISTINCT r.roomNumber ORDER BY r.roomNumber SEPARATOR ', ') AS roomNumber,
            GROUP_CONCAT(DISTINCT rt.typeName ORDER BY rt.typeName SEPARATOR ', ') AS roomTypeName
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
            tf.typeName AS typeName,
            ef.invoiceID AS invoiceID,
            (SELECT ei.imgUrl FROM EvidenceImgs ei WHERE ei.feeID = ef.feeID LIMIT 1) AS evidenceImgUrl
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
        INSERT INTO Bookings (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, accountID, createdAt)
        VALUES (:amountOfRoom, :amountOfPeople, 0, :totalOfBooking, 0, :status, :nameOfCustomer, :phoneOfCustomer, :emailOfCustomer, :accountID, NOW())
        """, nativeQuery = true)
    int insertBooking(
        @Param("amountOfRoom") Integer amountOfRoom,
        @Param("amountOfPeople") Integer amountOfPeople,
        @Param("totalOfBooking") BigDecimal totalOfBooking,
        @Param("status") String status,
        @Param("nameOfCustomer") String nameOfCustomer,
        @Param("phoneOfCustomer") String phoneOfCustomer,
        @Param("emailOfCustomer") String emailOfCustomer,
        @Param("accountID") Integer accountId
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
        VALUES ('BOOKING', :taxPercent, :amount, NULL, 'UNPAID', :bookingID, NOW())
        """, nativeQuery = true)
    int insertInvoice(
        @Param("taxPercent") BigDecimal taxPercent,
        @Param("amount") BigDecimal amount,
        @Param("bookingID") Integer bookingId
    );

    // Tổng phụ thu chưa nằm trong hóa đơn nào
    @Query(value = """
        SELECT COALESCE(SUM(amountOfFee), 0) FROM ExtraFees
        WHERE bookingID = :bookingID AND invoiceID IS NULL
        """, nativeQuery = true)
    BigDecimal sumUninvoicedExtraFees(@Param("bookingID") Integer bookingId);

    // Hóa đơn phụ thu: không tính thuế
    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO Invoices (invoiceType, taxPercent, amount, paymentMethod, note, status, bookingID, createAt)
        VALUES ('EXTRA_FEE', 0, :amount, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', :bookingID, NOW())
        """, nativeQuery = true)
    int insertExtraFeeInvoice(
        @Param("amount") BigDecimal amount,
        @Param("bookingID") Integer bookingId
    );

    @Modifying
    @Transactional
    @Query(value = """
        UPDATE ExtraFees SET invoiceID = :invoiceID
        WHERE bookingID = :bookingID AND invoiceID IS NULL
        """, nativeQuery = true)
    int attachUninvoicedExtraFees(
        @Param("bookingID") Integer bookingId,
        @Param("invoiceID") Integer invoiceId
    );

    // Đơn của một khách, mới nhất trước (API #8)
    List<Booking> findByAccount_IdOrderByCreatedAtDescIdDesc(Integer accountId);

    // Manager xác nhận đã nhận tiền: hóa đơn đặt phòng UNPAID -> PAID.
    // Hóa đơn tạo tại quầy chưa có phương thức thanh toán thì ghi nhận là tiền mặt.
    @Modifying
    @Transactional
    @Query(value = """
        UPDATE Invoices
        SET status = 'PAID', paymentMethod = COALESCE(paymentMethod, 'CASH')
        WHERE bookingID = :bookingID AND invoiceType = 'BOOKING' AND status = 'UNPAID'
        """, nativeQuery = true)
    int markBookingInvoicePaid(@Param("bookingID") Integer bookingId);


    @Query(value = """

            SELECT\s
            b.bookingID AS bookingID,
            MIN(bd.checkInTime) AS checkInTime,
            MAX(bd.checkOutTime) AS checkOutTime,
            MIN(bd.checkInDate) AS checkInDate,
            MAX(bd.checkOutDate) AS checkOutDate,
            b.amountOfRoom AS amountOfRoom,
            b.amountOfPeople AS amountOfPeople,
            b.discountAmount AS discountAmount,
            b.totalOfBooking AS totalOfBooking,
            COALESCE((SELECT SUM(i.amount) FROM Invoices i WHERE i.bookingID = b.bookingID), 0)
                + COALESCE((SELECT SUM(ef.amountOfFee) FROM ExtraFees ef WHERE ef.bookingID = b.bookingID AND ef.invoiceID IS NULL), 0)
                AS grandTotalAmount,
            b.isModified AS isModified,
            b.status AS status,
            b.nameOfCustomer AS nameOfCustomer,
            b.phoneOfCustomer AS phoneOfCustomer,
            b.emailOfCustomer AS emailOfCustomer,
            b.createdAt AS createdAt,
            b.accountID AS accountID,
            b.voucherID AS voucherID,
            GROUP_CONCAT(DISTINCT r.roomNumber ORDER BY r.roomNumber SEPARATOR ', ') AS roomNumber,
            GROUP_CONCAT(DISTINCT rt.typeName ORDER BY rt.typeName SEPARATOR ', ') AS roomTypeName
        FROM Bookings b
        LEFT JOIN BookingDetails bd ON bd.bookingID = b.bookingID
        LEFT JOIN Rooms r ON bd.roomID = r.roomID
        LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
        GROUP BY b.bookingID
        ORDER BY b.createdAt DESC
        LIMIT 5
""",nativeQuery = true)
    List<BookingDTO> getBookingsByCreatedAtDESC();
}
