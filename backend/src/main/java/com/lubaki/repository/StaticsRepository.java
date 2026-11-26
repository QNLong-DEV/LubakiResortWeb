package com.lubaki.repository;

import com.lubaki.dto.RoomTypeDTO;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.dto.StaticsDTO2;
import com.lubaki.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface StaticsRepository extends JpaRepository<Invoice, Integer> {
    @Query(value = """
            SELECT
                COALESCE(SUM(CASE WHEN invoiceType = 'BOOKING' THEN amount ELSE 0 END), 0) AS doanhThuBooking,
                COALESCE(SUM(CASE WHEN invoiceType = 'EXTRA_FEE' THEN amount ELSE 0 END), 0) AS doanhThuPhuThu,
                COALESCE(SUM(amount), 0) AS totalDoanhThu
            FROM invoices i
            WHERE status = 'PAID'
              AND invoiceType IN ('BOOKING', 'EXTRA_FEE')
            """, nativeQuery = true)
    StaticsDTO getThongKeByAll();

    @Query(value = """
            SELECT
                COALESCE(SUM(CASE WHEN invoiceType = 'BOOKING' THEN amount ELSE 0 END), 0) AS doanhThuBooking,
                COALESCE(SUM(CASE WHEN invoiceType = 'EXTRA_FEE' THEN amount ELSE 0 END), 0) AS doanhThuPhuThu,
                COALESCE(SUM(amount), 0) AS totalDoanhThu
            FROM invoices i
            WHERE status = 'PAID'
              AND invoiceType IN ('BOOKING', 'EXTRA_FEE')
              AND MONTH(i.createAt) = :month
              AND YEAR(i.createAt) = :year
            """, nativeQuery = true)
    StaticsDTO getThongKeByMonthAndYear(@Param("month") Integer month, @Param("year") Integer year);

    @Query(value = """
            SELECT
                COALESCE(SUM(CASE WHEN invoiceType = 'BOOKING' THEN amount ELSE 0 END), 0) AS doanhThuBooking,
                COALESCE(SUM(CASE WHEN invoiceType = 'EXTRA_FEE' THEN amount ELSE 0 END), 0) AS doanhThuPhuThu,
                COALESCE(SUM(amount), 0) AS totalDoanhThu
            FROM invoices i
            WHERE status = 'PAID'
              AND invoiceType IN ('BOOKING', 'EXTRA_FEE')
              AND DAY(i.createAt) = :day
              AND MONTH(i.createAt) = :month
              AND YEAR(i.createAt) = :year
            """, nativeQuery = true)
    StaticsDTO getThongKeByDayAndMonthAndYear(@Param("day") Integer day, @Param("month") Integer month, @Param("year") Integer year);

    @Query(value = """
            SELECT
                COALESCE(SUM(CASE WHEN invoiceType = 'BOOKING' THEN amount ELSE 0 END), 0) AS doanhThuBooking,
                COALESCE(SUM(CASE WHEN invoiceType = 'EXTRA_FEE' THEN amount ELSE 0 END), 0) AS doanhThuPhuThu,
                COALESCE(SUM(amount), 0) AS totalDoanhThu
            FROM invoices i
            WHERE status = 'PAID'
              AND invoiceType IN ('BOOKING', 'EXTRA_FEE')
              AND YEAR(i.createAt) = :year
            """, nativeQuery = true)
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
            "FROM roomtypes rt \n" +
            "LEFT JOIN rooms r ON r.roomTypeID = rt.roomTypeID\n" +
            "LEFT JOIN bookingdetails bd ON r.roomID = bd.roomID\n" +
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
            "FROM roomtypes rt \n" +
            "LEFT JOIN rooms r ON r.roomTypeID = rt.roomTypeID\n" +
            "LEFT JOIN bookingdetails bd ON r.roomID = bd.roomID\n" +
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
            "\tFROM roomtypes rt \n" +
            "\tLEFT JOIN rooms r ON r.roomTypeID = rt.roomTypeID\n" +
            "\tLEFT JOIN bookingdetails bd ON r.roomID = bd.roomID\n" +
            "\tAND YEAR(bd.checkOutDate) = :year\n" +
            "\tGROUP BY nhomPhong\n" +
            "\tORDER BY MIN(rt.roomTypeID)\n", nativeQuery = true)
    List<RoomTypeDTO> getRoomTypeStaticsByYear(@Param("year")Integer year);

}
