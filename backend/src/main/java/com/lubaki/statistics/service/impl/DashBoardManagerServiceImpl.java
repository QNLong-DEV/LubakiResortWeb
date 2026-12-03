package com.lubaki.statistics.service.impl;


import com.lubaki.activitylog.repository.ActivityLogRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.statistics.repository.DashBoardRepository;
import com.lubaki.statistics.repository.StaticsRepository;
import com.lubaki.statistics.service.DashBoardManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.statistics.dto.DashBoardDTO;
import com.lubaki.statistics.dto.DashBoardDTO2;
import com.lubaki.statistics.dto.StaticsDTO;
import com.lubaki.activitylog.dto.ActivityLogsDTO;

@Service
@RequiredArgsConstructor
public class DashBoardManagerServiceImpl implements DashBoardManagerService {
    private final DashBoardRepository dashBoardRepository;
    private final ActivityLogRepository activityLogRepository;
    private final StaticsRepository staticsRepository;
    private final BookingRepository bookingRepository;

    @Override
    public DashBoardDTO2 getDoanhThuPhongTheoThang(int month, int year) {
        DashBoardDTO dashBoardDTO = dashBoardRepository.getDoanhThuPhongTheoThang(month, year);
        List<ActivityLogsDTO> activityLog = activityLogRepository.getByCreatedAtDesc();
        // Cùng kỳ (tháng / năm) và cùng cách tính với trang Báo cáo, nên các con số khớp nhau
        StaticsDTO staticsDTO = staticsRepository.getThongKeByMonthAndYear(month, year);
        List<BookingDTO> bookingDTOS = bookingRepository.getBookingsByCreatedAtDESC();
        return new DashBoardDTO2(dashBoardDTO, activityLog, staticsDTO, bookingDTOS);
    }
}
