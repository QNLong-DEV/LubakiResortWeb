package com.lubaki.service.impl;

import com.lubaki.dto.*;
import com.lubaki.entity.ActivityLog;
import com.lubaki.repository.ActivityLogRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.DashBoardRepository;
import com.lubaki.repository.StaticsRepository;
import com.lubaki.service.DashBoardManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DashBoardManagerServiceImpl implements DashBoardManagerService {
    private final DashBoardRepository dashBoardRepository;
    private final ActivityLogRepository activityLogRepository;
    private final StaticsRepository staticsRepository;
    private final BookingRepository bookingRepository;

    @Override
    public DashBoardDTO2 getDoanhThuPhongTheoThang(int month) {
        DashBoardDTO dashBoardDTO = dashBoardRepository.getDoanhThuPhongTheoThang(month);
        List<ActivityLogsDTO> activityLog = activityLogRepository.getByCreatedAtDesc();
        StaticsDTO staticsDTO = staticsRepository.getThongKeByAll();
        List<BookingDTO> bookingDTOS = bookingRepository.getBookingsByCreatedAtDESC();
        return new DashBoardDTO2(dashBoardDTO, activityLog, staticsDTO,bookingDTOS);
    }
}
