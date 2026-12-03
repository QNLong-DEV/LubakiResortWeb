package com.lubaki.booking.repository;

import java.util.List;
import java.util.Collection;
import org.springframework.data.jpa.repository.EntityGraph;
import com.lubaki.booking.entity.BookingServiceEntity;
import com.lubaki.booking.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Repository
public interface BookingServiceRepository extends JpaRepository<BookingServiceEntity, Integer> {

    // Thêm một dịch vụ vào đơn đặt phòng.
    // unitPrice nên lấy từ Services.servicePrice trong database, không lấy giá frontend gửi lên.
    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO BookingServices (quantity, unitPrice, bookingID, serviceID)
        VALUES (:quantity, :unitPrice, :bookingID, :serviceID)
        """, nativeQuery = true)
    int addBookingService(
        @Param("bookingID") Integer bookingId,
        @Param("serviceID") Integer serviceId,
        @Param("quantity") Integer quantity,
        @Param("unitPrice") BigDecimal unitPrice
    );

    // UC13: xóa các dịch vụ cũ trước khi lưu danh sách dịch vụ mới của đơn
    @Modifying
    @Query("DELETE FROM BookingServiceEntity s WHERE s.booking.id = :bookingId")
    int deleteByBookingId(@Param("bookingId") Integer bookingId);

    @EntityGraph(attributePaths = "service")
    List<BookingServiceEntity> findByBooking_IdInOrderByIdAsc(Collection<Integer> bookingIds);

    // UC44: kiểm tra dịch vụ đã từng nằm trong đơn đặt phòng nào chưa (để quyết định xóa cứng hay xóa mềm)
    boolean existsByService_Id(Integer serviceId);

    // UC44: kiểm tra dịch vụ có đang nằm trong đơn chưa hoàn tất (PENDING / CONFIRMED / CHECKED_IN) không
    boolean existsByService_IdAndBooking_StatusIn(Integer serviceId, Collection<BookingStatus> statuses);
}
