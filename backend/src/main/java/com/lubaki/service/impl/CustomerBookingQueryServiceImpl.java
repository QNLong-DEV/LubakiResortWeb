package com.lubaki.service.impl;

import com.lubaki.dto.CustomerOrderResponse;
import com.lubaki.dto.CustomerOrderResponse.Cancellation;
import com.lubaki.dto.CustomerOrderResponse.Contact;
import com.lubaki.dto.CustomerOrderResponse.FeeLine;
import com.lubaki.dto.CustomerOrderResponse.InvoiceLine;
import com.lubaki.dto.CustomerOrderResponse.RoomLine;
import com.lubaki.dto.CustomerOrderResponse.ServiceLine;
import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingCancellation;
import com.lubaki.entity.BookingDetail;
import com.lubaki.entity.BookingServiceEntity;
import com.lubaki.entity.ExtraFee;
import com.lubaki.entity.Invoice;
import com.lubaki.entity.Review;
import com.lubaki.enums.BookingStatus;
import com.lubaki.enums.InvoiceStatus;
import com.lubaki.enums.InvoiceType;
import com.lubaki.repository.BookingCancellationRepository;
import com.lubaki.repository.BookingDetailRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.BookingServiceRepository;
import com.lubaki.repository.ExtraFeeRepository;
import com.lubaki.repository.InvoiceRepository;
import com.lubaki.repository.ReviewRepository;
import com.lubaki.service.CustomerBookingQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomerBookingQueryServiceImpl implements CustomerBookingQueryService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final ExtraFeeRepository extraFeeRepository;
    private final InvoiceRepository invoiceRepository;
    private final BookingCancellationRepository cancellationRepository;
    private final ReviewRepository reviewRepository;

    @Override
    public List<CustomerOrderResponse> getMyBookings(Integer accountId) {
        if (accountId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu tài khoản (accountId).");
        }
        return toResponses(bookingRepository.findByAccount_IdOrderByCreatedAtDescIdDesc(accountId));
    }

    @Override
    public CustomerOrderResponse getMyBooking(Integer bookingId, Integer accountId) {
        // Đơn của người khác cũng báo "không tìm thấy" để không lộ đơn đó có tồn tại
        Booking booking = bookingRepository.findById(bookingId)
                .filter(b -> b.getAccount() != null && b.getAccount().getId().equals(accountId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy đơn đặt phòng #" + bookingId + " trong tài khoản của bạn."));
        return toResponses(List.of(booking)).get(0);
    }

    // Nạp chi tiết của mọi đơn bằng 5 truy vấn theo lô (không truy vấn riêng cho từng đơn)
    private List<CustomerOrderResponse> toResponses(List<Booking> bookings) {
        if (bookings.isEmpty()) {
            return List.of();
        }
        List<Integer> ids = bookings.stream().map(Booking::getId).toList();
        Map<Integer, List<BookingDetail>> details = groupByBooking(
                bookingDetailRepository.findByBooking_IdInOrderByIdAsc(ids), d -> d.getBooking().getId());
        Map<Integer, List<BookingServiceEntity>> services = groupByBooking(
                bookingServiceRepository.findByBooking_IdInOrderByIdAsc(ids), s -> s.getBooking().getId());
        Map<Integer, List<ExtraFee>> fees = groupByBooking(
                extraFeeRepository.findByBooking_IdInOrderByIdAsc(ids), f -> f.getBooking().getId());
        Map<Integer, List<Invoice>> invoices = groupByBooking(
                invoiceRepository.findByBooking_IdInOrderByIdAsc(ids), i -> i.getBooking().getId());
        Map<Integer, BookingCancellation> cancellations = cancellationRepository.findByBooking_IdIn(ids).stream()
                .collect(Collectors.toMap(c -> c.getBooking().getId(), Function.identity()));
        // Đánh giá theo từng phòng trong đơn (bookingDetailId -> Review)
        List<Integer> detailIds = details.values().stream().flatMap(List::stream).map(BookingDetail::getId).toList();
        Map<Integer, Review> reviews = detailIds.isEmpty() ? Map.of()
                : reviewRepository.findByBookingDetail_IdIn(detailIds).stream()
                .collect(Collectors.toMap(r -> r.getBookingDetail().getId(), Function.identity()));

        return bookings.stream()
                .map(b -> toResponse(b,
                        details.getOrDefault(b.getId(), List.of()),
                        services.getOrDefault(b.getId(), List.of()),
                        fees.getOrDefault(b.getId(), List.of()),
                        invoices.getOrDefault(b.getId(), List.of()),
                        cancellations.get(b.getId()),
                        reviews))
                .toList();
    }

    private CustomerOrderResponse toResponse(Booking booking, List<BookingDetail> details,
                                             List<BookingServiceEntity> services, List<ExtraFee> fees,
                                             List<Invoice> invoices, BookingCancellation cancellation,
                                             Map<Integer, Review> reviews) {
        List<RoomLine> roomLines = details.stream().map(d -> new RoomLine(
                d.getId(),
                "Phòng " + d.getRoom().getRoomNumber(),
                d.getRoom().getId(),
                d.getRoom().getRoomName(),
                d.getCheckInDate(),
                d.getCheckOutDate(),
                d.getNumberOfNight(),
                d.getPricePerNight(),
                d.getPricePerNight().multiply(BigDecimal.valueOf(d.getNumberOfNight())),
                reviews.containsKey(d.getId()) ? reviews.get(d.getId()).getId() : null,
                reviews.containsKey(d.getId()) ? reviews.get(d.getId()).getRating() : null,
                reviews.containsKey(d.getId()) ? reviews.get(d.getId()).getComment() : null
        )).toList();

        List<ServiceLine> serviceLines = services.stream().map(s -> new ServiceLine(
                s.getService().getId(),
                s.getService().getServiceName(),
                s.getQuantity(),
                s.getUnitPrice(),
                s.getUnitPrice().multiply(BigDecimal.valueOf(s.getQuantity()))
        )).toList();

        List<FeeLine> feeLines = fees.stream().map(f -> new FeeLine(
                f.getId(),
                f.getTypeOfFee().getTypeName(),
                f.getAmountOfFee(),
                f.getNote(),
                f.getInvoice() != null ? f.getInvoice().getId() : null
        )).toList();

        List<InvoiceLine> invoiceLines = invoices.stream().map(CustomerBookingQueryServiceImpl::toInvoiceLine).toList();
        Invoice bookingInvoice = invoices.stream()
                .filter(i -> i.getInvoiceType() == InvoiceType.BOOKING)
                .findFirst().orElse(null);

        // Tổng khách phải trả = mọi hóa đơn + phụ thu chưa lập hóa đơn (phụ thu không tính thuế)
        BigDecimal invoiceTotal = sum(invoices.stream().map(Invoice::getAmount).toList());
        BigDecimal uninvoicedFees = sum(fees.stream().filter(f -> f.getInvoice() == null)
                .map(ExtraFee::getAmountOfFee).toList());
        BigDecimal paidAmount = sum(invoices.stream().filter(i -> i.getStatus() == InvoiceStatus.PAID)
                .map(Invoice::getAmount).toList());
        // Thuế của hóa đơn có thuế: amount × thuế / (100 + thuế)
        BigDecimal taxAmount = sum(invoices.stream()
                .filter(i -> i.getTaxPercent() != null && i.getTaxPercent().signum() > 0)
                .map(i -> i.getAmount().multiply(i.getTaxPercent())
                        .divide(HUNDRED.add(i.getTaxPercent()), 0, RoundingMode.HALF_UP))
                .toList());

        boolean paymentReported = bookingInvoice != null
                && bookingInvoice.getStatus() == InvoiceStatus.UNPAID
                && bookingInvoice.getPayerBankName() != null;

        return new CustomerOrderResponse(
                booking.getId(),
                CustomerBookingServiceImpl.formatBookingCode(booking),
                booking.getAccount().getId(),
                booking.getStatus().name(),
                booking.getCreatedAt(),
                booking.getStatus() == BookingStatus.PENDING
                        ? booking.getCreatedAt().plusMinutes(CustomerBookingServiceImpl.HOLD_MINUTES) : null,
                booking.getAmountOfPeople(),
                Boolean.TRUE.equals(booking.getIsModified()),
                new Contact(booking.getNameOfCustomer(), booking.getPhoneOfCustomer(), booking.getEmailOfCustomer()),
                roomLines,
                serviceLines,
                feeLines,
                booking.getVoucher() != null ? booking.getVoucher().getVoucherCode() : null,
                booking.getDiscountAmount(),
                booking.getTotalOfBooking(),
                taxAmount,
                invoiceTotal.add(uninvoicedFees),
                paidAmount,
                paymentReported,
                bookingInvoice != null ? toInvoiceLine(bookingInvoice) : null,
                invoiceLines,
                cancellation == null ? null : new Cancellation(
                        cancellation.getCancelledAt(),
                        cancellation.getReason(),
                        cancellation.getNote(),
                        cancellation.getPenaltyPercent(),
                        cancellation.getPenaltyAmount(),
                        cancellation.getPaidAmount(),
                        cancellation.getRefundAmount(),
                        cancellation.getRefundStatus() != null ? cancellation.getRefundStatus().name() : null,
                        cancellation.getRefundedAt())
        );
    }

    public static InvoiceLine toInvoiceLine(Invoice i) {
        return new InvoiceLine(
                i.getId(),
                i.getInvoiceType() != null ? i.getInvoiceType().name() : null,
                i.getTaxPercent(),
                i.getAmount(),
                i.getPaymentMethod() != null ? i.getPaymentMethod().name() : null,
                i.getNote(),
                i.getStatus().name(),
                i.getCreateAt(),
                i.getPayerBankName(),
                i.getPayerAccountLast4(),
                i.getPayerAccountHolder()
        );
    }

    private static BigDecimal sum(Collection<BigDecimal> values) {
        return values.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private static <T> Map<Integer, List<T>> groupByBooking(List<T> items, Function<T, Integer> bookingId) {
        return items.stream().collect(Collectors.groupingBy(bookingId));
    }
}
