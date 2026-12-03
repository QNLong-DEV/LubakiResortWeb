package com.lubaki.ai.service;

import com.lubaki.statistics.dto.RevenuePointDTO;
import com.lubaki.statistics.dto.RevenueSeriesDTO;
import com.lubaki.statistics.dto.RoomRatingStatDTO;
import com.lubaki.room.dto.RoomTypeDTO;
import com.lubaki.statistics.dto.StaticsDTO;
import com.lubaki.statistics.dto.VoucherStatDTO;
import com.lubaki.review.entity.Review;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.review.repository.ReviewRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.statistics.service.StaticsManagerService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import com.lubaki.ai.dto.AiReportInsightResponse;

/**
 * Dịch vụ AI phân tích báo cáo thống kê, voucher và đánh giá khách hàng (package com.lubaki.ai).
 */
@Service
@Slf4j
public class ReportAiService {

    private static final int MAX_REVIEWS_IN_PROMPT = 30;

    private final ObjectProvider<ChatClient> chatClientProvider;
    private final StaticsManagerService staticsService;
    private final VoucherRepository voucherRepository;
    private final ReviewRepository reviewRepository;

    public ReportAiService(
            @Qualifier("managerReportInsightClient") ObjectProvider<ChatClient> chatClientProvider,
            StaticsManagerService staticsService,
            VoucherRepository voucherRepository,
            ReviewRepository reviewRepository) {
        this.chatClientProvider = chatClientProvider;
        this.staticsService = staticsService;
        this.voucherRepository = voucherRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public AiReportInsightResponse analyzeReport(String period, LocalDate date, LocalDate startDate, LocalDate endDate) {
        ChatClient chatClient = chatClientProvider.getIfAvailable();
        if (chatClient == null) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình GEMINI_API_KEY cho tính năng phân tích AI.");
        }

        String prompt = buildPrompt(period, date, startDate, endDate);
        try {
            AiReportInsightResponse res = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .entity(AiReportInsightResponse.class);

            if (res == null || res.summary() == null || res.summary().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI không trả về nhận xét hợp lệ.");
            }
            return new AiReportInsightResponse(
                    res.summary().trim(),
                    res.anomalies() != null ? res.anomalies() : List.of(),
                    res.recommendations() != null ? res.recommendations() : List.of()
            );
        } catch (Exception ex) {
            throw AiHelper.translateException(ex, log, "report-ai " + period + " " + date);
        }
    }

    String buildPrompt(String period, LocalDate date, LocalDate startDate, LocalDate endDate) {
        String p = (period == null || period.isBlank()) ? "MONTH" : period.toUpperCase(Locale.ROOT);

        StaticsDTO totals = switch (p) {
            case "DAY" -> staticsService.getThongKeByDayAndMonthAndYear(date.getDayOfMonth(), date.getMonthValue(), date.getYear());
            case "QUARTER" -> staticsService.getThongKeByQuarterAndYear((date.getMonthValue() - 1) / 3 + 1, date.getYear());
            case "YEAR" -> staticsService.getThongKeByYear(date.getYear());
            default -> staticsService.getThongKeByMonthAndYear(date.getMonthValue(), date.getYear());
        };

        List<RoomTypeDTO> roomTypes = switch (p) {
            case "DAY" -> staticsService.getRoomTypeStatisByDay(date);
            case "QUARTER" -> staticsService.getRoomTypeStatisByQuarter((date.getMonthValue() - 1) / 3 + 1, date.getYear());
            case "YEAR" -> staticsService.getRoomTypeStatisByYear(date.getYear());
            default -> staticsService.getRoomTypeStatisByMonth(date.getMonthValue(), date.getYear());
        };

        RevenueSeriesDTO series = staticsService.getRevenueSeries(p, date);
        List<RoomRatingStatDTO> ratings = staticsService.getRoomTypeRatings(startDate, endDate);
        List<VoucherStatDTO> voucherStats = staticsService.getVoucherStats(startDate, endDate);
        Map<String, Voucher> voucherMeta = voucherRepository.findAll().stream()
                .collect(Collectors.toMap(Voucher::getVoucherCode, v -> v, (a, b) -> a));
        List<Review> reviews = reviewRepository.findForAiInsight(startDate.atStartOfDay(), endDate.atTime(LocalTime.MAX));

        StringBuilder sb = new StringBuilder();
        sb.append("=== KỲ BÁO CÁO: ").append(p).append(" (").append(startDate).append(" -> ").append(endDate).append(") ===\n");
        if (totals != null) {
            sb.append("- Tổng doanh thu: ").append(AiHelper.fmtMoney(totals.getTotalDoanhThu())).append("\n");
            sb.append("- Lưu trú: ").append(AiHelper.fmtMoney(totals.getDoanhThuBooking())).append("\n");
            sb.append("- Phụ thu & dịch vụ: ").append(AiHelper.fmtMoney(totals.getDoanhThuPhuThu())).append("\n");
            sb.append("- Phí phạt hủy: ").append(AiHelper.fmtMoney(totals.getDoanhThuPhiPhat())).append("\n");
        }

        if (series != null && series.previousPoints() != null && !series.previousPoints().isEmpty()) {
            BigDecimal prevTotal = series.previousPoints().stream()
                    .map(pt -> sumPoint(pt))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            sb.append("- Tổng doanh thu kỳ trước (theo chuỗi so sánh): ").append(AiHelper.fmtMoney(prevTotal)).append("\n");
        }

        sb.append("\n=== ĐẶT PHÒNG THEO LOẠI ===\n");
        if (roomTypes == null || roomTypes.isEmpty()) {
            sb.append("(Không có dữ liệu)\n");
        } else {
            for (RoomTypeDTO rt : roomTypes) {
                sb.append("- ").append(rt.getNhomPhong())
                        .append(": ").append(rt.getSoLuongRoom()).append(" lượt, doanh thu ")
                        .append(AiHelper.fmtMoney(rt.getDoanhThuRoom())).append("\n");
            }
        }

        sb.append("\n=== ĐIỂM HÀI LÒNG THEO LOẠI PHÒNG ===\n");
        if (ratings.isEmpty()) {
            sb.append("(Chưa có đánh giá trong kỳ)\n");
        } else {
            for (RoomRatingStatDTO r : ratings) {
                sb.append("- ").append(r.getTypeName())
                        .append(": ").append(r.getAvgRating()).append("/5 (")
                        .append(r.getReviewCount()).append(" lượt)\n");
            }
        }

        if (!reviews.isEmpty()) {
            sb.append("\n=== NỘI DUNG BÌNH LUẬN KHÁCH HÀNG (TỐI ĐA ").append(MAX_REVIEWS_IN_PROMPT).append(" MỚI NHẤT) ===\n");
            reviews.stream().limit(MAX_REVIEWS_IN_PROMPT).forEach(rv -> {
                String comment = rv.getComment() == null ? "" : rv.getComment().trim();
                if (!comment.isEmpty()) {
                    String typeName = rv.getBookingDetail().getRoom().getRoomType().getTypeName();
                    String roomNo = rv.getBookingDetail().getRoom().getRoomNumber();
                    sb.append("- [").append(rv.getRating()).append("★ | ").append(typeName)
                            .append(" - Phòng ").append(roomNo).append("]: ").append(comment).append("\n");
                }
            });
        }

        sb.append("\n=== HIỆU QUẢ & TRẠNG THÁI VOUCHER ===\n");
        if (voucherStats.isEmpty()) {
            sb.append("(Không có voucher)\n");
        } else {
            for (VoucherStatDTO vs : voucherStats) {
                Voucher meta = voucherMeta.get(vs.getVoucherCode());
                String status = meta != null && meta.getStatus() != null ? meta.getStatus().name() : "UNKNOWN";
                sb.append("- ").append(vs.getVoucherCode())
                        .append(" (-").append(vs.getDiscountPercent()).append("%, trạng thái ").append(status).append(")")
                        .append(": ").append(vs.getUsedCount()).append(" lượt dùng")
                        .append(", doanh thu ").append(AiHelper.fmtMoney(vs.getTotalRevenue()))
                        .append(", đã giảm ").append(AiHelper.fmtMoney(vs.getTotalDiscount()))
                        .append("\n");
            }
        }

        sb.append("""
                
                === YÊU CẦU ĐẦU RA ===
                Trả về JSON gồm đúng 3 phần:
                - summary: 1 đoạn ngắn (2-3 câu) nhận định tổng quan kết quả kinh doanh & hài lòng của kỳ này.
                - anomalies: danh sách 2-4 điểm bất thường / cần lưu ý nổi bật (nếu có).
                - recommendations: danh sách 2-4 đề xuất hành động cụ thể cho quản lý.
                """);
        return sb.toString();
    }

    private static BigDecimal sumPoint(RevenuePointDTO pt) {
        if (pt == null) return BigDecimal.ZERO;
        BigDecimal a = pt.doanhThuBooking() != null ? pt.doanhThuBooking() : BigDecimal.ZERO;
        BigDecimal b = pt.doanhThuPhuThu() != null ? pt.doanhThuPhuThu() : BigDecimal.ZERO;
        BigDecimal c = pt.doanhThuPhiPhat() != null ? pt.doanhThuPhiPhat() : BigDecimal.ZERO;
        return a.add(b).add(c);
    }
}
