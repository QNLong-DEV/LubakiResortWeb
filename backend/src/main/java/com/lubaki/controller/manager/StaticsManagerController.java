package com.lubaki.controller.manager;

import com.lubaki.dto.RoomTypeDTO;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.dto.StaticsDTO2;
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
}
