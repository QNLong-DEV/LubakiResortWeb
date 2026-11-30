package com.lubaki.service.impl.manager;

import com.lubaki.dto.*;
import com.lubaki.repository.ActivityLogRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.DashBoardRepository;
import com.lubaki.repository.StaticsRepository;
import com.lubaki.service.manager.DashBoardManagerService;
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
    public DashBoardDTO2 getDoanhThuPhongTheoThang(int month, int year) {
        DashBoardDTO dashBoardDTO = dashBoardRepository.getDoanhThuPhongTheoThang(month, year);
        List<ActivityLogsDTO> activityLog = activityLogRepository.getByCreatedAtDesc();
        // Cùng kỳ (tháng / năm) và cùng cách tính với trang Báo cáo, nên các con số khớp nhau
        StaticsDTO staticsDTO = staticsRepository.getThongKeByMonthAndYear(month, year);
        List<BookingDTO> bookingDTOS = bookingRepository.getBookingsByCreatedAtDESC();
        return new DashBoardDTO2(dashBoardDTO, activityLog, staticsDTO, bookingDTOS);
    }
}
