package com.lubaki.statistics.dto;

import com.lubaki.activitylog.entity.ActivityLog;

import java.util.List;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.activitylog.dto.ActivityLogsDTO;

public record DashBoardDTO2(
        DashBoardDTO dashBoardDTO,
        List<ActivityLogsDTO> a,
        StaticsDTO staticsDTO,
        List<BookingDTO> bookingDTOS
) {
}
