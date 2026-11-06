package com.lubaki.repository;

import com.lubaki.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface RoomRepository extends JpaRepository<Room, Integer> {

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
}
