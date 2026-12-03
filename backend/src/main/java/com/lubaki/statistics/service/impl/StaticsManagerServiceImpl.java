package com.lubaki.statistics.service.impl;


import com.lubaki.statistics.repository.StaticsRepository;
import com.lubaki.statistics.service.StaticsManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import com.lubaki.room.dto.RoomTypeDTO;
import com.lubaki.statistics.dto.DailyPenaltyRow;
import com.lubaki.statistics.dto.DailyStayRow;
import com.lubaki.statistics.dto.RevenuePointDTO;
import com.lubaki.statistics.dto.RevenueSeriesDTO;
import com.lubaki.statistics.dto.RoomRatingStatDTO;
import com.lubaki.statistics.dto.StaticsDTO;
import com.lubaki.statistics.dto.StaticsDTO2;
import com.lubaki.statistics.dto.VoucherStatDTO;

@Service
@RequiredArgsConstructor
public class StaticsManagerServiceImpl implements StaticsManagerService {
    private final StaticsRepository staticsRepository;
    @Override
    public StaticsDTO getThongKeByAll() {
        return staticsRepository.getThongKeByAll();
    }

    @Override
    public StaticsDTO getThongKeByMonthAndYear(Integer month, Integer year) {
        return staticsRepository.getThongKeByMonthAndYear(month, year);
    }

    @Override
    public StaticsDTO getThongKeByDayAndMonthAndYear(Integer day, Integer month, Integer year) {
        return staticsRepository.getThongKeByDayAndMonthAndYear(day,month,year);
    }

    @Override
    public StaticsDTO getThongKeByYear(Integer year) {
        return staticsRepository.getThongKeByYear(year);
    }

    @Override
    public List<RoomTypeDTO> getRoomTypeStatisByDay(LocalDate date) {
        return staticsRepository.getRoomTypeStaticsByDay(date);
    }

    @Override
    public List<RoomTypeDTO> getRoomTypeStatisByMonth(Integer month, Integer year) {
        return staticsRepository.getRoomTypeStaticsByMonth(month, year);
    }

    @Override
    public List<RoomTypeDTO> getRoomTypeStatisByYear(Integer year) {
        return staticsRepository.getRoomTypeStaticsByYear(year);
    }

    @Override
    public StaticsDTO2 getRoomTypeStatis() {
        return null;
    }

    @Override
    public StaticsDTO getThongKeByQuarterAndYear(Integer quarter, Integer year) {
        return staticsRepository.getThongKeByQuarterAndYear(quarter, year);
    }

    @Override
    public List<RoomTypeDTO> getRoomTypeStatisByQuarter(Integer quarter, Integer year) {
        return staticsRepository.getRoomTypeStaticsByQuarter(quarter, year);
    }

    @Override
    public List<RoomRatingStatDTO> getRoomTypeRatings(LocalDate startDate, LocalDate endDate) {
        return staticsRepository.getRoomTypeRatings(startDate, endDate);
    }

    @Override
    public List<VoucherStatDTO> getVoucherStats(LocalDate startDate, LocalDate endDate) {
        return staticsRepository.getVoucherStats(startDate, endDate);
    }

    @Override
    public RevenueSeriesDTO getRevenueSeries(String period, LocalDate date) {
        String p = (period == null || period.isBlank()) ? "MONTH" : period.toUpperCase();

        return switch (p) {
            case "DAY" -> {
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM");
                List<RevenuePointDTO> points = buildDailyPoints(date.minusDays(6), date, fmt);
                List<RevenuePointDTO> prev = buildDailyPoints(date.minusDays(13), date.minusDays(7), fmt);
                yield new RevenueSeriesDTO("DAY", points, prev, 6); // vị trí cuối cùng là ngày đang chọn
            }
            case "QUARTER" -> {
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("'Tháng 'M");
                int firstMonth = ((date.getMonthValue() - 1) / 3) * 3 + 1;
                LocalDate qStart = LocalDate.of(date.getYear(), firstMonth, 1);
                List<RevenuePointDTO> points = buildMonthlyPoints(qStart, 3, fmt);
                List<RevenuePointDTO> prev = buildMonthlyPoints(qStart.minusMonths(3), 3, fmt);
                yield new RevenueSeriesDTO("QUARTER", points, prev, null);
            }
            case "YEAR" -> {
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("'T'M"); // T1..T12 để vừa nhãn "Đỉnh T11" trên UI
                LocalDate yStart = LocalDate.of(date.getYear(), 1, 1);
                List<RevenuePointDTO> points = buildMonthlyPoints(yStart, 12, fmt);
                List<RevenuePointDTO> prev = buildMonthlyPoints(yStart.minusYears(1), 12, fmt);
                yield new RevenueSeriesDTO("YEAR", points, prev, null);
            }
            default -> { // MONTH
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd");
                LocalDate mStart = date.withDayOfMonth(1);
                LocalDate prevStart = mStart.minusMonths(1);
                List<RevenuePointDTO> points = buildDailyPoints(mStart, mStart.withDayOfMonth(mStart.lengthOfMonth()), fmt);
                List<RevenuePointDTO> prev = buildDailyPoints(prevStart, prevStart.withDayOfMonth(prevStart.lengthOfMonth()), fmt);
                yield new RevenueSeriesDTO("MONTH", points, prev, date.getDayOfMonth() - 1);
            }
        };
    }

    // Tạo danh sách theo từng ngày, ngày nào chưa có doanh thu thì điền 0
    private List<RevenuePointDTO> buildDailyPoints(LocalDate start, LocalDate end, DateTimeFormatter fmt) {
        Map<LocalDate, BigDecimal[]> map = fetchDailyMap(start, end);
        List<RevenuePointDTO> result = new ArrayList<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            BigDecimal[] vals = map.get(d);
            if (vals == null) {
                result.add(new RevenuePointDTO(d.format(fmt), BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO));
            } else {
                result.add(new RevenuePointDTO(d.format(fmt), vals[0], vals[1], vals[2]));
            }
        }
        return result;
    }

    // Gom dữ liệu ngày thành từng tháng (dùng cho cả Quý = 3 tháng và Năm = 12 tháng)
    private List<RevenuePointDTO> buildMonthlyPoints(LocalDate firstMonthStart, int monthCount, DateTimeFormatter fmt) {
        LocalDate end = firstMonthStart.plusMonths(monthCount).minusDays(1);
        Map<LocalDate, BigDecimal[]> dailyMap = fetchDailyMap(firstMonthStart, end);

        List<RevenuePointDTO> result = new ArrayList<>();
        for (int i = 0; i < monthCount; i++) {
            LocalDate mStart = firstMonthStart.plusMonths(i);
            LocalDate mEnd = mStart.withDayOfMonth(mStart.lengthOfMonth());

            BigDecimal booking = BigDecimal.ZERO;
            BigDecimal extra = BigDecimal.ZERO;
            BigDecimal penalty = BigDecimal.ZERO;

            for (LocalDate d = mStart; !d.isAfter(mEnd); d = d.plusDays(1)) {
                BigDecimal[] vals = dailyMap.get(d);
                if (vals != null) {
                    booking = booking.add(vals[0]);
                    extra = extra.add(vals[1]);
                    penalty = penalty.add(vals[2]);
                }
            }
            result.add(new RevenuePointDTO(mStart.format(fmt), booking, extra, penalty));
        }
        return result;
    }

    // Ghép kết quả 2 câu query vào cùng một Map<Ngày, [Lưu trú, Phụ thu, Phí phạt]>
    private Map<LocalDate, BigDecimal[]> fetchDailyMap(LocalDate start, LocalDate end) {
        Map<LocalDate, BigDecimal[]> map = new HashMap<>();

        for (DailyStayRow row : staticsRepository.getDailyStayAndExtraRevenue(start, end)) {
            LocalDate day = LocalDate.parse(row.getNgay());
            BigDecimal[] arr = map.computeIfAbsent(day, k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO});
            arr[0] = arr[0].add(row.getDoanhThuBooking() != null ? row.getDoanhThuBooking() : BigDecimal.ZERO);
            arr[1] = arr[1].add(row.getDoanhThuPhuThu() != null ? row.getDoanhThuPhuThu() : BigDecimal.ZERO);
        }

        for (DailyPenaltyRow row : staticsRepository.getDailyPenaltyRevenue(start, end)) {
            LocalDate day = LocalDate.parse(row.getNgay());
            BigDecimal[] arr = map.computeIfAbsent(day, k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO});
            arr[2] = arr[2].add(row.getDoanhThuPhiPhat() != null ? row.getDoanhThuPhiPhat() : BigDecimal.ZERO);
        }

        return map;
    }

}
