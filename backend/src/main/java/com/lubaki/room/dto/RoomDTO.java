package com.lubaki.room.dto;

import java.math.BigDecimal;

public interface RoomDTO {
    Integer getRoomID();
    String getRoomNumber();
    String getRoomName();
    String getDescription();
    BigDecimal getBasePrice();
    String getStatus();
    // 2. Thông tin loại phòng & sức chứa
    Integer getRoomTypeID();
    String getRoomTypeName();
    Integer getMaxCapacity();
    // 3. Vị trí (Tầng & Khu vực)
    Integer getFloorID();
    Integer getFloorNumber();
    Integer getZoneID();
    String getZoneName();
    // 4. Ảnh đại diện
    String getImageUrl();

    // 1 = phòng đang có khách (có đơn CHECKED_IN), 0 = trống
    Integer getOccupied();
}
