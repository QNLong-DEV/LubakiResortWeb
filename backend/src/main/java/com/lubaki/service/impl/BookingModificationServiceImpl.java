package com.lubaki.service.impl;

import com.lubaki.dto.BookingModificationResponse;
import com.lubaki.dto.BookingQuoteRequest;
import com.lubaki.dto.BookingQuoteResponse;
import com.lubaki.dto.UpdateBookingRequest;
import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingDetail;
import com.lubaki.entity.Invoice;
import com.lubaki.entity.Room;
import com.lubaki.enums.BookingStatus;
import com.lubaki.enums.InvoiceStatus;
import com.lubaki.enums.InvoiceType;
import com.lubaki.enums.PaymentMethod;
import com.lubaki.repository.BookingDetailRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.BookingServiceRepository;
import com.lubaki.repository.InvoiceRepository;
import com.lubaki.repository.RoomRepository;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.BookingModificationService;
import com.lubaki.service.BookingQuoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class BookingModificationServiceImpl implements BookingModificationService {

    /** QTE-01: chỉ được sửa khi còn ít nhất 72 giờ trước giờ check-in */
    static final int EDIT_LOCK_HOURS = 72;
    /** QTA-03: giờ nhận / trả phòng mặc định */
    private static final LocalTime CHECK_IN_TIME = LocalTime.of(14, 0);
    private static final LocalTime CHECK_OUT_TIME = LocalTime.of(12, 0);
    /** UC13 bước 3: chỉ đơn "Chờ thanh toán" hoặc "Đã thanh toán" mới được sửa */
    private static final Set<BookingStatus> EDITABLE_STATUSES = Set.of(BookingStatus.PENDING, BookingStatus.CONFIRMED);

    private final BookingQuoteService bookingQuoteService;
    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final InvoiceRepository invoiceRepository;
    private final RoomRepository roomRepository;
    private final VoucherRepository voucherRepository;

    // ======================= Bước 5: xem trước =======================

    @Override
    @Transactional(readOnly = true)
    public BookingModificationResponse preview(Integer bookingId, UpdateBookingRequest request) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng."));
        checkEditable(booking, request.accountId());
        return buildModification(booking, request);
    }

    // ======================= Bước 6: xác nhận cập nhật =======================

    @Override
    @Transactional
    public BookingModificationResponse apply(Integer bookingId, UpdateBookingRequest request) {
        // 6.1 Khóa đơn: lần bấm thứ hai phải chờ lần đầu xong, rồi bị chặn ở QTE-02
        Booking booking = bookingRepository.lockById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng."));
        checkEditable(booking, request.accountId());

        // 6.2 Khóa phòng cũ và phòng mới (giống lúc tạo đơn) để không ai đặt chen vào trong lúc lưu
        Map<Integer, Room> rooms = lockRooms(booking, request);

        // 6.3 Tính lại từ đầu, không dùng kết quả xem trước: có thể phòng vừa bị người khác đặt
        BookingModificationResponse result = buildModification(booking, request);
        BookingQuoteResponse quote = result.quote();

        // 6.4 Ghi dữ liệu mới
        replaceRoomsAndServices(booking, quote, rooms);
        updateBooking(booking, request, result);
        updateInvoices(booking, result);
        return result;
    }

    // ======================= Bước 3: kiểm tra quy tắc chỉnh sửa =======================

    @Override
    public void checkEditable(Booking booking, Integer accountId) {
        // BM-06: đơn của người khác trả 404 như không tồn tại, để không lộ thông tin đơn
        if (!booking.getAccount().getId().equals(accountId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng.");
        }

        if (!EDITABLE_STATUSES.contains(booking.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ đơn đang chờ thanh toán hoặc đã thanh toán mới được cập nhật.");
        }

        // QTE-02: mỗi đơn chỉ được sửa một lần
        if (Boolean.TRUE.equals(booking.getIsModified())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đơn đã được cập nhật một lần. Mỗi đơn chỉ được chỉnh sửa một lần duy nhất.");
        }

        // Khách đã báo chuyển khoản số tiền cũ mà nhân viên chưa đối soát: đổi số tiền lúc này sẽ lệch giao dịch
        Invoice bookingInvoice = findBookingInvoice(booking);
        if (bookingInvoice.getStatus() == InvoiceStatus.UNPAID && bookingInvoice.getPayerBankName() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đơn đang chờ nhân viên đối soát chuyển khoản. Vui lòng cập nhật sau khi giao dịch được xác nhận.");
        }

        // QTE-01: tính theo ngày nhận phòng sớm nhất hiện tại của đơn, lúc 14:00
        LocalDateTime checkInAt = findEarliestCheckIn(booking).atTime(CHECK_IN_TIME);
        if (isWithinLockTime(checkInAt)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ được cập nhật đơn trước giờ check-in ít nhất " + EDIT_LOCK_HOURS + " giờ.");
        }
    }

    // ======================= Bước 4: tính đơn mới và chênh lệch =======================

    @Override
    public BookingModificationResponse buildModification(Booking booking, UpdateBookingRequest request) {
        // 4.1 Ngày nhận phòng mới cũng phải cách hiện tại ít nhất 72 giờ
        for (BookingQuoteRequest.RoomItem room : request.rooms()) {
            if (isWithinLockTime(room.checkInDate().atTime(CHECK_IN_TIME))) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Ngày nhận phòng mới phải cách hiện tại ít nhất " + EDIT_LOCK_HOURS + " giờ.");
            }
        }

        // 4.2 Số khách không vượt tổng sức chứa các phòng (UC13 luồng 12.1)
        int capacity = totalCapacity(request.rooms());
        if (request.amountOfPeople() > capacity) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Số khách vượt quá sức chứa của các phòng (tối đa " + capacity + " khách).");
        }

        // 4.3 Tính tiền đơn mới, giữ voucher cũ của đơn. Lịch cũ của chính đơn không bị tính là trùng
        String oldVoucherCode = booking.getVoucher() == null ? null : booking.getVoucher().getVoucherCode();
        BookingQuoteResponse quote = bookingQuoteService.quoteForModification(
                new BookingQuoteRequest(request.rooms(), request.services(), oldVoucherCode, request.accountId()),
                booking.getId());

        // 4.4 QTE-03: phòng nào không còn trống thì báo rõ để frontend đề xuất đổi phòng (luồng 9.1)
        if (!quote.payable()) {
            String problems = quote.rooms().stream()
                    .filter(line -> line.problem() != null)
                    .map(line -> "Phòng " + line.roomNumber() + ": " + line.problem())
                    .collect(Collectors.joining(" "));
            throw new ResponseStatusException(HttpStatus.CONFLICT, problems);
        }

        // 4.5 QTE-04: đơn mới không còn đạt điều kiện voucher thì bỏ giảm giá
        boolean voucherKept = oldVoucherCode != null && quote.voucherCode() != null;
        String voucherMessage = oldVoucherCode != null && !voucherKept
                ? quote.voucherError() + " Đơn mới sẽ không được giảm giá."
                : null;

        // 4.6 QTE-05: chênh lệch so với hóa đơn đặt phòng hiện tại
        BigDecimal oldTotal = findBookingInvoice(booking).getAmount();
        BigDecimal newTotal = quote.total();
        BigDecimal difference = newTotal.subtract(oldTotal);

        return new BookingModificationResponse(quote, oldTotal, newTotal, difference, voucherKept, voucherMessage);
    }

    // ======================= Các bước ghi dữ liệu của bước 6 =======================

    /** Khóa phòng cũ và phòng mới của đơn, sắp theo id (lockRoomsForBooking) để tránh deadlock */
    private Map<Integer, Room> lockRooms(Booking booking, UpdateBookingRequest request) {
        Stream<Integer> oldRoomIds = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(booking.getId()))
                .stream().map(detail -> detail.getRoom().getId());
        Stream<Integer> newRoomIds = request.rooms().stream().map(BookingQuoteRequest.RoomItem::roomId);
        List<Integer> roomIds = Stream.concat(oldRoomIds, newRoomIds).distinct().toList();

        return roomRepository.lockRoomsForBooking(roomIds).stream()
                .collect(Collectors.toMap(Room::getId, Function.identity()));
    }

    /** Xóa phòng và dịch vụ cũ, lưu danh sách mới (cùng cách lưu với lúc tạo đơn) */
    private void replaceRoomsAndServices(Booking booking, BookingQuoteResponse quote, Map<Integer, Room> rooms) {
        bookingDetailRepository.deleteByBookingId(booking.getId());
        bookingServiceRepository.deleteByBookingId(booking.getId());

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

        for (BookingQuoteResponse.ServiceLine line : quote.services()) {
            bookingServiceRepository.addBookingService(booking.getId(), line.serviceId(), line.quantity(), line.unitPrice());
        }
    }

    /** Cập nhật thông tin đơn và đánh dấu đã dùng lượt chỉnh sửa (QTE-02) */
    private void updateBooking(Booking booking, UpdateBookingRequest request, BookingModificationResponse result) {
        BookingQuoteResponse quote = result.quote();

        booking.setAmountOfRoom(quote.rooms().size());
        booking.setAmountOfPeople(request.amountOfPeople());
        booking.setNameOfCustomer(request.nameOfCustomer().trim());
        booking.setPhoneOfCustomer(blankToNull(request.phoneOfCustomer()));
        booking.setEmailOfCustomer(blankToNull(request.emailOfCustomer()));
        booking.setDiscountAmount(quote.discountAmount());
        // Giống lúc tạo đơn: totalOfBooking = tiền phòng + dịch vụ - giảm giá (chưa thuế)
        booking.setTotalOfBooking(quote.subtotal().subtract(quote.discountAmount()));
        booking.setIsModified(true);

        // QTE-04: đơn mới không còn đạt điều kiện voucher thì bỏ voucher và trả lại lượt dùng
        if (booking.getVoucher() != null && !result.voucherKept()) {
            voucherRepository.releaseUsage(booking.getVoucher().getId());
            booking.setVoucher(null);
        }
    }

    /**
     * QTE-05: xử lý tiền theo trạng thái hóa đơn đặt phòng.
     * - Chưa thanh toán: sửa thẳng số tiền hóa đơn BOOKING, khách thanh toán theo số mới.
     * - Đã thanh toán: giữ nguyên hóa đơn BOOKING, lập hóa đơn ADJUSTMENT cho phần chênh lệch
     *   (amount có dấu) để lễ tân thu thêm hoặc hoàn lại khi khách check-in.
     */
    private void updateInvoices(Booking booking, BookingModificationResponse result) {
        Invoice bookingInvoice = findBookingInvoice(booking);

        if (bookingInvoice.getStatus() == InvoiceStatus.UNPAID) {
            bookingInvoice.setAmount(result.newTotal());
            bookingInvoice.setTaxPercent(result.quote().taxPercent());
            return;
        }

        if (result.difference().signum() == 0) {
            return; // không có chênh lệch thì không cần hóa đơn mới
        }

        boolean customerPaysMore = result.difference().signum() > 0;
        Invoice adjustment = new Invoice();
        adjustment.setInvoiceType(InvoiceType.ADJUSTMENT);
        adjustment.setTaxPercent(result.quote().taxPercent());
        adjustment.setAmount(result.difference());
        adjustment.setPaymentMethod(PaymentMethod.CASH);
        adjustment.setNote(customerPaysMore
                ? "Thu thêm chênh lệch khi cập nhật đơn, thanh toán tại quầy lễ tân khi check-in"
                : "Hoàn lại chênh lệch khi cập nhật đơn, hoàn tại quầy lễ tân khi check-in");
        adjustment.setStatus(InvoiceStatus.UNPAID);
        adjustment.setCreateAt(LocalDateTime.now());
        adjustment.setBooking(booking);
        invoiceRepository.save(adjustment);
    }

    // ======================= Hàm phụ =======================

    /** Còn dưới 72 giờ trước thời điểm nhận phòng thì không được sửa */
    private boolean isWithinLockTime(LocalDateTime checkInAt) {
        return LocalDateTime.now().plusHours(EDIT_LOCK_HOURS).isAfter(checkInAt);
    }

    private LocalDate findEarliestCheckIn(Booking booking) {
        return bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(booking.getId())).stream()
                .map(BookingDetail::getCheckInDate)
                .min(LocalDate::compareTo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Đơn chưa có phòng nào."));
    }

    /** Tổng sức chứa = tổng maxCapacity của loại phòng; mỗi phòng chỉ tính một lần */
    private int totalCapacity(List<BookingQuoteRequest.RoomItem> rooms) {
        List<Integer> roomIds = rooms.stream().map(BookingQuoteRequest.RoomItem::roomId).distinct().toList();
        List<Room> found = roomRepository.findAllById(roomIds);
        if (found.size() != roomIds.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Có phòng không tồn tại trong hệ thống.");
        }
        return found.stream().mapToInt(room -> room.getRoomType().getMaxCapacity()).sum();
    }

    /** Hóa đơn đặt phòng (BOOKING) của đơn; mỗi đơn có đúng một hóa đơn loại này */
    private Invoice findBookingInvoice(Booking booking) {
        return invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(booking.getId())).stream()
                .filter(invoice -> invoice.getInvoiceType() == InvoiceType.BOOKING)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                        "Đơn chưa có hóa đơn đặt phòng nên chưa thể cập nhật."));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
