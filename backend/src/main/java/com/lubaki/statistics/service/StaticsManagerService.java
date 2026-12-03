package com.lubaki.statistics.service;



import java.time.LocalDate;
import java.util.List;
import com.lubaki.room.dto.RoomTypeDTO;
import com.lubaki.statistics.dto.RevenueSeriesDTO;
import com.lubaki.statistics.dto.RoomRatingStatDTO;
import com.lubaki.statistics.dto.StaticsDTO;
import com.lubaki.statistics.dto.StaticsDTO2;
import com.lubaki.statistics.dto.VoucherStatDTO;

public interface StaticsManagerService {
    StaticsDTO getThongKeByAll();
    StaticsDTO getThongKeByMonthAndYear(Integer month,Integer year);
    StaticsDTO getThongKeByDayAndMonthAndYear(Integer day,Integer month,Integer year);
    StaticsDTO getThongKeByYear(Integer year);
    List<RoomTypeDTO> getRoomTypeStatisByDay(LocalDate date);
    List<RoomTypeDTO> getRoomTypeStatisByMonth(Integer month,Integer year);
    List<RoomTypeDTO> getRoomTypeStatisByYear(Integer year);
    StaticsDTO2 getRoomTypeStatis();
    StaticsDTO getThongKeByQuarterAndYear(Integer quarter, Integer year);
    List<RoomTypeDTO> getRoomTypeStatisByQuarter(Integer quarter, Integer year);
    List<RoomRatingStatDTO> getRoomTypeRatings(LocalDate startDate, LocalDate endDate);
    List<VoucherStatDTO> getVoucherStats(LocalDate startDate, LocalDate endDate);

    RevenueSeriesDTO getRevenueSeries(String period, LocalDate date);
}
