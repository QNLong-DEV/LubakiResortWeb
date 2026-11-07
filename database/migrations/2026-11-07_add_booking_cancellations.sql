-- Thêm bảng BookingCancellations để lưu lý do hủy, phí phạt và hoàn tiền của từng đơn,
-- và thêm thông tin tài khoản đã thanh toán vào Invoices.
--
-- Chỉ chạy trên database đã có cấu trúc cũ, và chạy TRƯỚC khi khởi động backend bản mới
-- để bảng có đủ ràng buộc CHECK (Hibernate ddl-auto=update không tạo các ràng buộc này).
-- Không cần chạy trên database tạo mới từ schema.sql. Chạy lại nhiều lần vẫn an toàn.
-- Lệnh ALTER TABLE tự commit nên không rollback được: hãy backup trước khi chạy.
--
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-07_add_booking_cancellations.sql
--
-- Không tự tạo bản ghi hủy cho các đơn CANCELLED cũ, vì lý do và số tiền thật của chúng không còn được lưu.

ALTER TABLE Invoices
    ADD COLUMN IF NOT EXISTS payerBankName VARCHAR(100) NULL AFTER createAt,
    ADD COLUMN IF NOT EXISTS payerAccountLast4 CHAR(4) NULL AFTER payerBankName,
    ADD COLUMN IF NOT EXISTS payerAccountHolder VARCHAR(150) NULL AFTER payerAccountLast4;

CREATE TABLE IF NOT EXISTS `BookingCancellations` (
    cancellationID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    reason VARCHAR(255) NOT NULL,
    note VARCHAR(500) NULL,
    cancelledAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    penaltyPercent DECIMAL(5,2) NOT NULL,
    penaltyAmount DECIMAL(12,2) NOT NULL,
    paidAmount DECIMAL(12,2) NOT NULL,
    refundAmount DECIMAL(12,2) NOT NULL,
    refundStatus VARCHAR(30) NOT NULL,
    refundedAt DATETIME NULL,
    emailSentAt DATETIME NULL,
    bookingID INT NOT NULL,
    cancelledBy INT NOT NULL,
    CONSTRAINT UQ_BookingCancellations_booking UNIQUE (bookingID),
    CONSTRAINT FK_BookingCancellations_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
    CONSTRAINT FK_BookingCancellations_Accounts FOREIGN KEY (cancelledBy) REFERENCES Accounts(accountID),
    CONSTRAINT CK_BookingCancellations_percent CHECK (penaltyPercent >= 0 AND penaltyPercent <= 100),
    CONSTRAINT CK_BookingCancellations_amounts CHECK (penaltyAmount >= 0 AND paidAmount >= 0 AND refundAmount >= 0)
);
