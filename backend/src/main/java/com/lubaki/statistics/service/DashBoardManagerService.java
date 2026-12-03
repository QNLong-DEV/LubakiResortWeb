package com.lubaki.statistics.service;

import com.lubaki.statistics.dto.DashBoardDTO2;

public interface DashBoardManagerService {
    DashBoardDTO2 getDoanhThuPhongTheoThang(int month, int year);
}
