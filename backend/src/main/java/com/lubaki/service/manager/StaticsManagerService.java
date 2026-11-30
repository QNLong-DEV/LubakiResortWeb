package com.lubaki.service.manager;

import com.lubaki.dto.RoomTypeDTO;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.dto.StaticsDTO2;

import java.time.LocalDate;
import java.util.List;

public interface StaticsManagerService {
    StaticsDTO getThongKeByAll();
    StaticsDTO getThongKeByMonthAndYear(Integer month,Integer year);
    StaticsDTO getThongKeByDayAndMonthAndYear(Integer day,Integer month,Integer year);
    StaticsDTO getThongKeByYear(Integer year);
    List<RoomTypeDTO> getRoomTypeStatisByDay(LocalDate date);
    List<RoomTypeDTO> getRoomTypeStatisByMonth(Integer month,Integer year);
    List<RoomTypeDTO> getRoomTypeStatisByYear(Integer year);
    StaticsDTO2 getRoomTypeStatis();
}
