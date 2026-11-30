package com.lubaki.service.impl.manager;

import com.lubaki.dto.RoomRatingStatDTO;
import com.lubaki.dto.RoomTypeDTO;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.dto.StaticsDTO2;
import com.lubaki.dto.VoucherStatDTO;
import com.lubaki.repository.StaticsRepository;
import com.lubaki.service.manager.StaticsManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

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

}
