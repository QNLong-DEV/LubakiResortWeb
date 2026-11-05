-- Chuyển checkInTime, checkOutTime từ Bookings sang BookingDetails để mỗi phòng trong đơn có giờ riêng.
--
-- Chạy sau 2026-11-04_move_stay_dates_to_booking_details.sql.
-- Chỉ chạy MỘT LẦN trên database đã có cấu trúc cũ, và chạy TRƯỚC khi khởi động backend bản mới.
-- Không cần chạy trên database tạo mới từ schema.sql.
-- Lệnh ALTER TABLE tự commit nên không rollback được: hãy backup trước khi chạy.
--
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-04_move_stay_times_to_booking_details.sql

-- Dừng lại nếu có đơn không có chi tiết, vì giờ của đơn đó sẽ mất khi xóa cột
DELIMITER //
BEGIN NOT ATOMIC
    IF EXISTS (
        SELECT 1
        FROM Bookings b
        LEFT JOIN BookingDetails d ON d.bookingID = b.bookingID
        WHERE d.detailID IS NULL
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Co don khong co BookingDetails, hay xu ly truoc khi migrate.';
    END IF;
END //
DELIMITER ;

ALTER TABLE BookingDetails
    ADD COLUMN checkInTime TIME NULL AFTER numberOfNight,
    ADD COLUMN checkOutTime TIME NULL AFTER checkInTime;

UPDATE BookingDetails d
JOIN Bookings b ON b.bookingID = d.bookingID
SET d.checkInTime = b.checkInTime,
    d.checkOutTime = b.checkOutTime;

ALTER TABLE Bookings
    DROP COLUMN checkInTime,
    DROP COLUMN checkOutTime;
