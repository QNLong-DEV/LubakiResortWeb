package com.lubaki.service.dto;

import java.math.BigDecimal;

/** Dịch vụ hiển thị cho khách chọn khi đặt phòng (GET /api/services). */
public record CustomerServiceResponse(
        Integer id,
        String serviceName,
        String serviceDescription,
        String imgUrl,
        BigDecimal servicePrice,
        Integer serviceTypeId,
        String serviceTypeName
) {
}
