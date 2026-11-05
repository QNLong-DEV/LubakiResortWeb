-- Tính lại tổng tiền của 5 đơn mẫu theo công thức:
--   Giảm giá = min(Tạm tính * %giảm / 100, maxDiscountValue)
--   Tổng     = (Tạm tính - Giảm giá) * (1 + %thuế / 100), thuế 8%
-- Tạm tính gồm cả tiền phòng và dịch vụ. Mức thuế của đơn được lưu ở Invoices.taxPercent.
--
-- Chỉ dùng cho dữ liệu mẫu của ResortBookingMockDB, không chạy trên dữ liệu thật.
-- Mỗi câu lệnh chỉ đổi dòng còn đúng giá trị mẫu cũ, nên dòng đã sửa tay được giữ nguyên.
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-04_recalculate_booking_totals.sql

START TRANSACTION;

UPDATE BookingDetails SET numberOfNight = 2
WHERE detailID = 5 AND numberOfNight = 1 AND checkInDate = '2026-08-01' AND checkOutDate = '2026-08-03';

UPDATE Bookings SET discountAmount = 326000, totalOfBooking = 3168720
WHERE bookingID = 1 AND discountAmount = 240000 AND totalOfBooking = 2160000;

UPDATE Bookings SET totalOfBooking = 3888000
WHERE bookingID = 2 AND totalOfBooking = 3600000;

UPDATE Bookings SET totalOfBooking = 11221200
WHERE bookingID = 3 AND totalOfBooking = 9700000;

UPDATE Bookings SET totalOfBooking = 1728000
WHERE bookingID = 4 AND totalOfBooking = 3200000;

UPDATE Bookings SET totalOfBooking = 3672000
WHERE bookingID = 5 AND totalOfBooking = 1800000;

UPDATE Invoices SET taxPercent = 8, amount = 3168720
WHERE bookingID = 1 AND invoiceType = 'BOOKING' AND taxPercent = 10 AND amount = 2160000;

UPDATE Invoices SET taxPercent = 8, amount = 3888000
WHERE bookingID = 2 AND invoiceType = 'BOOKING' AND taxPercent = 10 AND amount = 3600000;

UPDATE Invoices SET taxPercent = 8, amount = 11221200
WHERE bookingID = 3 AND invoiceType = 'BOOKING' AND taxPercent = 10 AND amount = 9700000;

UPDATE Invoices SET taxPercent = 8, amount = 3672000
WHERE bookingID = 5 AND invoiceType = 'BOOKING' AND taxPercent = 10 AND amount = 3200000;

COMMIT;
