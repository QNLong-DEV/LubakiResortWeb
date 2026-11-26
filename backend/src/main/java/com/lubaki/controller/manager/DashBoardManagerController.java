package com.lubaki.controller.manager;

import com.lubaki.dto.DashBoardDTO2;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.repository.StaticsRepository;
import com.lubaki.service.DashBoardManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/manager/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class DashBoardManagerController {
    private final DashBoardManagerService dashBoardManagerService;
    private final StaticsRepository staticsRepository;

    @GetMapping("/month")
    public DashBoardDTO2 getDoanhThuTheoThang(@RequestParam("month") Integer month) {
        return dashBoardManagerService.getDoanhThuPhongTheoThang(month);
    }

    @GetMapping("/statistics")
    public StaticsDTO getStatistics() {
        return staticsRepository.getThongKeByAll();
    }
}
