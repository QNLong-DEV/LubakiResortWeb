package com.lubaki;

import com.lubaki.room.dto.CustomerRoomResponse;
import com.lubaki.room.dto.RoomAvailabilityResponse;
import com.lubaki.room.dto.StayRange;
import com.lubaki.room.entity.Floor;
import com.lubaki.room.entity.Room;
import com.lubaki.room.entity.RoomImage;
import com.lubaki.room.entity.RoomType;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.room.repository.RoomImageRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.room.service.impl.CustomerRoomServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class CustomerRoomServiceTest {

    private RoomRepository roomRepository;
    private RoomImageRepository roomImageRepository;
    private BookingDetailRepository bookingDetailRepository;
    private CustomerRoomServiceImpl service;

    private final LocalDate today = LocalDate.now();

    @BeforeEach
    void setUp() {
        roomRepository = mock(RoomRepository.class);
        roomImageRepository = mock(RoomImageRepository.class);
        bookingDetailRepository = mock(BookingDetailRepository.class);
        service = new CustomerRoomServiceImpl(roomRepository, roomImageRepository, bookingDetailRepository);
    }

    private Room room(int id, String number, int capacity, int typeId, RoomStatus status) {
        RoomType type = new RoomType();
        type.setId(typeId);
        type.setTypeName("Standard - Phòng đơn");
        type.setMaxCapacity(capacity);
        type.setAreaM2(32);
        type.setBedInfo("1 giường King Size");
        Floor floor = new Floor();
        floor.setId(2);
        floor.setFloorNumber(1);
        Room room = new Room();
        room.setId(id);
        room.setRoomNumber(number);
        room.setRoomName("Standard Phòng đơn " + number);
        room.setBasePrice(new BigDecimal("1500000"));
        room.setStatus(status);
        room.setRoomType(type);
        room.setFloor(floor);
        return room;
    }

    private RoomImage image(Room room, String url) {
        RoomImage image = new RoomImage();
        image.setRoom(room);
        image.setImgUrl(url);
        return image;
    }

    @Test
    void listReturnsActiveRoomsWithImagesAndFiltersByGuests() {
        Room small = room(1, "101", 2, 1, RoomStatus.ACTIVE);
        Room big = room(2, "102", 4, 2, RoomStatus.ACTIVE);
        when(roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE)).thenReturn(List.of(small, big));
        when(roomImageRepository.findByRoom_IdInOrderByIdAsc(any())).thenReturn(List.of(image(big, "a.jpg"), image(big, "b.jpg")));

        List<CustomerRoomResponse> result = service.getRooms(null, null, 3, null);

        assertEquals(1, result.size());
        CustomerRoomResponse r = result.get(0);
        assertEquals("102", r.roomNumber());
        assertEquals(List.of("a.jpg", "b.jpg"), r.images());
        assertEquals("a.jpg", r.imageUrl());
        assertNull(r.available(), "Không lọc theo ngày thì available = null");
    }

    @Test
    void listMarksHeldRoomsUnavailableWhenDatesGiven() {
        Room r1 = room(1, "101", 2, 1, RoomStatus.ACTIVE);
        Room r2 = room(2, "102", 2, 1, RoomStatus.ACTIVE);
        when(roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE)).thenReturn(List.of(r1, r2));
        when(roomImageRepository.findByRoom_IdInOrderByIdAsc(any())).thenReturn(List.of());
        when(bookingDetailRepository.findHeldRoomIds(any(), any(), anyCollection())).thenReturn(List.of(2));

        List<CustomerRoomResponse> result = service.getRooms(today.plusDays(3), today.plusDays(5), null, null);

        assertTrue(result.get(0).available());
        assertFalse(result.get(1).available());
    }

    @Test
    void listRejectsInvalidDates() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.getRooms(today.plusDays(5), today.plusDays(5), null, null));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertThrows(ResponseStatusException.class, () -> service.getRooms(today.minusDays(1), today.plusDays(1), null, null));
    }

    @Test
    void detailOfInactiveRoomIsNotFound() {
        when(roomRepository.findWithDetailsById(7)).thenReturn(Optional.of(room(7, "215", 2, 1, RoomStatus.INACTIVE)));
        when(roomRepository.findWithDetailsById(99)).thenReturn(Optional.empty());

        assertEquals(HttpStatus.NOT_FOUND,
                assertThrows(ResponseStatusException.class, () -> service.getRoom(7)).getStatusCode());
        assertEquals(HttpStatus.NOT_FOUND,
                assertThrows(ResponseStatusException.class, () -> service.getRoom(99)).getStatusCode());
    }

    @Test
    void availabilityDetectsOverlapButAllowsSameDayTurnover() {
        when(roomRepository.findWithDetailsById(1)).thenReturn(Optional.of(room(1, "101", 2, 1, RoomStatus.ACTIVE)));
        StayRange held = new StayRange(today.plusDays(10), today.plusDays(13));
        when(bookingDetailRepository.findHoldingStays(eq(1), anyCollection(), any())).thenReturn(List.of(held));

        RoomAvailabilityResponse overlap = service.getAvailability(1, today.plusDays(12), today.plusDays(14));
        assertFalse(overlap.available());
        assertTrue(overlap.message().contains("đã có khách đặt"));

        // Nhận phòng đúng ngày khách trước trả phòng: không trùng
        RoomAvailabilityResponse turnover = service.getAvailability(1, today.plusDays(13), today.plusDays(15));
        assertTrue(turnover.available());

        // Không truyền ngày: chỉ trả lịch đã kín
        RoomAvailabilityResponse scheduleOnly = service.getAvailability(1, null, null);
        assertNull(scheduleOnly.available());
        assertEquals(List.of(held), scheduleOnly.bookedRanges());
    }

    @Test
    void availabilityReportsInvalidDatesWithoutThrowing() {
        when(roomRepository.findWithDetailsById(1)).thenReturn(Optional.of(room(1, "101", 2, 1, RoomStatus.ACTIVE)));
        when(bookingDetailRepository.findHoldingStays(eq(1), anyCollection(), any())).thenReturn(List.of());

        RoomAvailabilityResponse result = service.getAvailability(1, today.plusDays(4), today.plusDays(2));
        assertFalse(result.available());
        assertEquals("Ngày check-out phải sau ngày check-in.", result.message());
    }
}
