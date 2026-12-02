-- 2026-12-02: thông báo đổi trạng thái đơn cho khách (Đợt 2b). Chạy được nhiều lần.
-- Thông báo đơn đổi trạng thái cho khách (huy hiệu trên Navbar, mục "Lịch sử đặt phòng").
-- Ghi khi hệ thống / quản lý đổi trạng thái đơn; readAt = NULL là chưa xem, khách mở trang lịch sử thì đánh dấu đã xem.
CREATE TABLE IF NOT EXISTS `BookingNotifications` (
    notificationID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    bookingID      INT          NOT NULL,
    accountID      INT          NOT NULL,
    fromStatus     VARCHAR(30)  NOT NULL,
    toStatus       VARCHAR(30)  NOT NULL,
    eventType      VARCHAR(30)  NOT NULL,              -- PAYMENT_CONFIRMED / EXPIRED / CANCELLED / STATUS_CHANGED
    createdAt      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    readAt         DATETIME     NULL,
    CONSTRAINT FK_BookingNotifications_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
    CONSTRAINT FK_BookingNotifications_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID),
    INDEX IX_BookingNotifications_account_read (accountID, readAt)
);
