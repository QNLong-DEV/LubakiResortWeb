package com.lubaki.booking.service.impl;

import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.service.enums.ServiceStatus;
import com.lubaki.voucher.enums.VoucherStatus;
import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.BookingQuoteResponse;
import com.lubaki.room.entity.Room;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.voucher.entity.Voucher;

import com.lubaki.booking.service.BookingQuoteService;
import com.lubaki.common.util.RoomPriceCalculator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.service.repository.ServiceRepository;
import com.lubaki.voucher.repository.VoucherRepository;

@Service
public class BookingQuoteServiceImpl implements BookingQuoteService {

    // Khi tạo hóa đơn, lưu mức này vào Invoices.taxPercent để đơn cũ giữ đúng mức thuế đã tính
    public static final BigDecimal TAX_PERCENT = new BigDecimal("8");

    private static final BigDecimal HUNDRED = new BigDecimal("100");

    private final RoomRepository roomRepository;
    private final ServiceRepository serviceRepository;
    private final VoucherRepository voucherRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingRepository bookingRepository;

    public BookingQuoteServiceImpl(RoomRepository roomRepository,
                                   ServiceRepository serviceRepository,
                                   VoucherRepository voucherRepository,
                                   BookingDetailRepository bookingDetailRepository, BookingRepository bookingRepository) {
        this.roomRepository = roomRepository;
        this.serviceRepository = serviceRepository;
        this.voucherRepository = voucherRepository;
        this.bookingDetailRepository = bookingDetailRepository;
        this.bookingRepository = bookingRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public BookingQuoteResponse quote(BookingQuoteRequest request) {
        return calculate(request, null);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingQuoteResponse quoteForModification(BookingQuoteRequest request, Integer bookingId) {
        return calculate(request, bookingId);
    }

    /**
     * Tính tiền chung cho cả đặt mới và cập nhật đơn.
     * modifyingBookingId: null khi đặt đơn mới; có giá trị khi đang cập nhật đơn đó (UC13).
     */
    private BookingQuoteResponse calculate(BookingQuoteRequest request, Integer modifyingBookingId) {
        List<BookingQuoteResponse.RoomLine> roomLines = buildRoomLines(request.rooms(), modifyingBookingId);
        List<BookingQuoteResponse.ServiceLine> serviceLines = buildServiceLines(request.services());

        BigDecimal roomTotal = roomLines.stream()
                .map(BookingQuoteResponse.RoomLine::cost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal serviceTotal = serviceLines.stream()
                .map(BookingQuoteResponse.ServiceLine::cost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = roomTotal.add(serviceTotal);

        Voucher voucher = null;
        String voucherError = null;
        String voucherCode = request.voucherCode() == null ? "" : request.voucherCode().trim().toUpperCase();
        if (!voucherCode.isEmpty()) {
            voucher = voucherRepository.findByVoucherCode(voucherCode).orElse(null);
            voucherError = modifyingBookingId == null
                    ? findVoucherError(voucher, subtotal, LocalDateTime.now(), request.accountId())
                    : findModificationVoucherError(voucher, subtotal);
            if (voucherError != null) {
                voucher = null;
            }
        }

        // Tổng = (Tạm tính - Giảm giá) * (1 + %thuế / 100)
        BigDecimal discount = calculateDiscount(subtotal, voucher);
        BigDecimal afterDiscount = subtotal.subtract(discount);
        BigDecimal total = afterDiscount
                .multiply(HUNDRED.add(TAX_PERCENT))
                .divide(HUNDRED, 0, RoundingMode.HALF_UP);
        BigDecimal tax = total.subtract(afterDiscount);
        boolean payable = roomLines.stream().allMatch(line -> line.problem() == null);

        return new BookingQuoteResponse(
                roomLines,
                serviceLines,
                roomTotal,
                serviceTotal,
                subtotal,
                voucher == null ? null : voucher.getVoucherCode(),
                voucherError,
                discount,
                TAX_PERCENT,
                tax,
                total,
                payable
        );
    }

    // Giảm giá = min(Tạm tính * %giảm / 100, maxDiscountValue). maxDiscountValue null là không giới hạn
    public static BigDecimal calculateDiscount(BigDecimal subtotal, Voucher voucher) {
        if (voucher == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal discount = subtotal
                .multiply(voucher.getDiscountPercent())
                .divide(HUNDRED, 0, RoundingMode.HALF_UP);
        BigDecimal maxDiscount = voucher.getMaxDiscountValue();
        return maxDiscount == null ? discount : discount.min(maxDiscount);
    }

    private List<BookingQuoteResponse.RoomLine> buildRoomLines(List<BookingQuoteRequest.RoomItem> items,
                                                               Integer modifyingBookingId) {
        List<BookingQuoteResponse.RoomLine> lines = new ArrayList<>();
        for (int i = 0; i < items.size(); i++) {
            BookingQuoteRequest.RoomItem item = items.get(i);
            Room room = roomRepository.findById(item.roomId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Không tìm thấy phòng: " + item.roomId()));

            String problem = findRoomProblem(room, item, items.subList(0, i), modifyingBookingId);
            long nights = ChronoUnit.DAYS.between(item.checkInDate(), item.checkOutDate());
            // QTA-05: tính giá từng đêm theo ngày thường (100%), cuối tuần T6-CN (120%), lễ/Tết (150%)
            BigDecimal cost = problem == null
                    ? RoomPriceCalculator.calculateRoomTotal(room.getBasePrice(), item.checkInDate(), item.checkOutDate())
                    : BigDecimal.ZERO;
            BigDecimal displayPricePerNight = problem == null && nights > 0
                    ? RoomPriceCalculator.averagePricePerNight(cost, nights)
                    : room.getBasePrice();

            lines.add(new BookingQuoteResponse.RoomLine(
                    room.getId(),
                    room.getRoomNumber(),
                    room.getRoomName(),
                    item.checkInDate(),
                    item.checkOutDate(),
                    Math.max(nights, 0),
                    displayPricePerNight,
                    cost,
                    problem
            ));
        }
        return lines;
    }

    private String findRoomProblem(Room room,
                                   BookingQuoteRequest.RoomItem item,
                                   List<BookingQuoteRequest.RoomItem> previousItems,
                                   Integer modifyingBookingId) {
        if (room.getStatus() != RoomStatus.ACTIVE) {
            return "Phòng hiện không nhận đặt.";
        }
        if (item.checkInDate().isBefore(LocalDate.now())) {
            return "Ngày check-in không được ở trong quá khứ.";
        }
        if (!item.checkOutDate().isAfter(item.checkInDate())) {
            return "Ngày check-out phải sau ngày check-in.";
        }
        boolean duplicated = previousItems.stream().anyMatch(previous ->
                previous.roomId().equals(item.roomId())
                        && item.checkInDate().isBefore(previous.checkOutDate())
                        && item.checkOutDate().isAfter(previous.checkInDate()));
        // Đang cập nhật đơn thì bỏ qua lịch cũ của chính đơn đó
        boolean bookedByOthers = modifyingBookingId == null
                ? bookingDetailRepository.existsOverlap(room.getId(), item.checkInDate(), item.checkOutDate())
                : bookingDetailRepository.existsOverlapExcludingBooking(
                        room.getId(), item.checkInDate(), item.checkOutDate(), modifyingBookingId);
        if (duplicated || bookedByOthers) {
            return "Trùng lịch: phòng đã có khách trong khoảng thời gian này.";
        }
        return null;
    }

    private List<BookingQuoteResponse.ServiceLine> buildServiceLines(List<BookingQuoteRequest.ServiceItem> items) {
        if (items == null) {
            return List.of();
        }
        List<BookingQuoteResponse.ServiceLine> lines = new ArrayList<>();
        for (BookingQuoteRequest.ServiceItem item : items) {
            ServiceEntity service = serviceRepository.findById(item.serviceId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Không tìm thấy dịch vụ: " + item.serviceId()));
            if (service.getStatus() != ServiceStatus.ACTIVE) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Dịch vụ không còn hoạt động: " + service.getServiceName());
            }
            lines.add(new BookingQuoteResponse.ServiceLine(
                    service.getId(),
                    service.getServiceName(),
                    item.quantity(),
                    service.getServicePrice(),
                    service.getServicePrice().multiply(BigDecimal.valueOf(item.quantity()))
            ));
        }
        return lines;
    }

    private String findVoucherError(Voucher voucher, BigDecimal subtotal, LocalDateTime now, Integer accountId) {
        if (voucher == null) {
            return "Mã voucher không tồn tại hoặc đã hết hiệu lực.";
        }
        if (voucher.getStatus() != VoucherStatus.ACTIVE || now.isAfter(voucher.getEndAt())) {
            return "Mã " + voucher.getVoucherCode() + " đã hết hạn.";
        }
        if (now.isBefore(voucher.getStartAt())) {
            return "Mã " + voucher.getVoucherCode() + " chưa đến thời gian áp dụng.";
        }
        if (voucher.getUsageLimit() != null && voucher.getUsageCount() >= voucher.getUsageLimit()) {
            return "Mã " + voucher.getVoucherCode() + " đã hết lượt sử dụng.";
        }
        if (accountId != null && bookingRepository.existsByAccount_IdAndVoucher_IdAndStatusIn(
                accountId, voucher.getId(), BookingStatus.VOUCHER_USED)) {
            return "Bạn đã sử dụng mã " + voucher.getVoucherCode() + ". Mỗi mã chỉ được dùng một lần.";
        }
        if (subtotal.compareTo(voucher.getMinValueOfBooking()) < 0) {
            return "Mã " + voucher.getVoucherCode() + " chưa đạt giá trị đơn tối thiểu.";
        }
        return null;
    }

    /**
     * QTE-04: khi cập nhật đơn, voucher cũ chỉ cần đơn mới còn đạt giá trị tối thiểu.
     * Mức giảm tối đa vẫn được áp dụng trong calculateDiscount.
     */
    private String findModificationVoucherError(Voucher voucher, BigDecimal subtotal) {
        if (voucher == null) {
            return "Không tìm thấy voucher của đơn.";
        }
        if (subtotal.compareTo(voucher.getMinValueOfBooking()) < 0) {
            return "Đơn mới chưa đạt giá trị tối thiểu của mã " + voucher.getVoucherCode() + ".";
        }
        return null;
    }
}
