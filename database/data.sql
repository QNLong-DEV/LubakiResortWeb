-- LubakiHotel / ResortBookingMockDB sample data
-- Run schema.sql first, then this file.

USE ResortBookingMockDB;

    INSERT INTO Accounts
        (accountID, userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt)
    VALUES
        (1, 'customer01', '$2a$10$9JiXYSkOjTbXHqdylXZ77O/BXzgxnV61Z/VXrLlHiPJVlRDfyjJai', 'CUSTOMER', 'ACTIVE', 'Nguyễn', 'Văn An', '0900000001', 'customer01@example.com', '2000-01-15', 'MALE', '2026-01-01T08:00:00'),
        (2, 'customer02', '$2a$10$YBO1PXwMBFeq/5wHW9dnu.hmrNp24nkCwg9.OgCBeDMDkgUdS0Leq', 'CUSTOMER', 'ACTIVE', 'Trần', 'Thị Bình', '0900000002', 'customer02@example.com', '1998-04-20', 'FEMALE', '2026-01-02T08:00:00'),
        (3, 'customer03', '$2a$10$KMzGcB5DhWmkxrHQGpryheiDgb/tv8gzpafrCY8F9L8YrLsfRDU.W', 'CUSTOMER', 'ACTIVE', 'Lê', 'Quốc Cường', '0900000003', 'customer03@example.com', '1999-07-11', 'MALE', '2026-01-03T08:00:00'),
        (4, 'manager01', '$2a$10$NO/ND8bLg7TrU3eUUs0uIu2zKCVj5UfsWjZXvef50cH3Z1GplIwEe', 'MANAGER', 'ACTIVE', 'Phạm', 'Thu Hà', '0900000004', 'manager01@example.com', '1990-02-10', 'FEMALE', '2026-01-04T08:00:00'),
        (5, 'staff01', '$2a$10$EK1tHJxDs5ky4wcXMyu2mO7n/HwMu9izxi6stiIvu/JRqFSuAq7S6', 'STAFF', 'ACTIVE', 'Võ', 'Minh Đức', '0900000005', 'staff01@example.com', '1995-09-09', 'MALE', '2026-01-05T08:00:00');

    INSERT INTO Zones (zoneID, zoneName, zoneDescription, status, badge, subtitle, serviceHours, capacityInfo, galleryCaption)
    VALUES
        (1, 'Khu Lưu Trú', 'Tòa nhà chính Grand Tower gồm Lối Vào, 4 tầng phòng nghỉ và Sky Bar.', 'ACTIVE', NULL, NULL, NULL, NULL, NULL),
        (3, 'Hồ Bơi Vô Cực Horizon', 'Hồ bơi vô cực rộng lớn bậc nhất khu vực, nối liền tầm mắt ra đại dương mênh mông. Thích hợp để thư giãn, thưởng thức ly nước ép mát lạnh hay ngắm hoàng hôn ngả màu rực rỡ.', 'ACTIVE', 'Hot spot', 'Hồ bơi tràn bờ hướng biển 1000m² với chòi nghỉ Cabana sang trọng', '06:00 – 22:00', '120 khách', 'Không gian & thư giãn'),
        (4, 'Aura Beach Club & Private Beach', 'Dải cát trắng tuyệt đẹp nối liền nước biển xanh ngọc bích. Trung tâm giải trí sôi động ban ngày và không gian tiệc ngoài trời đầy mê hoặc khi đêm về.', 'ACTIVE', 'Trải nghiệm biển', 'Bãi biển riêng 500m cát trắng mịn, thể thao dưới nước & Sunset Bar', '07:00 – 23:00', '200 khách', 'Bãi biển riêng & không gian thư giãn'),
        (5, 'Lotus Spa & Fitness Center', 'Không gian tĩnh lặng tái tạo năng lượng thể chất và tinh thần. Kết hợp giữa tinh hoa trị liệu Đông Y và công nghệ làm đẹp hiện đại từ Thụy Sĩ.', 'ACTIVE', 'Chăm sóc sức khỏe', 'Liệu trình chăm sóc sức khỏe toàn diện & phòng Gym Technogym 5 sao', '06:00 – 21:00', '50 khách/lượt', 'Chăm sóc & tái tạo năng lượng'),
        (6, 'Nhà hàng Pearl Fine Dining', 'Trải nghiệm hành trình ẩm thực phong phú chế biến từ hải sản tươi sống đánh bắt trực tiếp trong ngày. Bối cảnh lãng mạn hướng ra bãi biển riêng thơ mộng.', 'ACTIVE', 'Ẩm thực 5 sao', 'Ẩm thực biển Á – Âu cao cấp cùng bộ sưu tập vang thế giới', '06:30 – 22:30', '180 thực khách', 'Không gian & ẩm thực'),
        (7, 'Khu Thể Thao & Sân Tennis', 'Khu phức hợp thể thao ngoài trời nằm giữa khuôn viên cây xanh tươi mát. Sẵn sàng phục vụ du khách đam mê môn thể thao quý tộc bất kể ngày đêm.', 'ACTIVE', 'Thể thao', '2 sân Tennis chuẩn tiêu chuẩn US Open chiếu sáng ban đêm', '06:00 – 22:00', '16 khách', 'Sân Tennis & trải nghiệm thể thao'),
        (8, 'Bãi Đỗ Xe & Dịch Vụ Valet Parking', 'Bãi đỗ xe hiện đại rộng thoáng kết hợp dịch vụ đón tiễn hành lý chuyên nghiệp ngay khi khách bước chân tới khách sạn.', 'ACTIVE', 'Dịch vụ tiện ích', 'Bãi xe hầm & mặt đất an ninh 24/7 trang bị trạm sạc xe điện EV', '24/7 Toàn thời gian', '100 ô tô & 200 xe máy', 'Bãi đỗ xe & dịch vụ Valet Parking');

    INSERT INTO Floors (floorID, floorNumber, zoneID)
    VALUES
        (1, 0, 1),
        (2, 1, 1),
        (3, 2, 1),
        (4, 3, 1),
        (5, 4, 1),
        (6, 5, 1);

    INSERT INTO RoomTypes (roomTypeID, typeName, maxCapacity, basePriceOfRoomType, areaM2, bedInfo)
    VALUES
        (1, 'Standard', 2, 1950000, 40, '1 Giường Queen Size'),
        (2, 'Deluxe', 2, 2800000, 52, '1 Giường King Size'),
        (3, 'Superior', 2, 2400000, 48, '1 Giường King Size'),
        (4, 'Suite', 4, 4500000, 75, '1 Giường King Size và sofa bed'),
        (5, 'Penthouse', 4, 8500000, 140, '1 Giường King Size và phòng khách riêng');

    INSERT INTO Rooms (roomID, roomNumber, roomName, description, basePrice, status, floorID, roomTypeID)
    VALUES
        (1, 'S101', 'Standard Garden Oasis S101', 'Ấm cúng, tiện nghi và giá cả hợp lý. Chỉ vài bước chân là ra tới khu bể bơi chính của khu nghỉ dưỡng.', 1950000, 'AVAILABLE', 2, 1),
        (2, 'S102', 'Standard Garden Oasis S102', 'Không gian yên tĩnh hòa mình vào mảng xanh của rừng cây thơ mộng.', 1950000, 'AVAILABLE', 2, 1),
        (3, 'S103', 'Superior Pool Access S103', 'Đặc quyền bước từ hiên phòng ra làn nước mát lạnh của hồ bơi bất kỳ lúc nào.', 2400000, 'UNAVAILABLE', 2, 3),
        (4, 'S104', 'Standard Garden View S104', 'Phòng tiêu chuẩn ấm cúng mang lại cảm giác dễ chịu tuyệt đối.', 1950000, 'AVAILABLE', 2, 1),
        (5, 'D201', 'Deluxe Ocean View D201', 'Ban công riêng hướng biển, đón trọn gió và ánh bình minh mỗi sớm mai.', 2800000, 'AVAILABLE', 3, 2),
        (6, 'D202', 'Deluxe Ocean View D202', 'Cửa kính tràn viền mở ra tầm nhìn biển khoáng đạt.', 2800000, 'AVAILABLE', 3, 2),
        (7, 'P401', 'Penthouse Hoàng Gia P401', 'Căn penthouse hướng biển với phòng khách riêng và tầm nhìn toàn cảnh.', 8500000, 'AVAILABLE', 5, 5),
        (8, 'P402', 'Penthouse Hoàng Gia P402', 'Căn penthouse trên tầng cao nhất, sang trọng và riêng tư tuyệt đối.', 8500000, 'AVAILABLE', 5, 5),
        (9, 'E301', 'VIP Executive Suite E301', 'Suite rộng rãi có phòng khách riêng, phù hợp cho gia đình và khách công tác.', 4500000, 'AVAILABLE', 4, 4),
        (10, 'E302', 'VIP Executive Suite E302', 'Không gian làm việc riêng và tầm nhìn thoáng đãng ra vịnh biển.', 4500000, 'AVAILABLE', 4, 4),
        (11, 'E303', 'VIP Executive Suite E303', 'Nội thất sang trọng cùng góc thư giãn riêng bên cửa sổ lớn.', 4500000, 'AVAILABLE', 4, 4),
        (12, 'E304', 'VIP Executive Suite E304', 'Suite yên tĩnh ở góc tòa nhà với ánh sáng tự nhiên suốt ngày.', 4500000, 'AVAILABLE', 4, 4),
        (13, 'D203', 'Deluxe Ocean View D203', 'Thiết kế tối giản với gỗ ấm, đá cẩm thạch và ánh sáng tự nhiên.', 2800000, 'AVAILABLE', 3, 2),
        (14, 'D204', 'Deluxe Ocean View D204', 'Góc nhìn trực diện biển Bãi Dài từ ban công riêng.', 2800000, 'AVAILABLE', 3, 2);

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

    INSERT INTO Vouchers
        (voucherID, voucherCode, discountPercent, maxDiscountValue, minValueOfBooking, startAt, endAt, usageLimit, usageCount, status, createdAt)
    VALUES
        (1, 'WELCOME10', 10, 500000, 1000000, '2026-01-01T00:00:00', '2027-12-31T23:59:59', 100, 5, 'ACTIVE', '2026-01-01T08:00:00'),
        (2, 'SUMMER15', 15, 800000, 2000000, '2026-01-01T00:00:00', '2027-12-31T23:59:59', 50, 10, 'ACTIVE', '2026-01-02T08:00:00'),
        (3, 'EXPIRED20', 20, 1000000, 1000000, '2024-01-01T00:00:00', '2024-12-31T23:59:59', 20, 20, 'EXPIRED', '2024-01-01T08:00:00'),
        (4, 'FAMILY5', 5, 300000, 1500000, '2026-01-01T00:00:00', '2027-12-31T23:59:59', 200, 0, 'ACTIVE', '2026-01-03T08:00:00');

    INSERT INTO PromotionalProgramImages (imgUrl, voucherID)
    VALUES
        ('https://example.com/mock/promotions/welcome-1.jpg', 1),
        ('https://example.com/mock/promotions/welcome-2.jpg', 1),
        ('https://example.com/mock/promotions/summer-1.jpg', 2),
        ('https://example.com/mock/promotions/family-1.jpg', 4);

    INSERT INTO TypeOfService (serviceTypeID, serviceTypeName)
    VALUES (1, 'SPA'), (2, 'FOOD'), (3, 'LAUNDRY'), (4, 'RECREATION');

    INSERT INTO Services (serviceID, serviceName, serviceDescription, servicePrice, status, serviceTypeID)
    VALUES
        (1, 'Spa 60 phút', 'Dịch vụ spa thư giãn', 500000, 'ACTIVE', 1),
        (2, 'Spa 90 phút', 'Dịch vụ spa chuyên sâu', 750000, 'ACTIVE', 1),
        (3, 'Bữa sáng', 'Bữa sáng tại resort', 180000, 'ACTIVE', 2),
        (4, 'Ăn tối', 'Bữa tối theo set menu', 450000, 'ACTIVE', 2),
        (5, 'Giặt ủi', 'Dịch vụ giặt ủi theo túi', 120000, 'ACTIVE', 3),
        (6, 'Thuê xe đạp', 'Thuê xe đạp trong khuôn viên', 80000, 'ACTIVE', 4),
        (7, 'Sân tennis', 'Thuê sân tennis 1 giờ', 300000, 'ACTIVE', 4),
        (8, 'Minibar', 'Gói minibar trong phòng', 200000, 'ACTIVE', 2);

    INSERT INTO TypeOfFees (typeOfFeeID, typeName)
    VALUES (1, 'DAMAGE'), (2, 'MINIBAR'), (3, 'LATE_CHECKOUT'), (4, 'OTHER');

    INSERT INTO Conversations (conversationID, status, createdAt, customerID, managerID)
    VALUES
        (1, 'OPEN', '2026-10-20T09:00:00', 1, 4),
        (2, 'CLOSED', '2026-10-21T10:00:00', 2, 4),
        (3, 'OPEN', '2026-10-22T11:00:00', 3, NULL);

    INSERT INTO ChatMessages (content, isRead, createdAt, accountID, conversationID)
    VALUES
        ('Xin chào, tôi muốn hỏi về phòng hướng biển.', 1, '2026-10-20T09:00:00', 1, 1),
        ('Xin chào, resort hiện có phòng Deluxe hướng biển.', 1, '2026-10-20T09:02:00', 4, 1),
        ('Giá phòng đã bao gồm bữa sáng chưa?', 0, '2026-10-20T09:04:00', 1, 1),
        ('Tôi muốn hỏi về dịch vụ spa.', 1, '2026-10-21T10:00:00', 2, 2),
        ('Resort có dịch vụ spa 60 phút và 90 phút.', 1, '2026-10-21T10:03:00', 4, 2),
        ('Tôi cần tư vấn đặt phòng gia đình.', 0, '2026-10-22T11:00:00', 3, 3);

    INSERT INTO Bookings
        (bookingID, amountOfRoom, amountOfPeople,
         discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer,
         createdAt, accountID, voucherID)
    VALUES
        (1, 1, 2, 326000, 3168720, 0, 'CONFIRMED', 'Nguyễn Văn An', '0900000001', 'customer01@example.com', '2026-10-20T10:00:00', 1, 1),
        (2, 1, 2, 0, 3888000, 0, 'PENDING', 'Trần Thị Bình', '0900000002', 'customer02@example.com', '2026-10-21T10:00:00', 2, NULL),
        (3, 1, 4, 300000, 11221200, 0, 'CONFIRMED', 'Lê Quốc Cường', '0900000003', 'customer03@example.com', '2026-10-22T10:00:00', 3, 4),
        (4, 1, 2, 0, 1728000, 0, 'CANCELLED', 'Nguyễn Văn An', '0900000001', 'customer01@example.com', '2026-07-20T10:00:00', 1, NULL),
        (5, 1, 2, 0, 3672000, 0, 'CHECKED_OUT', 'Trần Thị Bình', '0900000002', 'customer02@example.com', '2026-08-20T10:00:00', 2, NULL);

    INSERT INTO BookingDetails (detailID, pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID)
    VALUES
        (1, 800000, 3, '14:00', '12:00', '2026-11-01', '2026-11-04', 1, 1),
        (2, 1800000, 2, '14:00', '12:00', '2026-11-10', '2026-11-12', 5, 2),
        (3, 2500000, 4, '14:00', '12:00', '2026-12-01', '2026-12-05', 9, 3),
        (4, 3200000, 1, '14:00', '12:00', '2026-09-01', '2026-09-02', 7, 5),
        (5, 800000, 2, '14:00', '12:00', '2026-08-01', '2026-08-03', 2, 4);

    INSERT INTO Reviews (rating, comment, createAt, accountID, bookingDetailID)
    VALUES
        (5, 'Phòng sạch sẽ, nhân viên thân thiện.', '2026-09-03T09:00:00', 2, 4),
        (4, 'Không gian đẹp, dịch vụ tốt.', '2026-09-04T09:00:00', 1, 5);

    INSERT INTO BookingServices (quantity, unitPrice, bookingID, serviceID)
    VALUES
        (2, 180000, 1, 3),
        (1, 500000, 1, 1),
        (2, 120000, 3, 5),
        (1, 450000, 3, 4),
        (1, 200000, 5, 8);

    INSERT INTO Invoices (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID)
    VALUES
        ('BOOKING', 8, 3168720, 'MOCK_CARD', 'Hóa đơn đặt phòng mẫu', 'PAID', '2026-10-20T10:30:00', 'Vietcombank', '6789', 'NGUYEN VAN AN', 1),
        ('BOOKING', 8, 3888000, 'BANK_TRANSFER', 'Đang chờ thanh toán', 'PENDING', '2026-10-21T10:30:00', NULL, NULL, NULL, 2),
        ('BOOKING', 8, 11221200, 'MOCK_MOMO', 'Hóa đơn booking gia đình', 'PAID', '2026-10-22T10:30:00', 'MoMo', '4321', 'LE QUOC CUONG', 3),
        ('BOOKING', 8, 3672000, 'MOCK_CARD', 'Hóa đơn đã thanh toán', 'PAID', '2026-08-20T10:30:00', 'Techcombank', '2468', 'TRAN THI BINH', 5);

    INSERT INTO BookingCancellations (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, bookingID, cancelledBy)
    VALUES
        ('Thay đổi kế hoạch cá nhân', NULL, '2026-07-25T09:00:00', 0, 0, 0, 0, 'NOT_REQUIRED', 4, 1);

    INSERT INTO ExtraFees (feeID, amountOfFee, note, typeOfFeeID, bookingID)
    VALUES
        (1, 200000, 'Phí minibar sử dụng thêm', 2, 5),
        (2, 500000, 'Phí trả phòng muộn', 3, 5),
        (3, 300000, 'Phí hư hỏng vật dụng', 1, 3);

    INSERT INTO EvidenceImgs (imgUrl, feeID)
    VALUES
        ('https://example.com/mock/evidence/minibar-1.jpg', 1),
        ('https://example.com/mock/evidence/late-checkout-1.jpg', 2),
        ('https://example.com/mock/evidence/damage-1.jpg', 3),
        ('https://example.com/mock/evidence/damage-2.jpg', 3);
