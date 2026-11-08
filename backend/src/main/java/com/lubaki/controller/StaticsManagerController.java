package com.lubaki.controller;

import com.lubaki.dto.StaticsDTO;
import com.lubaki.service.StaticsManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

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
}
