package com.lubaki.room.service.impl;

import com.lubaki.room.dto.CustomerRoomResponse;
import com.lubaki.room.dto.RoomAvailabilityResponse;
import com.lubaki.room.dto.StayRange;
import com.lubaki.room.entity.Floor;
import com.lubaki.room.entity.Room;
import com.lubaki.room.entity.RoomImage;
import com.lubaki.room.entity.RoomType;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.room.repository.RoomImageRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.room.service.CustomerRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomerRoomServiceImpl implements CustomerRoomService {

    private final RoomRepository roomRepository;
    private final RoomImageRepository roomImageRepository;
    private final BookingDetailRepository bookingDetailRepository;

    @Override
    public List<CustomerRoomResponse> getRooms(LocalDate checkIn, LocalDate checkOut, Integer guests, Integer roomTypeId) {
        boolean filterByDate = checkIn != null || checkOut != null;
        if (filterByDate) {
            String problem = findStayProblem(checkIn, checkOut);
            if (problem != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, problem);
            }
        }

        List<Room> rooms = roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE).stream()
                .filter(room -> guests == null || room.getRoomType().getMaxCapacity() >= guests)
                .filter(room -> roomTypeId == null || room.getRoomType().getId().equals(roomTypeId))
                .toList();

        Map<Integer, List<String>> images = loadImages(rooms.stream().map(Room::getId).toList());
        Set<Integer> heldRoomIds = filterByDate
                ? new HashSet<>(bookingDetailRepository.findHeldRoomIds(checkIn, checkOut, BookingStatus.HOLDING_ROOM))
                : Set.of();

        return rooms.stream()
                .map(room -> toResponse(room, images.getOrDefault(room.getId(), List.of()),
                        filterByDate ? !heldRoomIds.contains(room.getId()) : null))
                .toList();
    }

    @Override
    public CustomerRoomResponse getRoom(Integer roomId) {
        Room room = findActiveRoom(roomId);
        List<String> images = loadImages(List.of(roomId)).getOrDefault(roomId, List.of());
        return toResponse(room, images, null);
    }

    @Override
    public RoomAvailabilityResponse getAvailability(Integer roomId, LocalDate checkIn, LocalDate checkOut) {
        findActiveRoom(roomId);
        List<StayRange> booked = bookingDetailRepository.findHoldingStays(
                roomId, BookingStatus.HOLDING_ROOM, LocalDate.now());

        if (checkIn == null && checkOut == null) {
            return new RoomAvailabilityResponse(roomId, null, null, null, null, booked);
        }

        String problem = findStayProblem(checkIn, checkOut);
        if (problem == null) {
            // Trả phòng và nhận phòng cùng một ngày không bị tính là trùng lịch
            StayRange conflict = booked.stream()
                    .filter(stay -> checkIn.isBefore(stay.checkOut()) && checkOut.isAfter(stay.checkIn()))
                    .findFirst()
                    .orElse(null);
            if (conflict != null) {
                problem = "Phòng đã có khách đặt từ " + conflict.checkIn() + " đến " + conflict.checkOut()
                        + ", vui lòng chọn ngày khác.";
            }
        }
        return new RoomAvailabilityResponse(roomId, checkIn, checkOut, problem == null,
                problem == null ? "Phòng còn trống trong thời gian này." : problem, booked);
    }

    // Phòng không tồn tại hoặc không ở trạng thái ACTIVE thì khách không xem được
    private Room findActiveRoom(Integer roomId) {
        return roomRepository.findWithDetailsById(roomId)
                .filter(room -> room.getStatus() == RoomStatus.ACTIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy phòng hoặc phòng hiện không nhận đặt: " + roomId));
    }

    // Cùng quy tắc với frontend (roomAvailability.getStayStatus)
    private String findStayProblem(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) {
            return "Vui lòng chọn đủ ngày check-in và check-out.";
        }
        if (checkIn.isBefore(LocalDate.now())) {
            return "Ngày check-in không được ở trong quá khứ.";
        }
        if (!checkOut.isAfter(checkIn)) {
            return "Ngày check-out phải sau ngày check-in.";
        }
        return null;
    }

    private Map<Integer, List<String>> loadImages(Collection<Integer> roomIds) {
        if (roomIds.isEmpty()) {
            return Map.of();
        }
        return roomImageRepository.findByRoom_IdInOrderByIdAsc(roomIds).stream()
                .collect(Collectors.groupingBy(image -> image.getRoom().getId(),
                        Collectors.mapping(RoomImage::getImgUrl, Collectors.toList())));
    }

    private CustomerRoomResponse toResponse(Room room, List<String> images, Boolean available) {
        RoomType type = room.getRoomType();
        Floor floor = room.getFloor();
        return new CustomerRoomResponse(
                room.getId(),
                room.getRoomNumber(),
                room.getRoomName(),
                room.getDescription(),
                room.getBasePrice(),
                room.getStatus().name(),
                floor.getId(),
                floor.getFloorNumber(),
                floor.getZone() != null ? floor.getZone().getId() : null,
                floor.getZone() != null ? floor.getZone().getZoneName() : null,
                type.getId(),
                type.getTypeName(),
                type.getMaxCapacity(),
                type.getAreaM2(),
                type.getBedInfo(),
                images.isEmpty() ? null : images.get(0),
                images,
                available
        );
    }
}
