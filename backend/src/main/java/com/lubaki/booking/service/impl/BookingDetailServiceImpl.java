package com.lubaki.booking.service.impl;

import com.lubaki.booking.dto.BookingDetailDTO;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.fee.entity.ExtraFee;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.fee.repository.ExtraFeeRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.booking.service.BookingDetailService;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.common.util.RoomPriceCalculator;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BookingDetailServiceImpl implements BookingDetailService {
    private static final Set<BookingStatus> LOCKED_STATUSES = Set.of(
            BookingStatus.CHECKED_OUT,
            BookingStatus.CANCELLED,
            BookingStatus.REJECTED,
            BookingStatus.EXPIRED
    );

    private final BookingDetailRepository bookingDetailRepository;
    private final BookingRepository bookingRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final ExtraFeeRepository extraFeeRepository;
    private final InvoiceRepository invoiceRepository;
    private final RoomRepository roomRepository;
    private final ActivityLogManagerService activityLogManagerService;

    @Override
    public BookingDetailDTO getById(Integer id) {
        BookingDetailDTO dto = bookingDetailRepository.findByIdBookId(id);
        if (dto == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chi tiết đơn đặt phòng #" + id);
        }
        return dto;
    }

    @Transactional
    @Override
    public boolean updateCheckInCheckOutTime(LocalDate checkInDate, LocalTime checkInTime, LocalDate checkOutDate, LocalTime checkOutTime, Integer bookingId) {
        if (checkInDate == null || checkOutDate == null || !checkOutDate.isAfter(checkInDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày trả phòng phải sau ngày nhận phòng.");
        }

        Booking booking = bookingRepository.lockById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng #" + bookingId));

        if (LOCKED_STATUSES.contains(booking.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn đã kết thúc, không thể thay đổi ngày/giờ lưu trú.");
        }

        List<BookingDetail> details = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId));
        if (details.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chi tiết phòng của đơn #" + bookingId);
        }

        BookingDetail first = details.get(0);
        if (booking.getStatus() == BookingStatus.CHECKED_IN && !checkInDate.equals(first.getCheckInDate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khách đã nhận phòng, không thể thay đổi ngày nhận phòng.");
        }
        if (booking.getStatus() != BookingStatus.CHECKED_IN
                && !checkInDate.equals(first.getCheckInDate())
                && checkInDate.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày nhận phòng mới không được ở trong quá khứ.");
        }

        // Khóa phòng theo thứ tự ID để tránh race condition khi kiểm tra trùng lịch
        List<Integer> roomIds = details.stream()
                .map(d -> d.getRoom().getId())
                .distinct()
                .sorted()
                .toList();
        roomRepository.lockRoomsForBooking(roomIds);

        // Kiểm tra trùng lịch theo ngày và trùng giờ nhận/trả cùng ngày với các đơn khác
        for (BookingDetail detail : details) {
            if (bookingDetailRepository.existsOverlapExcludingBooking(
                    detail.getRoom().getId(), checkInDate, checkOutDate, bookingId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Phòng " + detail.getRoom().getRoomNumber() + " đã có khách khác đặt trong khoảng thời gian mới.");
            }
            checkSameDayTimeConflict(detail, checkInDate, checkInTime, checkOutDate, checkOutTime);
        }

        String beforeData = String.format("checkIn=%s %s, checkOut=%s %s",
                first.getCheckInDate(), first.getCheckInTime(), first.getCheckOutDate(), first.getCheckOutTime());

        int updated = bookingDetailRepository.updateCheckInCheckOutTime(checkInDate, checkInTime, checkOutDate, checkOutTime, bookingId);
        if (updated > 0) {
            // Đồng bộ lại ngày/giờ mới vào các entity đang giữ để không bị ghi đè dữ liệu cũ khi save()
            long nights = Math.max(1, ChronoUnit.DAYS.between(checkInDate, checkOutDate));
            for (BookingDetail detail : details) {
                detail.setCheckInDate(checkInDate);
                detail.setCheckInTime(checkInTime);
                detail.setCheckOutDate(checkOutDate);
                detail.setCheckOutTime(checkOutTime);
                detail.setNumberOfNight((int) nights);
            }
            // Tính lại tiền phòng, tổng đơn và hóa đơn theo số đêm mới
            recalculateTotalsAfterDateChange(booking, details, checkInDate, checkOutDate);

            String afterData = String.format("checkIn=%s %s, checkOut=%s %s, totalOfBooking=%s",
                    checkInDate, checkInTime, checkOutDate, checkOutTime, booking.getTotalOfBooking());
            activityLogManagerService.record("Đổi ngày/giờ lưu trú", "Đơn #" + bookingId,
                    "Cập nhật thời gian nhận - trả phòng", beforeData, afterData);
        }
        return updated > 0;
    }

    /** Tính lại tiền phòng, tổng đơn và cập nhật hóa đơn khi số đêm thay đổi. */
    private void recalculateTotalsAfterDateChange(Booking booking, List<BookingDetail> details,
                                                  LocalDate checkInDate, LocalDate checkOutDate) {
        long nights = Math.max(1, ChronoUnit.DAYS.between(checkInDate, checkOutDate));
        Integer bookingId = booking.getId();

        // QTA-05: tính lại tiền phòng theo từng đêm mới và cập nhật đơn giá trung bình vào BookingDetails
        BigDecimal roomTotal = BigDecimal.ZERO;
        for (BookingDetail detail : details) {
            BigDecimal basePrice = detail.getRoom() != null && detail.getRoom().getBasePrice() != null
                    ? detail.getRoom().getBasePrice()
                    : detail.getPricePerNight();
            BigDecimal lineTotal = RoomPriceCalculator.calculateRoomTotal(basePrice, checkInDate, checkOutDate);
            detail.setPricePerNight(RoomPriceCalculator.averagePricePerNight(lineTotal, nights));
            bookingDetailRepository.save(detail);
            roomTotal = roomTotal.add(lineTotal);
        }

        BigDecimal serviceTotal = bookingServiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .map(s -> s.getUnitPrice().multiply(BigDecimal.valueOf(s.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal extraFeeTotal = extraFeeRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .map(ExtraFee::getAmountOfFee)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // QTE-04: kiểm tra lại điều kiện tối thiểu của voucher và tính lại giảm giá theo tiền phòng/dịch vụ mới
        BigDecimal subtotal = roomTotal.add(serviceTotal);
        Voucher voucher = booking.getVoucher();
        BigDecimal discount;
        if (voucher != null) {
            BigDecimal minValue = voucher.getMinValueOfBooking() != null
                    ? voucher.getMinValueOfBooking()
                    : BigDecimal.ZERO;
            discount = subtotal.compareTo(minValue) >= 0
                    ? BookingQuoteServiceImpl.calculateDiscount(subtotal, voucher)
                    : BigDecimal.ZERO;
            booking.setDiscountAmount(discount);
        } else {
            discount = booking.getDiscountAmount() != null ? booking.getDiscountAmount() : BigDecimal.ZERO;
        }
        BigDecimal stayAfterDiscount = subtotal.subtract(discount).max(BigDecimal.ZERO);

        booking.setTotalOfBooking(stayAfterDiscount.add(extraFeeTotal));
        bookingRepository.save(booking);

        List<Invoice> invoices = invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId));
        Invoice bookingInvoice = invoices.stream()
                .filter(inv -> inv.getInvoiceType() == InvoiceType.BOOKING)
                .findFirst()
                .orElse(null);
        if (bookingInvoice == null) {
            return;
        }

        BigDecimal taxPercent = bookingInvoice.getTaxPercent() != null
                ? bookingInvoice.getTaxPercent()
                : BookingQuoteServiceImpl.TAX_PERCENT;
        BigDecimal newInvoiceTotal = stayAfterDiscount
                .multiply(BigDecimal.valueOf(100).add(taxPercent))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

        if (bookingInvoice.getStatus() == InvoiceStatus.UNPAID) {
            bookingInvoice.setAmount(newInvoiceTotal);
            invoiceRepository.save(bookingInvoice);
            return;
        }

        if (bookingInvoice.getStatus() == InvoiceStatus.PAID) {
            // Chỉ tính tổng đã thu (PAID), không cộng dồn hóa đơn chênh lệch UNPAID cũ nếu sửa ngày nhiều lần
            BigDecimal currentPaid = invoices.stream()
                    .filter(inv -> (inv.getInvoiceType() == InvoiceType.BOOKING || inv.getInvoiceType() == InvoiceType.ADJUSTMENT)
                            && inv.getStatus() == InvoiceStatus.PAID)
                    .map(Invoice::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            Invoice pendingAdjustment = invoices.stream()
                    .filter(inv -> inv.getInvoiceType() == InvoiceType.ADJUSTMENT && inv.getStatus() == InvoiceStatus.UNPAID)
                    .findFirst()
                    .orElse(null);

            BigDecimal diff = newInvoiceTotal.subtract(currentPaid);
            if (diff.signum() == 0) {
                if (pendingAdjustment != null) {
                    invoiceRepository.delete(pendingAdjustment);
                }
                return;
            }
            Invoice adjustment = pendingAdjustment != null ? pendingAdjustment : new Invoice();
            adjustment.setBooking(booking);
            adjustment.setInvoiceType(InvoiceType.ADJUSTMENT);
            adjustment.setTaxPercent(taxPercent);
            adjustment.setAmount(diff);
            adjustment.setPaymentMethod(PaymentMethod.CASH);
            // Tạo trạng thái UNPAID để lễ tân xác nhận đã thu thêm / đã hoàn tiền tại quầy
            adjustment.setStatus(InvoiceStatus.UNPAID);
            adjustment.setNote(diff.signum() > 0
                    ? "Thu thêm chênh lệch khi đổi ngày lưu trú tại quầy"
                    : "Hoàn lại chênh lệch khi đổi ngày lưu trú tại quầy");
            if (adjustment.getCreateAt() == null) {
                adjustment.setCreateAt(LocalDateTime.now());
            }
            invoiceRepository.save(adjustment);
        }
    }

    /** Kiểm tra giờ nhận/trả phòng mới không đè lên giờ trả/nhận của đơn khác trong cùng ngày. */
    private void checkSameDayTimeConflict(BookingDetail detail, LocalDate newCheckInDate, LocalTime newCheckInTime,
                                          LocalDate newCheckOutDate, LocalTime newCheckOutTime) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("HH:mm");
        Integer roomId = detail.getRoom().getId();
        String roomNumber = detail.getRoom().getRoomNumber();
        LocalTime effectiveIn = newCheckInTime != null ? newCheckInTime : LocalTime.of(14, 0);
        LocalTime effectiveOut = newCheckOutTime != null ? newCheckOutTime : LocalTime.of(12, 0);

        for (BookingDetail other : bookingDetailRepository.findSameDayDepartures(
                roomId, newCheckInDate, detail.getId(), BookingStatus.HOLDING_ROOM)) {
            LocalTime otherOut = other.getCheckOutTime() != null ? other.getCheckOutTime() : LocalTime.of(12, 0);
            if (!effectiveIn.isAfter(otherOut)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, String.format(
                        "Phòng %s có đơn #%d trả phòng lúc %s ngày %s, giờ nhận phòng mới phải sau %s.",
                        roomNumber, other.getBooking().getId(), otherOut.format(fmt), newCheckInDate, otherOut.format(fmt)));
            }
        }

        for (BookingDetail other : bookingDetailRepository.findSameDayArrivals(
                roomId, newCheckOutDate, detail.getId(), BookingStatus.HOLDING_ROOM)) {
            LocalTime otherIn = other.getCheckInTime() != null ? other.getCheckInTime() : LocalTime.of(14, 0);
            if (!effectiveOut.isBefore(otherIn)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, String.format(
                        "Phòng %s có đơn #%d nhận phòng lúc %s ngày %s, giờ trả phòng mới phải trước %s.",
                        roomNumber, other.getBooking().getId(), otherIn.format(fmt), newCheckOutDate, otherIn.format(fmt)));
            }
        }
    }
}
