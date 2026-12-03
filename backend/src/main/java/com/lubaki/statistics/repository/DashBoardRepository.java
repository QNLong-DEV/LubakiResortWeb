package com.lubaki.statistics.repository;

import com.lubaki.statistics.dto.DashBoardDTO;
import com.lubaki.payment.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Số liệu Dashboard theo tháng.
 * - doanhThu: dùng lại đúng câu thống kê theo tháng của StaticsRepository (QTJ-01, QTJ-02), để Dashboard
 *   và trang Báo cáo luôn ra cùng một con số.
 * - Đếm phòng theo trạng thái trong code (RoomStatus): còn trống = ACTIVE và không có khách đang lưu trú;
 *   đang sử dụng = có đơn CHECKED_IN; tạm ngưng = INACTIVE hoặc OUT_OF_SERVICE.
 */
@Repository
public interface DashBoardRepository extends JpaRepository<Invoice, Integer> {

    String OCCUPIED_ROOMS = """
            SELECT d.roomID
            FROM BookingDetails d
            JOIN Bookings b ON b.bookingID = d.bookingID
            WHERE b.status = 'CHECKED_IN'
            """;

    @Query(value = """
            SELECT
                t.totalDoanhThu AS doanhThu,
                (SELECT COUNT(*) FROM Rooms) AS totalRoom,
                (SELECT COUNT(*) FROM Rooms r
                  WHERE r.status = 'ACTIVE' AND r.roomID NOT IN (""" + OCCUPIED_ROOMS + """
                  )) AS availableRoom,
                (SELECT COUNT(DISTINCT o.roomID) FROM (""" + OCCUPIED_ROOMS + """
                  ) o) AS bookedRoom,
                (SELECT COUNT(*) FROM Rooms r WHERE r.status IN ('INACTIVE', 'OUT_OF_SERVICE')) AS unavailableRoom
            FROM (""" + StaticsRepository.MONTH_TOTALS + ") t", nativeQuery = true)
    DashBoardDTO getDoanhThuPhongTheoThang(@Param("month") Integer month, @Param("year") Integer year);
}
