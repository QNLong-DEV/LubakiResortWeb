-- =====================================================================================
-- LubakiResort: Script bổ sung dữ liệu mẫu cho thống kê (Ngày / Tháng / Quý / Năm)
-- và cập nhật email khách hàng sang định dạng realistic trên domain test an toàn.
--
-- An toàn khi chạy lên database ĐÃ CÓ DỮ LIỆU (Docker hoặc Layerbase):
--   - Tự kiểm tra tồn tại qua userName / voucherCode / mốc dữ liệu 2025 để tránh chèn trùng.
--   - Dùng LAST_INSERT_ID() thay vì hardcode ID mới nên không xung đột với đơn đã tạo tay.
-- =====================================================================================

SET NAMES utf8mb4;

-- 1) Cập nhật email mẫu cho customer1..customer17 nếu vẫn đang là @example.com
UPDATE `Accounts` SET `email` = 'an.nguyen@lubaki-test.example' WHERE `userName` = 'customer1' AND `email` = 'customer1@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'an.nguyen@lubaki-test.example' WHERE `emailOfCustomer` = 'customer1@example.com';
UPDATE `Accounts` SET `email` = 'binh.tran@lubaki-test.example' WHERE `userName` = 'customer2' AND `email` = 'customer2@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'binh.tran@lubaki-test.example' WHERE `emailOfCustomer` = 'customer2@example.com';
UPDATE `Accounts` SET `email` = 'cuong.le@lubaki-test.example' WHERE `userName` = 'customer3' AND `email` = 'customer3@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'cuong.le@lubaki-test.example' WHERE `emailOfCustomer` = 'customer3@example.com';
UPDATE `Accounts` SET `email` = 'duyen.hoang@lubaki-test.example' WHERE `userName` = 'customer4' AND `email` = 'customer4@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'duyen.hoang@lubaki-test.example' WHERE `emailOfCustomer` = 'customer4@example.com';
UPDATE `Accounts` SET `email` = 'em.vu@lubaki-test.example' WHERE `userName` = 'customer5' AND `email` = 'customer5@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'em.vu@lubaki-test.example' WHERE `emailOfCustomer` = 'customer5@example.com';
UPDATE `Accounts` SET `email` = 'giang.bui@lubaki-test.example' WHERE `userName` = 'customer6' AND `email` = 'customer6@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'giang.bui@lubaki-test.example' WHERE `emailOfCustomer` = 'customer6@example.com';
UPDATE `Accounts` SET `email` = 'long.dang@lubaki-test.example' WHERE `userName` = 'customer7' AND `email` = 'customer7@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'long.dang@lubaki-test.example' WHERE `emailOfCustomer` = 'customer7@example.com';
UPDATE `Accounts` SET `email` = 'trang.ngo@lubaki-test.example' WHERE `userName` = 'customer8' AND `email` = 'customer8@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'trang.ngo@lubaki-test.example' WHERE `emailOfCustomer` = 'customer8@example.com';
UPDATE `Accounts` SET `email` = 'kiet.duong@lubaki-test.example' WHERE `userName` = 'customer9' AND `email` = 'customer9@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'kiet.duong@lubaki-test.example' WHERE `emailOfCustomer` = 'customer9@example.com';
UPDATE `Accounts` SET `email` = 'ngoc.ly@lubaki-test.example' WHERE `userName` = 'customer10' AND `email` = 'customer10@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'ngoc.ly@lubaki-test.example' WHERE `emailOfCustomer` = 'customer10@example.com';
UPDATE `Accounts` SET `email` = 'huy.phan@lubaki-test.example' WHERE `userName` = 'customer11' AND `email` = 'customer11@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'huy.phan@lubaki-test.example' WHERE `emailOfCustomer` = 'customer11@example.com';
UPDATE `Accounts` SET `email` = 'linh.trinh@lubaki-test.example' WHERE `userName` = 'customer12' AND `email` = 'customer12@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'linh.trinh@lubaki-test.example' WHERE `emailOfCustomer` = 'customer12@example.com';
UPDATE `Accounts` SET `email` = 'vinh.mai@lubaki-test.example' WHERE `userName` = 'customer13' AND `email` = 'customer13@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'vinh.mai@lubaki-test.example' WHERE `emailOfCustomer` = 'customer13@example.com';
UPDATE `Accounts` SET `email` = 'thao.to@lubaki-test.example' WHERE `userName` = 'customer14' AND `email` = 'customer14@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'thao.to@lubaki-test.example' WHERE `emailOfCustomer` = 'customer14@example.com';
UPDATE `Accounts` SET `email` = 'tam.ho@lubaki-test.example' WHERE `userName` = 'customer15' AND `email` = 'customer15@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'tam.ho@lubaki-test.example' WHERE `emailOfCustomer` = 'customer15@example.com';
UPDATE `Accounts` SET `email` = 'han.chau@lubaki-test.example' WHERE `userName` = 'customer16' AND `email` = 'customer16@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'han.chau@lubaki-test.example' WHERE `emailOfCustomer` = 'customer16@example.com';
UPDATE `Accounts` SET `email` = 'phuc.lam@lubaki-test.example' WHERE `userName` = 'customer17' AND `email` = 'customer17@example.com';
UPDATE `Bookings` SET `emailOfCustomer` = 'phuc.lam@lubaki-test.example' WHERE `emailOfCustomer` = 'customer17@example.com';

-- 2) Thêm khách hàng customer18..customer32 (bỏ qua nếu đã có)
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer18', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Phạm', 'Minh Quân', '0912345601', 'quan.pham@lubaki-test.example', '1988-04-12 00:00:00', 'MALE', '2025-01-05 09:15:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer19', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Nguyễn', 'Thị Mai', '0912345602', 'mai.nguyen@lubaki-test.example', '1993-08-21 00:00:00', 'FEMALE', '2025-02-10 10:30:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer20', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Trần', 'Hoàng Nam', '0987654303', 'nam.tran@lubaki-test.example', '1990-11-03 00:00:00', 'MALE', '2025-03-14 14:20:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer21', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Lê', 'Ngọc Ánh', '0987654304', 'anh.le@lubaki-test.example', '1995-01-19 00:00:00', 'FEMALE', '2025-04-02 08:45:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer22', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Võ', 'Thành Đạt', '0934567805', 'dat.vo@lubaki-test.example', '1986-07-28 00:00:00', 'MALE', '2025-05-18 16:10:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer23', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Đinh', 'Thùy Dung', '0934567806', 'dung.dinh@lubaki-test.example', '1997-09-14 00:00:00', 'FEMALE', '2025-06-22 11:05:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer24', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Bùi', 'Anh Tuấn', '0367891207', 'tuan.bui@lubaki-test.example', '1991-12-09 00:00:00', 'MALE', '2025-07-08 15:40:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer25', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Đoàn', 'Khánh Vy', '0367891208', 'vy.doan@lubaki-test.example', '1998-03-25 00:00:00', 'FEMALE', '2025-08-19 09:50:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer26', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Huỳnh', 'Gia Bảo', '0778912309', 'bao.huynh@lubaki-test.example', '1989-06-06 00:00:00', 'MALE', '2025-09-11 13:25:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer27', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Trương', 'Hồng Nhung', '0778912310', 'nhung.truong@lubaki-test.example', '1994-10-30 00:00:00', 'FEMALE', '2025-10-15 17:00:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer28', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Phan', 'Quốc Trung', '0865432111', 'trung.phan@lubaki-test.example', '1992-02-17 00:00:00', 'MALE', '2026-01-04 10:15:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer29', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Ngô', 'Thanh Huyền', '0865432112', 'huyen.ngo@lubaki-test.example', '1996-05-23 00:00:00', 'FEMALE', '2026-02-12 11:40:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer30', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Lý', 'Nhật Minh', '0908765413', 'minh.ly@lubaki-test.example', '1985-08-08 00:00:00', 'MALE', '2026-06-08 09:20:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer31', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'ACTIVE', 'Vũ', 'Lan Phương', '0908765414', 'phuong.vu@lubaki-test.example', '1999-11-11 00:00:00', 'FEMALE', '2026-09-20 14:55:00');
INSERT IGNORE INTO `Accounts` (userName, passWord, role, status, firstName, lastName, phone, email, dateBorn, gender, createdAt) VALUES ('customer32', '$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa', 'CUSTOMER', 'INACTIVE', 'Đặng', 'Hữu Phước', '0919876515', 'phuoc.dang@lubaki-test.example', '1993-04-01 00:00:00', 'MALE', '2026-10-25 16:30:00');

-- 3) Thêm voucher SUMMER25 nếu chưa có
INSERT IGNORE INTO `Vouchers` (voucherCode, discountPercent, maxDiscountValue, minValueOfBooking, startAt, endAt, usageLimit, usageCount, status, createdAt) VALUES ('SUMMER25', 15, 900000, 3000000, '2025-05-01 00:00:00', '2025-09-30 23:59:00', 50, 3, 'EXPIRED', '2025-04-20 08:00:00');

-- 4) Thủ tục tạm để chèn dữ liệu thống kê 2025-2026 một lần duy nhất (không trùng lặp nếu chạy lại)
DROP PROCEDURE IF EXISTS `sp_seed_lubaki_statistics_2025_2026`;
DELIMITER $$
CREATE PROCEDURE `sp_seed_lubaki_statistics_2025_2026`()
BEGIN
  DECLARE v_already_seeded INT DEFAULT 0;
  DECLARE v_booking_id INT;
  DECLARE v_detail_id INT;
  DECLARE v_inv_id INT;
  DECLARE v_fee_id INT;
  DECLARE v_acc_id INT;
  DECLARE v_mgr_id INT;
  DECLARE v_v1 INT DEFAULT NULL;
  DECLARE v_v3 INT DEFAULT NULL;
  DECLARE v_v6 INT DEFAULT NULL;

  SELECT COUNT(*) INTO v_already_seeded FROM `Bookings` WHERE `createdAt` < '2026-01-01 00:00:00';
  IF v_already_seeded = 0 THEN
    SELECT `accountID` INTO v_mgr_id FROM `Accounts` WHERE `role` = 'MANAGER' ORDER BY `accountID` ASC LIMIT 1;
    SELECT `voucherID` INTO v_v1 FROM `Vouchers` WHERE `voucherCode` = 'WELCOME10' LIMIT 1;
    SELECT `voucherID` INTO v_v3 FROM `Vouchers` WHERE `voucherCode` = 'AUTUMN20' LIMIT 1;
    SELECT `voucherID` INTO v_v6 FROM `Vouchers` WHERE `voucherCode` = 'SUMMER25' LIMIT 1;

    -- Booking mẫu #21 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer18' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 8750000, 0, 'CHECKED_OUT', 'Phạm Minh Quân', '0912345601', 'quan.pham@lubaki-test.example', '2025-01-08 10:15:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2025-01-14 00:00:00', '2025-01-17 00:00:00', 16, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Không gian yên tĩnh đầu năm, nhân viên phục vụ chu đáo.', '2025-01-17 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 1);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 9180000, 'BANK_TRANSFER', NULL, 'PAID', '2025-01-08 10:20:00', 'Vietcombank', '4102', 'PHẠM MINH QUÂN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Phạm Minh Quân', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-01-08 11:15:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 250000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-01-17 11:45:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (250000, 'Gọi minibar và cà phê sáng', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Gọi minibar và cà phê sáng - 250,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-01-17 11:45:00');
    -- Booking mẫu #22 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer19' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (2, 4, 0, 21450000, 0, 'CHECKED_OUT', 'Nguyễn Thị Mai', '0912345602', 'mai.nguyen@lubaki-test.example', '2025-01-20 14:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2025-01-25 00:00:00', '2025-01-28 00:00:00', 7, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng sạch sẽ, gia đình rất thích.', '2025-01-28 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 3, '14:00:00', '12:00:00', '2025-01-25 00:00:00', '2025-01-28 00:00:00', 31, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'View biển tầng 3 cực kỳ đẹp.', '2025-01-28 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1200000, v_booking_id, 8);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 23166000, 'CASH', NULL, 'PAID', '2025-01-20 14:35:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Nguyễn Thị Mai', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-01-20 15:30:00');
    -- Booking mẫu #23 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer20' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 15700000, 0, 'CHECKED_OUT', 'Trần Hoàng Nam', '0987654303', 'nam.tran@lubaki-test.example', '2025-02-05 09:20:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 3, '14:00:00', '12:00:00', '2025-02-12 00:00:00', '2025-02-15 00:00:00', 32, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Kỳ nghỉ Valentine lãng mạn và đáng nhớ.', '2025-02-15 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 16578000, 'VNPAY', NULL, 'PAID', '2025-02-05 09:25:00', 'Techcombank', '8821', 'TRẦN HOÀNG NAM', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Trần Hoàng Nam', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-02-05 10:20:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 350000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-02-15 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (350000, 'Làm vỡ ly rượu vang trong phòng', 3, v_booking_id, v_inv_id);
    SET v_fee_id = LAST_INSERT_ID();
    INSERT INTO `EvidenceImgs` (imgUrl, feeID) VALUES (CONCAT('https://example.com/mock/evidence/fee-', v_fee_id, '-1.jpg'), v_fee_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Làm vỡ ly rượu vang trong phòng - 350,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-02-15 11:30:00');
    -- Booking mẫu #24 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer21' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 0, 11730000, 0, 'CHECKED_OUT', 'Lê Ngọc Ánh', '0987654304', 'anh.le@lubaki-test.example', '2025-03-04 16:00:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3360000, 3, '14:00:00', '12:00:00', '2025-03-11 00:00:00', '2025-03-14 00:00:00', 27, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng VIP 3 giường rộng rãi cho nhóm bạn.', '2025-03-14 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (3, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 300000, v_booking_id, 19);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 12668400, 'BANK_TRANSFER', NULL, 'PAID', '2025-03-04 16:05:00', 'ACB', '3319', 'LÊ NGỌC ÁNH', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Lê Ngọc Ánh', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-03-04 17:00:00');
    -- Booking mẫu #25 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer22' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 5400000, 0, 'CANCELLED', 'Võ Thành Đạt', '0934567805', 'dat.vo@lubaki-test.example', '2025-03-18 11:00:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2025-03-21 00:00:00', '2025-03-23 00:00:00', 17, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 1);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5832000, 'BANK_TRANSFER', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2025-03-18 11:05:00', 'MB Bank', '5501', 'VÕ THÀNH ĐẠT', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Thay đổi lịch công tác đột xuất', NULL, '2025-03-20 09:15:00', 50, 2916000, 5832000, 2916000, 'REFUNDED', '2025-03-20 15:15:00', '2025-03-20 09:15:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Thay đổi lịch công tác đột xuất - giữ phí phạt 2,916,000đ', 'Phạm Thu Hà', 'SUCCESS', '2025-03-20 09:15:00');
    -- Booking mẫu #26 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer23' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 27720000, 0, 'CHECKED_OUT', 'Đinh Thùy Dung', '0934567806', 'dung.dinh@lubaki-test.example', '2025-04-06 13:10:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (7500000, 3, '14:00:00', '12:00:00', '2025-04-12 00:00:00', '2025-04-15 00:00:00', 41, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng President đẳng cấp, quản gia hỗ trợ rất nhanh.', '2025-04-15 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 900000, v_booking_id, 2);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1500000, v_booking_id, 26);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 29484000, 'VNPAY', NULL, 'PAID', '2025-04-06 13:15:00', 'Vietcombank', '7710', 'ĐINH THÙY DUNG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đinh Thùy Dung', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-04-06 14:10:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 420000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-04-15 11:50:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (420000, 'Phục vụ bữa khuya tại phòng', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Phục vụ bữa khuya tại phòng - 420,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-04-15 11:50:00');
    -- Booking mẫu #27 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer24' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 900000, 18460000, 0, 'CHECKED_OUT', 'Bùi Anh Tuấn', '0367891207', 'tuan.bui@lubaki-test.example', '2025-05-03 15:40:00', v_acc_id, v_v6);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3840000, 4, '14:00:00', '12:00:00', '2025-05-10 00:00:00', '2025-05-14 00:00:00', 22, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Lặn ngắm san hô rất vui, phòng đẹp.', '2025-05-14 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (4, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1300000, v_booking_id, 27);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 19936800, 'BANK_TRANSFER', NULL, 'PAID', '2025-05-03 15:45:00', 'BIDV', '6104', 'BÙI ANH TUẤN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Bùi Anh Tuấn', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-05-03 16:40:00');
    -- Booking mẫu #28 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer25' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 900000, 19650000, 0, 'CHECKED_OUT', 'Đoàn Khánh Vy', '0367891208', 'vy.doan@lubaki-test.example', '2025-06-08 10:25:00', v_acc_id, v_v6);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (5250000, 3, '14:00:00', '12:00:00', '2025-06-15 00:00:00', '2025-06-18 00:00:00', 38, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Tiệc BBQ bãi biển ngon, hơi đông khách vào cuối tuần.', '2025-06-18 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1200000, v_booking_id, 8);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 950000, v_booking_id, 28);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 20682000, 'CASH', NULL, 'PAID', '2025-06-08 10:30:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đoàn Khánh Vy', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-06-08 11:25:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 500000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-06-18 11:40:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (500000, 'Làm hỏng ấm siêu tốc trong phòng', 3, v_booking_id, v_inv_id);
    SET v_fee_id = LAST_INSERT_ID();
    INSERT INTO `EvidenceImgs` (imgUrl, feeID) VALUES (CONCAT('https://example.com/mock/evidence/fee-', v_fee_id, '-1.jpg'), v_fee_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Làm hỏng ấm siêu tốc trong phòng - 500,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-06-18 11:40:00');
    -- Booking mẫu #29 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer26' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 900000, 41200000, 0, 'CHECKED_OUT', 'Huỳnh Gia Bảo', '0778912309', 'bao.huynh@lubaki-test.example', '2025-07-02 18:10:00', v_acc_id, v_v6);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (12000000, 3, '14:00:00', '12:00:00', '2025-07-09 00:00:00', '2025-07-12 00:00:00', 43, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Trải nghiệm mùa hè tuyệt vời tại Lubaki.', '2025-07-12 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (3, 1500000, v_booking_id, 26);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 44496000, 'VNPAY', NULL, 'PAID', '2025-07-02 18:15:00', 'Techcombank', '1920', 'HUỲNH GIA BẢO', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Huỳnh Gia Bảo', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-07-02 19:10:00');
    -- Booking mẫu #30 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer27' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 3000000, 0, 'CANCELLED', 'Trương Hồng Nhung', '0778912310', 'nhung.truong@lubaki-test.example', '2025-07-19 08:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (1500000, 2, '14:00:00', '12:00:00', '2025-07-24 00:00:00', '2025-07-26 00:00:00', 3, v_booking_id);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 3240000, 'VNPAY', 'Khách không đến nhận phòng, thu 100% phí phạt', 'PAID', '2025-07-19 08:35:00', 'VPBank', '4490', 'TRƯƠNG HỒNG NHUNG', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Khách không đến nhận phòng (No-show)', NULL, '2025-07-24 19:00:00', 100, 3240000, 3240000, 0, 'NOT_REQUIRED', NULL, '2025-07-24 19:00:00', v_booking_id, v_mgr_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Ghi nhận không đến', CONCAT('Đơn #', v_booking_id), 'Khách không đến nhận phòng (No-show) - giữ phí phạt 3,240,000đ', 'Phạm Thu Hà', 'SUCCESS', '2025-07-24 19:00:00');
    -- Booking mẫu #31 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer18' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 12830000, 0, 'CHECKED_OUT', 'Phạm Minh Quân', '0912345601', 'quan.pham@lubaki-test.example', '2025-08-05 11:20:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 3, '14:00:00', '12:00:00', '2025-08-11 00:00:00', '2025-08-14 00:00:00', 34, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Mọi thứ đều chỉn chu từ đón sân bay đến lúc trả phòng.', '2025-08-14 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 700000, v_booking_id, 3);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 13554000, 'BANK_TRANSFER', NULL, 'PAID', '2025-08-05 11:25:00', 'Vietcombank', '4102', 'PHẠM MINH QUÂN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Phạm Minh Quân', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-08-05 12:20:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 280000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-08-14 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (280000, 'Sử dụng thêm minibar ngoài gói', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Sử dụng thêm minibar ngoài gói - 280,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-08-14 11:30:00');
    -- Booking mẫu #32 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer19' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 8700000, 0, 'CHECKED_OUT', 'Nguyễn Thị Mai', '0912345602', 'mai.nguyen@lubaki-test.example', '2025-09-07 14:00:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2025-09-14 00:00:00', '2025-09-17 00:00:00', 18, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Sân tennis đẹp, có đèn đánh buổi tối rất mát.', '2025-09-17 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 400000, v_booking_id, 16);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 9396000, 'CASH', NULL, 'PAID', '2025-09-07 14:05:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Nguyễn Thị Mai', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-09-07 15:00:00');
    -- Booking mẫu #33 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer20' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (2, 4, 0, 21120000, 0, 'CHECKED_OUT', 'Trần Hoàng Nam', '0987654303', 'nam.tran@lubaki-test.example', '2025-10-04 09:45:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2025-10-10 00:00:00', '2025-10-13 00:00:00', 8, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Dịch vụ câu mực đêm rất thú vị.', '2025-10-13 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3840000, 3, '14:00:00', '12:00:00', '2025-10-10 00:00:00', '2025-10-13 00:00:00', 23, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng đôi VIP thoải mái.', '2025-10-13 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 800000, v_booking_id, 29);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 250000, v_booking_id, 10);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 22485600, 'VNPAY', NULL, 'PAID', '2025-10-04 09:50:00', 'Techcombank', '8821', 'TRẦN HOÀNG NAM', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Trần Hoàng Nam', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-10-04 10:45:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 300000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-10-13 11:20:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (300000, 'Giặt ủi nhanh theo yêu cầu', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Giặt ủi nhanh theo yêu cầu - 300,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-10-13 11:20:00');
    -- Booking mẫu #34 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer21' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 0, 17250000, 0, 'CHECKED_OUT', 'Lê Ngọc Ánh', '0987654304', 'anh.le@lubaki-test.example', '2025-11-02 16:20:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (5250000, 3, '14:00:00', '12:00:00', '2025-11-09 00:00:00', '2025-11-12 00:00:00', 39, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Bồn ngâm thảo dược giúp thư giãn sau chuyến bay.', '2025-11-12 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 450000, v_booking_id, 4);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 18630000, 'BANK_TRANSFER', NULL, 'PAID', '2025-11-02 16:25:00', 'ACB', '3319', 'LÊ NGỌC ÁNH', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Lê Ngọc Ánh', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-11-02 17:20:00');
    -- Booking mẫu #35 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer23' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 5500000, 0, 'CANCELLED', 'Đinh Thùy Dung', '0934567806', 'dung.dinh@lubaki-test.example', '2025-11-18 10:15:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2025-11-22 00:00:00', '2025-11-24 00:00:00', 19, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5940000, 'CASH', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2025-11-18 10:20:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Hủy sát giờ nhận phòng do kẹt chuyến bay', NULL, '2025-11-21 15:00:00', 50, 2970000, 5940000, 2970000, 'REFUNDED', '2025-11-21 21:00:00', '2025-11-21 15:00:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Hủy sát giờ nhận phòng do kẹt chuyến bay - giữ phí phạt 2,970,000đ', 'Phạm Thu Hà', 'SUCCESS', '2025-11-21 15:00:00');
    -- Booking mẫu #36 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer22' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 18850000, 0, 'CHECKED_OUT', 'Võ Thành Đạt', '0934567805', 'dat.vo@lubaki-test.example', '2025-11-28 09:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (7500000, 2, '14:00:00', '12:00:00', '2025-12-01 00:00:00', '2025-12-03 00:00:00', 42, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng President yên tĩnh, view biển ban đêm tuyệt đẹp.', '2025-12-03 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 900000, v_booking_id, 2);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 19872000, 'VNPAY', NULL, 'PAID', '2025-11-28 09:35:00', 'MB Bank', '5501', 'VÕ THÀNH ĐẠT', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Võ Thành Đạt', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-11-28 10:30:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 450000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-12-03 13:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (450000, 'Phụ thu trả phòng trễ 2 giờ', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Phụ thu trả phòng trễ 2 giờ - 450,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-12-03 13:30:00');
    -- Booking mẫu #37 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer24' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 0, 21700000, 0, 'CHECKED_OUT', 'Bùi Anh Tuấn', '0367891207', 'tuan.bui@lubaki-test.example', '2025-12-10 14:50:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (6000000, 3, '14:00:00', '12:00:00', '2025-12-16 00:00:00', '2025-12-19 00:00:00', 36, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Lớp nấu ăn món Việt rất hấp dẫn.', '2025-12-19 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1200000, v_booking_id, 8);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 650000, v_booking_id, 30);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 23436000, 'BANK_TRANSFER', NULL, 'PAID', '2025-12-10 14:55:00', 'BIDV', '6104', 'BÙI ANH TUẤN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Bùi Anh Tuấn', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-12-10 15:50:00');
    -- Booking mẫu #38 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer25' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 0, 47200000, 0, 'CHECKED_OUT', 'Đoàn Khánh Vy', '0367891208', 'vy.doan@lubaki-test.example', '2025-12-20 11:10:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (10500000, 4, '14:00:00', '12:00:00', '2025-12-26 00:00:00', '2025-12-30 00:00:00', 45, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Đón năm mới sớm tại resort quá tuyệt vời!', '2025-12-30 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1500000, v_booking_id, 26);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 50328000, 'VNPAY', NULL, 'PAID', '2025-12-20 11:15:00', 'Vietcombank', '2214', 'ĐOÀN KHÁNH VY', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đoàn Khánh Vy', 'Huỳnh Ngọc Lan', 'SUCCESS', '2025-12-20 12:10:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 600000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2025-12-30 11:45:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (600000, 'Làm bẩn rèm cửa sổ phòng khách', 3, v_booking_id, v_inv_id);
    SET v_fee_id = LAST_INSERT_ID();
    INSERT INTO `EvidenceImgs` (imgUrl, feeID) VALUES (CONCAT('https://example.com/mock/evidence/fee-', v_fee_id, '-1.jpg'), v_fee_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Làm bẩn rèm cửa sổ phòng khách - 600,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2025-12-30 11:45:00');
    -- Booking mẫu #39 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer28' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 500000, 8240000, 0, 'CHECKED_OUT', 'Phan Quốc Trung', '0865432111', 'trung.phan@lubaki-test.example', '2026-01-05 10:00:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2026-01-09 00:00:00', '2026-01-12 00:00:00', 16, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Đầu năm nghỉ dưỡng thoải mái, áp dụng mã WELCOME10 tiện lợi.', '2026-01-12 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 1);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 8640000, 'VNPAY', NULL, 'PAID', '2026-01-05 10:05:00', 'Techcombank', '9012', 'PHAN QUỐC TRUNG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Phan Quốc Trung', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-01-05 11:00:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 240000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-01-12 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (240000, 'Sử dụng thêm đồ uống minibar', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Sử dụng thêm đồ uống minibar - 240,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-01-12 11:30:00');
    -- Booking mẫu #40 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer26' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 0, 20500000, 0, 'CHECKED_OUT', 'Huỳnh Gia Bảo', '0778912309', 'bao.huynh@lubaki-test.example', '2026-01-16 15:20:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (6000000, 3, '14:00:00', '12:00:00', '2026-01-22 00:00:00', '2026-01-25 00:00:00', 35, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Gia đình đi Vinwonders rất vui, xe đưa đón đúng giờ.', '2026-01-25 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 950000, v_booking_id, 28);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 22140000, 'BANK_TRANSFER', NULL, 'PAID', '2026-01-16 15:25:00', 'Vietcombank', '3341', 'HUỲNH GIA BẢO', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Huỳnh Gia Bảo', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-01-16 16:20:00');
    -- Booking mẫu #41 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer29' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 500000, 26100000, 0, 'CHECKED_OUT', 'Ngô Thanh Huyền', '0865432112', 'huyen.ngo@lubaki-test.example', '2026-02-01 09:40:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (7500000, 3, '14:00:00', '12:00:00', '2026-02-05 00:00:00', '2026-02-08 00:00:00', 41, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Dịch vụ đẳng cấp 5 sao.', '2026-02-08 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 28188000, 'VNPAY', NULL, 'PAID', '2026-02-01 09:45:00', 'ACB', '7120', 'NGÔ THANH HUYỀN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Ngô Thanh Huyền', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-02-01 10:40:00');
    -- Booking mẫu #42 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer27' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 3600000, 0, 'CANCELLED', 'Trương Hồng Nhung', '0778912310', 'nhung.truong@lubaki-test.example', '2026-02-10 11:15:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (1500000, 2, '14:00:00', '12:00:00', '2026-02-15 00:00:00', '2026-02-17 00:00:00', 4, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 1);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 3888000, 'BANK_TRANSFER', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2026-02-10 11:20:00', 'MB Bank', '1189', 'TRƯƠNG HỒNG NHUNG', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Thay đổi lịch trình cá nhân cận ngày', NULL, '2026-02-14 10:00:00', 50, 1944000, 3888000, 1944000, 'REFUNDED', '2026-02-14 16:00:00', '2026-02-14 10:00:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Thay đổi lịch trình cá nhân cận ngày - giữ phí phạt 1,944,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-02-14 10:00:00');
    -- Booking mẫu #43 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer6' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 0, 12030000, 0, 'CHECKED_OUT', 'Bùi Thanh Giang', '0900000006', 'giang.bui@lubaki-test.example', '2026-02-14 14:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3360000, 3, '14:00:00', '12:00:00', '2026-02-18 00:00:00', '2026-02-21 00:00:00', 28, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng đẹp, nhân viên nhiệt tình.', '2026-02-21 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (3, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 300000, v_booking_id, 19);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 12668400, 'CASH', NULL, 'PAID', '2026-02-14 14:35:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Bùi Thanh Giang', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-02-14 15:30:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 300000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-02-21 11:20:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (300000, 'Phục vụ ăn sáng tại phòng', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Phục vụ ăn sáng tại phòng - 300,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-02-21 11:20:00');
    -- Booking mẫu #44 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer7' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 500000, 14170000, 0, 'CHECKED_OUT', 'Đặng Hải Long', '0900000007', 'long.dang@lubaki-test.example', '2026-03-02 08:50:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3840000, 3, '14:00:00', '12:00:00', '2026-03-07 00:00:00', '2026-03-10 00:00:00', 24, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Tour 4 đảo tuyệt vời, phòng VIP rất thoáng.', '2026-03-10 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1500000, v_booking_id, 26);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 150000, v_booking_id, 11);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 15303600, 'VNPAY', NULL, 'PAID', '2026-03-02 08:55:00', 'Vietcombank', '5560', 'ĐẶNG HẢI LONG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đặng Hải Long', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-03-02 09:50:00');
    -- Booking mẫu #45 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer8' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 12950000, 0, 'CHECKED_OUT', 'Ngô Thu Trang', '0900000008', 'trang.ngo@lubaki-test.example', '2026-03-18 16:45:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 3, '14:00:00', '12:00:00', '2026-03-23 00:00:00', '2026-03-26 00:00:00', 34, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Lớp Yoga hướng biển buổi sáng rất thư giãn.', '2026-03-26 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 900000, v_booking_id, 2);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 200000, v_booking_id, 20);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 13554000, 'BANK_TRANSFER', NULL, 'PAID', '2026-03-18 16:50:00', 'BIDV', '8201', 'NGÔ THU TRANG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Ngô Thu Trang', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-03-18 17:45:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 400000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-03-26 11:40:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (400000, 'Làm trầy bàn gỗ trang điểm', 3, v_booking_id, v_inv_id);
    SET v_fee_id = LAST_INSERT_ID();
    INSERT INTO `EvidenceImgs` (imgUrl, feeID) VALUES (CONCAT('https://example.com/mock/evidence/fee-', v_fee_id, '-1.jpg'), v_fee_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Làm trầy bàn gỗ trang điểm - 400,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-03-26 11:40:00');
    -- Booking mẫu #46 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer9' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 500000, 23950000, 0, 'CHECKED_OUT', 'Dương Tuấn Kiệt', '0900000009', 'kiet.duong@lubaki-test.example', '2026-04-09 13:20:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (5250000, 4, '14:00:00', '12:00:00', '2026-04-14 00:00:00', '2026-04-18 00:00:00', 38, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Tháng 4 thời tiết đẹp, resort rất sạch sẽ.', '2026-04-18 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1200000, v_booking_id, 8);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 700000, v_booking_id, 17);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 25488000, 'VNPAY', NULL, 'PAID', '2026-04-09 13:25:00', 'Techcombank', '3045', 'DƯƠNG TUẤN KIỆT', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Dương Tuấn Kiệt', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-04-09 14:20:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 350000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-04-18 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (350000, 'Đặt thêm giường phụ cho trẻ em', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Đặt thêm giường phụ cho trẻ em - 350,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-04-18 11:30:00');
    -- Booking mẫu #47 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer18' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 5500000, 0, 'CANCELLED', 'Phạm Minh Quân', '0912345601', 'quan.pham@lubaki-test.example', '2026-06-10 10:00:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2026-06-16 00:00:00', '2026-06-18 00:00:00', 18, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5940000, 'VNPAY', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2026-06-10 10:05:00', 'Vietcombank', '4102', 'PHẠM MINH QUÂN', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Khách hủy gấp trước 1 ngày', NULL, '2026-06-15 14:20:00', 50, 2970000, 5940000, 2970000, 'REFUNDED', '2026-06-15 20:20:00', '2026-06-15 14:20:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Khách hủy gấp trước 1 ngày - giữ phí phạt 2,970,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-06-15 14:20:00');
    -- Booking mẫu #48 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer19' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 7500000, 0, 'CANCELLED', 'Nguyễn Thị Mai', '0912345602', 'mai.nguyen@lubaki-test.example', '2026-08-18 09:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 2, '14:00:00', '12:00:00', '2026-08-22 00:00:00', '2026-08-24 00:00:00', 31, v_booking_id);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 8100000, 'BANK_TRANSFER', 'Khách không đến nhận phòng, thu 100% phí phạt', 'PAID', '2026-08-18 09:35:00', 'ACB', '6632', 'NGUYỄN THỊ MAI', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Khách không đến nhận phòng (No-show)', NULL, '2026-08-22 18:00:00', 100, 8100000, 8100000, 0, 'NOT_REQUIRED', NULL, '2026-08-22 18:00:00', v_booking_id, v_mgr_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Ghi nhận không đến', CONCAT('Đơn #', v_booking_id), 'Khách không đến nhận phòng (No-show) - giữ phí phạt 8,100,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-08-22 18:00:00');
    -- Booking mẫu #49 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer20' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 1500000, 38100000, 0, 'CHECKED_OUT', 'Trần Hoàng Nam', '0987654303', 'nam.tran@lubaki-test.example', '2026-10-28 11:00:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (12000000, 3, '14:00:00', '12:00:00', '2026-11-01 00:00:00', '2026-11-04 00:00:00', 43, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Trải nghiệm phòng President đôi quá tuyệt!', '2026-11-04 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 40608000, 'VNPAY', NULL, 'PAID', '2026-10-28 11:05:00', 'Techcombank', '8821', 'TRẦN HOÀNG NAM', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Trần Hoàng Nam', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-10-28 12:00:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 500000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-11-04 11:15:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (500000, 'Phụ thu nhận phòng sớm 4 giờ', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Phụ thu nhận phòng sớm 4 giờ - 500,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-11-04 11:15:00');
    -- Booking mẫu #50 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer21' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 6700000, 0, 'CHECKED_OUT', 'Lê Ngọc Ánh', '0987654304', 'anh.le@lubaki-test.example', '2026-11-03 14:15:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2026-11-07 00:00:00', '2026-11-09 00:00:00', 16, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Spa massage rất dễ chịu.', '2026-11-09 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 600000, v_booking_id, 1);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 7236000, 'CASH', NULL, 'PAID', '2026-11-03 14:20:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Lê Ngọc Ánh', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-03 15:15:00');
    -- Booking mẫu #51 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer22' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 3600000, 0, 'CANCELLED', 'Võ Thành Đạt', '0934567805', 'dat.vo@lubaki-test.example', '2026-11-08 09:45:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (1500000, 2, '14:00:00', '12:00:00', '2026-11-13 00:00:00', '2026-11-15 00:00:00', 5, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 300000, v_booking_id, 19);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 3888000, 'VNPAY', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2026-11-08 09:50:00', 'MB Bank', '5501', 'VÕ THÀNH ĐẠT', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Gia đình có việc bận đột xuất', NULL, '2026-11-12 11:00:00', 50, 1944000, 3888000, 1944000, 'REFUNDED', '2026-11-12 17:00:00', '2026-11-12 11:00:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Gia đình có việc bận đột xuất - giữ phí phạt 1,944,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-11-12 11:00:00');
    -- Booking mẫu #52 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer23' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 1500000, 12280000, 0, 'CHECKED_OUT', 'Đinh Thùy Dung', '0934567806', 'dung.dinh@lubaki-test.example', '2026-11-10 16:20:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3360000, 3, '14:00:00', '12:00:00', '2026-11-15 00:00:00', '2026-11-18 00:00:00', 27, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng 3 giường rộng rãi, view hồ bơi đẹp.', '2026-11-18 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1500000, v_booking_id, 26);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 250000, v_booking_id, 10);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 12776400, 'BANK_TRANSFER', NULL, 'PAID', '2026-11-10 16:25:00', 'Vietcombank', '9941', 'ĐINH THÙY DUNG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đinh Thùy Dung', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-10 17:20:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 450000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-11-18 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (450000, 'Làm hỏng đèn ngủ đầu giường', 3, v_booking_id, v_inv_id);
    SET v_fee_id = LAST_INSERT_ID();
    INSERT INTO `EvidenceImgs` (imgUrl, feeID) VALUES (CONCAT('https://example.com/mock/evidence/fee-', v_fee_id, '-1.jpg'), v_fee_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Làm hỏng đèn ngủ đầu giường - 450,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-11-18 11:30:00');
    -- Booking mẫu #53 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer24' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 3700000, 0, 'CHECKED_OUT', 'Bùi Anh Tuấn', '0367891207', 'tuan.bui@lubaki-test.example', '2026-11-12 10:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (1500000, 2, '14:00:00', '12:00:00', '2026-11-18 00:00:00', '2026-11-20 00:00:00', 1, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng Standard gọn gàng, giá hợp lý.', '2026-11-20 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 3996000, 'CASH', NULL, 'PAID', '2026-11-12 10:35:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Bùi Anh Tuấn', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-12 11:30:00');
    -- Booking mẫu #54 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer25' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 500000, 8200000, 0, 'CHECKED_OUT', 'Đoàn Khánh Vy', '0367891208', 'vy.doan@lubaki-test.example', '2026-11-14 13:45:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2026-11-18 00:00:00', '2026-11-21 00:00:00', 17, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Dịch vụ đưa đón sân bay chu đáo.', '2026-11-21 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 900000, v_booking_id, 2);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 8856000, 'VNPAY', NULL, 'PAID', '2026-11-14 13:50:00', 'ACB', '4018', 'ĐOÀN KHÁNH VY', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đoàn Khánh Vy', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-14 14:45:00');
    -- Booking mẫu #55 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer26' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 1500000, 21820000, 0, 'CHECKED_OUT', 'Huỳnh Gia Bảo', '0778912309', 'bao.huynh@lubaki-test.example', '2026-11-15 15:10:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (6000000, 3, '14:00:00', '12:00:00', '2026-11-19 00:00:00', '2026-11-22 00:00:00', 35, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng Luxury sang trọng, bữa tối BBQ rất ngon.', '2026-11-22 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1200000, v_booking_id, 8);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1300000, v_booking_id, 27);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 23220000, 'BANK_TRANSFER', NULL, 'PAID', '2026-11-15 15:15:00', 'BIDV', '7720', 'HUỲNH GIA BẢO', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Huỳnh Gia Bảo', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-15 16:10:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 320000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-11-22 11:40:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (320000, 'Sử dụng thêm minibar ngoài gói', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Sử dụng thêm minibar ngoài gói - 320,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-11-22 11:40:00');
    -- Booking mẫu #56 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer27' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 3520000, 0, 'CHECKED_OUT', 'Trương Hồng Nhung', '0778912310', 'nhung.truong@lubaki-test.example', '2026-11-17 09:00:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (1500000, 2, '14:00:00', '12:00:00', '2026-11-21 00:00:00', '2026-11-23 00:00:00', 3, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Bãi biển riêng sạch đẹp.', '2026-11-23 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 60000, v_booking_id, 14);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 200000, v_booking_id, 20);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 3801600, 'CASH', NULL, 'PAID', '2026-11-17 09:05:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Trương Hồng Nhung', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-17 10:00:00');
    -- Booking mẫu #57 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer28' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 19100000, 0, 'CHECKED_OUT', 'Phan Quốc Trung', '0865432111', 'trung.phan@lubaki-test.example', '2026-11-18 11:25:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (7500000, 2, '14:00:00', '12:00:00', '2026-11-22 00:00:00', '2026-11-24 00:00:00', 42, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng President xứng đáng từng đồng.', '2026-11-24 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 20628000, 'VNPAY', NULL, 'PAID', '2026-11-18 11:30:00', 'Techcombank', '9012', 'PHAN QUỐC TRUNG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Phan Quốc Trung', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-18 12:25:00');
    -- Booking mẫu #58 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer29' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 5400000, 0, 'CANCELLED', 'Ngô Thanh Huyền', '0865432112', 'huyen.ngo@lubaki-test.example', '2026-11-20 14:15:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2026-11-25 00:00:00', '2026-11-27 00:00:00', 18, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 1);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5832000, 'VNPAY', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2026-11-20 14:20:00', 'ACB', '7120', 'NGÔ THANH HUYỀN', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Hủy phòng trước 1 ngày do trễ chuyến bay', NULL, '2026-11-24 16:00:00', 50, 2916000, 5832000, 2916000, 'REFUNDED', '2026-11-24 22:00:00', '2026-11-24 16:00:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Hủy phòng trước 1 ngày do trễ chuyến bay - giữ phí phạt 2,916,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-11-24 16:00:00');
    -- Booking mẫu #59 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer30' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 500000, 9590000, 0, 'CHECKED_OUT', 'Lý Nhật Minh', '0908765413', 'minh.ly@lubaki-test.example', '2026-11-19 17:00:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3840000, 2, '14:00:00', '12:00:00', '2026-11-23 00:00:00', '2026-11-25 00:00:00', 22, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Rất hài lòng với chất lượng phòng VIP.', '2026-11-25 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 950000, v_booking_id, 28);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 250000, v_booking_id, 12);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 10076400, 'BANK_TRANSFER', NULL, 'PAID', '2026-11-19 17:05:00', 'Vietcombank', '3105', 'LÝ NHẬT MINH', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Lý Nhật Minh', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-19 18:00:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 260000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-11-25 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (260000, 'Đặt thêm xe điện nội khu nhiều lượt', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Đặt thêm xe điện nội khu nhiều lượt - 260,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-11-25 11:30:00');
    -- Booking mẫu #60 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer31' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 0, 5450000, 0, 'CHECKED_OUT', 'Vũ Lan Phương', '0908765414', 'phuong.vu@lubaki-test.example', '2026-11-21 10:40:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2100000, 2, '14:00:00', '12:00:00', '2026-11-24 00:00:00', '2026-11-26 00:00:00', 12, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng 3 giường thoải mái cho gia đình nhỏ.', '2026-11-26 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (3, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 200000, v_booking_id, 23);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5886000, 'CASH', NULL, 'PAID', '2026-11-21 10:45:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Vũ Lan Phương', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-21 11:40:00');
    -- Booking mẫu #61 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer6' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 8800000, 0, 'CHECKED_OUT', 'Bùi Thanh Giang', '0900000006', 'giang.bui@lubaki-test.example', '2026-11-22 09:20:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 2, '14:00:00', '12:00:00', '2026-11-25 00:00:00', '2026-11-27 00:00:00', 31, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Check-in nhanh, phòng hướng biển rất thoáng.', '2026-11-27 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 700000, v_booking_id, 3);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 9504000, 'VNPAY', NULL, 'PAID', '2026-11-22 09:25:00', 'Vietcombank', '5560', 'BÙI THANH GIANG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Bùi Thanh Giang', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-22 10:20:00');
    -- Booking mẫu #62 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer7' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (2, 4, 1500000, 21620000, 0, 'CHECKED_OUT', 'Đặng Hải Long', '0900000007', 'long.dang@lubaki-test.example', '2026-11-23 14:10:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3840000, 3, '14:00:00', '12:00:00', '2026-11-25 00:00:00', '2026-11-28 00:00:00', 25, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Cả nhóm bạn có kỳ nghỉ đáng nhớ.', '2026-11-28 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 3, '14:00:00', '12:00:00', '2026-11-25 00:00:00', '2026-11-28 00:00:00', 8, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng đôi rộng rãi.', '2026-11-28 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1500000, v_booking_id, 26);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (4, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 23349600, 'BANK_TRANSFER', NULL, 'PAID', '2026-11-23 14:15:00', 'BIDV', '8201', 'ĐẶNG HẢI LONG', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Đặng Hải Long', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-23 15:10:00');
    -- Booking mẫu #63 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer8' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 9000000, 0, 'CHECKED_OUT', 'Ngô Thu Trang', '0900000008', 'trang.ngo@lubaki-test.example', '2026-11-24 11:30:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 2, '14:00:00', '12:00:00', '2026-11-27 00:00:00', '2026-11-29 00:00:00', 32, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Rất thích liệu trình ngâm thảo dược.', '2026-11-29 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 450000, v_booking_id, 4);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 250000, v_booking_id, 10);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 9342000, 'CASH', NULL, 'PAID', '2026-11-24 11:35:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Ngô Thu Trang', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-24 12:30:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 350000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-11-29 11:45:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (350000, 'Phụ thu minibar & nước ép', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Phụ thu minibar & nước ép - 350,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-11-29 11:45:00');
    -- Booking mẫu #64 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer9' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 1500000, 34100000, 0, 'CHECKED_OUT', 'Dương Tuấn Kiệt', '0900000009', 'kiet.duong@lubaki-test.example', '2026-11-25 16:00:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (10500000, 3, '14:00:00', '12:00:00', '2026-11-27 00:00:00', '2026-11-30 00:00:00', 45, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Dịch vụ President 5 sao xuất sắc!', '2026-11-30 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 36828000, 'VNPAY', NULL, 'PAID', '2026-11-25 16:05:00', 'Techcombank', '3045', 'DƯƠNG TUẤN KIỆT', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Dương Tuấn Kiệt', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-25 17:00:00');
    -- Booking mẫu #65 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer18' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 500000, 5400000, 0, 'CHECKED_OUT', 'Phạm Minh Quân', '0912345601', 'quan.pham@lubaki-test.example', '2026-11-26 10:15:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2026-11-29 00:00:00', '2026-12-01 00:00:00', 20, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Phòng VIP tầng 2 view hồ bơi rất đẹp.', '2026-12-01 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 400000, v_booking_id, 16);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5832000, 'BANK_TRANSFER', NULL, 'PAID', '2026-11-26 10:20:00', 'Vietcombank', '4102', 'PHẠM MINH QUÂN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Phạm Minh Quân', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-26 11:15:00');
    -- Booking mẫu #66 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer19' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 3600000, 0, 'CANCELLED', 'Nguyễn Thị Mai', '0912345602', 'mai.nguyen@lubaki-test.example', '2026-11-27 13:20:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (1500000, 2, '14:00:00', '12:00:00', '2026-12-02 00:00:00', '2026-12-04 00:00:00', 5, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 1);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 3888000, 'VNPAY', 'Khách hủy đơn (50% phí phạt)', 'REFUNDED', '2026-11-27 13:25:00', 'ACB', '6632', 'NGUYỄN THỊ MAI', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Khách báo hủy sát ngày nhận phòng', NULL, '2026-12-01 10:30:00', 50, 1944000, 3888000, 1944000, 'REFUNDED', '2026-12-01 16:30:00', '2026-12-01 10:30:00', v_booking_id, v_acc_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Hủy đặt phòng', CONCAT('Đơn #', v_booking_id), 'Khách báo hủy sát ngày nhận phòng - giữ phí phạt 1,944,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-12-01 10:30:00');
    -- Booking mẫu #67 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer20' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 4, 1500000, 21900000, 0, 'CHECKED_OUT', 'Trần Hoàng Nam', '0987654303', 'nam.tran@lubaki-test.example', '2026-11-27 15:40:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (6000000, 3, '14:00:00', '12:00:00', '2026-11-29 00:00:00', '2026-12-02 00:00:00', 36, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng Luxury đôi rộng và rất sạch, đồ ăn biển tươi ngon.', '2026-12-02 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1200000, v_booking_id, 8);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 1300000, v_booking_id, 27);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 23220000, 'VNPAY', NULL, 'PAID', '2026-11-27 15:45:00', 'Techcombank', '8821', 'TRẦN HOÀNG NAM', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Trần Hoàng Nam', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-27 16:40:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 400000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-12-02 14:00:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (400000, 'Phụ thu trả phòng trễ 2 giờ', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Phụ thu trả phòng trễ 2 giờ - 400,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-12-02 14:00:00');
    -- Booking mẫu #68 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer21' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (2, 4, 1500000, 34330000, 0, 'CHECKED_OUT', 'Lê Ngọc Ánh', '0987654304', 'anh.le@lubaki-test.example', '2026-11-29 10:00:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (12000000, 2, '14:00:00', '12:00:00', '2026-12-01 00:00:00', '2026-12-03 00:00:00', 44, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng President đẳng cấp, cả gia đình rất hài lòng.', '2026-12-03 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3840000, 2, '14:00:00', '12:00:00', '2026-12-01 00:00:00', '2026-12-03 00:00:00', 23, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (5, 'Phòng VIP gọn gàng, tiện nghi đầy đủ.', '2026-12-03 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 1600000, v_booking_id, 5);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (4, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 36482400, 'VNPAY', NULL, 'PAID', '2026-11-29 10:05:00', 'ACB', '3319', 'LÊ NGỌC ÁNH', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Lê Ngọc Ánh', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-29 11:00:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 550000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-12-03 11:30:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (550000, 'Làm vỡ bình hoa trang trí phòng khách', 3, v_booking_id, v_inv_id);
    SET v_fee_id = LAST_INSERT_ID();
    INSERT INTO `EvidenceImgs` (imgUrl, feeID) VALUES (CONCAT('https://example.com/mock/evidence/fee-', v_fee_id, '-1.jpg'), v_fee_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Làm vỡ bình hoa trang trí phòng khách - 550,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-12-03 11:30:00');
    -- Booking mẫu #69 (CHECKED_OUT)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer22' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 3, 500000, 6400000, 0, 'CHECKED_OUT', 'Võ Thành Đạt', '0934567805', 'dat.vo@lubaki-test.example', '2026-11-30 14:20:00', v_acc_id, v_v1);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2100000, 2, '14:00:00', '12:00:00', '2026-12-01 00:00:00', '2026-12-03 00:00:00', 13, v_booking_id);
    SET v_detail_id = LAST_INSERT_ID();
    INSERT INTO `Reviews` (rating, comment, createAt, accountID, bookingDetailID) VALUES (4, 'Trải nghiệm chèo SUP và phòng Standard rất tốt.', '2026-12-03 16:30:00', v_acc_id, v_detail_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 950000, v_booking_id, 28);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 300000, v_booking_id, 19);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 6696000, 'CASH', NULL, 'PAID', '2026-11-30 14:25:00', NULL, NULL, NULL, v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Võ Thành Đạt', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-11-30 15:20:00');
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('EXTRA_FEE', 0, 200000, 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID', '2026-12-03 11:40:00', NULL, NULL, NULL, v_booking_id);
    SET v_inv_id = LAST_INSERT_ID();
    INSERT INTO `ExtraFees` (amountOfFee, note, typeOfFeeID, bookingID, invoiceID) VALUES (200000, 'Sử dụng thêm minibar trong phòng', 2, v_booking_id, v_inv_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Thêm phí phát sinh', CONCAT('Đơn #', v_booking_id), 'Sử dụng thêm minibar trong phòng - 200,000đ', 'Đỗ Minh Khoa', 'SUCCESS', '2026-12-03 11:40:00');
    -- Booking mẫu #70 (CANCELLED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer23' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 0, 5500000, 0, 'CANCELLED', 'Đinh Thùy Dung', '0934567806', 'dung.dinh@lubaki-test.example', '2026-11-30 18:00:00', v_acc_id, NULL);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (2400000, 2, '14:00:00', '12:00:00', '2026-12-03 00:00:00', '2026-12-05 00:00:00', 19, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (2, 350000, v_booking_id, 6);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 5940000, 'BANK_TRANSFER', 'Khách không đến nhận phòng, thu 100% phí phạt', 'PAID', '2026-11-30 18:05:00', 'Vietcombank', '9941', 'ĐINH THÙY DUNG', v_booking_id);
    INSERT INTO `BookingCancellations` (reason, note, cancelledAt, penaltyPercent, penaltyAmount, paidAmount, refundAmount, refundStatus, refundedAt, emailSentAt, bookingID, cancelledBy) VALUES ('Khách không đến nhận phòng (No-show)', NULL, '2026-12-03 17:30:00', 100, 5940000, 5940000, 0, 'NOT_REQUIRED', NULL, '2026-12-03 17:30:00', v_booking_id, v_mgr_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Ghi nhận không đến', CONCAT('Đơn #', v_booking_id), 'Khách không đến nhận phòng (No-show) - giữ phí phạt 5,940,000đ', 'Phạm Thu Hà', 'SUCCESS', '2026-12-03 17:30:00');
    -- Booking mẫu #71 (CONFIRMED)
    SELECT `accountID` INTO v_acc_id FROM `Accounts` WHERE `userName` = 'customer24' LIMIT 1;
    INSERT INTO `Bookings` (amountOfRoom, amountOfPeople, discountAmount, totalOfBooking, isModified, status, nameOfCustomer, phoneOfCustomer, emailOfCustomer, createdAt, accountID, voucherID) VALUES (1, 2, 1500000, 12850000, 0, 'CONFIRMED', 'Bùi Anh Tuấn', '0367891207', 'tuan.bui@lubaki-test.example', '2026-12-03 09:15:00', v_acc_id, v_v3);
    SET v_booking_id = LAST_INSERT_ID();
    INSERT INTO `BookingDetails` (pricePerNight, numberOfNight, checkInTime, checkOutTime, checkInDate, checkOutDate, roomID, bookingID) VALUES (3750000, 3, '14:00:00', '12:00:00', '2026-12-10 00:00:00', '2026-12-13 00:00:00', 34, v_booking_id);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 2500000, v_booking_id, 7);
    INSERT INTO `BookingServices` (quantity, unitPrice, bookingID, serviceID) VALUES (1, 600000, v_booking_id, 21);
    INSERT INTO `Invoices` (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, payerBankName, payerAccountLast4, payerAccountHolder, bookingID) VALUES ('BOOKING', 8, 13878000, 'VNPAY', NULL, 'PAID', '2026-12-03 09:20:00', 'BIDV', '7720', 'BÙI ANH TUẤN', v_booking_id);
    INSERT INTO `ActivityLogs` (action, target, description, performedBy, status, createdAt) VALUES ('Xác nhận đặt phòng', CONCAT('Đơn #', v_booking_id), 'Xác nhận đơn của khách Bùi Anh Tuấn', 'Huỳnh Ngọc Lan', 'SUCCESS', '2026-12-03 10:15:00');

    UPDATE `Vouchers` v
    SET v.`usageCount` = (
      SELECT COUNT(*) FROM `Bookings` b
      WHERE b.`voucherID` = v.`voucherID`
        AND b.`status` IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT')
    );
  END IF;
END$$
DELIMITER ;

CALL `sp_seed_lubaki_statistics_2025_2026`();
DROP PROCEDURE IF EXISTS `sp_seed_lubaki_statistics_2025_2026`;
