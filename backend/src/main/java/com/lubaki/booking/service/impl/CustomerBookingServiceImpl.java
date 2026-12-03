package com.lubaki.booking.service.impl;

import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.BookingQuoteResponse;
import com.lubaki.booking.dto.CreateBookingRequest;
import com.lubaki.booking.dto.CreateBookingResponse;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.room.entity.Room;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.booking.service.BookingQuoteService;
import com.lubaki.booking.service.CustomerBookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerBookingServiceImpl implements CustomerBookingService {

    /** Thời gian giữ phòng cho đơn PENDING chưa thanh toán (frontend: HOLD_MINUTES). */
    public static final int HOLD_MINUTES = 15;
    private static final LocalTime CHECK_IN_TIME = LocalTime.of(14, 0);
    private static final LocalTime CHECK_OUT_TIME = LocalTime.of(12, 0);
    /** Trạng thái đơn được coi là "đã dùng" voucher (QTB-02). */
    private static final Set<BookingStatus> VOUCHER_USED_STATUSES = BookingStatus.VOUCHER_USED;

    private final AccountRepository accountRepository;
    private final RoomRepository roomRepository;
    private final VoucherRepository voucherRepository;
    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final InvoiceRepository invoiceRepository;
    private final BookingQuoteService bookingQuoteService;

    @Override
    @Transactional
    public CreateBookingResponse createBooking(CreateBookingRequest request) {
        Account account = findBookingAccount(request.accountId());

        // 1. Khóa phòng và voucher trước khi kiểm tra, để đơn khác tạo cùng lúc phải chờ
        //Lấy danh sách phòng và lock nó trong 1 transaction
        List<Integer> roomIds = request.rooms().stream().map(BookingQuoteRequest.RoomItem::roomId).distinct().toList();
        Map<Integer, Room> rooms = roomRepository.lockRoomsForBooking(roomIds).stream()
                .collect(Collectors.toMap(Room::getId, Function.identity()));
        // khóa voucher để usageCount không bị vượt giới hạn
        String voucherCode = normalizeVoucherCode(request.voucherCode());
        Voucher lockedVoucher = voucherCode == null ? null
                : voucherRepository.lockByVoucherCode(voucherCode).orElse(null);

        // 2. Tính tiền bằng đúng logic của API báo giá (giá lấy từ database) (validate các dữ liệu phòng, voucher, dịch vụ)
        BookingQuoteResponse quote = bookingQuoteService.quote(
                new BookingQuoteRequest(request.rooms(), request.services(), voucherCode, account.getId()));
        validate(request, quote, rooms, voucherCode);

        // 3. Bookings: totalOfBooking = tiền phòng + dịch vụ - giảm giá (chưa thuế, chưa có phụ thu)
        LocalDateTime now = LocalDateTime.now();
        Voucher voucher = quote.voucherCode() == null ? null : lockedVoucher;
        // QTB-02: mỗi tài khoản chỉ dùng một mã voucher một lần.
        // Đơn đã hủy / bị từ chối / hết hạn không tính là đã dùng (lượt voucher được trả lại).
        if (voucher != null && bookingRepository.existsByAccount_IdAndVoucher_IdAndStatusIn(
                account.getId(), voucher.getId(), VOUCHER_USED_STATUSES)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Bạn đã sử dụng mã " + voucher.getVoucherCode() + " cho một đơn khác. Mỗi mã chỉ được dùng một lần.");
        }
        BigDecimal totalOfBooking = quote.subtotal().subtract(quote.discountAmount());

        Booking booking = new Booking();
        booking.setAmountOfRoom(quote.rooms().size());
        booking.setAmountOfPeople(request.amountOfPeople());
        booking.setDiscountAmount(quote.discountAmount());
        booking.setTotalOfBooking(totalOfBooking);
        booking.setIsModified(false);
        booking.setStatus(BookingStatus.PENDING);
        booking.setNameOfCustomer(request.nameOfCustomer().trim());
        booking.setPhoneOfCustomer(blankToNull(request.phoneOfCustomer()));
        booking.setEmailOfCustomer(blankToNull(request.emailOfCustomer()));
        booking.setCreatedAt(now);
        booking.setAccount(account);
        booking.setVoucher(voucher);
        booking = bookingRepository.save(booking);

        // 4. BookingDetails: mỗi phòng một dòng, giá mỗi đêm lấy từ Rooms.basePrice
        for (BookingQuoteResponse.RoomLine line : quote.rooms()) {
            BookingDetail detail = new BookingDetail();
            detail.setPricePerNight(line.pricePerNight());
            detail.setNumberOfNight((int) line.numberOfNight());
            detail.setCheckInDate(line.checkInDate());
            detail.setCheckOutDate(line.checkOutDate());
            detail.setCheckInTime(CHECK_IN_TIME);
            detail.setCheckOutTime(CHECK_OUT_TIME);
            detail.setRoom(rooms.get(line.roomId()));
            detail.setBooking(booking);
            bookingDetailRepository.save(detail);
        }

        // 5. BookingServices: đơn giá lấy từ Services.servicePrice
        for (BookingQuoteResponse.ServiceLine line : quote.services()) {
            bookingServiceRepository.addBookingService(booking.getId(), line.serviceId(), line.quantity(), line.unitPrice());
        }

        // 6. Hóa đơn đặt phòng: amount = (tiền phòng + dịch vụ - giảm giá) x (1 + 8%), chờ khách thanh toán.
        //    Chưa ghi phương thức: VNPay ghi VNPAY khi tiền về, nhân viên xác nhận thu tại quầy thì ghi CASH
        Invoice invoice = new Invoice();
        invoice.setInvoiceType(InvoiceType.BOOKING);
        invoice.setTaxPercent(quote.taxPercent());
        invoice.setAmount(quote.total());
        invoice.setPaymentMethod(null);
        invoice.setNote(null);
        invoice.setStatus(InvoiceStatus.UNPAID);
        invoice.setCreateAt(now);
        invoice.setBooking(booking);
        invoice = invoiceRepository.save(invoice);

        // 7. Giữ một lượt voucher ngay khi tạo đơn (trả lại khi đơn hết hạn / bị từ chối / bị hủy)
        if (voucher != null) {
            voucher.setUsageCount(voucher.getUsageCount() + 1);
        }

        return new CreateBookingResponse(
                booking.getId(),
                formatBookingCode(booking),
                booking.getStatus().name(),
                now,
                now.plusMinutes(HOLD_MINUTES),
                totalOfBooking,
                invoice.getId(),
                invoice.getStatus().name(),
                invoice.getPaymentMethod() != null ? invoice.getPaymentMethod().name() : null,
                invoice.getAmount(),
                quote
        );
    }

    // Chỉ khách hàng đang hoạt động mới được đặt phòng
    private Account findBookingAccount(Integer accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản: " + accountId));
        if (account.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ tài khoản khách hàng mới đặt phòng được.");
        }
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản đang bị khóa hoặc ngưng hoạt động.");
        }
        return account;
    }

    private void validate(CreateBookingRequest request, BookingQuoteResponse quote,
                          Map<Integer, Room> rooms, String voucherCode) {
        // Phòng không đặt được (không hoạt động, sai ngày, trùng lịch)
        String roomProblems = quote.rooms().stream()
                .filter(line -> line.problem() != null)
                .map(line -> "Phòng " + line.roomNumber() + ": " + line.problem())
                .collect(Collectors.joining(" "));
        if (!roomProblems.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, roomProblems);
        }

        // Khách đã nhập mã nhưng mã không dùng được thì báo lỗi, không tự bỏ voucher
        if (voucherCode != null && quote.voucherError() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, quote.voucherError());
        }

        int capacity = rooms.values().stream()
                .map(room -> room.getRoomType().getMaxCapacity())
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .sum();
        int roomCount = quote.rooms().size();
        if (request.amountOfPeople() < roomCount) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Số khách phải ít nhất bằng số phòng (" + roomCount + ").");
        }
        if (request.amountOfPeople() > capacity) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Số khách vượt sức chứa của các phòng đã chọn (tối đa " + capacity + " khách).");
        }
    }

    private static String normalizeVoucherCode(String code) {
        return code == null || code.isBlank() ? null : code.trim().toUpperCase();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    // Giai đoạn phát triển: mã đơn chính là bookingID trong database, ví dụ #21
    public static String formatBookingCode(Booking booking) {
        return "#" + booking.getId();
    }
}
