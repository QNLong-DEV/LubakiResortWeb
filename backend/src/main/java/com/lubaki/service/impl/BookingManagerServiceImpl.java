package com.lubaki.service.impl;

import com.lubaki.dto.BookingDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.entity.Room;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.RoomRepository;
import com.lubaki.service.ActivityLogManagerService;
import com.lubaki.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor

public class BookingManagerServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final ActivityLogManagerService activityLogManagerService;
    @Override
    public List<BookingDTO> getAll() {
        return bookingRepository.getAll();
    }

    @Override
    @Transactional
    public void updateStatus(Integer bookingId, String status) {
        bookingRepository.updateStatus(bookingId, status);
        String actionName = switch (status) {
            case "CONFIRMED" -> "Xác nhận đặt phòng";
            case "CHECKED_IN" -> "Khách nhận phòng (Check-in)";
            case "CHECKED_OUT" -> "Khách trả phòng (Check-out)";
            case "CANCELLED" -> "Hủy đơn đặt phòng";
            default -> "Cập nhật trạng thái đặt phòng";
        };
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Đơn #" + bookingId);
        log.setDescription("Chuyển trạng thái sang " + status);
        log.setPerformedBy("Quản lý");
        log.setStatus("SUCCESS");
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
    }

    @Override
    public List<Map<String, Object>> getTypeOfFees() {
        return bookingRepository.getTypeOfFees();
    }

    @Override
    public List<Map<String, Object>> getExtraFeesByBookingId(Integer bookingId) {
        return bookingRepository.getExtraFeesByBookingId(bookingId);
    }

    @Override
    @Transactional
    public void addExtraFee(Integer bookingId, Integer typeOfFeeId, BigDecimal amount, String note) {
        bookingRepository.addExtraFee(bookingId, typeOfFeeId, amount, note);
        bookingRepository.increaseTotalBooking(bookingId, amount);
    }

    @Override
    @Transactional
    public Integer createBooking(
        String nameOfCustomer,
        String phone,
        String email,
        Integer roomId,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        Integer amountOfPeople,
        String status
    ) {
        long nights = ChronoUnit.DAYS.between(checkInDate, checkOutDate);
        int numberOfNight = (int) (nights > 0 ? nights : 1);

        BigDecimal pricePerNight = roomRepository.findById(roomId)
                .map(Room::getBasePrice)
                .orElse(new BigDecimal("1000000"));

        BigDecimal roomCost = pricePerNight.multiply(BigDecimal.valueOf(numberOfNight));
        BigDecimal total = roomCost.multiply(new BigDecimal("1.08")).setScale(0, RoundingMode.HALF_UP);

        String bookingStatus = (status != null && !status.isBlank()) ? status : "CONFIRMED";

        bookingRepository.insertBooking(
                1,
                amountOfPeople != null && amountOfPeople > 0 ? amountOfPeople : 2,
                total,
                bookingStatus,
                nameOfCustomer,
                phone,
                email,
                1, // Default customer account
                checkInDate,
                checkOutDate
        );

        Integer bookingId = bookingRepository.getLastInsertId();

        bookingRepository.insertBookingDetail(
                pricePerNight,
                numberOfNight,
                checkInDate,
                checkOutDate,
                roomId,
                bookingId
        );

        bookingRepository.insertInvoice(total, bookingId);

        String actionName = switch (status) {
            case "CONFIRMED" -> "Xác nhận đặt phòng";
            case "CHECKED_IN" -> "Khách nhận phòng (Check-in)";
            case "CHECKED_OUT" -> "Khách trả phòng (Check-out)";
            case "CANCELLED" -> "Hủy đơn đặt phòng";
            default -> "Cập nhật trạng thái đặt phòng";
        };
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Đơn #" + bookingId);
        log.setDescription("Chuyển trạng thái sang " + status);
        log.setPerformedBy("Quản lý");
        log.setStatus("SUCCESS");
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
        return bookingId;
    }

    @Override
    public List<Map<String, Object>> getRooms() {
        return roomRepository.getAllRoomsNative();
    }
}
