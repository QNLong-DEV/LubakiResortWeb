package com.lubaki.controller.manager;

import com.lubaki.dto.*;
import com.lubaki.service.manager.StaticsManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/manager/statics")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class StaticsManagerController {
    private final StaticsManagerService staticsManagerService;

    @GetMapping
    public StaticsDTO getThongKe() {
        return staticsManagerService.getThongKeByAll();
    }

    @GetMapping("/staticsByMonthAndYear")
    public StaticsDTO getThongKeByMonthAndYear(@RequestParam("day") String dayStr) {
        LocalDate date = LocalDate.parse(dayStr.substring(0, 10));
        return staticsManagerService.getThongKeByMonthAndYear(date.getMonthValue(), date.getYear());
    }

    @GetMapping("/staticsByDayAndMonthAndYear")
    public StaticsDTO getThongKeByDayAndMonthAndYear(@RequestParam("day") String dayStr) {
        LocalDate date = LocalDate.parse(dayStr.substring(0, 10));
        return staticsManagerService.getThongKeByDayAndMonthAndYear(date.getDayOfMonth(), date.getMonthValue(), date.getYear());
    }

    @GetMapping("/staticsByYear")
    public StaticsDTO getThongKeByYear(@RequestParam("day") String dayStr) {
        LocalDate date = LocalDate.parse(dayStr.substring(0, 10));
        return staticsManagerService.getThongKeByYear(date.getYear());
    }

    @GetMapping("/roomType")
    public List<RoomTypeDTO> getRoomTypeStaticsByDate(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        String val = dateParam != null ? dateParam : dayParam;
        LocalDate date = val != null ? LocalDate.parse(val.substring(0, 10)) : LocalDate.now();
        return staticsManagerService.getRoomTypeStatisByDay(date);
    }

    @GetMapping("/roomTypeByMonth")
    public List<RoomTypeDTO> getRoomTypeStaticsByMonth(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        String val = dateParam != null ? dateParam : dayParam;
        LocalDate date = val != null ? LocalDate.parse(val.substring(0, 10)) : LocalDate.now();
        return staticsManagerService.getRoomTypeStatisByMonth(date.getMonthValue(), date.getYear());
    }

    @GetMapping("/roomTypeByYear")
    public List<RoomTypeDTO> getRoomTypeStaticsByYear(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        String val = dateParam != null ? dateParam : dayParam;
        LocalDate date = val != null ? LocalDate.parse(val.substring(0, 10)) : LocalDate.now();
        return staticsManagerService.getRoomTypeStatisByYear(date.getYear());
    }

    @GetMapping("/roomType2")
    public StaticsDTO2 getAllStatics2(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ){
        String val = dateParam != null ? dateParam : dayParam;
        LocalDate date = val != null ? LocalDate.parse(val.substring(0, 10)) : LocalDate.now();
        StaticsDTO statics = staticsManagerService.getThongKeByMonthAndYear(date.getMonthValue(), date.getYear());
        List<RoomTypeDTO> roomTypes = staticsManagerService.getRoomTypeStatisByMonth(date.getMonthValue(), date.getYear());
        return new StaticsDTO2(statics, roomTypes);
    }

    // Doanh thu theo Quý (UC54)
    @GetMapping("/staticsByQuarterAndYear")
    public StaticsDTO getByQuarter(@RequestParam("day") String dayStr) {
        LocalDate d = LocalDate.parse(dayStr.substring(0, 10));
        int quarter = (d.getMonthValue() - 1) / 3 + 1;
        return staticsManagerService.getThongKeByQuarterAndYear(quarter, d.getYear());
    }

    // Loại phòng theo Quý (UC55)
    @GetMapping("/roomTypeByQuarter")
    public List<RoomTypeDTO> getRoomTypeByQuarter(
            @RequestParam(value = "date", required = false) String dateParam,
            @RequestParam(value = "day", required = false) String dayParam
    ) {
        String val = dateParam != null ? dateParam : dayParam;
        LocalDate d = val != null ? LocalDate.parse(val.substring(0, 10)) : LocalDate.now();
        int quarter = (d.getMonthValue() - 1) / 3 + 1;
        return staticsManagerService.getRoomTypeStatisByQuarter(quarter, d.getYear());
    }

    // UC56: Thống kê mức độ hài lòng theo loại phòng
    @GetMapping("/ratings")
    public List<RoomRatingStatDTO> getRatings(
            @RequestParam(value = "period", defaultValue = "MONTH") String period,
            @RequestParam(value = "date", required = false) String dateStr) {
        LocalDate d = (dateStr != null && dateStr.length() >= 10)
                ? LocalDate.parse(dateStr.substring(0, 10))
                : LocalDate.now();
        return staticsManagerService.getRoomTypeRatings(getStartDate(period, d), getEndDate(period, d));
    }

    // UC57: Thống kê hiệu quả khuyến mãi
    @GetMapping("/vouchers")
    public List<VoucherStatDTO> getVouchers(
            @RequestParam(value = "period", defaultValue = "MONTH") String period,
            @RequestParam(value = "date", required = false) String dateStr) {
        LocalDate d = (dateStr != null && dateStr.length() >= 10)
                ? LocalDate.parse(dateStr.substring(0, 10))
                : LocalDate.now();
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
        LocalDate d = (dateStr != null && dateStr.length() >= 10)
                ? LocalDate.parse(dateStr.substring(0, 10))
                : LocalDate.now();
        return staticsManagerService.getRevenueSeries(period, d);
    }

}
