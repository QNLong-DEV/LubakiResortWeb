package com.lubaki.service.impl.manager;

import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.impl.BookingQuoteServiceImpl;
import com.lubaki.service.impl.CustomerBookingQueryServiceImpl;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import com.lubaki.entity.*;
import com.lubaki.enums.BookingStatus;
import com.lubaki.dto.BookingDTO;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.InvoiceRepository;
import com.lubaki.repository.RoomRepository;
import com.lubaki.dto.CustomerOrderResponse;
import com.lubaki.service.manager.ActivityLogManagerService;
import com.lubaki.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor

public class BookingManagerServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final InvoiceRepository invoiceRepository;
    private final ActivityLogManagerService activityLogManagerService;
    private final VoucherRepository voucherRepository;
    @Override
    public List<BookingDTO> getAll() {
        return bookingRepository.getAll();
    }

    @Override
    @Transactional
    public void updateStatus(Integer bookingId, BookingStatus status) {
        if (status == null) {
            throw new IllegalArgumentException("Trạng thái đặt phòng không được để trống!");
        }
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng #" + bookingId));

        // Đọc trước khi UPDATE: câu UPDATE native không cập nhật lại object booking đang giữ
        BookingStatus oldStatus = booking.getStatus();
        Voucher voucher = booking.getVoucher();

        bookingRepository.updateStatus(bookingId, status.name());

        // Xác nhận đơn = đã nhận tiền đặt phòng. Nhận/trả phòng cũng đảm bảo hóa đơn đã PAID
        if (status == BookingStatus.CONFIRMED || status == BookingStatus.CHECKED_IN
                || status == BookingStatus.CHECKED_OUT) {
            bookingRepository.markBookingInvoicePaid(bookingId);
        }
        if (status == BookingStatus.CHECKED_OUT) {
            billUninvoicedExtraFees(bookingId);
        }

        // QTB-01: đơn bị hủy / từ chối / hết hạn không tính là đã dùng voucher nên trả lại một lượt.
        // Chỉ trả khi đơn đang giữ lượt (oldStatus thuộc VOUCHER_USED), nên đổi trạng thái nhiều lần cũng không trả hai lần
        boolean wasUsing = BookingStatus.VOUCHER_USED.contains(oldStatus);
        boolean nowReleased = !BookingStatus.VOUCHER_USED.contains(status);
        if (voucher != null && wasUsing && nowReleased) {
            voucherRepository.releaseUsage(voucher.getId());
        }

        activityLogManagerService.record(actionNameOf(status), "Đơn #" + bookingId,
                "Chuyển trạng thái sang " + status, "status=" + oldStatus, "status=" + status);
    }

    @Override
    public List<CustomerOrderResponse.InvoiceLine> getInvoices(Integer bookingId) {
        return invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .map(CustomerBookingQueryServiceImpl::toInvoiceLine)
                .toList();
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
        BookingStatus currentStatus = bookingRepository.findById(bookingId)
                .map(Booking::getStatus)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn đặt phòng #" + bookingId));
        bookingRepository.addExtraFee(bookingId, typeOfFeeId, amount, note);
        // totalOfBooking lưu giá trị chưa thuế; phụ thu không tính thuế nên cộng thẳng
        bookingRepository.increaseTotalBooking(bookingId, amount);
        // Khách đã trả phòng thì không còn lần checkout nào để gom phí, lập hóa đơn phụ thu ngay
        if (currentStatus == BookingStatus.CHECKED_OUT) {
            billUninvoicedExtraFees(bookingId);
        }
    }

    /**
     * Gom toàn bộ phụ thu chưa lập hóa đơn của đơn vào một hóa đơn EXTRA_FEE (thuế 0%)
     * và gắn ExtraFees.invoiceID để biết khoản phí thuộc hóa đơn nào.
     */
    private void billUninvoicedExtraFees(Integer bookingId) {
        BigDecimal pending = bookingRepository.sumUninvoicedExtraFees(bookingId);
        if (pending == null || pending.signum() <= 0) {
            return;
        }
        bookingRepository.insertExtraFeeInvoice(pending, bookingId);
        Integer invoiceId = bookingRepository.getLastInsertId();
        bookingRepository.attachUninvoicedExtraFees(bookingId, invoiceId);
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
        Integer accountID
    ) {
        // Bookings.accountID là NOT NULL: báo lỗi rõ ràng thay vì lỗi SQL
        if (accountID == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tài khoản khách hàng (accountId) cho đơn đặt phòng.");
        }

        // tính số đêm
        long nights = ChronoUnit.DAYS.between(checkInDate, checkOutDate);
        int numberOfNight = (int) (nights > 0 ? nights : 1);

        // tính số đêm * giá phòng 1 đêm
        BigDecimal pricePerNight = roomRepository.findById(roomId)
                .map(Room::getBasePrice)
                .orElse(new BigDecimal("1000000"));

        // Bookings lưu giá trị chưa thuế, hóa đơn đặt phòng lưu số tiền đã gồm thuế
        BigDecimal roomCost = pricePerNight.multiply(BigDecimal.valueOf(numberOfNight));

        BigDecimal invoiceAmount = roomCost
                .multiply(BigDecimal.valueOf(100).add(BookingQuoteServiceImpl.TAX_PERCENT))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

        // Đơn mới luôn chờ thanh toán; manager xác nhận sau bằng PUT /{id}/status
        BookingStatus bookingStatus = BookingStatus.PENDING;

        bookingRepository.insertBooking(
                1,
                amountOfPeople != null && amountOfPeople > 0 ? amountOfPeople : 2,
                roomCost,
                bookingStatus.name(),
                nameOfCustomer,
                phone,
                email,
                accountID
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

        bookingRepository.insertInvoice(BookingQuoteServiceImpl.TAX_PERCENT, invoiceAmount, bookingId);

        // Thêm mới: không có dữ liệu trước, dữ liệu sau là thông tin đơn vừa tạo
        String afterData = String.format(
                "status=%s, accountId=%d, roomId=%d, checkIn=%s, checkOut=%s, amountOfPeople=%s, totalOfBooking=%s, invoiceAmount=%s",
                bookingStatus, accountID, roomId, checkInDate, checkOutDate, amountOfPeople, roomCost, invoiceAmount);
        activityLogManagerService.record(actionNameOf(bookingStatus), "Đơn #" + bookingId,
                "Tạo đơn đặt phòng tại quầy", null, afterData);
        return bookingId;
    }

    @Override
    public List<Map<String, Object>> getRooms() {
        return roomRepository.getAllRoomsNative();
    }

    @Override
    public List<BookingDTO> getBookingsByCreatedAtDESC() {
        return bookingRepository.getBookingsByCreatedAtDESC();
    }

    private static String actionNameOf(BookingStatus status) {
        return switch (status) {
            case PENDING -> "Tạo đơn đặt phòng chờ xác nhận";
            case CONFIRMED -> "Xác nhận đặt phòng";
            case CHECKED_IN -> "Khách nhận phòng (Check-in)";
            case CHECKED_OUT -> "Khách trả phòng (Check-out)";
            case CANCELLED -> "Hủy đơn đặt phòng";
            case REJECTED -> "Từ chối đặt phòng";
            case EXPIRED -> "Đơn đặt phòng hết hạn";
        };
    }
}
