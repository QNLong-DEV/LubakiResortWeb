-- Chức năng đánh giá phòng (UC24 - UC26).
-- 1. Reviews: thêm updatedAt (lần sửa gần nhất), mỗi phòng trong một đơn chỉ đánh giá một lần.
-- 2. ReviewEditLogs: lịch sử sửa đánh giá (nội dung trước / sau mỗi lần sửa).
-- Backend (ddl-auto=update) cũng tự thêm các cột / bảng này; file dùng khi cập nhật database bằng tay.
--
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-30_reviews_edit_log.sql

ALTER TABLE Reviews
    ADD COLUMN IF NOT EXISTS updatedAt DATETIME NULL AFTER createAt;
ALTER TABLE Reviews
    ADD CONSTRAINT UQ_Reviews_bookingDetail UNIQUE (bookingDetailID);

CREATE TABLE IF NOT EXISTS ReviewEditLogs (
    logID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    reviewID INT NOT NULL,
    accountID INT NOT NULL,
    oldRating INT NOT NULL,
    oldComment LONGTEXT NULL,
    newRating INT NOT NULL,
    newComment LONGTEXT NULL,
    editedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_ReviewEditLogs_Reviews FOREIGN KEY (reviewID) REFERENCES Reviews(reviewID),
    CONSTRAINT FK_ReviewEditLogs_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID)
);
