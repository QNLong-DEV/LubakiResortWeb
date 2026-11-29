-- Chat theo hộp thoại của từng đơn (UC23) + yêu cầu đổi giờ nhận / trả phòng (QTA-03).
-- Backend (ddl-auto=update) cũng tự thêm các cột / bảng này; file dùng khi cập nhật database bằng tay.
-- Hội thoại cũ (chưa có bookingID) trở thành hộp "Trao đổi chung" của khách.
--
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-29_chat_threads_and_time_change.sql

ALTER TABLE Conversations
    ADD COLUMN IF NOT EXISTS bookingID INT NULL AFTER managerID;
ALTER TABLE Conversations
    ADD CONSTRAINT FK_Conversations_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID);
ALTER TABLE Conversations
    ADD CONSTRAINT UQ_Conversations_Customer_Booking UNIQUE (customerID, bookingID);

ALTER TABLE ChatMessages
    ADD COLUMN IF NOT EXISTS messageType VARCHAR(20) NOT NULL DEFAULT 'TEXT' AFTER content,
    ADD COLUMN IF NOT EXISTS clientMessageId VARCHAR(64) NULL AFTER messageType;
ALTER TABLE ChatMessages
    ADD CONSTRAINT UQ_ChatMessages_clientMessageId UNIQUE (clientMessageId);

CREATE TABLE IF NOT EXISTS TimeChangeRequests (
    requestID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    messageID INT NOT NULL,
    bookingDetailID INT NOT NULL,
    type VARCHAR(20) NOT NULL,
    requestedTime TIME NOT NULL,
    reason VARCHAR(200) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT UQ_TimeChangeRequests_message UNIQUE (messageID),
    CONSTRAINT FK_TimeChangeRequests_ChatMessages FOREIGN KEY (messageID) REFERENCES ChatMessages(messageID),
    CONSTRAINT FK_TimeChangeRequests_BookingDetails FOREIGN KEY (bookingDetailID) REFERENCES BookingDetails(detailID)
);
