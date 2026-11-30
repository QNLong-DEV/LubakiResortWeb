package com.lubaki.service.impl;

import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingCancellation;
import com.lubaki.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private static final DateTimeFormatter DATE_TIME_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Override
    public boolean sendCancellationEmail(Booking booking, BookingCancellation cancellation) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailHost == null || mailHost.isBlank()) {
            log.info("[EmailService] Bỏ qua gửi email hủy đơn #{} vì chưa cấu hình spring.mail.host.", booking.getId());
            return false;
        }

        String recipient = resolveRecipient(booking);
        if (recipient == null) {
            log.warn("[EmailService] Không tìm thấy email người nhận cho đơn #{}.", booking.getId());
            return false;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (fromAddress != null && !fromAddress.isBlank()) {
                message.setFrom(fromAddress);
            }
            message.setTo(recipient);
            String bookingCode = CustomerBookingServiceImpl.formatBookingCode(booking);
            message.setSubject("[Lubaki Resort] Xác nhận hủy đơn đặt phòng " + bookingCode);
            message.setText(buildCancellationBody(booking, cancellation, bookingCode));
            mailSender.send(message);
            return true;
        } catch (Exception ex) {
            log.warn("[EmailService] Gửi email hủy đơn #{} thất bại: {}", booking.getId(), ex.getMessage());
            return false;
        }
    }

    private static String resolveRecipient(Booking booking) {
        if (booking.getEmailOfCustomer() != null && !booking.getEmailOfCustomer().isBlank()) {
            return booking.getEmailOfCustomer().trim();
        }
        if (booking.getAccount() != null && booking.getAccount().getEmail() != null
                && !booking.getAccount().getEmail().isBlank()) {
            return booking.getAccount().getEmail().trim();
        }
        return null;
    }

    private static String buildCancellationBody(Booking booking, BookingCancellation cancellation, String bookingCode) {
        String customerName = booking.getNameOfCustomer() != null ? booking.getNameOfCustomer() : "Quý khách";
        String cancelledAt = cancellation.getCancelledAt() != null
                ? cancellation.getCancelledAt().format(DATE_TIME_FMT)
                : "";
        String refundLine = cancellation.getRefundAmount().signum() > 0
                ? String.format("- Số tiền hoàn lại: %s (dự kiến hoàn về tài khoản đã thanh toán trong 5-10 ngày)%n",
                        formatVnd(cancellation.getRefundAmount()))
                : "- Số tiền hoàn lại: 0 đ (không có khoản hoàn lại)\n";

        String noteLine = cancellation.getNote() != null && !cancellation.getNote().isBlank()
                ? "- Ghi chú: " + cancellation.getNote() + "\n"
                : "";

        return String.format(
                "Kính chào %s,%n%n"
                        + "Lubaki Resort xác nhận đơn đặt phòng %s của Quý khách đã được hủy thành công.%n%n"
                        + "Thông tin chi tiết:%n"
                        + "- Thời điểm hủy: %s%n"
                        + "- Lý do hủy: %s%n"
                        + "%s"
                        + "- Số tiền đã thanh toán: %s%n"
                        + "- Phí hủy phòng (%s%%): %s%n"
                        + "%s%n"
                        + "Trân trọng,%n"
                        + "Lubaki Resort",
                customerName,
                bookingCode,
                cancelledAt,
                cancellation.getReason(),
                noteLine,
                formatVnd(cancellation.getPaidAmount()),
                cancellation.getPenaltyPercent().stripTrailingZeros().toPlainString(),
                formatVnd(cancellation.getPenaltyAmount()),
                refundLine
        );
    }

    private static String formatVnd(BigDecimal amount) {
        NumberFormat nf = NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(amount != null ? amount : BigDecimal.ZERO) + " đ";
    }
}
