package com.lubaki.service.impl;

import com.lubaki.enums.AccountRole;
import com.lubaki.enums.BookingStatus;
import com.lubaki.enums.RefundStatus;
import com.lubaki.dto.BookingCancellationResponse;
import com.lubaki.dto.NoShowRequest;
import com.lubaki.entity.Account;
import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingCancellation;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.BookingCancellationRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.service.BookingCancellationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BookingCancellationServiceImpl implements BookingCancellationService {

    private static final String NO_SHOW_REASON = "Khách không đến";
    private static final BigDecimal FULL_PENALTY_PERCENT = BigDecimal.valueOf(100);
    private static final Set<AccountRole> STAFF_ROLES = Set.of(AccountRole.MANAGER, AccountRole.STAFF);
    private static final Set<BookingStatus> CANCELLABLE_STATUSES = Set.of(BookingStatus.PENDING, BookingStatus.CONFIRMED);

    private final BookingCancellationRepository cancellationRepository;
    private final BookingRepository bookingRepository;
    private final AccountRepository accountRepository;

    @Override
    @Transactional
    public BookingCancellationResponse recordNoShow(Integer bookingId, NoShowRequest request) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng."));
        Account staff = accountRepository.findById(request.cancelledBy())
                .filter(account -> STAFF_ROLES.contains(account.getRole()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ nhân viên mới được ghi nhận khách không đến."));

        if (!CANCELLABLE_STATUSES.contains(booking.getStatus())
                || cancellationRepository.existsByBooking_Id(bookingId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn này không còn ở trạng thái có thể hủy.");
        }

        LocalDate checkIn = cancellationRepository.findEarliestCheckIn(bookingId);
        if (checkIn == null || LocalDate.now().isBefore(checkIn)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chưa đến ngày check-in nên chưa thể ghi nhận khách không đến.");
        }

        // Đơn chưa có giao dịch thì không tính phí phạt, đơn đã thanh toán bị phạt 100% số tiền đã trả.
        // Không dùng totalOfBooking vì cột đó là giá trị chưa thuế, còn số đã trả gồm thuế.
        BigDecimal paidAmount = cancellationRepository.sumPaidAmount(bookingId);
        boolean hasPayment = paidAmount.signum() > 0;
        BigDecimal penaltyAmount = hasPayment ? paidAmount : BigDecimal.ZERO;
        BigDecimal refundAmount = paidAmount.subtract(penaltyAmount).max(BigDecimal.ZERO);

        BookingCancellation cancellation = new BookingCancellation();
        cancellation.setBooking(booking);
        cancellation.setCancelledBy(staff);
        cancellation.setReason(NO_SHOW_REASON);
        cancellation.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());
        cancellation.setPenaltyPercent(hasPayment ? FULL_PENALTY_PERCENT : BigDecimal.ZERO);
        cancellation.setPenaltyAmount(penaltyAmount);
        cancellation.setPaidAmount(paidAmount);
        cancellation.setRefundAmount(refundAmount);
        cancellation.setRefundStatus(refundAmount.signum() > 0
                ? RefundStatus.PENDING
                : RefundStatus.NOT_REQUIRED);

        booking.setStatus(BookingStatus.CANCELLED);
        return BookingCancellationResponse.from(cancellationRepository.save(cancellation));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<BookingCancellationResponse> getByBooking(Integer bookingId) {
        return cancellationRepository.findByBooking_Id(bookingId).map(BookingCancellationResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingCancellationResponse> getByAccount(Integer accountId) {
        return cancellationRepository.findByBooking_Account_Id(accountId).stream()
                .map(BookingCancellationResponse::from)
                .toList();
    }
}
