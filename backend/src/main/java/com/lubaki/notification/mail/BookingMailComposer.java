package com.lubaki.notification.mail;

import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.receipt.ReceiptBuilder;
import com.lubaki.receipt.ReceiptKind;
import com.lubaki.receipt.ReceiptPdfRenderer;
import com.lubaki.receipt.ReceiptView;
import com.lubaki.receipt.ResortInfo;
import com.lubaki.booking.repository.BookingCancellationRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.payment.enums.InvoiceType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.ITemplateEngine;
import org.thymeleaf.context.Context;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;

/**
 * Soạn email cho khách khi đơn thay đổi (yêu cầu 6), kèm phiếu PDF (yêu cầu 5) khi có:
 *   PAYMENT_CONFIRMED              -> email xác nhận thanh toán + phiếu thanh toán
 *   MODIFIED                       -> email cập nhật đơn (+ phiếu điều chỉnh nếu đơn đã thanh toán)
 *   CANCELLED                      -> email xác nhận hủy (+ phiếu hủy nếu đơn đã thanh toán)
 *   STATUS_CHANGED -> CHECKED_OUT  -> email cảm ơn + phiếu thanh toán cuối
 * Các thay đổi khác (xác nhận tay, từ chối, hết hạn, nhận phòng) chỉ có thông báo trên Navbar.
 */
@Service
@RequiredArgsConstructor
public class BookingMailComposer {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");

    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final InvoiceRepository invoiceRepository;
    private final BookingCancellationRepository cancellationRepository;
    private final ReceiptBuilder receiptBuilder;
    private final ReceiptPdfRenderer pdfRenderer;
    private final ITemplateEngine templateEngine;
    private final ResortInfo resort;

    /** Loại phiếu (và email) ứng với sự kiện; empty = sự kiện này không gửi email */
    public static Optional<ReceiptKind> kindFor(BookingChangedEvent event) {
        return switch (event.type()) {
            case PAYMENT_CONFIRMED -> Optional.of(ReceiptKind.PAYMENT);
            case MODIFIED -> Optional.of(ReceiptKind.MODIFICATION);
            case CANCELLED -> Optional.of(ReceiptKind.CANCELLATION);
            case STATUS_CHANGED -> event.toStatus() == BookingStatus.CHECKED_OUT
                    ? Optional.of(ReceiptKind.CHECKOUT) : Optional.empty();
            default -> Optional.empty();
        };
    }

    @Transactional(readOnly = true)
    public Optional<BookingMail> compose(BookingChangedEvent event) {
        Optional<ReceiptKind> kind = kindFor(event);
        Booking booking = bookingRepository.findById(event.bookingId()).orElse(null);
        if (kind.isEmpty() || booking == null) {
            return Optional.empty();
        }
        Optional<ReceiptView> receipt = receiptBuilder.build(booking.getId(), kind.get());
        byte[] pdf = receipt.map(pdfRenderer::renderPdf).orElse(null);

        MailView view = view(booking, kind.get(), receipt.orElse(null));
        Context context = new Context(Locale.forLanguageTag("vi-VN"));
        context.setVariable("m", view);
        String html = templateEngine.process("mail/booking-mail", context);

        Integer cancellationId = kind.get() == ReceiptKind.CANCELLATION
                ? cancellationRepository.findByBooking_Id(booking.getId()).map(BookingCancellation::getId).orElse(null)
                : null;
        return Optional.of(new BookingMail(recipient(booking), view.subject(), html,
                pdf != null ? kind.get().fileName(booking.getId()) : null, pdf, cancellationId));
    }

    @Transactional
    public void markCancellationEmailSent(Integer cancellationId) {
        cancellationRepository.findById(cancellationId).ifPresent(c -> c.setEmailSentAt(LocalDateTime.now()));
    }

    // =============================== nội dung từng loại email ===============================

    /** Dữ liệu cho mẫu templates/mail/booking-mail.html */
    public record MailView(String subject, String heading, String customerName, String intro, List<String[]> rows,
                           String note, String buttonLabel, String buttonUrl, boolean hasAttachment,
                           String resortName, String resortPhone, String resortAddress) {
    }

    private MailView view(Booking booking, ReceiptKind kind, ReceiptView receipt) {
        String code = "#" + booking.getId();
        String name = booking.getNameOfCustomer() != null ? booking.getNameOfCustomer() : "Quý khách";
        String stay = stay(booking.getId());
        List<String[]> rows = new ArrayList<>();
        rows.add(new String[]{"Mã đơn", code});
        rows.add(new String[]{"Thời gian lưu trú", stay});
        String bookingUrl = resort.frontendUrl() + "/bookings/" + booking.getId();

        String subject, heading, intro, note = null, button = "Xem chi tiết đơn", url = bookingUrl;
        switch (kind) {
            case PAYMENT -> {
                subject = "[" + resort.name() + "] Xác nhận thanh toán đơn " + code;
                heading = "Thanh toán thành công";
                intro = resort.name() + " đã nhận được thanh toán cho đơn " + code + ". Đơn đặt phòng của Quý khách đã được xác nhận.";
                rows.add(new String[]{"Số tiền đã thanh toán", lastSum(receipt) + "đ"});
                note = "Quý khách vui lòng xuất trình mã đơn khi nhận phòng. Giờ nhận phòng từ 14:00.";
            }
            case MODIFICATION -> {
                subject = "[" + resort.name() + "] Đơn " + code + " đã được cập nhật";
                heading = "Đơn đặt phòng đã được cập nhật";
                intro = "Thông tin đơn " + code + " đã được cập nhật theo yêu cầu của Quý khách.";
                if (receipt != null) {
                    receipt.sums().stream().filter(s -> !s.label().startsWith("Cộng") && !s.label().startsWith("Tiền thuế"))
                            .forEach(s -> rows.add(new String[]{s.label(), s.value() + "đ"}));
                    note = "Phần chênh lệch được thu thêm hoặc hoàn lại tại quầy lễ tân khi Quý khách nhận phòng.";
                } else {
                    rows.add(new String[]{"Số tiền cần thanh toán", bookingInvoiceAmount(booking.getId()) + "đ"});
                    note = "Đơn chưa được thanh toán. Vui lòng thanh toán qua VNPay trước khi hết thời hạn giữ phòng.";
                    if (booking.getStatus() == BookingStatus.PENDING) {
                        button = "Thanh toán ngay";
                        url = resort.frontendUrl() + "/payment/" + booking.getId();
                    }
                }
            }
            case CANCELLATION -> {
                subject = "[" + resort.name() + "] Xác nhận hủy đơn " + code;
                heading = "Đơn đặt phòng đã được hủy";
                intro = resort.name() + " xác nhận đơn " + code + " đã được hủy.";
                BookingCancellation c = cancellationRepository.findByBooking_Id(booking.getId()).orElse(null);
                if (c != null) {
                    if (c.getCancelledAt() != null) rows.add(new String[]{"Thời điểm hủy", c.getCancelledAt().format(DATE_TIME)});
                    if (c.getReason() != null) rows.add(new String[]{"Lý do", c.getReason()});
                    rows.add(new String[]{"Đã thanh toán", money(c.getPaidAmount()) + "đ"});
                    rows.add(new String[]{"Phí hủy (" + c.getPenaltyPercent().stripTrailingZeros().toPlainString() + "%)",
                            money(c.getPenaltyAmount()) + "đ"});
                    rows.add(new String[]{"Số tiền được hoàn lại", money(c.getRefundAmount()) + "đ"});
                    note = c.getRefundAmount() != null && c.getRefundAmount().signum() > 0
                            ? "Khoản hoàn lại được chuyển về phương thức Quý khách đã thanh toán trong 5–10 ngày làm việc."
                            : "Đơn chưa phát sinh thanh toán nên không có khoản hoàn lại.";
                }
            }
            default -> { // CHECKOUT
                subject = "[" + resort.name() + "] Cảm ơn Quý khách · Phiếu thanh toán đơn " + code;
                heading = "Cảm ơn Quý khách đã lưu trú";
                intro = "Cảm ơn Quý khách đã lựa chọn " + resort.name() + ". Phiếu thanh toán cuối cùng của đơn " + code + " được gửi kèm email này.";
                rows.add(new String[]{"Tổng thanh toán", lastSum(receipt) + "đ"});
                note = "Ý kiến của Quý khách giúp chúng tôi phục vụ tốt hơn.";
                button = "Viết đánh giá";
                url = resort.frontendUrl() + "/reviews";
            }
        }
        return new MailView(subject, heading, name, intro, rows, note, button, url, receipt != null,
                resort.name(), resort.phone(), resort.address());
    }

    private String stay(Integer bookingId) {
        List<BookingDetail> details = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId));
        LocalDate in = details.stream().map(BookingDetail::getCheckInDate).filter(Objects::nonNull).min(LocalDate::compareTo).orElse(null);
        LocalDate out = details.stream().map(BookingDetail::getCheckOutDate).filter(Objects::nonNull).max(LocalDate::compareTo).orElse(null);
        return in == null || out == null ? "" : in.format(DATE) + " – " + out.format(DATE);
    }

    private String bookingInvoiceAmount(Integer bookingId) {
        return invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .filter(i -> i.getInvoiceType() == InvoiceType.BOOKING).findFirst()
                .map(i -> money(i.getAmount())).orElse("0");
    }

    /** Dòng tổng cuối cùng của phiếu (tổng thanh toán / chênh lệch / số tiền hoàn) */
    private static String lastSum(ReceiptView receipt) {
        return receipt == null || receipt.sums().isEmpty() ? "0" : receipt.sums().get(receipt.sums().size() - 1).value();
    }

    private static String money(BigDecimal amount) {
        return String.format(Locale.forLanguageTag("vi-VN"), "%,.0f", amount != null ? amount : BigDecimal.ZERO);
    }

    private static String recipient(Booking booking) {
        if (booking.getEmailOfCustomer() != null && !booking.getEmailOfCustomer().isBlank()) {
            return booking.getEmailOfCustomer().trim();
        }
        return booking.getAccount() != null ? booking.getAccount().getEmail() : null;
    }
}
