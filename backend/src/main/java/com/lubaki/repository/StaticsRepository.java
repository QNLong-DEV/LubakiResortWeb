package com.lubaki.repository;

import com.lubaki.dto.StaticsDTO;
import com.lubaki.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
}
