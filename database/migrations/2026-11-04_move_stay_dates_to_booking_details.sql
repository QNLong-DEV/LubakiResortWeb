-- Chuyển checkInDate, checkOutDate từ Bookings sang BookingDetails để mỗi phòng trong đơn có lịch riêng.
--
-- Chỉ chạy MỘT LẦN trên database đã có cấu trúc cũ, và chạy TRƯỚC khi khởi động backend bản mới.
-- Không cần chạy trên database tạo mới từ schema.sql.
-- Lệnh ALTER TABLE tự commit nên không rollback được: hãy backup trước khi chạy.
--
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-04_move_stay_dates_to_booking_details.sql

-- Dừng lại nếu có đơn không có chi tiết, vì ngày của đơn đó sẽ mất khi xóa cột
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
    ADD COLUMN checkInDate DATE NULL AFTER numberOfNight,
    ADD COLUMN checkOutDate DATE NULL AFTER checkInDate;

UPDATE BookingDetails d
JOIN Bookings b ON b.bookingID = d.bookingID
SET d.checkInDate = b.checkInDate,
    d.checkOutDate = b.checkOutDate;

ALTER TABLE BookingDetails
    MODIFY COLUMN checkInDate DATE NOT NULL,
    MODIFY COLUMN checkOutDate DATE NOT NULL,
    ADD CONSTRAINT CK_BookingDetails_dates CHECK (checkOutDate > checkInDate),
    ADD INDEX IX_BookingDetails_room_dates (roomID, checkInDate, checkOutDate);

-- Phải gỡ ràng buộc trước vì nó đang tham chiếu hai cột sắp xóa
ALTER TABLE Bookings
    DROP CONSTRAINT CK_Bookings_dates;

ALTER TABLE Bookings
    DROP COLUMN checkInDate,
    DROP COLUMN checkOutDate;
