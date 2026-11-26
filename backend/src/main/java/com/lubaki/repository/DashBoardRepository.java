package com.lubaki.repository;

import com.lubaki.dto.DashBoardDTO;
import com.lubaki.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface DashBoardRepository extends JpaRepository<Invoice,Integer> {
    @Query(value = """

            SELECT i.invoiceId,SUM(i.amount*(i.taxPercent/100) + i.amount) AS doanhThu,
                              (
                              SELECT COUNT(r.roomID)  AS totalRoom
                              FROM rooms r
                              ) AS totalRoom,
                              (
                              SELECT COUNT(r.roomID)  AS availableRoom
                              FROM rooms r
                              WHERE r.`status` = "AVAILABLE"
                              ) AS availableRoom,
                              (
                              SELECT COUNT(r.roomID)  AS bookedRoom
                              FROM rooms r
                              WHERE r.`status` = "BOOKED"
                              ) AS bookedRoom,
                              (
                              SELECT COUNT(r.roomID)  AS unavailableRoom
                              FROM rooms r
                              WHERE r.`status` = "UNAVAILABLE"
                              ) AS unavailableRoom
                              FROM  invoices i
                              WHERE i.status = "PAID"   
                              AND MONTH(i.createAt) = :month
""",nativeQuery = true)
    DashBoardDTO getDoanhThuPhongTheoThang(@Param("month")Integer month);

}
