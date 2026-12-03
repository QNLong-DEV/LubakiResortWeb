package com.lubaki.chat.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Một hộp thoại trong danh sách của khách: "Trao đổi chung" (bookingId = null) hoặc hộp thoại của một đơn.
 *
 * active:   đơn còn hiệu lực (chờ thanh toán / đã thanh toán / đang lưu trú). Đơn đã kết thúc thì chỉ xem lại.
 * rooms:    các phòng của đơn, dùng cho form đổi giờ (chọn phòng nào).
 */
public record CustomerConversationResponse(
        Integer id,
        Integer bookingId,
        String bookingCode,
        String bookingStatus,
        LocalDate checkIn,
        LocalDate checkOut,
        List<RoomRef> rooms,
        boolean active,
        String status,
        String lastMessage,
        Boolean lastMessageFromCustomer,
        LocalDateTime lastMessageAt,
        long unreadCount
) {
    public record RoomRef(Integer bookingDetailId, String label, LocalDate checkIn, LocalDate checkOut) {}
}
