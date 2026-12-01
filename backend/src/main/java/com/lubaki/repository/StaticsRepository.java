package com.lubaki.repository;

import com.lubaki.dto.*;
import com.lubaki.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

/**
 * Thống kê doanh thu – nguồn duy nhất, dùng chung cho trang Báo cáo và Dashboard.
 * <ul>
 *   <li>QTJ-01: doanh thu lưu trú (hóa đơn BOOKING và chênh lệch ADJUSTMENT khi khách cập nhật đơn,
 *       có thể âm khi hoàn lại) và phụ thu (EXTRA_FEE) đã thanh toán của các đơn
 *       đã trả phòng (CHECKED_OUT), ghi nhận theo ngày check-out (ngày trả phòng muộn nhất trong BookingDetails).</li>
 *   <li>QTJ-02: phí phạt hủy / khách không đến, ghi nhận theo ngày hủy (BookingCancellations.cancelledAt),
 *       bằng số tiền thực giữ lại = đã thanh toán − đã hoàn.</li>
 *   <li>Tổng doanh thu = lưu trú + phụ thu + phí phạt. Số tiền hóa đơn đã gồm thuế nên không cộng thuế lần nữa.</li>
 * </ul>
 */
public interface StaticsRepository extends JpaRepository<Invoice, Integer> {

    /** Doanh thu lưu trú và phụ thu; nối thêm điều kiện lọc theo d.checkOutDate. */
    String STAY_REVENUE = """
            SELECT
                COALESCE(SUM(CASE WHEN i.invoiceType IN ('BOOKING', 'ADJUSTMENT') THEN i.amount ELSE 0 END), 0) AS stayRevenue,
                COALESCE(SUM(CASE WHEN i.invoiceType = 'EXTRA_FEE' THEN i.amount ELSE 0 END), 0) AS extraRevenue
            FROM Invoices i
            JOIN Bookings b ON b.bookingID = i.bookingID
            JOIN (
                SELECT bookingID, MAX(checkOutDate) AS checkOutDate
                FROM BookingDetails
                GROUP BY bookingID
            ) d ON d.bookingID = i.bookingID
            WHERE i.status = 'PAID'
              AND i.invoiceType IN ('BOOKING', 'ADJUSTMENT', 'EXTRA_FEE')
              AND b.status = 'CHECKED_OUT'
            """;

    /** Phí phạt thực thu; nối thêm điều kiện lọc theo c.cancelledAt. */
    String PENALTY_REVENUE = """
            SELECT COALESCE(SUM(GREATEST(c.paidAmount - c.refundAmount, 0)), 0) AS penaltyRevenue
            FROM BookingCancellations c
            WHERE 1 = 1
            """;

    String SELECT_TOTALS = """
            SELECT
                s.stayRevenue AS doanhThuBooking,
                s.extraRevenue AS doanhThuPhuThu,
                p.penaltyRevenue AS doanhThuPhiPhat,
                s.stayRevenue + s.extraRevenue + p.penaltyRevenue AS totalDoanhThu
            FROM (
            """;

    String MONTH_FILTER_STAY = " AND MONTH(d.checkOutDate) = :month AND YEAR(d.checkOutDate) = :year ";
    String MONTH_FILTER_PENALTY = " AND MONTH(c.cancelledAt) = :month AND YEAR(c.cancelledAt) = :year ";

    /** Doanh thu của một tháng – Dashboard dùng lại đúng câu này (DashBoardRepository). */
    String MONTH_TOTALS = SELECT_TOTALS + STAY_REVENUE + MONTH_FILTER_STAY
            + ") s CROSS JOIN (" + PENALTY_REVENUE + MONTH_FILTER_PENALTY + ") p";

    @Query(value = SELECT_TOTALS + STAY_REVENUE + ") s CROSS JOIN (" + PENALTY_REVENUE + ") p", nativeQuery = true)
    StaticsDTO getThongKeByAll();

    @Query(value = MONTH_TOTALS, nativeQuery = true)
    StaticsDTO getThongKeByMonthAndYear(@Param("month") Integer month, @Param("year") Integer year);

    @Query(value = SELECT_TOTALS + STAY_REVENUE
            + " AND DAY(d.checkOutDate) = :day AND MONTH(d.checkOutDate) = :month AND YEAR(d.checkOutDate) = :year "
            + ") s CROSS JOIN (" + PENALTY_REVENUE
            + " AND DAY(c.cancelledAt) = :day AND MONTH(c.cancelledAt) = :month AND YEAR(c.cancelledAt) = :year "
            + ") p", nativeQuery = true)
    StaticsDTO getThongKeByDayAndMonthAndYear(@Param("day") Integer day, @Param("month") Integer month, @Param("year") Integer year);

    @Query(value = SELECT_TOTALS + STAY_REVENUE + " AND YEAR(d.checkOutDate) = :year "
            + ") s CROSS JOIN (" + PENALTY_REVENUE + " AND YEAR(c.cancelledAt) = :year ) p", nativeQuery = true)
    StaticsDTO getThongKeByYear(@Param("year") Integer year);

    @Query(value = "SELECT \n" +
            "    CASE \n" +
            "        WHEN rt.roomTypeID BETWEEN 1 AND 3 THEN 'Standard'\n" +
            "        WHEN rt.roomTypeID BETWEEN 4 AND 6 THEN 'VIP'\n" +
            "        WHEN rt.roomTypeID BETWEEN 7 AND 9 THEN 'Luxury'\n" +
            "        WHEN rt.roomTypeID BETWEEN 10 AND 12 THEN 'President'\n" +
            "        ELSE 'Khác'\n" +
            "    END AS nhomPhong,\n" +
            "    COUNT(bd.roomID) AS soLuongRoom\n" +
            "FROM RoomTypes rt \n" +
            "LEFT JOIN Rooms r ON r.roomTypeID = rt.roomTypeID\n" +
            "LEFT JOIN BookingDetails bd ON r.roomID = bd.roomID\n" +
            "AND bd.checkOutDate = :date\n" +
            "GROUP BY nhomPhong\n" +
            "ORDER BY MIN(rt.roomTypeID)\n", nativeQuery = true)
    List<RoomTypeDTO> getRoomTypeStaticsByDay(@Param("date")LocalDate date);  


    @Query(value = "SELECT \n" +
            "    CASE \n" +
            "        WHEN rt.roomTypeID BETWEEN 1 AND 3 THEN 'Standard'\n" +
            "        WHEN rt.roomTypeID BETWEEN 4 AND 6 THEN 'VIP'\n" +
            "        WHEN rt.roomTypeID BETWEEN 7 AND 9 THEN 'Luxury'\n" +
            "        WHEN rt.roomTypeID BETWEEN 10 AND 12 THEN 'President'\n" +
            "        ELSE 'Khác'\n" +
            "    END AS nhomPhong,\n" +
            "    COUNT(bd.roomID) AS soLuongRoom\n" +
            "FROM RoomTypes rt \n" +
            "LEFT JOIN Rooms r ON r.roomTypeID = rt.roomTypeID\n" +
            "LEFT JOIN BookingDetails bd ON r.roomID = bd.roomID\n" +
            "AND MONTH(bd.checkOutDate) = :month\n" +
            "AND YEAR(bd.checkOutDate) = :year\n" +
            "GROUP BY nhomPhong\n" +
            "ORDER BY MIN(rt.roomTypeID)\n", nativeQuery = true)
    List<RoomTypeDTO> getRoomTypeStaticsByMonth(@Param("month")Integer month,@Param("year")Integer year);


    @Query(value = "\tSELECT \n" +
            "\t    CASE \n" +
            "\t        WHEN rt.roomTypeID BETWEEN 1 AND 3 THEN 'Standard'\n" +
            "\t        WHEN rt.roomTypeID BETWEEN 4 AND 6 THEN 'VIP'\n" +
            "\t        WHEN rt.roomTypeID BETWEEN 7 AND 9 THEN 'Luxury'\n" +
            "\t        WHEN rt.roomTypeID BETWEEN 10 AND 12 THEN 'President'\n" +
            "\t        ELSE 'Khác'\n" +
            "\t    END AS nhomPhong,\n" +
            "\t    COUNT(bd.roomID) AS soLuongRoom\n" +
            "\tFROM RoomTypes rt \n" +
            "\tLEFT JOIN Rooms r ON r.roomTypeID = rt.roomTypeID\n" +
            "\tLEFT JOIN BookingDetails bd ON r.roomID = bd.roomID\n" +
            "\tAND YEAR(bd.checkOutDate) = :year\n" +
            "\tGROUP BY nhomPhong\n" +
            "\tORDER BY MIN(rt.roomTypeID)\n", nativeQuery = true)
    List<RoomTypeDTO> getRoomTypeStaticsByYear(@Param("year")Integer year);

    // Lọc doanh thu theo Quý (UC54)
    @Query(value = SELECT_TOTALS + STAY_REVENUE
            + " AND QUARTER(d.checkOutDate) = :quarter AND YEAR(d.checkOutDate) = :year "
            + ") s CROSS JOIN (" + PENALTY_REVENUE
            + " AND QUARTER(c.cancelledAt) = :quarter AND YEAR(c.cancelledAt) = :year "
            + ") p", nativeQuery = true)
    StaticsDTO getThongKeByQuarterAndYear(@Param("quarter") Integer quarter, @Param("year") Integer year);

    // Lọc tần suất đặt phòng theo Quý (UC55)
    @Query(value = """
            SELECT
                CASE
                    WHEN rt.roomTypeID BETWEEN 1 AND 3 THEN 'Standard'
                    WHEN rt.roomTypeID BETWEEN 4 AND 6 THEN 'VIP'
                    WHEN rt.roomTypeID BETWEEN 7 AND 9 THEN 'Luxury'
                    WHEN rt.roomTypeID BETWEEN 10 AND 12 THEN 'President'
                    ELSE 'Khác'
                END AS nhomPhong,
                COUNT(bd.roomID) AS soLuongRoom
            FROM RoomTypes rt
            LEFT JOIN Rooms r ON r.roomTypeID = rt.roomTypeID
            LEFT JOIN BookingDetails bd ON r.roomID = bd.roomID
                AND QUARTER(bd.checkOutDate) = :quarter
                AND YEAR(bd.checkOutDate) = :year
            GROUP BY nhomPhong
            ORDER BY MIN(rt.roomTypeID)
            """, nativeQuery = true)
    List<RoomTypeDTO> getRoomTypeStaticsByQuarter(@Param("quarter") Integer quarter, @Param("year") Integer year);

    // UC56: Điểm đánh giá trung bình theo loại phòng (đơn đã trả phòng)
    @Query(value = """
            SELECT
                rt.typeName AS typeName,
                ROUND(AVG(rv.rating), 2) AS avgRating,
                COUNT(rv.reviewID) AS reviewCount
            FROM RoomTypes rt
            JOIN Rooms r ON r.roomTypeID = rt.roomTypeID
            JOIN BookingDetails bd ON bd.roomID = r.roomID
            JOIN Bookings b ON b.bookingID = bd.bookingID AND b.status = 'CHECKED_OUT'
            JOIN Reviews rv ON rv.bookingDetailID = bd.detailID
            WHERE DATE(rv.createAt) BETWEEN :startDate AND :endDate
            GROUP BY rt.roomTypeID, rt.typeName
            ORDER BY avgRating DESC, reviewCount DESC
            """, nativeQuery = true)
    List<RoomRatingStatDTO> getRoomTypeRatings(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // UC57 + QTK-01: Hiệu quả voucher (chỉ tính đơn đã thu tiền; voucher chưa dùng hiện 0)
    @Query(value = """
            SELECT
                v.voucherCode AS voucherCode,
                v.discountPercent AS discountPercent,
                COUNT(b.bookingID) AS usedCount,
                COALESCE(SUM(b.totalOfBooking), 0) AS totalRevenue,
                COALESCE(SUM(b.discountAmount), 0) AS totalDiscount
            FROM Vouchers v
            LEFT JOIN Bookings b ON b.voucherID = v.voucherID
                AND b.status IN ('CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT')
                AND DATE(b.createdAt) BETWEEN :startDate AND :endDate
            GROUP BY v.voucherID, v.voucherCode, v.discountPercent
            ORDER BY usedCount DESC, totalRevenue DESC
            """, nativeQuery = true)
    List<VoucherStatDTO> getVoucherStats(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);


    // 1. Doanh thu Lưu trú + Phụ thu gom theo ngày check-out trong khoảng [startDate, endDate]
    @Query(value = """
            SELECT
                DATE_FORMAT(d.checkOutDate, '%Y-%m-%d') AS ngay,
                COALESCE(SUM(CASE WHEN i.invoiceType IN ('BOOKING', 'ADJUSTMENT') THEN i.amount ELSE 0 END), 0) AS doanhThuBooking,
                COALESCE(SUM(CASE WHEN i.invoiceType = 'EXTRA_FEE' THEN i.amount ELSE 0 END), 0) AS doanhThuPhuThu
            FROM Invoices i
            JOIN Bookings b ON b.bookingID = i.bookingID
            JOIN (
                SELECT bookingID, MAX(checkOutDate) AS checkOutDate
                FROM BookingDetails
                GROUP BY bookingID
            ) d ON d.bookingID = i.bookingID
            WHERE i.status = 'PAID'
              AND i.invoiceType IN ('BOOKING', 'ADJUSTMENT', 'EXTRA_FEE')
              AND b.status = 'CHECKED_OUT'
              AND d.checkOutDate BETWEEN :startDate AND :endDate
            GROUP BY d.checkOutDate
            """, nativeQuery = true)
    List<DailyStayRow> getDailyStayAndExtraRevenue(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // 2. Doanh thu Phí phạt hủy gom theo ngày hủy trong khoảng [startDate, endDate]
    @Query(value = """
            SELECT
                DATE_FORMAT(DATE(c.cancelledAt), '%Y-%m-%d') AS ngay,
                COALESCE(SUM(GREATEST(c.paidAmount - c.refundAmount, 0)), 0) AS doanhThuPhiPhat
            FROM BookingCancellations c
            WHERE DATE(c.cancelledAt) BETWEEN :startDate AND :endDate
            GROUP BY DATE(c.cancelledAt)
            """, nativeQuery = true)
    List<DailyPenaltyRow> getDailyPenaltyRevenue(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);


}
