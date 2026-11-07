-- Đưa khu vực và tòa lưu trú về đúng thiết kế trong documents/Frame.docx:
--   7 phân khu theo sơ đồ, bỏ Khu Villa Hướng Biển và loại phòng Villa.
--   Khu Lưu Trú gồm Lối Vào, Tầng 1 đến Tầng 4 (14 phòng) và Sky Bar.
-- Chạy sau 2026-11-06_match_zones_and_rooms_to_guest_ui.sql.
--
-- Chỉ dùng cho dữ liệu mẫu của ResortBookingMockDB, không chạy trên dữ liệu thật:
-- script ghi đè tên, giá, trạng thái của 14 phòng và xóa toàn bộ RoomImages, ZoneImgs.
-- Các đơn cũ giữ nguyên roomID và pricePerNight nên tổng tiền của đơn không đổi.
-- Nếu đơn nào đang đặt phòng 15 hoặc 16, lệnh xóa sẽ lỗi: dừng lại và xử lý đơn đó trước.
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p --default-character-set=utf8mb4 ResortBookingMockDB < 2026-11-06_remove_villa_match_frame_design.sql

START TRANSACTION;

DELETE FROM RoomImages;
DELETE FROM ZoneImgs;
DELETE FROM ZoneAmenities;

UPDATE RoomTypes SET typeName = 'Standard', maxCapacity = 2, basePriceOfRoomType = 1950000, areaM2 = 40, bedInfo = '1 Giường Queen Size' WHERE roomTypeID = 1;
UPDATE RoomTypes SET typeName = 'Deluxe', maxCapacity = 2, basePriceOfRoomType = 2800000, areaM2 = 52, bedInfo = '1 Giường King Size' WHERE roomTypeID = 2;
UPDATE RoomTypes SET typeName = 'Superior', maxCapacity = 2, basePriceOfRoomType = 2400000, areaM2 = 48, bedInfo = '1 Giường King Size' WHERE roomTypeID = 3;
UPDATE RoomTypes SET typeName = 'Suite', maxCapacity = 4, basePriceOfRoomType = 4500000, areaM2 = 75, bedInfo = '1 Giường King Size và sofa bed' WHERE roomTypeID = 4;
UPDATE RoomTypes SET typeName = 'Penthouse', maxCapacity = 4, basePriceOfRoomType = 8500000, areaM2 = 140, bedInfo = '1 Giường King Size và phòng khách riêng' WHERE roomTypeID = 5;

-- Chuyển phòng ra khỏi tầng và loại phòng sắp bỏ trước khi xóa chúng
UPDATE Rooms SET roomNumber = 'S101', roomName = 'Standard Garden Oasis S101', description = 'Ấm cúng, tiện nghi và giá cả hợp lý. Chỉ vài bước chân là ra tới khu bể bơi chính của khu nghỉ dưỡng.', basePrice = 1950000, status = 'AVAILABLE', floorID = 2, roomTypeID = 1 WHERE roomID = 1;
UPDATE Rooms SET roomNumber = 'S102', roomName = 'Standard Garden Oasis S102', description = 'Không gian yên tĩnh hòa mình vào mảng xanh của rừng cây thơ mộng.', basePrice = 1950000, status = 'AVAILABLE', floorID = 2, roomTypeID = 1 WHERE roomID = 2;
UPDATE Rooms SET roomNumber = 'S103', roomName = 'Superior Pool Access S103', description = 'Đặc quyền bước từ hiên phòng ra làn nước mát lạnh của hồ bơi bất kỳ lúc nào.', basePrice = 2400000, status = 'UNAVAILABLE', floorID = 2, roomTypeID = 3 WHERE roomID = 3;
UPDATE Rooms SET roomNumber = 'S104', roomName = 'Standard Garden View S104', description = 'Phòng tiêu chuẩn ấm cúng mang lại cảm giác dễ chịu tuyệt đối.', basePrice = 1950000, status = 'AVAILABLE', floorID = 2, roomTypeID = 1 WHERE roomID = 4;
UPDATE Rooms SET roomNumber = 'D201', roomName = 'Deluxe Ocean View D201', description = 'Ban công riêng hướng biển, đón trọn gió và ánh bình minh mỗi sớm mai.', basePrice = 2800000, status = 'AVAILABLE', floorID = 3, roomTypeID = 2 WHERE roomID = 5;
UPDATE Rooms SET roomNumber = 'D202', roomName = 'Deluxe Ocean View D202', description = 'Cửa kính tràn viền mở ra tầm nhìn biển khoáng đạt.', basePrice = 2800000, status = 'AVAILABLE', floorID = 3, roomTypeID = 2 WHERE roomID = 6;
UPDATE Rooms SET roomNumber = 'P401', roomName = 'Penthouse Hoàng Gia P401', description = 'Căn penthouse hướng biển với phòng khách riêng và tầm nhìn toàn cảnh.', basePrice = 8500000, status = 'AVAILABLE', floorID = 5, roomTypeID = 5 WHERE roomID = 7;
UPDATE Rooms SET roomNumber = 'P402', roomName = 'Penthouse Hoàng Gia P402', description = 'Căn penthouse trên tầng cao nhất, sang trọng và riêng tư tuyệt đối.', basePrice = 8500000, status = 'AVAILABLE', floorID = 5, roomTypeID = 5 WHERE roomID = 8;
UPDATE Rooms SET roomNumber = 'E301', roomName = 'VIP Executive Suite E301', description = 'Suite rộng rãi có phòng khách riêng, phù hợp cho gia đình và khách công tác.', basePrice = 4500000, status = 'AVAILABLE', floorID = 4, roomTypeID = 4 WHERE roomID = 9;
UPDATE Rooms SET roomNumber = 'E302', roomName = 'VIP Executive Suite E302', description = 'Không gian làm việc riêng và tầm nhìn thoáng đãng ra vịnh biển.', basePrice = 4500000, status = 'AVAILABLE', floorID = 4, roomTypeID = 4 WHERE roomID = 10;
UPDATE Rooms SET roomNumber = 'E303', roomName = 'VIP Executive Suite E303', description = 'Nội thất sang trọng cùng góc thư giãn riêng bên cửa sổ lớn.', basePrice = 4500000, status = 'AVAILABLE', floorID = 4, roomTypeID = 4 WHERE roomID = 11;
UPDATE Rooms SET roomNumber = 'E304', roomName = 'VIP Executive Suite E304', description = 'Suite yên tĩnh ở góc tòa nhà với ánh sáng tự nhiên suốt ngày.', basePrice = 4500000, status = 'AVAILABLE', floorID = 4, roomTypeID = 4 WHERE roomID = 12;
UPDATE Rooms SET roomNumber = 'D203', roomName = 'Deluxe Ocean View D203', description = 'Thiết kế tối giản với gỗ ấm, đá cẩm thạch và ánh sáng tự nhiên.', basePrice = 2800000, status = 'AVAILABLE', floorID = 3, roomTypeID = 2 WHERE roomID = 13;
UPDATE Rooms SET roomNumber = 'D204', roomName = 'Deluxe Ocean View D204', description = 'Góc nhìn trực diện biển Bãi Dài từ ban công riêng.', basePrice = 2800000, status = 'AVAILABLE', floorID = 3, roomTypeID = 2 WHERE roomID = 14;
DELETE FROM Rooms WHERE roomID IN (15, 16);
DELETE FROM RoomTypes WHERE roomTypeID = 6;

UPDATE Floors SET zoneID = 1, floorNumber = 5 WHERE floorID = 6;

UPDATE Zones SET zoneName = 'Khu Lưu Trú', zoneDescription = 'Tòa nhà chính Grand Tower gồm Lối Vào, 4 tầng phòng nghỉ và Sky Bar.' WHERE zoneID = 1;
DELETE FROM Zones WHERE zoneID = 2;

INSERT INTO RoomImages (imgUrl, roomID)
    VALUES
        ('https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80', 1),
        ('https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80', 1),
        ('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80', 1),
        ('https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80', 2),
        ('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80', 2),
        ('https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80', 2),
        ('https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=1000&q=80', 3),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 3),
        ('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80', 3),
        ('https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80', 4),
        ('https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80', 4),
        ('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80', 4),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 5),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 5),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 5),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 6),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 6),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 6),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 7),
        ('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', 7),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 7),
        ('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', 8),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 8),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 8),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 9),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 9),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 9),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 10),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 10),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 10),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 11),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 11),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 11),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 12),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 12),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 12),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 13),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 13),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 13),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 14),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 14),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 14);

INSERT INTO ZoneImgs (imgUrl, zoneID)
    VALUES
        ('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80', 1),
        ('https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1400&q=80', 3),
        ('https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=80', 3),
        ('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80', 3),
        ('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80', 4),
        ('https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=80', 4),
        ('https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80', 5),
        ('https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1400&q=80', 5),
        ('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80', 5),
        ('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80', 6),
        ('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80', 6),
        ('https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1400&q=80', 6),
        ('https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1400&q=80', 7),
        ('https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1400&q=80', 7),
        ('https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1400&q=80', 8);

INSERT INTO ZoneAmenities (amenityName, zoneID)
    VALUES
        ('Nước biển lọc sục Ozone', 3),
        ('Ghế tắm nắng riêng tư', 3),
        ('Pool Bar phục vụ Cocktail', 3),
        ('Hồ bơi nước ấm cho trẻ em', 3),
        ('Khăn tắm & Áo phao miễn phí', 3),
        ('Trực cứu hộ chuyên nghiệp 24/7', 3),
        ('Mô tô nước Jet-ski & Chèo SUP', 4),
        ('Sân bóng chuyền bãi biển', 4),
        ('Đốt lửa trại & Tiệc BBQ bãi biển', 4),
        ('DJ Show lúc hoàng hôn', 4),
        ('Ghế nằm & Ô che nắng phong cách Tropicana', 4),
        ('Phòng xông hơi đá muối Himalaya', 5),
        ('Bồn ngâm thảo dược Jacuzzi', 5),
        ('Trang thiết bị Technogym chuẩn Olympic', 5),
        ('Lớp học Yoga hướng biển', 5),
        ('Khu VIP Massage riêng tư', 5),
        ('Huấn luyện viên cá nhân 1-on-1', 5),
        ('Buffet sáng hải sản quốc tế', 6),
        ('Phòng tiệc riêng tư VIP Dining Room', 6),
        ('Hầm rượu vang hơn 300 nhãn hiệu', 6),
        ('Đầu bếp Michelin Star tư vấn', 6),
        ('Ban nhạc Acoustic hằng đêm', 6),
        ('Mặt sân DecoTurf chống trượt', 7),
        ('Hệ thống đèn LED công suất cao', 7),
        ('Cho thuê vợt & bóng cao cấp', 7),
        ('Nhân viên nhặt bóng hỗ trợ', 7),
        ('Nước uống điện giải miễn phí', 7),
        ('Dịch vụ đỗ xe hộ (Valet Parking)', 8),
        ('10 trạm sạc nhanh VinFast & Porsche EV', 8),
        ('Camera AI giám sát 24/7', 8),
        ('Rửa xe tự động miễn phí cho khách lưu trú', 8),
        ('Khu vực đỗ xe VIP covered lounge', 8);

COMMIT;
