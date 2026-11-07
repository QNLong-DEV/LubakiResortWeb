package com.lubaki.dto;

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
}
