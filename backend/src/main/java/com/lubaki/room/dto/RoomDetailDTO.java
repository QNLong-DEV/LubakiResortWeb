package com.lubaki.room.dto;

import java.math.BigDecimal;

public interface RoomDetailDTO {
    Integer getRoomID();
    String getRoomNumber();
    String getRoomName();
    String getDescription();
    BigDecimal getBasePrice();
    String getStatus();
    // 2. Loại phòng & Sức chứa
    Integer getRoomTypeID();
    String getRoomTypeName();
    Integer getMaxCapacity();
    BigDecimal getBasePriceOfRoomType();
    // 3. Vị trí Tầng & Phân khu
    Integer getFloorID();
    Integer getFloorNumber();
    Integer getZoneID();
    String getZoneName();
    String getZoneDescription();
    // 4. Hình ảnh đại diện
    String getImageUrl();
    // 5. Thống kê vận hành thực tế
    Long getTotalBookings();
    Integer getCurrentBookingID();
    String getCurrentCustomerName();
}
