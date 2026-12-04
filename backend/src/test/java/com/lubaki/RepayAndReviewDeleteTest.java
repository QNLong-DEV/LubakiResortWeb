package com.lubaki;

import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.BookingQuoteResponse;
import com.lubaki.booking.dto.CreateBookingRequest;
import com.lubaki.booking.dto.CreateBookingResponse;
import com.lubaki.review.dto.CreateReviewRequest;
import com.lubaki.booking.dto.RepayBookingRequest;
import com.lubaki.review.dto.ReviewResponse;
import com.lubaki.review.dto.UpdateReviewRequest;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.room.entity.Room;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.service.enums.ServiceStatus;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.service.repository.ServiceRepository;
import com.lubaki.booking.service.BookingRepayService;
import com.lubaki.booking.service.BookingService;
import com.lubaki.booking.service.CustomerBookingService;
import com.lubaki.payment.service.PaymentService;
import com.lubaki.review.service.ReviewService;
import com.lubaki.common.util.RoomPriceCalculator;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.event.RecordApplicationEvents;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Đợt 3: UC18 thanh toán lại đơn hết hạn, UC27 xóa đánh giá.
 * Chạy trên database thật, mỗi test trong một transaction và tự rollback.
 */
@SpringBootTest
@Transactional
@RecordApplicationEvents
class RepayAndReviewDeleteTest {

    @Autowired CustomerBookingService customerBookingService;
    @Autowired BookingRepayService repayService;
    @Autowired PaymentService paymentService;
    @Autowired BookingService bookingManagerService;
    @Autowired ReviewService reviewService;
    @Autowired AccountRepository accountRepository;
    @Autowired BookingRepository bookingRepository;
    @Autowired BookingDetailRepository bookingDetailRepository;
    @Autowired RoomRepository roomRepository;
    @Autowired ServiceRepository serviceRepository;
    @Autowired EntityManager em;
    @Autowired ApplicationEvents events;

    private Account customer;
    private Account otherCustomer;
    private Room room;
    private ServiceEntity service;
    private final LocalDate checkIn = nonHolidayMonday(LocalDate.now().plusYears(2));
    private final LocalDate checkOut = checkIn.plusDays(2);

    private static LocalDate nonHolidayMonday(LocalDate from) {
        LocalDate monday = from.with(TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY));
        while (RoomPriceCalculator.isHoliday(monday) || RoomPriceCalculator.isHoliday(monday.plusDays(1))) {
            monday = monday.plusWeeks(1);
        }
        return monday;
    }

    @BeforeEach
    void setUp() {
        List<Account> customers = accountRepository.findAll().stream()
                .filter(a -> a.getRole() == AccountRole.CUSTOMER && a.getStatus() == AccountStatus.ACTIVE)
                .toList();
        customer = customers.get(0);
        otherCustomer = customers.get(1);
        room = roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE).get(0);
        service = serviceRepository.findAll().stream()
                .filter(s -> s.getStatus() == ServiceStatus.ACTIVE).findFirst().orElseThrow();
    }

    private CreateBookingResponse book(Account account) {
        return customerBookingService.createBooking(new CreateBookingRequest(account.getId(), "Khách Test", "0911222333",
                "test@example.com", 1,
                List.of(new BookingQuoteRequest.RoomItem(room.getId(), checkIn, checkOut)),
                List.of(new BookingQuoteRequest.ServiceItem(service.getId(), 1)), null));
    }

    /** Tạo đơn rồi cho hết hạn đúng như BookingExpiryJob (quá 15 phút chưa thanh toán) */
    private Integer expiredBooking() {
        Integer id = book(customer).bookingId();
        em.flush();
        Booking booking = bookingRepository.findById(id).orElseThrow();
        booking.setCreatedAt(LocalDateTime.now().minusMinutes(20));
        em.flush();
        paymentService.expireIfStillUnpaid(id);
        em.flush();
        em.clear();
        assertEquals(BookingStatus.EXPIRED, bookingRepository.findById(id).orElseThrow().getStatus());
        return id;
    }

    private Object single(String sql, Object id) {
        return em.createNativeQuery(sql).setParameter(1, id).getSingleResult();
    }

    // =============================== UC18 ===============================

    @Test
    void repayExpiredBookingBringsItBackToPendingWithNewHold() {
        Integer id = expiredBooking();
        LocalDateTime createdAt = bookingRepository.findById(id).orElseThrow().getCreatedAt();

        BookingQuoteResponse preview = repayService.previewRepay(id, new RepayBookingRequest(customer.getId(), null));
        assertTrue(preview.payable());

        CreateBookingResponse res = repayService.repay(id, new RepayBookingRequest(customer.getId(), null));
        em.flush();
        em.clear();

        Booking booking = bookingRepository.findById(id).orElseThrow();
        assertEquals(BookingStatus.PENDING, booking.getStatus());
        assertNotNull(booking.getHoldStartedAt());
        assertEquals(createdAt.withNano(0), booking.getCreatedAt().withNano(0), "ngày đặt khách thấy không đổi");
        assertTrue(res.holdExpiresAt().isAfter(LocalDateTime.now().plusMinutes(14)), "giữ phòng thêm 15 phút");
        assertEquals("UNPAID", single("SELECT status FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'BOOKING'", id));
        assertEquals(0, preview.total().compareTo((BigDecimal) single(
                "SELECT amount FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'BOOKING'", id)));
        assertTrue(events.stream(BookingChangedEvent.class)
                .anyMatch(e -> e.type() == BookingChangedEvent.Type.REACTIVATED && e.bookingId().equals(id)));

        // Bấm lần hai: đơn đã PENDING -> 409
        ResponseStatusException again = assertThrows(ResponseStatusException.class,
                () -> repayService.repay(id, new RepayBookingRequest(customer.getId(), null)));
        assertEquals(HttpStatus.CONFLICT, again.getStatusCode());
    }

    @Test
    void repayRejectsOtherCustomersBooking() {
        Integer id = expiredBooking();
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> repayService.repay(id, new RepayBookingRequest(otherCustomer.getId(), null)));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void repayWithUnusableVoucherAsksToChooseAnother() {
        Integer id = expiredBooking();
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> repayService.repay(id, new RepayBookingRequest(customer.getId(), "KHONGCOMANAY")));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertTrue(ex.getReason().contains("Vui lòng chọn voucher khác"), ex.getReason());
        assertEquals(BookingStatus.EXPIRED, bookingRepository.findById(id).orElseThrow().getStatus(), "không đổi gì");
    }

    @Test
    void repayFailsWhenRoomWasBookedByAnotherGuest() {
        Integer id = expiredBooking();
        book(otherCustomer); // người khác đặt mất phòng đó trong lúc đơn hết hạn
        em.flush();
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> repayService.repay(id, new RepayBookingRequest(customer.getId(), null)));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertTrue(ex.getReason().contains("Trùng lịch"), ex.getReason());
    }

    // =============================== UC27 ===============================

    @Test
    void deleteReviewRemovesEditLogsAndRoomBecomesPendingAgain() {
        Integer bookingId = book(customer).bookingId();
        em.flush();
        // Quản lý chỉ cho check-in từ ngày nhận phòng: dời lịch của đơn thử về hôm nay (test tự rollback)
        em.createNativeQuery("UPDATE BookingDetails SET checkInDate = CURDATE(), checkOutDate = CURDATE() + INTERVAL 1 DAY"
                        + " WHERE bookingID = ?1")
                .setParameter(1, bookingId).executeUpdate();
        // updateStatus ghi bằng câu UPDATE native: xóa bộ nhớ đệm JPA giữa các bước như các request riêng ngoài thực tế
        for (BookingStatus next : List.of(BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, BookingStatus.CHECKED_OUT)) {
            bookingManagerService.updateStatus(bookingId, next);
            em.flush();
            em.clear();
        }
        Integer detailId = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).get(0).getId();

        ReviewResponse review = reviewService.create(new CreateReviewRequest(customer.getId(), detailId, 4, "Phòng sạch"));
        reviewService.update(review.id(), new UpdateReviewRequest(customer.getId(), 5, "Phòng rất sạch"));
        em.flush();
        assertEquals(1L, ((Number) single("SELECT COUNT(*) FROM ReviewEditLogs WHERE reviewID = ?1", review.id())).longValue());
        assertTrue(reviewService.getPendingReviews(customer.getId()).stream().noneMatch(p -> p.bookingDetailId().equals(detailId)));

        // Người khác không xóa được (404, không lộ là có đánh giá)
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> reviewService.delete(review.id(), otherCustomer.getId()));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());

        reviewService.delete(review.id(), customer.getId());
        em.flush();
        em.clear();

        assertEquals(0L, ((Number) single("SELECT COUNT(*) FROM Reviews WHERE reviewID = ?1", review.id())).longValue());
        assertEquals(0L, ((Number) single("SELECT COUNT(*) FROM ReviewEditLogs WHERE reviewID = ?1", review.id())).longValue());
        assertTrue(reviewService.getPendingReviews(customer.getId()).stream().anyMatch(p -> p.bookingDetailId().equals(detailId)),
                "phòng quay lại tab Chờ đánh giá, viết lại được");
    }
}
