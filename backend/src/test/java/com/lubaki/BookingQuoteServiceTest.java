package com.lubaki;

import com.lubaki.room.enums.RoomStatus;
import com.lubaki.amenity.enums.ServiceStatus;
import com.lubaki.voucher.enums.VoucherStatus;
import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.BookingQuoteResponse;
import com.lubaki.room.entity.Room;
import com.lubaki.amenity.entity.ServiceEntity;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.amenity.repository.ServiceRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.booking.service.impl.BookingQuoteServiceImpl;
import com.lubaki.common.util.RoomPriceCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

public class BookingQuoteServiceTest {

    // Chọn thứ Hai không trúng ngày lễ để 4 đêm (T2..T5) luôn áp dụng 100% giá cơ bản
    private static final LocalDate CHECK_IN = findNonHolidayMonday();

    private static LocalDate findNonHolidayMonday() {
        LocalDate monday = LocalDate.now().plusDays(7).with(TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY));
        while (RoomPriceCalculator.isHoliday(monday) || RoomPriceCalculator.isHoliday(monday.plusDays(1))
                || RoomPriceCalculator.isHoliday(monday.plusDays(2)) || RoomPriceCalculator.isHoliday(monday.plusDays(3))) {
            monday = monday.plusWeeks(1);
        }
        return monday;
    }

    private RoomRepository roomRepository;
    private ServiceRepository serviceRepository;
    private VoucherRepository voucherRepository;
    private BookingDetailRepository bookingDetailRepository;
    private BookingRepository bookingRepository;
    private BookingQuoteServiceImpl service;

    @BeforeEach
    void setUp() {
        roomRepository = mock(RoomRepository.class);
        serviceRepository = mock(ServiceRepository.class);
        voucherRepository = mock(VoucherRepository.class);
        bookingDetailRepository = mock(BookingDetailRepository.class);
        bookingRepository = mock(BookingRepository.class);
        service = new BookingQuoteServiceImpl(roomRepository, serviceRepository, voucherRepository, bookingDetailRepository, bookingRepository);

        when(roomRepository.findById(1)).thenReturn(Optional.of(room(1, "800000", RoomStatus.ACTIVE)));
        when(roomRepository.findById(9)).thenReturn(Optional.of(room(9, "2500000", RoomStatus.ACTIVE)));
        when(serviceRepository.findById(5)).thenReturn(Optional.of(serviceEntity(5, "120000", ServiceStatus.ACTIVE)));
    }

    private Room room(int id, String price, RoomStatus status) {
        Room room = new Room();
        room.setId(id);
        room.setBasePrice(new BigDecimal(price));
        room.setStatus(status);
        return room;
    }

    private ServiceEntity serviceEntity(int id, String price, ServiceStatus status) {
        ServiceEntity entity = new ServiceEntity();
        entity.setId(id);
        entity.setServicePrice(new BigDecimal(price));
        entity.setStatus(status);
        return entity;
    }

    private void stubVoucher(String code, String percent, String maxDiscount, String min, VoucherStatus status) {
        Voucher voucher = new Voucher();
        voucher.setVoucherCode(code);
        voucher.setDiscountPercent(new BigDecimal(percent));
        voucher.setMaxDiscountValue(maxDiscount == null ? null : new BigDecimal(maxDiscount));
        voucher.setMinValueOfBooking(new BigDecimal(min));
        voucher.setStartAt(LocalDateTime.now().minusDays(1));
        voucher.setEndAt(LocalDateTime.now().plusDays(1));
        voucher.setUsageLimit(10);
        voucher.setUsageCount(0);
        voucher.setStatus(status);
        when(voucherRepository.findByVoucherCode(code)).thenReturn(Optional.of(voucher));
    }

    private BookingQuoteRequest.RoomItem stay(int roomId, int nights) {
        return new BookingQuoteRequest.RoomItem(roomId, CHECK_IN, CHECK_IN.plusDays(nights));
    }

    private void assertAmount(String expected, BigDecimal actual) {
        assertEquals(0, new BigDecimal(expected).compareTo(actual), () -> "Thực tế: " + actual);
    }

    @Test
    void testDiscountIsCappedByMaxDiscountValue() {
        stubVoucher("FAMILY5", "5", "300000", "1500000", VoucherStatus.ACTIVE);

        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(
                List.of(stay(9, 4)),
                List.of(new BookingQuoteRequest.ServiceItem(5, 2)),
                " family5 ", null));

        // 5% của 10.240.000 là 512.000, vượt giới hạn 300.000
        assertAmount("10240000", quote.subtotal());
        assertAmount("300000", quote.discountAmount());
        assertAmount("795200", quote.taxAmount());
        assertAmount("10735200", quote.total());
        assertEquals("FAMILY5", quote.voucherCode());
        assertTrue(quote.payable());
    }

    @Test
    void testDiscountBelowCapUsesPercent() {
        stubVoucher("WELCOME10", "10", "500000", "1000000", VoucherStatus.ACTIVE);

        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(List.of(stay(1, 3)), null, "WELCOME10", null));

        assertAmount("240000", quote.discountAmount());
        assertAmount("2332800", quote.total());
    }

    @Test
    void testVoucherWithoutMaxDiscountIsNotCapped() {
        stubVoucher("NOCAP", "50", null, "0", VoucherStatus.ACTIVE);

        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(List.of(stay(9, 4)), null, "NOCAP", null));

        assertAmount("5000000", quote.discountAmount());
    }

    @Test
    void testNoVoucherOnlyAddsTax() {
        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(List.of(stay(1, 3)), null, null, null));

        assertAmount("0", quote.discountAmount());
        assertAmount("192000", quote.taxAmount());
        assertAmount("2592000", quote.total());
        assertNull(quote.voucherError());
    }

    @Test
    void testInvalidVouchersGiveNoDiscount() {
        stubVoucher("EXPIRED20", "20", "1000000", "1000000", VoucherStatus.EXPIRED);
        stubVoucher("BIGORDER", "10", "500000", "99000000", VoucherStatus.ACTIVE);
        when(voucherRepository.findByVoucherCode("KHONGCO")).thenReturn(Optional.empty());

        for (String code : List.of("EXPIRED20", "BIGORDER", "KHONGCO")) {
            BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(List.of(stay(1, 3)), null, code, null));
            assertNotNull(quote.voucherError(), code);
            assertNull(quote.voucherCode(), code);
            assertAmount("2592000", quote.total());
        }
    }

    @Test
    void testConflictingRoomIsNotChargedAndBlocksPayment() {
        when(bookingDetailRepository.existsOverlap(eq(9), any(), any())).thenReturn(true);

        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(
                List.of(stay(1, 3), stay(9, 4)), null, null, null));

        assertFalse(quote.payable());
        assertNull(quote.rooms().get(0).problem());
        assertNotNull(quote.rooms().get(1).problem());
        assertAmount("2400000", quote.roomTotal());
    }

    @Test
    void testSameRoomTwiceWithOverlappingDatesBlocksPayment() {
        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(List.of(stay(1, 3), stay(1, 2)), null, null, null));

        assertFalse(quote.payable());
        assertAmount("2400000", quote.roomTotal());
    }

    @Test
    void testInvalidDatesAndUnavailableRoomBlockPayment() {
        when(roomRepository.findById(4)).thenReturn(Optional.of(room(4, "1600000", RoomStatus.OUT_OF_SERVICE)));

        List<BookingQuoteRequest.RoomItem> badStays = List.of(
                new BookingQuoteRequest.RoomItem(1, CHECK_IN, CHECK_IN),
                new BookingQuoteRequest.RoomItem(1, LocalDate.now().minusDays(1), LocalDate.now().plusDays(1)),
                stay(4, 2));

        for (BookingQuoteRequest.RoomItem badStay : badStays) {
            BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(List.of(badStay), null, null, null));
            assertFalse(quote.payable());
            assertAmount("0", quote.total());
        }
    }

    @Test
    void testUnknownRoomOrInactiveServiceIsRejected() {
        when(roomRepository.findById(404)).thenReturn(Optional.empty());
        when(serviceRepository.findById(6)).thenReturn(Optional.of(serviceEntity(6, "80000", ServiceStatus.INACTIVE)));

        assertThrows(ResponseStatusException.class,
                () -> service.quote(new BookingQuoteRequest(List.of(stay(404, 1)), null, null, null)));
        assertThrows(ResponseStatusException.class,
                () -> service.quote(new BookingQuoteRequest(
                        List.of(stay(1, 1)), List.of(new BookingQuoteRequest.ServiceItem(6, 1)), null, null)));
    }

    @Test
    void testQta05WeekendApplies120Percent() {
        LocalDate friday = CHECK_IN.with(TemporalAdjusters.next(DayOfWeek.FRIDAY));
        while (RoomPriceCalculator.isHoliday(friday) || RoomPriceCalculator.isHoliday(friday.plusDays(1))) {
            friday = friday.plusWeeks(1);
        }
        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(
                List.of(new BookingQuoteRequest.RoomItem(1, friday, friday.plusDays(2))), null, null, null));

        // Phòng 800.000đ × 2 đêm cuối tuần (120%) = 1.920.000đ
        assertAmount("1920000", quote.roomTotal());
    }

    @Test
    void testQta05HolidayApplies150PercentEvenOnWeekend() {
        LocalDate futureSep2 = LocalDate.of(LocalDate.now().getYear() + 1, 9, 2);
        BookingQuoteResponse quote = service.quote(new BookingQuoteRequest(
                List.of(new BookingQuoteRequest.RoomItem(1, futureSep2, futureSep2.plusDays(1))), null, null, null));

        // Phòng 800.000đ × 1 đêm lễ 2/9 (150%) = 1.200.000đ
        assertAmount("1200000", quote.roomTotal());
    }
}
