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

    INSERT INTO Zones (zoneID, zoneName, zoneDescription, status)
    VALUES
        (1, 'Khu Vườn', 'Khu phòng hướng vườn', 'ACTIVE'),
        (2, 'Khu Biển', 'Khu phòng hướng biển', 'ACTIVE'),
        (3, 'Khu Gia Đình', 'Khu lưu trú dành cho gia đình', 'ACTIVE');

    INSERT INTO Floors (floorID, floorNumber, zoneID)
    VALUES (1, 1, 1), (2, 2, 1), (3, 1, 2), (4, 2, 2), (5, 1, 3), (6, 2, 3);

    INSERT INTO RoomTypes (roomTypeID, typeName, maxCapacity, basePriceOfRoomType)
    VALUES
        (1, 'Standard', 2, 800000),
        (2, 'Deluxe', 2, 1500000),
        (3, 'Family', 4, 2500000),
        (4, 'Suite', 3, 3200000),
        (5, 'Villa', 6, 5000000);

    INSERT INTO Rooms (roomID, roomNumber, roomName, description, basePrice, status, floorID, roomTypeID)
    VALUES
        (1, 'A101', 'Standard Garden View', 'Phòng tiêu chuẩn hướng vườn', 800000, 'AVAILABLE', 1, 1),
        (2, 'A102', 'Standard Garden View 2', 'Phòng tiêu chuẩn hướng vườn', 800000, 'AVAILABLE', 1, 1),
        (3, 'A201', 'Deluxe Garden View', 'Phòng cao cấp hướng vườn', 1600000, 'AVAILABLE', 2, 2),
        (4, 'A202', 'Deluxe Garden View 2', 'Phòng cao cấp hướng vườn', 1600000, 'MAINTENANCE', 2, 2),
        (5, 'B101', 'Deluxe Ocean View', 'Phòng cao cấp hướng biển', 1800000, 'AVAILABLE', 3, 2),
        (6, 'B102', 'Deluxe Ocean View 2', 'Phòng cao cấp hướng biển', 1800000, 'AVAILABLE', 3, 2),
        (7, 'B201', 'Suite Ocean View', 'Suite hướng biển', 3200000, 'AVAILABLE', 4, 4),
        (8, 'B202', 'Suite Ocean View 2', 'Suite hướng biển', 3200000, 'AVAILABLE', 4, 4),
        (9, 'C101', 'Family Room', 'Phòng gia đình 4 khách', 2500000, 'AVAILABLE', 5, 3),
        (10, 'C102', 'Family Room 2', 'Phòng gia đình 4 khách', 2500000, 'AVAILABLE', 5, 3),
        (11, 'C201', 'Family Suite', 'Suite gia đình', 3500000, 'AVAILABLE', 6, 4),
        (12, 'C202', 'Family Suite 2', 'Suite gia đình', 3500000, 'UNAVAILABLE', 6, 4),
        (13, 'V001', 'Garden Villa', 'Villa riêng tư hướng vườn', 5000000, 'AVAILABLE', 1, 5),
        (14, 'V002', 'Ocean Villa', 'Villa hướng biển', 6000000, 'AVAILABLE', 3, 5);

    INSERT INTO RoomImages (imgUrl, roomID)
    VALUES
        ('https://example.com/mock/rooms/a101-1.jpg', 1),
        ('https://example.com/mock/rooms/a101-2.jpg', 1),
        ('https://example.com/mock/rooms/a102-1.jpg', 2),
        ('https://example.com/mock/rooms/a201-1.jpg', 3),
        ('https://example.com/mock/rooms/b101-1.jpg', 5),
        ('https://example.com/mock/rooms/b201-1.jpg', 7),
        ('https://example.com/mock/rooms/c101-1.jpg', 9),
        ('https://example.com/mock/rooms/v001-1.jpg', 13);

    INSERT INTO ZoneImgs (imgUrl, zoneID)
    VALUES
        ('https://example.com/mock/zones/garden-1.jpg', 1),
        ('https://example.com/mock/zones/garden-2.jpg', 1),
        ('https://example.com/mock/zones/ocean-1.jpg', 2),
        ('https://example.com/mock/zones/ocean-2.jpg', 2),
        ('https://example.com/mock/zones/family-1.jpg', 3);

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
        (bookingID, checkInTime, checkOutTime, checkInDate, checkOutDate, amountOfRoom, amountOfPeople,
         discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer,
         createdAt, accountID, voucherID)
    VALUES
        (1, '14:00', '12:00', '2026-11-01', '2026-11-04', 1, 2, 240000, 2160000, 0, 'CONFIRMED', 'Nguyễn Văn An', '0900000001', 'customer01@example.com', '2026-10-20T10:00:00', 1, 1),
        (2, '14:00', '12:00', '2026-11-10', '2026-11-12', 1, 2, 0, 3600000, 0, 'PENDING', 'Trần Thị Bình', '0900000002', 'customer02@example.com', '2026-10-21T10:00:00', 2, NULL),
        (3, '14:00', '12:00', '2026-12-01', '2026-12-05', 1, 4, 300000, 9700000, 0, 'CONFIRMED', 'Lê Quốc Cường', '0900000003', 'customer03@example.com', '2026-10-22T10:00:00', 3, 4),
        (4, '14:00', '12:00', '2026-08-01', '2026-08-03', 1, 2, 0, 3200000, 0, 'CANCELLED', 'Nguyễn Văn An', '0900000001', 'customer01@example.com', '2026-07-20T10:00:00', 1, NULL),
        (5, '14:00', '12:00', '2026-09-01', '2026-09-02', 1, 2, 0, 1800000, 0, 'CHECKED_OUT', 'Trần Thị Bình', '0900000002', 'customer02@example.com', '2026-08-20T10:00:00', 2, NULL);

    INSERT INTO BookingDetails (detailID, pricePerNight, numberOfNight, roomID, bookingID)
    VALUES
        (1, 800000, 3, 1, 1),
        (2, 1800000, 2, 5, 2),
        (3, 2500000, 4, 9, 3),
        (4, 3200000, 1, 7, 5),
        (5, 800000, 1, 2, 4);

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

    INSERT INTO Invoices (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, bookingID)
    VALUES
        ('BOOKING', 10, 2160000, 'MOCK_CARD', 'Hóa đơn đặt phòng mẫu', 'PAID', '2026-10-20T10:30:00', 1),
        ('BOOKING', 10, 3600000, 'BANK_TRANSFER', 'Đang chờ thanh toán', 'PENDING', '2026-10-21T10:30:00', 2),
        ('BOOKING', 10, 9700000, 'MOCK_MOMO', 'Hóa đơn booking gia đình', 'PAID', '2026-10-22T10:30:00', 3),
        ('BOOKING', 10, 3200000, 'MOCK_CARD', 'Hóa đơn đã thanh toán', 'PAID', '2026-08-20T10:30:00', 5);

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
