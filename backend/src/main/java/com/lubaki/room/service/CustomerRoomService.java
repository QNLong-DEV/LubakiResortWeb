package com.lubaki.room.service;

import com.lubaki.room.dto.CustomerRoomResponse;
import com.lubaki.room.dto.RoomAvailabilityResponse;

import java.time.LocalDate;
import java.util.List;

/** Nghiệp vụ xem phòng dành cho khách hàng. */
public interface CustomerRoomService {

    /**
     * Danh sách phòng đang hoạt động (ACTIVE).
     * Truyền checkIn + checkOut để biết từng phòng còn trống không; guests và roomTypeId để lọc.
     */
    List<CustomerRoomResponse> getRooms(LocalDate checkIn, LocalDate checkOut, Integer guests, Integer roomTypeId);

    /** Chi tiết một phòng đang hoạt động, kèm toàn bộ ảnh. */
    CustomerRoomResponse getRoom(Integer roomId);

    /** Lịch phòng: các khoảng ngày đã kín và (nếu truyền ngày) phòng có trống trong khoảng đó không. */
    RoomAvailabilityResponse getAvailability(Integer roomId, LocalDate checkIn, LocalDate checkOut);
}
