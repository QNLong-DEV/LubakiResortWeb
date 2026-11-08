package com.lubaki.service;

import com.lubaki.dto.StaticsDTO;

public interface StaticsManagerService {
    StaticsDTO getThongKeByAll();
    StaticsDTO getThongKeByMonthAndYear(Integer month,Integer year);
    StaticsDTO getThongKeByDayAndMonthAndYear(Integer day,Integer month,Integer year);
    StaticsDTO getThongKeByYear(Integer year);

}
