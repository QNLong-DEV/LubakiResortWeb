package com.lubaki.dto;

import java.util.List;

public record RevenueSeriesDTO(
        String period,
        List<RevenuePointDTO> points,
        List<RevenuePointDTO> previousPoints,
        Integer selectedIndex
) {
}