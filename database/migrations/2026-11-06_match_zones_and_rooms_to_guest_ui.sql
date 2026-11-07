-- Đưa cấu trúc khu, tầng, loại phòng và phòng về đúng bản đồ phân khu của giao diện guest:
--   8 khu theo bản đồ, Tòa nhà chính có Lối Vào và 4 tầng phòng, thêm loại Superior và Penthouse.
-- Thêm cột: RoomTypes.areaM2, RoomTypes.bedInfo; Zones.badge, subtitle, serviceHours, capacityInfo, galleryCaption.
-- Thêm bảng: ZoneAmenities.
--
-- Chỉ dùng cho dữ liệu mẫu của ResortBookingMockDB, không chạy trên dữ liệu thật:
-- script ghi đè tên, giá, trạng thái của 14 phòng cũ và xóa toàn bộ RoomImages, ZoneImgs.
-- Các đơn cũ giữ nguyên roomID và pricePerNight nên tổng tiền của đơn không đổi.
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p --default-character-set=utf8mb4 ResortBookingMockDB < 2026-11-06_match_zones_and_rooms_to_guest_ui.sql

ALTER TABLE Zones
    ADD COLUMN IF NOT EXISTS badge VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS subtitle VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS serviceHours VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS capacityInfo VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS galleryCaption VARCHAR(150) NULL;

ALTER TABLE RoomTypes
    ADD COLUMN IF NOT EXISTS areaM2 INT NULL,
    ADD COLUMN IF NOT EXISTS bedInfo VARCHAR(150) NULL;

CREATE TABLE IF NOT EXISTS `ZoneAmenities` (
        zoneAmenityID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        amenityName VARCHAR(255) NOT NULL,
        zoneID INT NOT NULL,
        CONSTRAINT FK_ZoneAmenities_Zones FOREIGN KEY (zoneID) REFERENCES Zones(zoneID)
    );

START TRANSACTION;

UPDATE Zones SET zoneName = 'Tòa Nhà Chính Grand Tower', zoneDescription = 'Sảnh chính Lubaki và tòa nhà 5 tầng phòng nghỉ từ Standard đến Presidential Penthouse.', status = 'ACTIVE', badge = NULL, subtitle = NULL, serviceHours = NULL, capacityInfo = NULL, galleryCaption = NULL WHERE zoneID = 1;
UPDATE Zones SET zoneName = 'Khu Villa Hướng Biển', zoneDescription = 'Các căn villa riêng tư nhìn ra biển Bãi Dài.', status = 'ACTIVE', badge = NULL, subtitle = NULL, serviceHours = NULL, capacityInfo = NULL, galleryCaption = NULL WHERE zoneID = 2;
UPDATE Zones SET zoneName = 'Hồ Bơi Vô Cực Horizon', zoneDescription = 'Hồ bơi vô cực rộng lớn bậc nhất khu vực, nối liền tầm mắt ra đại dương mênh mông. Thích hợp để thư giãn, thưởng thức ly nước ép mát lạnh hay ngắm hoàng hôn ngả màu rực rỡ.', status = 'ACTIVE', badge = 'Hot spot', subtitle = 'Hồ bơi tràn bờ hướng biển 1000m² với chòi nghỉ Cabana sang trọng', serviceHours = '06:00 – 22:00', capacityInfo = '120 khách', galleryCaption = 'Không gian & thư giãn' WHERE zoneID = 3;
INSERT INTO Zones (zoneID, zoneName, zoneDescription, status, badge, subtitle, serviceHours, capacityInfo, galleryCaption)
    VALUES
        (4, 'Aura Beach Club & Private Beach', 'Dải cát trắng tuyệt đẹp nối liền nước biển xanh ngọc bích. Trung tâm giải trí sôi động ban ngày và không gian tiệc ngoài trời đầy mê hoặc khi đêm về.', 'ACTIVE', 'Trải nghiệm biển', 'Bãi biển riêng 500m cát trắng mịn, thể thao dưới nước & Sunset Bar', '07:00 – 23:00', '200 khách', 'Bãi biển riêng & không gian thư giãn'),
        (5, 'Lotus Spa & Fitness Center', 'Không gian tĩnh lặng tái tạo năng lượng thể chất và tinh thần. Kết hợp giữa tinh hoa trị liệu Đông Y và công nghệ làm đẹp hiện đại từ Thụy Sĩ.', 'ACTIVE', 'Chăm sóc sức khỏe', 'Liệu trình chăm sóc sức khỏe toàn diện & phòng Gym Technogym 5 sao', '06:00 – 21:00', '50 khách/lượt', 'Chăm sóc & tái tạo năng lượng'),
        (6, 'Nhà hàng Pearl Fine Dining', 'Trải nghiệm hành trình ẩm thực phong phú chế biến từ hải sản tươi sống đánh bắt trực tiếp trong ngày. Bối cảnh lãng mạn hướng ra bãi biển riêng thơ mộng.', 'ACTIVE', 'Ẩm thực 5 sao', 'Ẩm thực biển Á – Âu cao cấp cùng bộ sưu tập vang thế giới', '06:30 – 22:30', '180 thực khách', 'Không gian & ẩm thực'),
        (7, 'Khu Thể Thao & Sân Tennis', 'Khu phức hợp thể thao ngoài trời nằm giữa khuôn viên cây xanh tươi mát. Sẵn sàng phục vụ du khách đam mê môn thể thao quý tộc bất kể ngày đêm.', 'ACTIVE', 'Thể thao', '2 sân Tennis chuẩn tiêu chuẩn US Open chiếu sáng ban đêm', '06:00 – 22:00', '16 khách', 'Sân Tennis & trải nghiệm thể thao'),
        (8, 'Bãi Đỗ Xe & Dịch Vụ Valet Parking', 'Bãi đỗ xe hiện đại rộng thoáng kết hợp dịch vụ đón tiễn hành lý chuyên nghiệp ngay khi khách bước chân tới khách sạn.', 'ACTIVE', 'Dịch vụ tiện ích', 'Bãi xe hầm & mặt đất an ninh 24/7 trang bị trạm sạc xe điện EV', '24/7 Toàn thời gian', '100 ô tô & 200 xe máy', 'Bãi đỗ xe & dịch vụ Valet Parking');

-- Cập nhật lần lượt từ floorID 1 để không vướng UQ_Floors_zone_floor
UPDATE Floors SET zoneID = 1, floorNumber = 0 WHERE floorID = 1;
UPDATE Floors SET zoneID = 1, floorNumber = 1 WHERE floorID = 2;
UPDATE Floors SET zoneID = 1, floorNumber = 2 WHERE floorID = 3;
UPDATE Floors SET zoneID = 1, floorNumber = 3 WHERE floorID = 4;
UPDATE Floors SET zoneID = 1, floorNumber = 4 WHERE floorID = 5;
UPDATE Floors SET zoneID = 2, floorNumber = 1 WHERE floorID = 6;

UPDATE RoomTypes SET typeName = 'Standard', maxCapacity = 2, basePriceOfRoomType = 800000, areaM2 = 30, bedInfo = '1 giường Queen' WHERE roomTypeID = 1;
UPDATE RoomTypes SET typeName = 'Deluxe', maxCapacity = 2, basePriceOfRoomType = 1800000, areaM2 = 38, bedInfo = '1 giường King' WHERE roomTypeID = 2;
UPDATE RoomTypes SET typeName = 'Superior', maxCapacity = 4, basePriceOfRoomType = 2500000, areaM2 = 48, bedInfo = '2 giường Queen' WHERE roomTypeID = 3;
UPDATE RoomTypes SET typeName = 'Suite', maxCapacity = 3, basePriceOfRoomType = 3200000, areaM2 = 65, bedInfo = '1 giường King và sofa bed' WHERE roomTypeID = 4;
UPDATE RoomTypes SET typeName = 'Villa', maxCapacity = 6, basePriceOfRoomType = 5000000, areaM2 = 120, bedInfo = '2 phòng ngủ, 2 giường King' WHERE roomTypeID = 5;
INSERT INTO RoomTypes (roomTypeID, typeName, maxCapacity, basePriceOfRoomType, areaM2, bedInfo)
    VALUES
        (6, 'Penthouse', 4, 6500000, 140, '1 giường King và phòng khách riêng');

UPDATE Rooms SET roomNumber = 'S101', roomName = 'Standard Garden Oasis S101', description = 'Ấm cúng, tiện nghi và gần gũi tự nhiên, chỉ vài bước chân là ra tới khu hồ bơi chính.', basePrice = 800000, status = 'AVAILABLE', floorID = 2, roomTypeID = 1 WHERE roomID = 1;
UPDATE Rooms SET roomNumber = 'S102', roomName = 'Standard Garden Oasis S102', description = 'Không gian yên bình hòa mình vào mảng xanh của rừng cây nhiệt đới.', basePrice = 800000, status = 'AVAILABLE', floorID = 2, roomTypeID = 1 WHERE roomID = 2;
UPDATE Rooms SET roomNumber = 'S103', roomName = 'Standard Garden View S103', description = 'Phòng tiêu chuẩn hướng vườn, ấm cúng và dễ chịu cho kỳ nghỉ ngắn ngày.', basePrice = 800000, status = 'AVAILABLE', floorID = 2, roomTypeID = 1 WHERE roomID = 3;
UPDATE Rooms SET roomNumber = 'S104', roomName = 'Standard Garden View S104', description = 'Phòng tiêu chuẩn hướng vườn, yên tĩnh và thoáng đãng.', basePrice = 800000, status = 'MAINTENANCE', floorID = 2, roomTypeID = 1 WHERE roomID = 4;
UPDATE Rooms SET roomNumber = 'D301', roomName = 'Deluxe Ocean View D301', description = 'Ban công riêng hướng biển, đón trọn gió và ánh bình minh mỗi sớm mai.', basePrice = 1800000, status = 'AVAILABLE', floorID = 4, roomTypeID = 2 WHERE roomID = 5;
UPDATE Rooms SET roomNumber = 'D302', roomName = 'Deluxe Ocean View D302', description = 'Cửa kính tràn viền mở ra tầm nhìn biển khoáng đạt.', basePrice = 1800000, status = 'AVAILABLE', floorID = 4, roomTypeID = 2 WHERE roomID = 6;
UPDATE Rooms SET roomNumber = 'P401', roomName = 'Suite Cao Cấp P401', description = 'Suite hướng biển với phòng khách riêng và tầm nhìn toàn cảnh.', basePrice = 3200000, status = 'AVAILABLE', floorID = 5, roomTypeID = 4 WHERE roomID = 7;
UPDATE Rooms SET roomNumber = 'P402', roomName = 'Presidential Penthouse P402', description = 'Căn penthouse trên tầng cao nhất, sang trọng và riêng tư tuyệt đối.', basePrice = 6500000, status = 'AVAILABLE', floorID = 5, roomTypeID = 6 WHERE roomID = 8;
UPDATE Rooms SET roomNumber = 'S201', roomName = 'Superior Pool Access S201', description = 'Đặc quyền bước từ hiên phòng ra làn nước mát của hồ bơi bất kỳ lúc nào.', basePrice = 2500000, status = 'AVAILABLE', floorID = 3, roomTypeID = 3 WHERE roomID = 9;
UPDATE Rooms SET roomNumber = 'S202', roomName = 'Superior Pool Access S202', description = 'Phòng rộng rãi cho gia đình, có lối đi riêng ra khu hồ bơi.', basePrice = 2500000, status = 'AVAILABLE', floorID = 3, roomTypeID = 3 WHERE roomID = 10;
UPDATE Rooms SET roomNumber = 'S203', roomName = 'Superior Garden View S203', description = 'Phòng rộng rãi nhìn ra khu vườn nhiệt đới của resort.', basePrice = 2500000, status = 'AVAILABLE', floorID = 3, roomTypeID = 3 WHERE roomID = 11;
UPDATE Rooms SET roomNumber = 'S204', roomName = 'Superior Garden View S204', description = 'Phòng rộng rãi hướng vườn, phù hợp cho nhóm bạn và gia đình.', basePrice = 2500000, status = 'UNAVAILABLE', floorID = 3, roomTypeID = 3 WHERE roomID = 12;
UPDATE Rooms SET roomNumber = 'V201', roomName = 'Villa Biển 2 Phòng Ngủ V201', description = 'Villa riêng tư hai phòng ngủ, bước ra là chạm bãi biển.', basePrice = 5000000, status = 'AVAILABLE', floorID = 6, roomTypeID = 5 WHERE roomID = 13;
UPDATE Rooms SET roomNumber = 'V202', roomName = 'Villa Biển 2 Phòng Ngủ V202', description = 'Villa hướng biển rộng rãi cho cả gia đình cùng nghỉ dưỡng.', basePrice = 6000000, status = 'AVAILABLE', floorID = 6, roomTypeID = 5 WHERE roomID = 14;
INSERT INTO Rooms (roomID, roomNumber, roomName, description, basePrice, status, floorID, roomTypeID)
    VALUES
        (15, 'D303', 'Deluxe Ocean View D303', 'Thiết kế tối giản với gỗ ấm, đá cẩm thạch và ánh sáng tự nhiên.', 1800000, 'AVAILABLE', 4, 2),
        (16, 'D304', 'Deluxe Ocean View D304', 'Góc nhìn trực diện biển Bãi Dài từ ban công riêng.', 1800000, 'AVAILABLE', 4, 2);

DELETE FROM RoomImages;
INSERT INTO RoomImages (imgUrl, roomID)
    VALUES
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 1),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 1),
        ('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80', 1),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 2),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 2),
        ('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80', 2),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 3),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 3),
        ('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80', 3),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 4),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 4),
        ('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80', 4),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 5),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 5),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 5),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 6),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 6),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 6),
        ('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80', 7),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 7),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 7),
        ('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', 8),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 8),
        ('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', 8),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 9),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 9),
        ('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80', 9),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 10),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 10),
        ('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80', 10),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 11),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 11),
        ('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80', 11),
        ('https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80', 12),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 12),
        ('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80', 12),
        ('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', 13),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 13),
        ('https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80', 13),
        ('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', 14),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 14),
        ('https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80', 14),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 15),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 15),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 15),
        ('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80', 16),
        ('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80', 16),
        ('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80', 16);

DELETE FROM ZoneImgs;
INSERT INTO ZoneImgs (imgUrl, zoneID)
    VALUES
        ('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80', 1),
        ('https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80', 2),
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

DELETE FROM ZoneAmenities;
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
