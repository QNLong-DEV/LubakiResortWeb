package com.lubaki.controller.manager;

import com.lubaki.dto.DashBoardDTO2;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.repository.StaticsRepository;
import com.lubaki.service.manager.DashBoardManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/manager/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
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
