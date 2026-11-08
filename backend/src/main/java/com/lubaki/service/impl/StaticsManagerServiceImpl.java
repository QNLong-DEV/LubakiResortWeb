package com.lubaki.service.impl;

import com.lubaki.dto.StaticsDTO;
import com.lubaki.repository.StaticsRepository;
import com.lubaki.service.StaticsManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
}
