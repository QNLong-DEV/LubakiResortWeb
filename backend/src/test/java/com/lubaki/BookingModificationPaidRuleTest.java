package com.lubaki;

import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.dto.BookingQuoteRequest.RoomItem;
import com.lubaki.booking.dto.CancelBookingRequest;
import com.lubaki.booking.dto.CreateBookingRequest;
import com.lubaki.booking.dto.UpdateBookingRequest;
import com.lubaki.booking.service.BookingCancellationService;
import com.lubaki.booking.service.BookingModificationService;
import com.lubaki.booking.service.CustomerBookingService;
import com.lubaki.room.entity.Room;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.room.repository.RoomRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Sửa đơn (UC13):
 * - Đơn chưa thanh toán: sửa không ghi isModified, khách sửa tiếp được.
 * - Đơn đã thanh toán: sửa ghi isModified = true, lần sửa sau bị chặn (QTE-02).
 * - Mỗi phòng lưu ngày nhận / trả riêng.
 * Chạy trên database thật trong transaction tự rollback; ngày ở xa trong tương lai để không trùng đơn có sẵn.
 */
@SpringBootTest
@Transactional
class BookingModificationPaidRuleTest {

    @Autowired CustomerBookingService customerBookingService;
    @Autowired BookingModificationService bookingModificationService;
    @Autowired BookingCancellationService bookingCancellationService;
    @Autowired AccountRepository accountRepository;
    @Autowired RoomRepository roomRepository;
    @Autowired EntityManager em;

    private Account customer;
    private Room roomA;
    private Room roomB;
    private final LocalDate base = LocalDate.now().plusYears(2).withDayOfMonth(3);

    @BeforeEach
    void setUp() {
        customer = accountRepository.findAll().stream()
                .filter(a -> a.getRole() == AccountRole.CUSTOMER && a.getStatus() == AccountStatus.ACTIVE)
                .findFirst().orElseThrow();
        List<Room> rooms = roomRepository.findByStatusOrderByRoomNumberAsc(RoomStatus.ACTIVE);
        roomA = rooms.get(0);
        roomB = rooms.get(1);
    }

    private Integer createBooking() {
        return customerBookingService.createBooking(new CreateBookingRequest(customer.getId(), "Khách Test", "0911222333",
                "test@example.com", 1, List.of(new RoomItem(roomA.getId(), base, base.plusDays(2))), List.of(), null)).bookingId();
    }

    private void markPaid(Integer id) {
        em.createNativeQuery("UPDATE Invoices SET status = 'PAID', paymentMethod = 'VNPAY' WHERE bookingID = ?1 AND invoiceType = 'BOOKING'")
                .setParameter(1, id).executeUpdate();
        em.createNativeQuery("UPDATE Bookings SET status = 'CONFIRMED' WHERE bookingID = ?1").setParameter(1, id).executeUpdate();
        em.clear();
    }

    private UpdateBookingRequest update(List<RoomItem> rooms) {
        return new UpdateBookingRequest(customer.getId(), "Khách Test", "0911222333", "test@example.com", 1, rooms, List.of());
    }

    private boolean isModified(Integer id) {
        em.flush();
        em.clear();
        Object value = em.createNativeQuery("SELECT isModified FROM Bookings WHERE bookingID = ?1")
                .setParameter(1, id).getSingleResult();
        return value instanceof Boolean b ? b : ((Number) value).intValue() != 0;
    }

    @Test
    void unpaidBookingCanBeEditedManyTimesWithoutMarkingModified() {
        Integer id = createBooking();

        bookingModificationService.apply(id, update(List.of(new RoomItem(roomA.getId(), base.plusDays(1), base.plusDays(3)))));
        assertFalse(isModified(id), "Đơn chưa thanh toán không được ghi isModified");

        // Sửa lần 2 vẫn được, và mỗi phòng giữ ngày riêng
        bookingModificationService.apply(id, update(List.of(
                new RoomItem(roomA.getId(), base, base.plusDays(2)),
                new RoomItem(roomB.getId(), base.plusDays(4), base.plusDays(7)))));
        assertFalse(isModified(id));

        @SuppressWarnings("unchecked")
        List<Object[]> details = em.createNativeQuery(
                        "SELECT roomID, checkInDate, checkOutDate, numberOfNight FROM BookingDetails WHERE bookingID = ?1 ORDER BY roomID")
                .setParameter(1, id).getResultList();
        assertEquals(2, details.size());
        Object[] a = details.stream().filter(d -> ((Number) d[0]).intValue() == roomA.getId()).findFirst().orElseThrow();
        Object[] b = details.stream().filter(d -> ((Number) d[0]).intValue() == roomB.getId()).findFirst().orElseThrow();
        assertEquals(base.toString(), a[1].toString());
        assertEquals(2, ((Number) a[3]).intValue());
        assertEquals(base.plusDays(4).toString(), b[1].toString());
        assertEquals(base.plusDays(7).toString(), b[2].toString());
        assertEquals(3, ((Number) b[3]).intValue());
    }

    @Test
    void paidBookingIsMarkedModifiedAndCannotBeEditedAgain() {
        Integer id = createBooking();
        markPaid(id);

        bookingModificationService.apply(id, update(List.of(new RoomItem(roomA.getId(), base.plusDays(1), base.plusDays(3)))));
        assertTrue(isModified(id), "Đơn đã thanh toán phải ghi isModified sau khi sửa");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> bookingModificationService.apply(id,
                update(List.of(new RoomItem(roomA.getId(), base, base.plusDays(2))))));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void cancellingAfterPaidEditVoidsOpenAdjustmentSoRefundIsNotDoubled() {
        Integer id = createBooking();
        markPaid(id);
        // Sửa còn 1 đêm -> hóa đơn ADJUSTMENT âm (hoàn chênh lệch tại quầy), còn UNPAID
        bookingModificationService.apply(id, update(List.of(new RoomItem(roomA.getId(), base, base.plusDays(1)))));
        em.flush();
        assertEquals("UNPAID", em.createNativeQuery(
                "SELECT status FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'ADJUSTMENT'").setParameter(1, id).getSingleResult());

        // Khách hủy: được hoàn toàn bộ số đã trả, hóa đơn hoàn chênh lệch phải bị hủy theo
        var res = bookingCancellationService.cancelByCustomer(id, new CancelBookingRequest(customer.getId(), "Thay đổi kế hoạch cá nhân", null));
        em.flush();
        em.clear();
        assertEquals("CANCELLED", em.createNativeQuery(
                "SELECT status FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'ADJUSTMENT'").setParameter(1, id).getSingleResult());
        Object paid = em.createNativeQuery("SELECT amount FROM Invoices WHERE bookingID = ?1 AND invoiceType = 'BOOKING'")
                .setParameter(1, id).getSingleResult();
        assertEquals(0, ((java.math.BigDecimal) paid).compareTo(res.paidAmount()), "Hoàn dựa trên số đã trả");
    }
}
