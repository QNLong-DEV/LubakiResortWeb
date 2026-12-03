package com.lubaki.statistics.dto;

import java.util.List;
import com.lubaki.room.dto.RoomTypeDTO;

public record StaticsDTO2(
        StaticsDTO staticsDTO,
        List<RoomTypeDTO> roomTypeDTO
) {
}
