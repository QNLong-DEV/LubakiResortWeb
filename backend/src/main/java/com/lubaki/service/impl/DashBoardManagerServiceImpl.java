package com.lubaki.service.impl;

import com.lubaki.dto.DashBoardDTO;
import com.lubaki.dto.DashBoardDTO2;
import com.lubaki.dto.StaticsDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.repository.ActivityLogRepository;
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

    @Override
    public DashBoardDTO2 getDoanhThuPhongTheoThang(int month) {
        DashBoardDTO dashBoardDTO = dashBoardRepository.getDoanhThuPhongTheoThang(month);
        List<ActivityLog> activityLog = activityLogRepository.findAll();
        StaticsDTO staticsDTO = staticsRepository.getThongKeByAll();
        return new DashBoardDTO2(dashBoardDTO, activityLog, staticsDTO);
    }
}
