package com.lubaki.receipt;

import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.booking.entity.BookingServiceEntity;
import com.lubaki.fee.entity.ExtraFee;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.payment.entity.PaymentTransaction;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.payment.enums.PaymentTransactionStatus;
import com.lubaki.receipt.ReceiptView.PriceCell;
import com.lubaki.receipt.ReceiptView.RoomRow;
import com.lubaki.receipt.ReceiptView.Row;
import com.lubaki.receipt.ReceiptView.SumRow;
import com.lubaki.booking.repository.BookingCancellationRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.fee.repository.ExtraFeeRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.payment.repository.PaymentTransactionRepository;
import com.lubaki.common.util.RoomPriceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Dựng nội dung phiếu (ReceiptView) từ database theo đúng mẫu đã duyệt:
 *   PAYMENT       sau khi thanh toán VNPay: tiền phòng, dịch vụ, giảm giá, thuế
 *   MODIFICATION  sau khi sửa đơn đã thanh toán: nội dung mới, tổng cũ / mới, chênh lệch (hóa đơn ADJUSTMENT)
 *   CANCELLATION  sau khi hủy đơn đã thanh toán: phí hủy, số tiền hoàn (BookingCancellations)
 *   CHECKOUT      sau khi trả phòng: nội dung cuối, phí phát sinh, mọi lần thanh toán
 * Trả Optional.empty() khi trường hợp đó không có phiếu (sửa / hủy đơn chưa thanh toán): email gửi không kèm file.
 */
@Service
@RequiredArgsConstructor
public class ReceiptBuilder {

    static final BigDecimal WEEKEND_RATE = new BigDecimal("1.20");
    static final BigDecimal HOLIDAY_RATE = new BigDecimal("1.50");
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
    private static final Map<String, String> FEE_TYPES = Map.of(
            "ROOM_CHANGE_FEE", "Phí đổi phòng",
            "SERVICE_FEE", "Phí dịch vụ phát sinh",
            "DAMAGE_COMPENSATION_FEE", "Bồi thường hư hỏng");

    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final InvoiceRepository invoiceRepository;
    private final ExtraFeeRepository extraFeeRepository;
    private final BookingCancellationRepository cancellationRepository;
    private final PaymentTransactionRepository transactionRepository;
    private final ResortInfo resort;

    @Transactional(readOnly = true)
    public Optional<ReceiptView> build(Integer bookingId, ReceiptKind kind) {
        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) {
            return Optional.empty();
        }
        List<Integer> ids = List.of(bookingId);
        List<BookingDetail> details = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(ids);
        List<Invoice> invoices = invoiceRepository.findByBooking_IdInOrderByIdAsc(ids);
        Invoice bookingInvoice = invoices.stream().filter(i -> i.getInvoiceType() == InvoiceType.BOOKING).findFirst().orElse(null);
        if (bookingInvoice == null) {
            return Optional.empty();
        }
        Invoice lastAdjustment = invoices.stream().filter(i -> i.getInvoiceType() == InvoiceType.ADJUSTMENT)
                .max(Comparator.comparing(Invoice::getId)).orElse(null);
        BookingCancellation cancellation = cancellationRepository.findByBooking_Id(bookingId).orElse(null);

        // Trường hợp không có phiếu: sửa đơn chưa thanh toán (không có chênh lệch), hủy đơn chưa trả tiền
        if (kind == ReceiptKind.MODIFICATION && lastAdjustment == null) {
            return Optional.empty();
        }
        if (kind == ReceiptKind.CANCELLATION && (cancellation == null || cancellation.getPaidAmount().signum() <= 0)) {
            return Optional.empty();
        }

        // ----- Bảng tiền phòng: cột ngày lễ chỉ có khi đơn có đêm lễ -----
        boolean hasHoliday = details.stream().anyMatch(d -> nights(d).stream().anyMatch(RoomPriceCalculator::isHoliday));
        List<String> heads = new ArrayList<>(List.of("Đơn giá ngày thường", "Đơn giá cuối tuần (120%)"));
        if (hasHoliday) {
            heads.add("Đơn giá ngày lễ (150%)");
        }
        BigDecimal taxPercent = bookingInvoice.getTaxPercent() != null ? bookingInvoice.getTaxPercent() : BigDecimal.ZERO;
        String taxLabel = pct(taxPercent) + "%";
        List<RoomRow> rooms = details.stream().map(d -> roomRow(d, hasHoliday, taxLabel)).toList();

        List<Row> services = bookingServiceRepository.findByBooking_IdInOrderByIdAsc(ids).stream()
                .map(s -> serviceRow(s, taxLabel)).toList();
        Row discount = discountRow(booking, taxLabel);

        // ----- Phần tổng lấy từ hóa đơn (số chính thức): hóa đơn đặt phòng + chênh lệch sửa đơn, đã gồm thuế.
        // Tách phần thuế giống trang chi tiết đơn: tiền chịu thuế = tổng x 100 / (100 + thuế suất) (QTA-06)
        BigDecimal newTotal = invoices.stream()
                .filter(i -> i.getInvoiceType() == InvoiceType.BOOKING || i.getInvoiceType() == InvoiceType.ADJUSTMENT)
                .map(Invoice::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal taxable = newTotal.multiply(HUNDRED).divide(HUNDRED.add(taxPercent), 0, RoundingMode.HALF_UP);
        BigDecimal vat = newTotal.subtract(taxable);
        List<SumRow> sums = new ArrayList<>();
        sums.add(new SumRow("Cộng tiền chịu thuế " + taxLabel, vnd(taxable), ""));
        sums.add(new SumRow("Tiền thuế GTGT (" + taxLabel + ")", vnd(vat), ""));

        List<Row> fees = List.of();
        String wordsLabel = "Số tiền viết bằng chữ:";
        BigDecimal wordsValue;
        String stamp;
        String stampSub;
        String receiptNo;
        List<String> payments = new ArrayList<>();
        String paidLine = paidLine(bookingId, bookingInvoice);

        switch (kind) {
            case PAYMENT -> {
                sums.add(new SumRow("Tổng cộng tiền thanh toán", vnd(bookingInvoice.getAmount()), "total"));
                wordsValue = bookingInvoice.getAmount();
                stamp = "ĐÃ THANH TOÁN";
                stampSub = "qua " + methodLabel(bookingInvoice.getPaymentMethod());
                receiptNo = no(bookingInvoice.getId());
                payments.add(paidLine);
            }
            case MODIFICATION -> {
                BigDecimal diff = lastAdjustment.getAmount();
                BigDecimal oldTotal = newTotal.subtract(diff);
                sums.add(new SumRow("Tổng đơn mới", vnd(newTotal), ""));
                sums.add(new SumRow("Tổng đơn trước khi sửa (đã thanh toán)", vnd(oldTotal), "sub"));
                // Số tiền luôn ghi dương; chiều tiền (trả thêm / hoàn lại) thể hiện ở nhãn
                sums.add(new SumRow(diff.signum() >= 0 ? "Chênh lệch khách trả thêm" : "Số tiền hoàn lại cho khách",
                        vnd(diff.abs()), "total"));
                wordsLabel = diff.signum() >= 0 ? "Số tiền trả thêm viết bằng chữ:" : "Số tiền hoàn lại viết bằng chữ:";
                wordsValue = diff.abs();
                stamp = "ĐÃ CẬP NHẬT";
                stampSub = "chênh lệch xử lý tại quầy";
                receiptNo = no(lastAdjustment.getId());
                payments.add("Đã thanh toán trước: " + paidLine);
                payments.add((diff.signum() >= 0 ? "Thu thêm " : "Hoàn lại ") + vnd(diff.abs())
                        + "đ tại quầy lễ tân khi nhận phòng");
            }
            case CANCELLATION -> {
                BigDecimal orderTotal = invoices.stream().filter(i -> i.getInvoiceType() != InvoiceType.EXTRA_FEE)
                        .map(Invoice::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                BigDecimal penalty = nz(cancellation.getPenaltyAmount());
                sums.clear();
                sums.add(new SumRow("Tổng giá trị đơn", vnd(orderTotal), ""));
                sums.add(new SumRow("Đã thanh toán", vnd(cancellation.getPaidAmount()), ""));
                sums.add(new SumRow("Phí hủy " + pct(nz(cancellation.getPenaltyPercent())) + "%",
                        penalty.signum() > 0 ? "−" + vnd(penalty) : "0", penalty.signum() > 0 ? "red" : ""));
                sums.add(new SumRow("Số tiền được hoàn lại", vnd(cancellation.getRefundAmount()), "total"));
                wordsLabel = "Số tiền hoàn lại viết bằng chữ:";
                wordsValue = cancellation.getRefundAmount();
                stamp = "ĐÃ HỦY";
                stampSub = cancellation.getCancelledAt() != null ? "ngày " + cancellation.getCancelledAt().format(DATE) : "";
                receiptNo = no(cancellation.getId());
                payments.add("Đã thanh toán: " + paidLine);
                if (cancellation.getRefundAmount().signum() > 0) {
                    payments.add("Hoàn tiền: bộ phận kế toán hoàn " + vnd(cancellation.getRefundAmount())
                            + "đ về phương thức đã thanh toán trong 5–10 ngày làm việc");
                }
            }
            default -> { // CHECKOUT
                List<ExtraFee> extraFees = extraFeeRepository.findByBooking_IdInOrderByIdAsc(ids);
                fees = extraFees.stream().map(ReceiptBuilder::feeRow).toList();
                BigDecimal feeTotal = extraFees.stream().map(f -> nz(f.getAmountOfFee())).reduce(BigDecimal.ZERO, BigDecimal::add);
                BigDecimal total = newTotal.add(feeTotal);
                if (!extraFees.isEmpty()) {
                    sums.add(new SumRow("Cộng phí phát sinh (không áp thuế)", vnd(feeTotal), ""));
                }
                sums.add(new SumRow("Tổng cộng tiền thanh toán", vnd(total), "total"));
                wordsValue = total;
                stamp = "ĐÃ TẤT TOÁN";
                stampSub = "trả phòng " + LocalDate.now().format(DATE);
                receiptNo = no(bookingInvoice.getId());
                payments.add(paidLine);
                invoices.stream().filter(i -> i.getInvoiceType() == InvoiceType.ADJUSTMENT).forEach(i ->
                        payments.add((i.getAmount().signum() >= 0 ? "Thu thêm chênh lệch sửa đơn " : "Hoàn chênh lệch sửa đơn ")
                                + vnd(i.getAmount().abs()) + "đ · " + methodLabel(i.getPaymentMethod())
                                + (i.getStatus() == InvoiceStatus.PAID ? "" : " · chưa xử lý")));
                if (feeTotal.signum() > 0) {
                    payments.add("Phí phát sinh " + vnd(feeTotal) + "đ · thanh toán tại quầy khi trả phòng");
                }
            }
        }

        return Optional.of(new ReceiptView(
                kind, receiptNo, "#" + booking.getId(), stay(details), LocalDateTime.now().format(DATE_TIME),
                resort.legalName(), resort.taxCode(), resort.address(), resort.phone(),
                nvl(booking.getNameOfCustomer()), nvl(booking.getPhoneOfCustomer()), nvl(booking.getEmailOfCustomer()),
                booking.getAmountOfPeople() != null ? booking.getAmountOfPeople() : 0,
                heads, rooms, services, discount, fees, sums,
                wordsLabel, VietnameseNumberWords.toWords(wordsValue.setScale(0, RoundingMode.HALF_UP).longValue()) + ".",
                stamp, stampSub, payments));
    }

    // =============================== tiền phòng ===============================

    /**
     * Mỗi phòng một dòng; thành tiền = giá trung bình đã lưu x số đêm (đúng số tiền trên hóa đơn).
     * Giá gốc để tách ngày thường / cuối tuần / lễ, thử lần lượt:
     *   1. giá gốc hiện tại của phòng, nếu tính lại ra đúng thành tiền;
     *   2. suy ngược từ thành tiền (quản lý đã đổi giá phòng sau khi khách đặt);
     *   3. không khớp (đơn cũ tính giá phẳng trước khi có QTA-05): ghi một giá trung bình cho mọi đêm.
     */
    static RoomRow roomRow(BookingDetail d, boolean showHoliday, String taxLabel) {
        List<LocalDate> nights = nights(d);
        BigDecimal lineTotal = nz(d.getPricePerNight()).multiply(BigDecimal.valueOf(nights.size())).setScale(0, RoundingMode.HALF_UP);
        BigDecimal rateSum = nights.stream().map(RoomPriceCalculator::rateForDate).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal base = d.getRoom() != null ? d.getRoom().getBasePrice() : null;
        if (!matches(base, d, lineTotal)) {
            base = rateSum.signum() == 0 ? null : lineTotal.divide(rateSum, 0, RoundingMode.HALF_UP);
        }
        String name = d.getRoom() != null && d.getRoom().getRoomName() != null
                ? d.getRoom().getRoomName()
                : "Phòng " + (d.getRoom() != null ? d.getRoom().getRoomNumber() : "");
        String period = nights.size() + " đêm (" + d.getCheckInDate().format(DATE) + " – " + d.getCheckOutDate().format(DATE) + ")";
        if (!matches(base, d, lineTotal)) {
            List<PriceCell> cells = new ArrayList<>();
            cells.add(new PriceCell(vnd(nz(d.getPricePerNight())), "× " + nights.size() + " đêm"));
            cells.add(null);
            if (showHoliday) cells.add(null);
            return new RoomRow(name, period + ": giá trung bình mỗi đêm", nights.size(), cells, vnd(lineTotal), taxLabel);
        }

        long normal = nights.stream().filter(n -> RoomPriceCalculator.rateForDate(n).compareTo(BigDecimal.ONE) == 0).count();
        long weekend = nights.stream().filter(n -> RoomPriceCalculator.rateForDate(n).compareTo(WEEKEND_RATE) == 0).count();
        long holiday = nights.size() - normal - weekend;

        List<PriceCell> cells = new ArrayList<>();
        cells.add(cell(base, BigDecimal.ONE, normal));
        cells.add(cell(base, WEEKEND_RATE, weekend));
        if (showHoliday) {
            cells.add(cell(base, HOLIDAY_RATE, holiday));
        }
        List<String> kinds = new ArrayList<>();
        if (normal > 0) kinds.add(normal + " ngày thường");
        if (weekend > 0) kinds.add(weekend + " cuối tuần");
        if (holiday > 0) kinds.add(holiday + " ngày lễ");
        return new RoomRow(name, period + ": " + String.join(", ", kinds), nights.size(), cells, vnd(lineTotal), taxLabel);
    }

    /** Giá gốc này tính lại theo từng đêm (QTA-05) có ra đúng thành tiền đã lưu không */
    private static boolean matches(BigDecimal base, BookingDetail d, BigDecimal lineTotal) {
        return base != null && base.signum() > 0
                && RoomPriceCalculator.calculateRoomTotal(base, d.getCheckInDate(), d.getCheckOutDate()).compareTo(lineTotal) == 0;
    }

    private static PriceCell cell(BigDecimal base, BigDecimal rate, long count) {
        return count > 0 ? new PriceCell(vnd(base.multiply(rate).setScale(0, RoundingMode.HALF_UP)), "× " + count + " đêm") : null;
    }

    private static List<LocalDate> nights(BookingDetail d) {
        List<LocalDate> list = new ArrayList<>();
        if (d.getCheckInDate() == null || d.getCheckOutDate() == null) {
            return list;
        }
        for (LocalDate day = d.getCheckInDate(); day.isBefore(d.getCheckOutDate()); day = day.plusDays(1)) {
            list.add(day);
        }
        return list;
    }

    private static String stay(List<BookingDetail> details) {
        LocalDate in = details.stream().map(BookingDetail::getCheckInDate).filter(java.util.Objects::nonNull).min(LocalDate::compareTo).orElse(null);
        LocalDate out = details.stream().map(BookingDetail::getCheckOutDate).filter(java.util.Objects::nonNull).max(LocalDate::compareTo).orElse(null);
        return in == null || out == null ? "" : in.format(DATE) + " – " + out.format(DATE);
    }

    // =============================== các dòng khác ===============================

    private static Row serviceRow(BookingServiceEntity s, String taxLabel) {
        int qty = s.getQuantity() != null ? s.getQuantity() : 1;
        BigDecimal price = nz(s.getUnitPrice());
        String name = s.getService() != null ? s.getService().getServiceName() : "Dịch vụ";
        return new Row(name, "", "lượt", String.valueOf(qty), vnd(price), vnd(price.multiply(BigDecimal.valueOf(qty))), taxLabel);
    }

    private static Row discountRow(Booking booking, String taxLabel) {
        BigDecimal discount = nz(booking.getDiscountAmount());
        if (discount.signum() <= 0) {
            return null;
        }
        String code = booking.getVoucher() != null ? booking.getVoucher().getVoucherCode() : "";
        String note = booking.getVoucher() != null && booking.getVoucher().getDiscountPercent() != null
                ? pct(booking.getVoucher().getDiscountPercent()) + "%"
                + (booking.getVoucher().getMaxDiscountValue() != null ? ", tối đa " + vnd(booking.getVoucher().getMaxDiscountValue()) + "đ" : "")
                : "";
        return new Row(("Giảm giá voucher " + code).trim(), note, "lần", "1", "−" + vnd(discount), "−" + vnd(discount), taxLabel);
    }

    private static Row feeRow(ExtraFee f) {
        String type = f.getTypeOfFee() != null ? f.getTypeOfFee().getTypeName() : "";
        String name = FEE_TYPES.getOrDefault(type, type == null || type.isBlank() ? "Phí phát sinh" : type);
        String amount = vnd(nz(f.getAmountOfFee()));
        return new Row(name, nvl(f.getNote()), "khoản", "1", amount, amount, "Không áp thuế");
    }

    /** Dòng "đã thanh toán" của hóa đơn đặt phòng: VNPay kèm mã giao dịch, cách khác ghi phương thức */
    private String paidLine(Integer bookingId, Invoice bookingInvoice) {
        if (bookingInvoice.getPaymentMethod() == PaymentMethod.VNPAY) {
            Optional<PaymentTransaction> tx = transactionRepository
                    .findByBooking_IdAndStatus(bookingId, PaymentTransactionStatus.SUCCESS).stream().findFirst();
            if (tx.isPresent()) {
                PaymentTransaction t = tx.get();
                return "VNPay · mã GD " + nvl(t.getGatewayTransactionNo())
                        + (t.getPaidAt() != null ? " · " + t.getPaidAt().format(DATE_TIME) : "")
                        + " · " + vnd(t.getAmount()) + "đ";
            }
        }
        return methodLabel(bookingInvoice.getPaymentMethod()) + " · " + vnd(bookingInvoice.getAmount()) + "đ";
    }

    static String methodLabel(PaymentMethod method) {
        if (method == null) {
            return "tại quầy";
        }
        return switch (method) {
            case VNPAY -> "VNPay";
            case CASH -> "Tiền mặt tại quầy";
            case BANK_TRANSFER -> "Chuyển khoản";
            default -> method.name();
        };
    }

    // =============================== định dạng ===============================

    static String vnd(BigDecimal amount) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols();
        symbols.setGroupingSeparator('.');
        return new DecimalFormat("#,##0", symbols).format(nz(amount).setScale(0, RoundingMode.HALF_UP));
    }

    private static String pct(BigDecimal value) {
        return value.stripTrailingZeros().toPlainString();
    }

    private static String no(Integer id) {
        return String.format("%08d", id);
    }

    private static BigDecimal nz(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private static String nvl(String value) {
        return value != null ? value : "";
    }
}
