package com.lubaki;

import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.activitylog.entity.ActivityLog;
import com.lubaki.activitylog.repository.ActivityLogRepository;
import com.lubaki.amenity.entity.ServiceEntity;
import com.lubaki.amenity.enums.ServiceStatus;
import com.lubaki.amenity.repository.ServiceRepository;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.enums.RefundStatus;
import com.lubaki.booking.repository.BookingCancellationRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.booking.service.BookingService;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.util.RoomPriceCalculator;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.room.entity.Room;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.voucher.enums.VoucherStatus;
import com.lubaki.voucher.repository.VoucherRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiểm tra các sửa lỗi ưu tiên 1 (UC33, QTE-05, BM-09, UC53) và tự rollback sau khi chạy.
 */
@SpringBootTest(properties = "recaptcha.enabled=false")
@AutoConfigureMockMvc
@Transactional
public class ManagerPriorityOneTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private AccountRepository accountRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private InvoiceRepository invoiceRepository;
    @Autowired private BookingCancellationRepository cancellationRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private BookingDetailRepository bookingDetailRepository;
    @Autowired private BookingServiceRepository bookingServiceRepository;
    @Autowired private ServiceRepository serviceRepository;
    @Autowired private VoucherRepository voucherRepository;
    @Autowired private BookingService bookingService;
    @Autowired private ActivityLogRepository activityLogRepository;
    @Autowired private ConversationRepository conversationRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private Account manager;
    private Account customer;

    @BeforeEach
    void setUp() {
        manager = createAccount("p1_manager", AccountRole.MANAGER, "Thu", "Hà");
        customer = createAccount("p1_customer", AccountRole.CUSTOMER, "Văn", "An");
    }

    private Account createAccount(String userName, AccountRole role, String firstName, String lastName) {
        Account acc = new Account();
        acc.setUserName(userName);
        acc.setPassWord(passwordEncoder.encode("Test@12345"));
        acc.setRole(role);
        acc.setStatus(AccountStatus.ACTIVE);
        acc.setFirstName(firstName);
        acc.setLastName(lastName);
        acc.setEmail(userName + "@lubaki.test");
        return accountRepository.saveAndFlush(acc);
    }

    private Booking createBooking(BookingStatus status) {
        Booking b = new Booking();
        b.setAccount(customer);
        b.setAmountOfRoom(1);
        b.setAmountOfPeople(2);
        b.setDiscountAmount(BigDecimal.ZERO);
        b.setTotalOfBooking(new BigDecimal("1000000"));
        b.setStatus(status);
        b.setNameOfCustomer("Nguyễn Văn An");
        b.setCreatedAt(LocalDateTime.now());
        return bookingRepository.saveAndFlush(b);
    }

    @Test
    void confirmedBooking_cannotCancel_mustRejectWithReason_andLogsRealManager() throws Exception {
        Booking booking = createBooking(BookingStatus.CONFIRMED);
        CustomUserDetails principal = new CustomUserDetails(manager);

        // 1. QTF-02: Quản lý không được chuyển CONFIRMED -> CANCELLED
        mockMvc.perform(put("/api/manager/bookings/{id}/status", booking.getId())
                        .param("status", "CANCELLED")
                        .with(user(principal)))
                .andExpect(status().isConflict());

        // 2. QTF-02: Từ chối (REJECTED) không nhập lý do -> 400
        mockMvc.perform(put("/api/manager/bookings/{id}/status", booking.getId())
                        .param("status", "REJECTED")
                        .with(user(principal)))
                .andExpect(status().isBadRequest());

        // 3. Từ chối có lý do -> 200 và ActivityLog lưu đúng performerId của manager
        mockMvc.perform(put("/api/manager/bookings/{id}/status", booking.getId())
                        .param("status", "REJECTED")
                        .param("reason", "Phòng bảo trì đột xuất")
                        .with(user(principal)))
                .andExpect(status().isOk());

        List<ActivityLog> logs = activityLogRepository.findAll();
        ActivityLog lastLog = logs.get(logs.size() - 1);
        assertEquals(manager.getId(), lastLog.getPerformerId());
        assertEquals("Hà Thu", lastLog.getPerformedBy());
    }

    @Test
    void settleAdjustmentInvoice_marksPaid_andLogs() throws Exception {
        Booking booking = createBooking(BookingStatus.CONFIRMED);
        Invoice adjustment = new Invoice();
        adjustment.setBooking(booking);
        adjustment.setInvoiceType(InvoiceType.ADJUSTMENT);
        adjustment.setTaxPercent(new BigDecimal("8"));
        adjustment.setAmount(new BigDecimal("250000"));
        adjustment.setPaymentMethod(PaymentMethod.CASH);
        adjustment.setStatus(InvoiceStatus.UNPAID);
        adjustment.setCreateAt(LocalDateTime.now());
        adjustment = invoiceRepository.saveAndFlush(adjustment);

        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(put("/api/manager/bookings/{id}/invoices/{invoiceId}/settle",
                        booking.getId(), adjustment.getId())
                        .with(user(principal)))
                .andExpect(status().isOk());

        Invoice reloaded = invoiceRepository.findById(adjustment.getId()).orElseThrow();
        assertEquals(InvoiceStatus.PAID, reloaded.getStatus());
    }

    @Test
    void managerCanReplyToConversationEvenWithoutAssignedManager() throws Exception {
        Conversation conv = new Conversation();
        conv.setCustomer(customer);
        conv.setManager(null);
        conv.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        conv = conversationRepository.saveAndFlush(conv);

        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(post("/api/manager/messages/conversations/{id}", conv.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Xin chào anh/chị\"}")
                        .with(user(principal)))
                .andExpect(status().isOk());

        Conversation updated = conversationRepository.findById(conv.getId()).orElseThrow();
        assertNotNull(updated.getManager());
        assertEquals(manager.getId(), updated.getManager().getId());
    }

    @Test
    void rejectPaidBooking_createsFullPendingRefund() throws Exception {
        Booking booking = createBooking(BookingStatus.CONFIRMED);
        Invoice paid = new Invoice();
        paid.setBooking(booking);
        paid.setInvoiceType(InvoiceType.BOOKING);
        paid.setTaxPercent(new BigDecimal("8"));
        paid.setAmount(new BigDecimal("1080000"));
        paid.setPaymentMethod(PaymentMethod.VNPAY);
        paid.setStatus(InvoiceStatus.PAID);
        paid.setCreateAt(LocalDateTime.now());
        invoiceRepository.saveAndFlush(paid);

        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(put("/api/manager/bookings/{id}/status", booking.getId())
                        .param("status", "REJECTED")
                        .param("reason", "Sự cố kỹ thuật phòng")
                        .with(user(principal)))
                .andExpect(status().isOk());

        BookingCancellation cancel = cancellationRepository.findByBooking_Id(booking.getId()).orElseThrow();
        assertEquals(0, new BigDecimal("1080000").compareTo(cancel.getPaidAmount()));
        assertEquals(0, new BigDecimal("1080000").compareTo(cancel.getRefundAmount()));
        assertEquals(0, BigDecimal.ZERO.compareTo(cancel.getPenaltyAmount()));
        assertEquals(RefundStatus.PENDING, cancel.getRefundStatus());
    }

    @Test
    void createWalkInBooking_appliesQta05Pricing() {
        Room room = roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE).get(0);
        LocalDate friday = LocalDate.now().plusYears(1).with(TemporalAdjusters.next(DayOfWeek.FRIDAY));
        while (RoomPriceCalculator.isHoliday(friday)) {
            friday = friday.plusWeeks(1);
        }

        Integer bookingId = bookingService.createBooking(
                "Khách Cuối Tuần", "0901234567", "weekend@lubaki.test",
                room.getId(), friday, friday.plusDays(1), 2, customer.getId());

        Booking created = bookingRepository.findById(bookingId).orElseThrow();
        BigDecimal expected = room.getBasePrice().multiply(new BigDecimal("1.20")).setScale(0, java.math.RoundingMode.HALF_UP);
        assertEquals(0, expected.compareTo(created.getTotalOfBooking()));
    }

    @Test
    void createManagerBooking_supportsMultipleRoomsServicesAndVoucher() throws Exception {
        List<Room> activeRooms = roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE);
        assertTrue(activeRooms.size() >= 2, "Cần ít nhất 2 phòng ACTIVE để test đặt nhiều phòng");
        Room r1 = activeRooms.get(0);
        Room r2 = activeRooms.get(1);

        ServiceEntity srv = serviceRepository.findAll().stream()
                .filter(s -> s.getStatus() == ServiceStatus.ACTIVE)
                .findFirst().orElseThrow();

        Voucher v = new Voucher();
        v.setVoucherCode("MGRTEST10");
        v.setDiscountPercent(new BigDecimal("10"));
        v.setMaxDiscountValue(new BigDecimal("500000"));
        v.setMinValueOfBooking(BigDecimal.ZERO);
        v.setStartAt(LocalDateTime.now().minusDays(1));
        v.setEndAt(LocalDateTime.now().plusDays(10));
        v.setUsageLimit(5);
        v.setUsageCount(0);
        v.setStatus(VoucherStatus.ACTIVE);
        v = voucherRepository.saveAndFlush(v);

        LocalDate checkIn = LocalDate.now().plusYears(1).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        while (RoomPriceCalculator.isHoliday(checkIn) || RoomPriceCalculator.isHoliday(checkIn.plusDays(1))) {
            checkIn = checkIn.plusWeeks(1);
        }
        LocalDate checkOut = checkIn.plusDays(1);

        String payload = """
                {
                  "accountId": %d,
                  "nameOfCustomer": "Khách Quầy Nhiều Phòng",
                  "phoneOfCustomer": "0909888777",
                  "emailOfCustomer": "multi@lubaki.test",
                  "amountOfPeople": 2,
                  "rooms": [
                    { "roomId": %d, "checkInDate": "%s", "checkOutDate": "%s" },
                    { "roomId": %d, "checkInDate": "%s", "checkOutDate": "%s" }
                  ],
                  "services": [
                    { "serviceId": %d, "quantity": 2 }
                  ],
                  "voucherCode": "MGRTEST10"
                }
                """.formatted(customer.getId(), r1.getId(), checkIn, checkOut, r2.getId(), checkIn, checkOut, srv.getId());

        CustomUserDetails principal = new CustomUserDetails(manager);

        mockMvc.perform(post("/api/manager/bookings/quote")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload)
                        .with(user(principal)))
                .andExpect(status().isOk());

        String responseBody = mockMvc.perform(post("/api/manager/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload)
                        .with(user(principal)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Integer bookingId = new com.fasterxml.jackson.databind.ObjectMapper()
                .readTree(responseBody).get("bookingID").asInt();

        Booking created = bookingRepository.findById(bookingId).orElseThrow();
        assertEquals(2, created.getAmountOfRoom());
        assertNotNull(created.getVoucher());
        assertEquals("MGRTEST10", created.getVoucher().getVoucherCode());
        assertTrue(created.getDiscountAmount().signum() > 0);
        assertEquals(2, bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).size());
        assertEquals(1, bookingServiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).size());

        List<Invoice> invoices = invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId));
        assertEquals(1, invoices.size());
        assertEquals(InvoiceStatus.UNPAID, invoices.get(0).getStatus());
        assertNull(invoices.get(0).getPaymentMethod());
        assertEquals(1, voucherRepository.findById(v.getId()).orElseThrow().getUsageCount());
    }

    @Test
    void createCustomer_createsActiveCustomerAndReturnsDto() throws Exception {
        CustomUserDetails principal = new CustomUserDetails(manager);
        String body = """
                {
                  "fullName": "Trần Minh Quân",
                  "phone": "0912345678",
                  "email": "quan.tran@lubaki.test"
                }
                """;

        String resp = mockMvc.perform(post("/api/manager/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
                        .with(user(principal)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        var json = new com.fasterxml.jackson.databind.ObjectMapper().readTree(resp);
        int accountId = json.get("accountID").asInt();
        assertEquals("Trần Minh Quân", json.get("customerName").asText());
        assertEquals("0912345678", json.get("phone").asText());
        assertEquals("quan.tran@lubaki.test", json.get("email").asText());

        Account saved = accountRepository.findById(accountId).orElseThrow();
        assertEquals(AccountRole.CUSTOMER, saved.getRole());
        assertEquals(AccountStatus.ACTIVE, saved.getStatus());

        // Email trùng phải trả 409 Conflict
        mockMvc.perform(post("/api/manager/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
                        .with(user(principal)))
                .andExpect(status().isConflict());
    }
}
