package com.lubaki.booking.service.impl;

import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.BookingQuoteResponse;
import com.lubaki.booking.dto.CreateBookingResponse;
import com.lubaki.booking.dto.RepayBookingRequest;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.booking.entity.BookingServiceEntity;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.booking.service.BookingQuoteService;
import com.lubaki.booking.service.BookingRepayService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * UC18 / QTC-02: thanh toán lại đơn đã hết hạn giữ phòng.
 *   1. Đơn phải của chính khách và đang EXPIRED.
 *   2. Khóa phòng + voucher như lúc đặt mới, tính lại giá bằng chính API báo giá (giá hiện tại, cuối tuần / lễ).
 *      Đơn EXPIRED không còn giữ phòng nên quote() kiểm tra trùng lịch với mọi đơn khác như đặt mới.
 *   3. Phòng đã có người đặt / ngày nhận phòng đã qua -> 409. Voucher không còn dùng được -> 409, đề nghị chọn mã khác
 *      (không tự bỏ voucher, theo quyết định ngày 02/12/2026).
 *   4. Đơn về PENDING, holdStartedAt = now (giữ phòng 15 phút mới), hóa đơn về UNPAID với số tiền mới, giữ lại một lượt voucher.
 */
@Service
@RequiredArgsConstructor
public class BookingRepayServiceImpl implements BookingRepayService {

    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final InvoiceRepository invoiceRepository;
    private final RoomRepository roomRepository;
    private final VoucherRepository voucherRepository;
    private final BookingQuoteService bookingQuoteService;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional(readOnly = true)
    public BookingQuoteResponse previewRepay(Integer bookingId, RepayBookingRequest request) {
        Booking booking = findOwnedExpired(bookingRepository.findById(bookingId).orElse(null), request.accountId());
        return bookingQuoteService.quote(quoteRequest(booking, normalize(request.voucherCode())));
    }

    @Override
    @Transactional
    public CreateBookingResponse repay(Integer bookingId, RepayBookingRequest request) {
        // (1) Khóa đơn: bấm hai lần cùng lúc thì lần sau chờ rồi thấy đơn đã PENDING -> 409
        Booking booking = findOwnedExpired(bookingRepository.lockById(bookingId).orElse(null), request.accountId());
        String voucherCode = normalize(request.voucherCode());

        // (2) Khóa phòng và voucher trước khi tính, để đơn khác đặt cùng lúc phải chờ
        List<BookingDetail> details = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId));
        roomRepository.lockRoomsForBooking(details.stream().map(d -> d.getRoom().getId()).distinct().toList());
        Voucher lockedVoucher = voucherCode == null ? null : voucherRepository.lockByVoucherCode(voucherCode).orElse(null);

        BookingQuoteResponse quote = bookingQuoteService.quote(quoteRequest(booking, voucherCode));

        // (3) Không thanh toán lại được
        String roomProblems = quote.rooms().stream()
                .filter(line -> line.problem() != null)
                .map(line -> "Phòng " + line.roomNumber() + ": " + line.problem())
                .collect(Collectors.joining(" "));
        if (!roomProblems.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    roomProblems + " Đơn không thể thanh toán lại, vui lòng đặt đơn mới.");
        }
        if (voucherCode != null && quote.voucherError() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Voucher " + voucherCode + " không còn dùng được: " + quote.voucherError()
                            + " Vui lòng chọn voucher khác hoặc thanh toán không dùng voucher.");
        }
        Voucher voucher = quote.voucherCode() == null ? null : lockedVoucher;

        // (4) Cập nhật đơn theo giá mới và giữ phòng lại 15 phút
        LocalDateTime now = LocalDateTime.now();
        booking.setStatus(BookingStatus.PENDING);
        booking.setHoldStartedAt(now);
        booking.setVoucher(voucher);
        booking.setDiscountAmount(quote.discountAmount());
        booking.setTotalOfBooking(quote.subtotal().subtract(quote.discountAmount()));

        Map<Integer, BookingQuoteResponse.RoomLine> roomLines = quote.rooms().stream()
                .collect(Collectors.toMap(BookingQuoteResponse.RoomLine::roomId, Function.identity(), (a, b) -> a));
        details.forEach(d -> d.setPricePerNight(roomLines.get(d.getRoom().getId()).pricePerNight()));
        Map<Integer, BookingQuoteResponse.ServiceLine> serviceLines = quote.services().stream()
                .collect(Collectors.toMap(BookingQuoteResponse.ServiceLine::serviceId, Function.identity(), (a, b) -> a));
        for (BookingServiceEntity s : bookingServiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId))) {
            BookingQuoteResponse.ServiceLine line = serviceLines.get(s.getService().getId());
            if (line != null) {
                s.setUnitPrice(line.unitPrice());
            }
        }

        Invoice invoice = invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .filter(i -> i.getInvoiceType() == InvoiceType.BOOKING).findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Đơn không có hóa đơn đặt phòng."));
        invoice.setAmount(quote.total());
        invoice.setTaxPercent(quote.taxPercent());
        invoice.setStatus(InvoiceStatus.UNPAID);

        // Giữ lại một lượt voucher (lượt cũ đã trả khi đơn hết hạn, QTB-01)
        if (voucher != null) {
            voucher.setUsageCount(voucher.getUsageCount() + 1);
        }

        eventPublisher.publishEvent(BookingChangedEvent.of(booking, BookingStatus.EXPIRED, BookingStatus.PENDING,
                BookingChangedEvent.Type.REACTIVATED, BookingChangedEvent.Actor.CUSTOMER));

        return new CreateBookingResponse(
                booking.getId(),
                CustomerBookingServiceImpl.formatBookingCode(booking),
                booking.getStatus().name(),
                booking.getCreatedAt(),
                now.plusMinutes(CustomerBookingServiceImpl.HOLD_MINUTES),
                booking.getTotalOfBooking(),
                invoice.getId(),
                invoice.getStatus().name(),
                invoice.getPaymentMethod() != null ? invoice.getPaymentMethod().name() : null,
                invoice.getAmount(),
                quote
        );
    }

    /** Đơn phải tồn tại, của chính tài khoản (khác thì 404, không lộ đơn người khác) và đang EXPIRED */
    private static Booking findOwnedExpired(Booking booking, Integer accountId) {
        if (booking == null || booking.getAccount() == null || !booking.getAccount().getId().equals(accountId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng.");
        }
        if (booking.getStatus() != BookingStatus.EXPIRED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ đơn đã hết hạn giữ phòng mới thanh toán lại được.");
        }
        return booking;
    }

    /** Báo giá lại đúng các phòng, ngày ở và dịch vụ của đơn cũ */
    private BookingQuoteRequest quoteRequest(Booking booking, String voucherCode) {
        List<Integer> ids = List.of(booking.getId());
        List<BookingQuoteRequest.RoomItem> rooms = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(ids).stream()
                .map(d -> new BookingQuoteRequest.RoomItem(d.getRoom().getId(), d.getCheckInDate(), d.getCheckOutDate()))
                .toList();
        List<BookingQuoteRequest.ServiceItem> services = bookingServiceRepository.findByBooking_IdInOrderByIdAsc(ids).stream()
                .map(s -> new BookingQuoteRequest.ServiceItem(s.getService().getId(), s.getQuantity()))
                .toList();
        return new BookingQuoteRequest(rooms, services, voucherCode, booking.getAccount().getId());
    }

    private static String normalize(String code) {
        return code == null || code.isBlank() ? null : code.trim().toUpperCase();
    }
}
