-- =====================================================================================
-- Đồng bộ ràng buộc kiểm tra giá trị (CHECK) từ schema.sql lên database Layerbase
--
-- Bối cảnh: bảng trên Layerbase do Hibernate (ddl-auto=update) tạo nên THIẾU các ràng buộc giá trị
-- có trong schema.sql (giá >= 0, số sao 1-5, ngày trả > ngày nhận...). Docker / máy mới tạo từ schema.sql
-- thì có đủ. Hai môi trường lệch nhau nên lỗi chỉ lộ ra ở một bên (ví dụ hóa đơn ADJUSTMENT âm).
-- File này thêm đúng các ràng buộc đó (cùng tên, cùng điều kiện) để Layerbase hoạt động giống Docker.
--
-- Đã kiểm tra trước (01/12/2026): dữ liệu hiện có trên Layerbase không vi phạm ràng buộc nào.
-- Chạy được nhiều lần: mỗi ràng buộc được xóa (nếu có) rồi tạo lại.
-- Tên bảng phân biệt hoa thường trên Layerbase: giữ đúng chữ.
-- =====================================================================================

-- RoomTypes, Rooms
ALTER TABLE `RoomTypes` DROP CONSTRAINT IF EXISTS `CK_RoomTypes_capacity`;
ALTER TABLE `RoomTypes` ADD CONSTRAINT `CK_RoomTypes_capacity` CHECK (maxCapacity > 0);
ALTER TABLE `RoomTypes` DROP CONSTRAINT IF EXISTS `CK_RoomTypes_price`;
ALTER TABLE `RoomTypes` ADD CONSTRAINT `CK_RoomTypes_price` CHECK (basePriceOfRoomType >= 0);
ALTER TABLE `Rooms` DROP CONSTRAINT IF EXISTS `CK_Rooms_basePrice`;
ALTER TABLE `Rooms` ADD CONSTRAINT `CK_Rooms_basePrice` CHECK (basePrice >= 0);

-- Vouchers
ALTER TABLE `Vouchers` DROP CONSTRAINT IF EXISTS `CK_Vouchers_discount`;
ALTER TABLE `Vouchers` ADD CONSTRAINT `CK_Vouchers_discount` CHECK (discountPercent >= 0 AND discountPercent <= 100);
ALTER TABLE `Vouchers` DROP CONSTRAINT IF EXISTS `CK_Vouchers_dates`;
ALTER TABLE `Vouchers` ADD CONSTRAINT `CK_Vouchers_dates` CHECK (endAt >= startAt);
ALTER TABLE `Vouchers` DROP CONSTRAINT IF EXISTS `CK_Vouchers_usage`;
ALTER TABLE `Vouchers` ADD CONSTRAINT `CK_Vouchers_usage` CHECK (usageCount >= 0 AND (usageLimit IS NULL OR usageLimit >= 0));

-- Bookings, BookingDetails
ALTER TABLE `Bookings` DROP CONSTRAINT IF EXISTS `CK_Bookings_counts`;
ALTER TABLE `Bookings` ADD CONSTRAINT `CK_Bookings_counts` CHECK (amountOfRoom > 0 AND amountOfPeople > 0);
ALTER TABLE `Bookings` DROP CONSTRAINT IF EXISTS `CK_Bookings_amounts`;
ALTER TABLE `Bookings` ADD CONSTRAINT `CK_Bookings_amounts` CHECK (discountAmount >= 0 AND totalOfBooking >= 0);
ALTER TABLE `BookingDetails` DROP CONSTRAINT IF EXISTS `CK_BookingDetails_price`;
ALTER TABLE `BookingDetails` ADD CONSTRAINT `CK_BookingDetails_price` CHECK (pricePerNight >= 0);
ALTER TABLE `BookingDetails` DROP CONSTRAINT IF EXISTS `CK_BookingDetails_nights`;
ALTER TABLE `BookingDetails` ADD CONSTRAINT `CK_BookingDetails_nights` CHECK (numberOfNight > 0);
ALTER TABLE `BookingDetails` DROP CONSTRAINT IF EXISTS `CK_BookingDetails_dates`;
ALTER TABLE `BookingDetails` ADD CONSTRAINT `CK_BookingDetails_dates` CHECK (checkOutDate > checkInDate);

-- Reviews
ALTER TABLE `Reviews` DROP CONSTRAINT IF EXISTS `CK_Reviews_rating`;
ALTER TABLE `Reviews` ADD CONSTRAINT `CK_Reviews_rating` CHECK (rating BETWEEN 1 AND 5);

-- Services, BookingServices
ALTER TABLE `Services` DROP CONSTRAINT IF EXISTS `CK_Services_price`;
ALTER TABLE `Services` ADD CONSTRAINT `CK_Services_price` CHECK (servicePrice >= 0);
ALTER TABLE `BookingServices` DROP CONSTRAINT IF EXISTS `CK_BookingServices_quantity`;
ALTER TABLE `BookingServices` ADD CONSTRAINT `CK_BookingServices_quantity` CHECK (quantity > 0);
ALTER TABLE `BookingServices` DROP CONSTRAINT IF EXISTS `CK_BookingServices_price`;
ALTER TABLE `BookingServices` ADD CONSTRAINT `CK_BookingServices_price` CHECK (unitPrice >= 0);

-- Invoices (ADJUSTMENT được âm = hoàn chênh lệch, UC13 / QTE-05)
ALTER TABLE `Invoices` DROP CONSTRAINT IF EXISTS `CK_Invoices_amount`;
ALTER TABLE `Invoices` ADD CONSTRAINT `CK_Invoices_amount` CHECK (amount >= 0 OR invoiceType = 'ADJUSTMENT');
ALTER TABLE `Invoices` DROP CONSTRAINT IF EXISTS `CK_Invoices_tax`;
ALTER TABLE `Invoices` ADD CONSTRAINT `CK_Invoices_tax` CHECK (taxPercent IS NULL OR (taxPercent >= 0 AND taxPercent <= 100));

-- BookingCancellations, ExtraFees
ALTER TABLE `BookingCancellations` DROP CONSTRAINT IF EXISTS `CK_BookingCancellations_percent`;
ALTER TABLE `BookingCancellations` ADD CONSTRAINT `CK_BookingCancellations_percent` CHECK (penaltyPercent >= 0 AND penaltyPercent <= 100);
ALTER TABLE `BookingCancellations` DROP CONSTRAINT IF EXISTS `CK_BookingCancellations_amounts`;
ALTER TABLE `BookingCancellations` ADD CONSTRAINT `CK_BookingCancellations_amounts` CHECK (penaltyAmount >= 0 AND paidAmount >= 0 AND refundAmount >= 0);
ALTER TABLE `ExtraFees` DROP CONSTRAINT IF EXISTS `CK_ExtraFees_amount`;
ALTER TABLE `ExtraFees` ADD CONSTRAINT `CK_ExtraFees_amount` CHECK (amountOfFee >= 0);
