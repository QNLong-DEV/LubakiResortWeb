package com.lubaki.room.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.Collection;
import com.lubaki.room.enums.RoomStatus;
import java.util.Optional;
import com.lubaki.room.dto.RoomDTO;
import com.lubaki.room.dto.RoomDetailDTO;
import com.lubaki.room.entity.Room;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Repository
public interface RoomRepository extends JpaRepository<Room, Integer> {
    @EntityGraph(attributePaths = {"roomType", "floor"})
    @Override
    List<Room> findAll();

    // Phòng cho khách: kèm loại phòng, tầng và khu vực trong 1 câu truy vấn
    @EntityGraph(attributePaths = {"roomType", "floor", "floor.zone"})
    List<Room> findByStatusOrderByRoomNumberAsc(RoomStatus status);

    @EntityGraph(attributePaths = {"roomType", "floor", "floor.zone"})
    Optional<Room> findWithDetailsById(Integer id);

    boolean existsByRoomNumberIgnoreCase(String roomNumber);

    boolean existsByRoomNumberIgnoreCaseAndIdNot(String roomNumber, Integer id);

    // Khóa các phòng đến hết transaction (SELECT ... FOR UPDATE) để 2 đơn tạo cùng lúc không đặt trùng phòng.
    // Sắp xếp theo id để mọi transaction khóa cùng thứ tự, tránh deadlock.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r JOIN FETCH r.roomType WHERE r.id IN :ids ORDER BY r.id")
    List<Room> lockRoomsForBooking(@Param("ids") Collection<Integer> ids);

    @Query(value = """
        SELECT 
            r.roomID AS id,
            r.roomNumber AS roomNumber,
            r.roomName AS roomName,
            r.description AS description,
            r.basePrice AS basePrice,
            r.status AS status,
            r.floorID AS floorId,
            r.roomTypeID AS roomTypeId,
            rt.typeName AS roomTypeName
        FROM Rooms r
        LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
        ORDER BY r.roomNumber ASC
        """, nativeQuery = true)
    List<Map<String, Object>> getAllRoomsNative();


    // 1. Lấy danh sách toàn bộ phòng cho màn hình quản lý
    @Query(value = """
        SELECT 
            r.roomID AS roomID,
            r.roomNumber AS roomNumber,
            r.roomName AS roomName,
            r.description AS description,
            r.basePrice AS basePrice,
            r.status AS status,
            rt.roomTypeID AS roomTypeID,
            rt.typeName AS roomTypeName,
            rt.maxCapacity AS maxCapacity,
            f.floorID AS floorID,
            f.floorNumber AS floorNumber,
            z.zoneID AS zoneID,
            z.zoneName AS zoneName,
            (SELECT ri.imgUrl FROM RoomImages ri WHERE ri.roomID = r.roomID LIMIT 1) AS imageUrl,
            (SELECT COUNT(*) FROM BookingDetails bd JOIN Bookings b ON b.bookingID = bd.bookingID
             WHERE bd.roomID = r.roomID AND b.status = 'CHECKED_IN') > 0 AS occupied
        FROM Rooms r
        LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
        LEFT JOIN Floors f ON r.floorID = f.floorID
        LEFT JOIN Zones z ON f.zoneID = z.zoneID
        ORDER BY r.roomNumber ASC
        """, nativeQuery = true)
    List<RoomDTO> getAllRoomsForManager();

    @Query(value = """
        SELECT 
            r.roomID AS roomID,
            r.roomNumber AS roomNumber,
            r.roomName AS roomName,
            r.description AS description,
            r.basePrice AS basePrice,
            r.status AS status,
            rt.roomTypeID AS roomTypeID,
            rt.typeName AS roomTypeName,
            rt.maxCapacity AS maxCapacity,
            rt.basePriceOfRoomType AS basePriceOfRoomType,
            f.floorID AS floorID,
            f.floorNumber AS floorNumber,
            z.zoneID AS zoneID,
            z.zoneName AS zoneName,
            z.zoneDescription AS zoneDescription,
            (SELECT ri.imgUrl FROM RoomImages ri WHERE ri.roomID = r.roomID LIMIT 1) AS imageUrl,
            (SELECT COUNT(*) FROM BookingDetails bd WHERE bd.roomID = r.roomID) AS totalBookings,
            (SELECT b.bookingID FROM BookingDetails bd 
             JOIN Bookings b ON bd.bookingID = b.bookingID 
             WHERE bd.roomID = r.roomID AND b.status = 'CHECKED_IN' LIMIT 1) AS currentBookingID,
            (SELECT b.nameOfCustomer FROM BookingDetails bd 
             JOIN Bookings b ON bd.bookingID = b.bookingID 
             WHERE bd.roomID = r.roomID AND b.status = 'CHECKED_IN' LIMIT 1) AS currentCustomerName
        FROM Rooms r
        LEFT JOIN RoomTypes rt ON r.roomTypeID = rt.roomTypeID
        LEFT JOIN Floors f ON r.floorID = f.floorID
        LEFT JOIN Zones z ON f.zoneID = z.zoneID
        WHERE r.roomID = :roomId
        """, nativeQuery = true)
    RoomDetailDTO findRoomDetailById(@Param("roomId") Integer roomId);

    @Query(value = """
        SELECT 
            rt.roomTypeID AS id, 
            rt.typeName AS name, 
            rt.maxCapacity AS maxCapacity, 
            rt.basePriceOfRoomType AS basePrice 
        FROM RoomTypes rt 
        ORDER BY rt.roomTypeID ASC
        """, nativeQuery = true)
    List<Map<String, Object>> getRoomTypesMetadata();

    @Query(value = """
        SELECT 
            f.floorID AS id, 
            f.floorNumber AS floorNumber, 
            z.zoneID AS zoneId, 
            z.zoneName AS zoneName 
        FROM Floors f 
        JOIN Zones z ON f.zoneID = z.zoneID 
        ORDER BY f.floorID ASC
        """, nativeQuery = true)
    List<Map<String, Object>> getFloorsMetadata();

    @Modifying
    @Transactional
    @Query(value = "INSERT INTO RoomImages (imgUrl, roomID) VALUES (:imgUrl, :roomId)", nativeQuery = true)
    void insertRoomImage(@Param("imgUrl") String imgUrl, @Param("roomId") Integer roomId);

    @Modifying
    @Transactional
    @Query(value = "UPDATE RoomImages SET imgUrl = :imgUrl WHERE roomID = :roomId", nativeQuery = true)
    int updateRoomImage(@Param("imgUrl") String imgUrl, @Param("roomId") Integer roomId);

}
