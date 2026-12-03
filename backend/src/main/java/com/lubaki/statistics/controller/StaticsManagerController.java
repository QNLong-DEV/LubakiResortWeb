package com.lubaki.statistics.controller;

import com.lubaki.account.entity.Account;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.ai.dto.AiReportInsightResponse;
import com.lubaki.ai.service.ReportAiService;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.notification.mail.ReportMailComposer;
import com.lubaki.notification.service.EmailService;
import com.lubaki.statistics.service.StaticsManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import com.lubaki.room.dto.RoomTypeDTO;
import com.lubaki.statistics.dto.RevenueSeriesDTO;
import com.lubaki.statistics.dto.RoomRatingStatDTO;
import com.lubaki.statistics.dto.StaticsDTO;
import com.lubaki.statistics.dto.StaticsDTO2;
import com.lubaki.statistics.dto.VoucherStatDTO;

@RestController
@RequestMapping("/api/manager/statics")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "10. Manager - Dashboard & Statistics", description = "Dashboard tổng quan, thống kê doanh thu, đánh giá, voucher và xuất báo cáo")
public class StaticsManagerController {
    private final StaticsManagerService staticsManagerService;
    private final ReportAiService reportAiService;
    private final EmailService emailService;
    private final AccountRepository accountRepository;
    private final ActivityLogManagerService activityLogManagerService;
    private final ReportMailComposer reportMailComposer;

    @Autowired
    public StaticsManagerController(
            StaticsManagerService staticsManagerService,
            ReportAiService reportAiService,
            EmailService emailService,
            AccountRepository accountRepository,
            ActivityLogManagerService activityLogManagerService,
            ReportMailComposer reportMailComposer) {
        this.staticsManagerService = staticsManagerService;
        this.reportAiService = reportAiService;
        this.emailService = emailService;
        this.accountRepository = accountRepository;
        this.activityLogManagerService = activityLogManagerService;
        this.reportMailComposer = reportMailComposer;
    }

    public StaticsManagerController(
            StaticsManagerService staticsManagerService,
            EmailService emailService,
            AccountRepository accountRepository,
            ActivityLogManagerService activityLogManagerService) {
        this(staticsManagerService, null, emailService, accountRepository, activityLogManagerService, null);
    }

    @GetMapping
    public StaticsDTO getThongKe() {
        return staticsManagerService.getThongKeByAll();
    }

    @GetMapping("/staticsByMonthAndYear")
    public StaticsDTO getThongKeByMonthAndYear(@RequestParam("day") String dayStr) {
        LocalDate date = parseDate(dayStr, false);
        return staticsManagerService.getThongKeByMonthAndYear(date.getMonthValue(), date.getYear());
    }

    @GetMapping("/staticsByDayAndMonthAndYear")
    public StaticsDTO getThongKeByDayAndMonthAndYear(@RequestParam("day") String dayStr) {
        LocalDate date = parseDate(dayStr, false);
        return staticsManagerService.getThongKeByDayAndMonthAndYear(date.getDayOfMonth(), date.getMonthValue(), date.getYear());
    }

    @GetMapping("/staticsByYear")
    public StaticsDTO getThongKeByYear(@RequestParam("day") String dayStr) {
        LocalDate date = parseDate(dayStr, false);
        return staticsManagerService.getThongKeByYear(date.getYear());
    }

    @GetMapping("/roomType")
    public List<RoomTypeDTO> getRoomTypeStaticsByDate(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        LocalDate date = parseDate(dateParam != null ? dateParam : dayParam, true);
        return staticsManagerService.getRoomTypeStatisByDay(date);
    }

    @GetMapping("/roomTypeByMonth")
    public List<RoomTypeDTO> getRoomTypeStaticsByMonth(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        LocalDate date = parseDate(dateParam != null ? dateParam : dayParam, true);
        return staticsManagerService.getRoomTypeStatisByMonth(date.getMonthValue(), date.getYear());
    }

    @GetMapping("/roomTypeByYear")
    public List<RoomTypeDTO> getRoomTypeStaticsByYear(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        LocalDate date = parseDate(dateParam != null ? dateParam : dayParam, true);
        return staticsManagerService.getRoomTypeStatisByYear(date.getYear());
    }

    @GetMapping("/roomType2")
    public StaticsDTO2 getAllStatics2(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        LocalDate date = parseDate(dateParam != null ? dateParam : dayParam, true);
        StaticsDTO statics = staticsManagerService.getThongKeByMonthAndYear(date.getMonthValue(), date.getYear());
        List<RoomTypeDTO> roomTypes = staticsManagerService.getRoomTypeStatisByMonth(date.getMonthValue(), date.getYear());
        return new StaticsDTO2(statics, roomTypes);
    }

    // Doanh thu theo Quý (UC54)
    @GetMapping("/staticsByQuarterAndYear")
    public StaticsDTO getByQuarter(@RequestParam("day") String dayStr) {
        LocalDate d = parseDate(dayStr, false);
        int quarter = (d.getMonthValue() - 1) / 3 + 1;
        return staticsManagerService.getThongKeByQuarterAndYear(quarter, d.getYear());
    }

    // Loại phòng theo Quý (UC55)
    @GetMapping("/roomTypeByQuarter")
    public List<RoomTypeDTO> getRoomTypeByQuarter(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ) {
        LocalDate d = parseDate(dateParam != null ? dateParam : dayParam, true);
        int quarter = (d.getMonthValue() - 1) / 3 + 1;
        return staticsManagerService.getRoomTypeStatisByQuarter(quarter, d.getYear());
    }

    // UC56: Thống kê mức độ hài lòng theo loại phòng
    @GetMapping("/ratings")
    public List<RoomRatingStatDTO> getRatings(
            @RequestParam(value = "period", defaultValue = "MONTH") String period,
            @RequestParam(value = "date", required = false) String dateStr) {
        LocalDate d = parseDate(dateStr, true);
        return staticsManagerService.getRoomTypeRatings(getStartDate(period, d), getEndDate(period, d));
    }

    // UC57: Thống kê hiệu quả khuyến mãi
    @GetMapping("/vouchers")
    public List<VoucherStatDTO> getVouchers(
            @RequestParam(value = "period", defaultValue = "MONTH") String period,
            @RequestParam(value = "date", required = false) String dateStr) {
        LocalDate d = parseDate(dateStr, true);
        return staticsManagerService.getVoucherStats(getStartDate(period, d), getEndDate(period, d));
    }

    private LocalDate getStartDate(String period, LocalDate d) {
        if ("DAY".equalsIgnoreCase(period)) return d;
        if ("YEAR".equalsIgnoreCase(period)) return LocalDate.of(d.getYear(), 1, 1);
        if ("QUARTER".equalsIgnoreCase(period)) {
            int firstMonth = ((d.getMonthValue() - 1) / 3) * 3 + 1;
            return LocalDate.of(d.getYear(), firstMonth, 1);
        }
        return d.withDayOfMonth(1);
    }

    private LocalDate getEndDate(String period, LocalDate d) {
        if ("DAY".equalsIgnoreCase(period)) return d;
        if ("YEAR".equalsIgnoreCase(period)) return LocalDate.of(d.getYear(), 12, 31);
        if ("QUARTER".equalsIgnoreCase(period)) {
            return getStartDate("QUARTER", d).plusMonths(3).minusDays(1);
        }
        return d.withDayOfMonth(d.lengthOfMonth());
    }

    @GetMapping("/series")
    public RevenueSeriesDTO getRevenueSeries(
            @RequestParam(value = "period", defaultValue = "MONTH") String period,
            @RequestParam(value = "date", required = false) String dateStr) {
        LocalDate d = parseDate(dateStr, true);
        return staticsManagerService.getRevenueSeries(period, d);
    }

    /** Nhận xét & gợi ý hành động bằng AI cho kỳ thống kê đang xem */
    @PostMapping("/ai-insight")
    public AiReportInsightResponse getAiInsight(
            @RequestParam(value = "period", defaultValue = "MONTH") String period,
            @RequestParam(value = "date", required = false) String dateStr) {
        LocalDate d = parseDate(dateStr, true);
        return reportAiService.analyzeReport(period, d, getStartDate(period, d), getEndDate(period, d));
    }

    /** Gửi file báo cáo thống kê về email của nhân viên quản lý đang đăng nhập (hoặc email chỉ định) */
    @PostMapping(value = "/export-email", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> sendReportByEmail(
            @RequestParam("period") String period,
            @RequestParam("selectedDate") String selectedDate,
            @RequestParam(value = "recipientEmail", required = false) String recipientEmail,
            @RequestParam(value = "subject", required = false) String customSubject,
            @RequestParam(value = "note", required = false) String note,
            @RequestParam(value = "summary", required = false) String summary,
            @RequestParam(value = "reportData", required = false) String reportData,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập.");
        }
        Account manager = accountRepository.findById(principal.getAccountId())
                .orElse(principal.getAccount());
        String customEmail = recipientEmail != null ? recipientEmail.trim() : "";
        String accountEmail = manager != null && manager.getEmail() != null ? manager.getEmail().trim() : "";
        String toEmail = !customEmail.isEmpty() ? customEmail : accountEmail;
        if (toEmail.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tài khoản quản lý của bạn chưa có email. Vui lòng nhập email nhận hoặc cập nhật trong Hồ sơ cá nhân.");
        }
        if (!toEmail.matches("^\\S+@\\S+\\.\\S+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Địa chỉ email nhận báo cáo không đúng định dạng.");
        }

        String managerName = manager != null
                ? String.join(" ",
                        manager.getFirstName() != null ? manager.getFirstName().trim() : "",
                        manager.getLastName() != null ? manager.getLastName().trim() : "").trim()
                : "Quản lý";
        if (managerName.isEmpty()) {
            managerName = principal.getUsername();
        }

        byte[] attachmentBytes = null;
        String attachmentName = "Bao-cao-Lubaki-" + selectedDate + ".xlsx";
        if (file != null && !file.isEmpty()) {
            try {
                attachmentBytes = file.getBytes();
                if (file.getOriginalFilename() != null && !file.getOriginalFilename().isBlank()) {
                    attachmentName = file.getOriginalFilename();
                }
            } catch (IOException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không đọc được file báo cáo đính kèm.");
            }
        }

        String periodLabel = formatPeriodLabel(period, selectedDate);
        String subject = (customSubject != null && !customSubject.isBlank())
                ? customSubject.trim()
                : String.format("[Lubaki Resort] Báo cáo thống kê %s", periodLabel);

        String body;
        if (reportMailComposer != null) {
            body = reportMailComposer.composeHtml(managerName, periodLabel, note, summary, reportData, attachmentName);
        } else {
            String noteLine = (note != null && !note.isBlank()) ? "Lời nhắn: " + note.trim() + "\n\n" : "";
            body = String.format(
                    "Kính gửi %s,%n%nĐính kèm là báo cáo thống kê hoạt động Lubaki Resort (%s).%n%n%s%s%n%nTrân trọng,%nHệ thống Lubaki Resort",
                    managerName,
                    periodLabel,
                    noteLine,
                    summary != null ? summary : ""
            );
        }

        emailService.sendReportEmail(toEmail, managerName, subject, body, attachmentBytes, attachmentName);
        activityLogManagerService.record(
                "Gửi báo cáo qua Email",
                "Báo cáo " + periodLabel,
                "Gửi báo cáo tới " + toEmail,
                null,
                "email=" + toEmail + ", file=" + attachmentName
        );

        return ResponseEntity.ok(Map.of(
                "email", toEmail,
                "message", "Đã gửi báo cáo tới email " + toEmail
        ));
    }

    public ResponseEntity<Map<String, String>> sendReportByEmail(
            String period,
            String selectedDate,
            String recipientEmail,
            String summary,
            MultipartFile file,
            CustomUserDetails principal
    ) {
        return sendReportByEmail(period, selectedDate, recipientEmail, null, null, summary, null, file, principal);
    }

    /** Ghi nhật ký khi quản lý xuất file báo cáo Excel hoặc PDF (UC58) */
    @PostMapping("/export-log")
    public ResponseEntity<Map<String, String>> logExport(
            @RequestParam("format") String format,
            @RequestParam("period") String period,
            @RequestParam("selectedDate") String selectedDate
    ) {
        String fmt = "PDF".equalsIgnoreCase(format) ? "PDF" : "Excel";
        String periodLabel = formatPeriodLabel(period, selectedDate);
        activityLogManagerService.record(
                "Xuất báo cáo " + fmt,
                "Báo cáo " + periodLabel,
                "Tải file báo cáo định dạng " + fmt,
                null,
                "format=" + fmt
        );
        return ResponseEntity.ok(Map.of("message", "Đã ghi nhận xuất báo cáo"));
    }

    private String formatPeriodLabel(String period, String selectedDate) {
        try {
            LocalDate d = parseDate(selectedDate, true);
            String p = period != null ? period.trim() : "";
            if ("Ngày".equalsIgnoreCase(p) || "DAY".equalsIgnoreCase(p)) {
                return "Ngày " + d.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            }
            if ("Quý".equalsIgnoreCase(p) || "QUARTER".equalsIgnoreCase(p)) {
                int q = (d.getMonthValue() - 1) / 3 + 1;
                return "Quý " + q + "/" + d.getYear();
            }
            if ("Năm".equalsIgnoreCase(p) || "YEAR".equalsIgnoreCase(p)) {
                return "Năm " + d.getYear();
            }
            return String.format("Tháng %02d/%d", d.getMonthValue(), d.getYear());
        } catch (Exception ex) {
            return period + " (" + selectedDate + ")";
        }
    }

    private LocalDate parseDate(String raw, boolean defaultToToday) {
        if (raw == null || raw.isBlank()) {
            if (defaultToToday) {
                return LocalDate.now();
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ngày thống kê.");
        }
        String trimmed = raw.trim();
        String datePart = trimmed.length() >= 10 ? trimmed.substring(0, 10) : trimmed;
        try {
            return LocalDate.parse(datePart);
        } catch (DateTimeParseException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày thống kê không đúng định dạng (yyyy-MM-dd).");
        }
    }

}
