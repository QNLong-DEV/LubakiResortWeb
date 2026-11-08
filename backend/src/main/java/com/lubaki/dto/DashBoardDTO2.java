package com.lubaki.dto;

import com.lubaki.entity.ActivityLog;

import java.util.List;

public record DashBoardDTO2(
        DashBoardDTO dashBoardDTO,
        List<ActivityLog> a,
        StaticsDTO staticsDTO
) {
}
