package com.lubaki;

import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.CancelBookingRequest;
import com.lubaki.booking.dto.CreateBookingRequest;
import com.lubaki.booking.dto.CreateBookingResponse;
import com.lubaki.account.entity.Account;
import com.lubaki.room.entity.Room;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.service.enums.ServiceStatus;
import com.lubaki.voucher.enums.VoucherStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.service.repository.ServiceRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.booking.service.BookingService;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.service.CustomerBookingQueryService;
import com.lubaki.booking.service.CustomerBookingService;
import com.lubaki.booking.dto.CustomerOrderResponse;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.notification.mail.BookingMail;
import com.lubaki.notification.mail.BookingMailComposer;
import com.lubaki.receipt.ReceiptBuilder;
import com.lubaki.receipt.ReceiptKind;
import com.lubaki.receipt.ReceiptView;
import com.lubaki.booking.service.BookingCancellationService;
import com.lubaki.common.util.RoomPriceCalculator;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.event.RecordApplicationEvents;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Chạy trên database thật nhưng mỗi test nằm trong 1 transaction và tự rollback, không để lại dữ liệu.
 * Ngày đặt phòng ở xa trong tương lai để không trùng với đơn có sẵn.
 */
@SpringBootTest
@Transactional
@RecordApplicationEvents
class CustomerBookingFlowTest {

    @Autowired CustomerBookingService customerBookingService;
    @Autowired CustomerBookingQueryService customerBookingQueryService;
    @Autowired BookingService bookingManagerService;
    @Autowired AccountRepository accountRepository;
    @Autowired BookingRepository bookingRepository;
    @Autowired RoomRepository roomRepository;
    @Autowired ServiceRepository serviceRepository;
    @Autowired VoucherRepository voucherRepository;
    @Autowired EntityManager em;
    @Autowired BookingCancellationService bookingCancellationService;
    @Autowired ApplicationEvents events;
    @Autowired ReceiptBuilder receiptBuilder;
    @Autowired BookingMailComposer mailComposer;

    private Account customer;
    private Room room;
    private ServiceEntity service;
    private Voucher voucher;
    // Chọn thứ Hai không trúng ngày lễ để 2 đêm (T2, T3) dùng đúng 100% basePrice
    private final LocalDate checkIn = findNonHolidayMonday();
    private final LocalDate checkOut = checkIn.plusDays(2);

    private static LocalDate findNonHolidayMonday() {
        LocalDate monday = LocalDate.now().plusYears(1).with(TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY));
        while (RoomPriceCalculator.isHoliday(monday) || RoomPriceCalculator.isHoliday(monday.plusDays(1))) {
            monday = monday.plusWeeks(1);
        }
        return monday;
    }

    @BeforeEach
    void setUp() {
        // Voucher đang hiệu lực, còn lượt, không giới hạn hoặc ngưỡng thấp
        voucher = voucherRepository.findAvailable(LocalDateTime.now()).stream()
                .filter(v -> v.getStatus() == VoucherStatus.ACTIVE)
                .findFirst().orElse(null);
        // QTB-02: mỗi tài khoản chỉ dùng một mã một lần -> chọn khách chưa dùng mã này,
        // để test không phụ thuộc dữ liệu đặt phòng đang có trên database dùng chung
        customer = accountRepository.findAll().stream()
                .filter(a -> a.getRole() == AccountRole.CUSTOMER && a.getStatus() == AccountStatus.ACTIVE)
                .filter(a -> voucher == null || !bookingRepository.existsByAccount_IdAndVoucher_IdAndStatusIn(
                        a.getId(), voucher.getId(), BookingStatus.VOUCHER_USED))
                .findFirst().orElseThrow();
        room = roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE).get(0);
        service = serviceRepository.findAll().stream()
                .filter(s -> s.getStatus() == ServiceStatus.ACTIVE).findFirst().orElseThrow();
    }

    private CreateBookingRequest request(Integer accountId, int people, String voucherCode, LocalDate in, LocalDate out) {
        return new CreateBookingRequest(accountId, "Khách Test", "0911222333", "test@example.com", people,
                List.of(new BookingQuoteRequest.RoomItem(room.getId(), in, out)),
                List.of(new BookingQuoteRequest.ServiceItem(service.getId(), 2)),
                voucherCode);
    }

    private Object single(String sql, Object id) {
        return em.createNativeQuery(sql).setParameter(1, id).getSingleResult();
    }

    @Test
    void createsBookingWithAllAgreedFields() {
        boolean useVoucher = voucher != null
                && room.getBasePrice().multiply(BigDecimal.valueOf(2))
                   .add(service.getServicePrice().multiply(BigDecimal.valueOf(2)))
                   .compareTo(voucher.getMinValueOfBooking()) >= 0;
        String code = useVoucher ? voucher.getVoucherCode() : null;
        int usageBefore = useVoucher ? voucher.getUsageCount() : 0;

        CreateBookingResponse res = customerBookingService.createBooking(request(customer.getId(), 1, code, checkIn, checkOut));
        em.flush();
        em.clear();
        Integer id = res.bookingId();

        BigDecimal roomCost = room.getBasePrice().multiply(BigDecimal.valueOf(2));
        BigDecimal serviceCost = service.getServicePrice().multiply(BigDecimal.valueOf(2));
        BigDecimal subtotal = roomCost.add(serviceCost);
        BigDecimal discount = res.quote().discountAmount();
        BigDecimal expectedInvoice = subtotal.subtract(discount).multiply(new BigDecimal("108"))
                .divide(new BigDecimal("100"), 0, RoundingMode.HALF_UP);

        // Bookings
        Object[] b = (Object[]) single("SELECT status, amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, accountID, voucherID, nameOfCustomer FROM Bookings WHERE bookingID = ?1", id);
        assertEquals("PENDING", b[0]);
        assertEquals(1, ((Number) b[1]).intValue());
        assertEquals(1, ((Number) b[2]).intValue());
        assertEquals(0, discount.compareTo((BigDecimal) b[3]));
        assertEquals(0, subtotal.subtract(discount).compareTo((BigDecimal) b[4]), "totalOfBooking = phòng + dịch vụ - giảm giá");
        assertFalse(((Boolean) b[5]) || Boolean.TRUE.equals(b[5]));
        assertEquals(customer.getId(), ((Number) b[6]).intValue());
        assertEquals("Khách Test", b[8]);
        if (useVoucher) {
            assertEquals(voucher.getId(), ((Number) b[7]).intValue());
            assertTrue(discount.signum() > 0);
        } else {
            assertNull(b[7]);
        }

        // BookingDetails
        Object[] d = (Object[]) single("SELECT pricePerNight, numberOfNight, TIME_FORMAT(checkInTime, '%H:%i'), TIME_FORMAT(checkOutTime, '%H:%i'), roomID FROM BookingDetails WHERE bookingID = ?1", id);
        assertEquals(0, room.getBasePrice().compareTo((BigDecimal) d[0]), "Giá mỗi đêm lấy từ Rooms.basePrice");
        assertEquals(2, ((Number) d[1]).intValue());
        assertEquals("14:00", d[2]);
        assertEquals("12:00", d[3]);
        assertEquals(room.getId(), ((Number) d[4]).intValue());

        // BookingServices
        Object[] s = (Object[]) single("SELECT quantity, unitPrice, serviceID FROM BookingServices WHERE bookingID = ?1", id);
        assertEquals(2, ((Number) s[0]).intValue());
        assertEquals(0, service.getServicePrice().compareTo((BigDecimal) s[1]), "Đơn giá lấy từ Services.servicePrice");

        // Invoices
        Object[] i = (Object[]) single("SELECT invoiceType, taxPercent, amount, paymentMethod, status, note, payerBankName, payerAccountLast4, payerAccountHolder FROM Invoices WHERE bookingID = ?1", id);
        assertEquals("BOOKING", i[0]);
        assertEquals(0, new BigDecimal("8").compareTo((BigDecimal) i[1]), "taxPercent lưu 8, không phải 0.08");
        assertEquals(0, expectedInvoice.compareTo((BigDecimal) i[2]), "amount = (phòng + dịch vụ - giảm giá) x 1.08");
        assertNull(i[3], "Chưa thanh toán thì chưa có phương thức (VNPAY / CASH ghi khi thu tiền)");
        assertEquals("UNPAID", i[4]);
        assertNull(i[5]);
        assertNull(i[6]);
        assertNull(i[7]);
        assertNull(i[8]);
        assertEquals(0, expectedInvoice.compareTo(res.invoiceAmount()));

        // Voucher giữ 1 lượt
        if (useVoucher) {
            assertEquals(usageBefore + 1, voucherRepository.findById(voucher.getId()).orElseThrow().getUsageCount());
        }
        assertEquals("#" + res.bookingId(), res.bookingCode());
        assertEquals(res.createdAt().plusMinutes(15), res.holdExpiresAt());
    }

    @Test
    void rejectsOverlappingBooking() {
        customerBookingService.createBooking(request(customer.getId(), 1, null, checkIn, checkOut));
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                customerBookingService.createBooking(request(customer.getId(), 1, null, checkIn.plusDays(1), checkOut.plusDays(1))));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertTrue(ex.getReason().contains("Trùng lịch"));

        // Nhận phòng đúng ngày khách trước trả phòng: vẫn đặt được
        assertDoesNotThrow(() -> customerBookingService.createBooking(
                request(customer.getId(), 1, null, checkOut, checkOut.plusDays(1))));
    }

    @Test
    void rejectsUnknownVoucher() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                customerBookingService.createBooking(request(customer.getId(), 1, "KHONGTONTAI", checkIn, checkOut)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void rejectsTooManyGuests() {
        int capacity = room.getRoomType().getMaxCapacity();
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                customerBookingService.createBooking(request(customer.getId(), capacity + 1, null, checkIn, checkOut)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertTrue(ex.getReason().contains("sức chứa"));
    }

    @Test
    void rejectsNonCustomerAccount() {
        Account manager = accountRepository.findAll().stream()
                .filter(a -> a.getRole() == AccountRole.MANAGER).findFirst().orElseThrow();
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                customerBookingService.createBooking(request(manager.getId(), 1, null, checkIn, checkOut)));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    void historyAndDetailReturnOwnBookingOnly() {
        CreateBookingResponse created = customerBookingService.createBooking(request(customer.getId(), 1, null, checkIn, checkOut));
        em.flush();
        em.clear();

        // Lịch sử: sắp theo ngày tạo giảm dần, có đơn vừa tạo với đủ phòng, dịch vụ, hóa đơn
        List<CustomerOrderResponse> history = customerBookingQueryService.getMyBookings(customer.getId());
        for (int i = 1; i < history.size(); i++) {
            assertFalse(history.get(i).createdAt().isAfter(history.get(i - 1).createdAt()), "Lịch sử phải mới nhất trước");
        }
        CustomerOrderResponse first = history.stream()
                .filter(o -> o.id().equals(created.bookingId())).findFirst().orElseThrow();
        assertEquals("PENDING", first.status());
        assertEquals(1, first.rooms().size());
        assertEquals("Phòng " + room.getRoomNumber(), first.rooms().get(0).id());
        assertEquals(1, first.services().size());
        assertEquals("BOOKING", first.invoice().invoiceType());
        assertEquals(0, created.invoiceAmount().compareTo(first.total()), "Tổng phải trả = hóa đơn đặt phòng khi chưa có phụ thu");
        assertNotNull(first.holdExpiresAt());
        assertTrue(history.stream().allMatch(o -> o.accountId().equals(customer.getId())));

        // Chi tiết đúng chủ đơn
        assertEquals(created.bookingId(), customerBookingQueryService.getMyBooking(created.bookingId(), customer.getId()).id());

        // Tài khoản khác: 404
        Account other = accountRepository.findAll().stream()
                .filter(a -> !a.getId().equals(customer.getId())).findFirst().orElseThrow();
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> customerBookingQueryService.getMyBooking(created.bookingId(), other.getId()));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void managerConfirmMarksBookingInvoicePaid() {
        CreateBookingResponse created = customerBookingService.createBooking(request(customer.getId(), 1, null, checkIn, checkOut));
        em.flush();
        assertEquals("UNPAID", single("SELECT status FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'BOOKING'", created.bookingId()));

        // Manager bấm "Xác nhận đặt phòng"
        bookingManagerService.updateStatus(created.bookingId(), BookingStatus.CONFIRMED);
        em.flush();
        em.clear();

        Object[] inv = (Object[]) single("SELECT status, paymentMethod FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'BOOKING'", created.bookingId());
        assertEquals("PAID", inv[0]);
        assertEquals("CASH", inv[1], "Nhân viên xác nhận đã thu tiền: ghi nhận thu tại quầy");
        assertEquals(1, bookingManagerService.getInvoices(created.bookingId()).size());
        assertEquals("PAID", customerBookingQueryService.getMyBooking(created.bookingId(), customer.getId()).invoice().status());

        // Tạo đơn không phát sự kiện; quản lý xác nhận phát đúng một sự kiện STATUS_CHANGED bởi MANAGER
        List<BookingChangedEvent> changed = events.stream(BookingChangedEvent.class).toList();
        assertEquals(1, changed.size());
        BookingChangedEvent e = changed.get(0);
        assertEquals(created.bookingId(), e.bookingId());
        assertEquals(customer.getId(), e.accountId());
        assertEquals(BookingStatus.PENDING, e.fromStatus());
        assertEquals(BookingStatus.CONFIRMED, e.toStatus());
        assertEquals(BookingChangedEvent.Type.STATUS_CHANGED, e.type());
        assertEquals(BookingChangedEvent.Actor.MANAGER, e.actor());
    }

    @Test
    void customerCancelPublishesCancelledEvent() {
        CreateBookingResponse created = customerBookingService.createBooking(request(customer.getId(), 1, null, checkIn, checkOut));
        em.flush();

        bookingCancellationService.cancelByCustomer(created.bookingId(),
                new CancelBookingRequest(customer.getId(), "Thay đổi kế hoạch", null));
        em.flush();

        List<BookingChangedEvent> changed = events.stream(BookingChangedEvent.class).toList();
        assertEquals(1, changed.size());
        assertEquals(BookingChangedEvent.Type.CANCELLED, changed.get(0).type());
        assertEquals(BookingChangedEvent.Actor.CUSTOMER, changed.get(0).actor());
        assertEquals(BookingStatus.PENDING, changed.get(0).fromStatus());
        assertEquals(BookingStatus.CANCELLED, changed.get(0).toStatus());
    }

    @Test
    void paymentReceiptAndMailAreBuiltFromRealBooking() {
        CreateBookingResponse created = customerBookingService.createBooking(request(customer.getId(), 1, null, checkIn, checkOut));
        em.flush();
        bookingManagerService.updateStatus(created.bookingId(), BookingStatus.CONFIRMED);
        em.flush();
        em.clear();

        // Phiếu thanh toán: tổng cuối khớp hóa đơn BOOKING trong database, tiền phòng tách đúng ngày thường
        ReceiptView receipt = receiptBuilder.build(created.bookingId(), ReceiptKind.PAYMENT).orElseThrow();
        Object amount = single("SELECT amount FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'BOOKING'", created.bookingId());
        String expectedTotal = String.format(java.util.Locale.forLanguageTag("vi-VN"), "%,.0f", (BigDecimal) amount);
        assertEquals(expectedTotal, receipt.sums().get(receipt.sums().size() - 1).value());
        assertEquals(1, receipt.rooms().size());
        assertEquals(2, receipt.rooms().get(0).nights());
        assertEquals(2, receipt.priceHeads().size(), "đơn không có đêm lễ: không có cột ngày lễ");
        assertTrue(receipt.words().endsWith("đồng."));

        // Email: gửi tới email người đặt, kèm PDF phiếu thanh toán
        BookingMail mail = mailComposer.compose(new BookingChangedEvent(created.bookingId(), customer.getId(),
                BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingChangedEvent.Type.PAYMENT_CONFIRMED,
                BookingChangedEvent.Actor.SYSTEM, java.time.LocalDateTime.now())).orElseThrow();
        assertEquals("test@example.com", mail.to());
        assertTrue(mail.subject().contains("#" + created.bookingId()));
        assertEquals("PhieuThanhToan-" + created.bookingId() + ".pdf", mail.attachmentName());
        assertEquals("%PDF", new String(java.util.Arrays.copyOf(mail.attachment(), 4)));
        assertTrue(mail.html().contains(expectedTotal + "đ"));

        // Hủy đơn chưa thanh toán thì không kèm phiếu
        assertTrue(receiptBuilder.build(created.bookingId(), ReceiptKind.CANCELLATION).isEmpty());
    }
}
