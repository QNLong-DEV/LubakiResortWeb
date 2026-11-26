package com.lubaki.dto;

import java.util.List;

public record StaticsDTO2(
        StaticsDTO staticsDTO,
        List<RoomTypeDTO> roomTypeDTO
) {
}
