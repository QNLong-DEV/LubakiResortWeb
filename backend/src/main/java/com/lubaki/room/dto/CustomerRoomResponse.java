package com.lubaki.room.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Phòng hiển thị cho khách (GET /api/rooms và GET /api/rooms/{id}).
 * available: chỉ có giá trị khi khách truyền checkIn/checkOut, null nếu không lọc theo ngày.
 */
public record CustomerRoomResponse(
        Integer id,
        String roomNumber,
        String roomName,
        String description,
        BigDecimal basePrice,
        String status,
        Integer floorId,
        Integer floorNumber,
        Integer zoneId,
        String zoneName,
        Integer roomTypeId,
        String roomTypeName,
        Integer maxCapacity,
        Integer areaM2,
        String bedInfo,
        String imageUrl,
        List<String> images,
        Boolean available
) {
}
