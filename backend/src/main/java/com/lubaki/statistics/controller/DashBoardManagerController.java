package com.lubaki.statistics.controller;

import com.lubaki.statistics.dto.DashBoardDTO2;
import com.lubaki.statistics.dto.StaticsDTO;
import com.lubaki.statistics.repository.StaticsRepository;
import com.lubaki.statistics.service.DashBoardManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/manager/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "10. Manager - Dashboard & Statistics", description = "Dashboard tổng quan, thống kê doanh thu, đánh giá, voucher và xuất báo cáo")
public class DashBoardManagerController {
    private final DashBoardManagerService dashBoardManagerService;
    private final StaticsRepository staticsRepository;

    // month, year không bắt buộc: mặc định là tháng / năm hiện tại
    @GetMapping("/month")
    public DashBoardDTO2 getDoanhThuTheoThang(@RequestParam(value = "month", required = false) Integer month,
                                             @RequestParam(value = "year", required = false) Integer year) {
        LocalDate today = LocalDate.now();
        return dashBoardManagerService.getDoanhThuPhongTheoThang(
                month != null ? month : today.getMonthValue(),
                year != null ? year : today.getYear());
    }

    @GetMapping("/statics")
    public StaticsDTO getStatistics() {
        return staticsRepository.getThongKeByAll();
    }
}
