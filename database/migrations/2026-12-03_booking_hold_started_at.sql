-- 2026-12-03 (Đợt 3, UC18): mốc giữ phòng khi khách thanh toán lại đơn hết hạn. Chạy được nhiều lần.
ALTER TABLE `Bookings` ADD COLUMN IF NOT EXISTS holdStartedAt DATETIME NULL AFTER createdAt;
