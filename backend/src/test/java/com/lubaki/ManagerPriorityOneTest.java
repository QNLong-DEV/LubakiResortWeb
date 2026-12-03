package com.lubaki;

import com.lubaki.account.entity.Account;
import com.lubaki.activitylog.entity.ActivityLog;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.room.entity.Room;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.booking.enums.RefundStatus;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.activitylog.repository.ActivityLogRepository;
import com.lubaki.booking.repository.BookingCancellationRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.booking.service.BookingService;
import com.lubaki.common.util.RoomPriceCalculator;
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
}
