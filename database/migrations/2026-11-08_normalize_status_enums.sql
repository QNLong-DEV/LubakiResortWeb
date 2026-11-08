-- Chuẩn hóa các giá trị trạng thái theo các lớp Enum mới ở backend (com.lubaki.enums).
-- Entity đọc cột trạng thái bằng Enum.valueOf, nên mọi giá trị nằm ngoài danh sách dưới đây
-- sẽ làm Hibernate báo lỗi khi load dữ liệu.
--   Rooms / Zones / Services : OUT_OF_SERVICE, ACTIVE, INACTIVE
--   Conversations            : WAITING_FOR_REPLY, PROCESSING, COMPLETED
--   Accounts                 : ACTIVE, INACTIVE, BANNED
--   Invoices                 : UNPAID, PAID, EXPIRED, REFUNDED
--
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-08_normalize_status_enums.sql
-- Lệnh ALTER TABLE tự commit nên không rollback được.

START TRANSACTION;

-- Phòng: tình trạng có khách (BOOKED) lấy từ đơn CHECKED_IN, không phải trạng thái của phòng
UPDATE Rooms SET status = 'ACTIVE'         WHERE status IN ('AVAILABLE', 'BOOKED');
UPDATE Rooms SET status = 'OUT_OF_SERVICE' WHERE status = 'MAINTENANCE';
UPDATE Rooms SET status = 'INACTIVE'       WHERE status = 'UNAVAILABLE';

-- Hội thoại: đã có quản lý nhận thì đang xử lý, chưa có thì đang chờ phản hồi
UPDATE Conversations SET status = 'PROCESSING'        WHERE status = 'OPEN' AND managerID IS NOT NULL;
UPDATE Conversations SET status = 'WAITING_FOR_REPLY' WHERE status = 'OPEN' AND managerID IS NULL;
UPDATE Conversations SET status = 'COMPLETED'         WHERE status = 'CLOSED';

-- Tài khoản bị khóa từ màn hình quản lý khách hàng
UPDATE Accounts SET status = 'BANNED' WHERE status = 'LOCKED';

-- Hóa đơn chờ thanh toán
UPDATE Invoices SET status = 'UNPAID' WHERE status = 'PENDING';

COMMIT;

ALTER TABLE Rooms         ALTER COLUMN status SET DEFAULT 'ACTIVE';
ALTER TABLE Conversations ALTER COLUMN status SET DEFAULT 'WAITING_FOR_REPLY';

-- Kiểm tra: các câu dưới phải trả về 0 dòng
SELECT 'Rooms' AS tbl, status FROM Rooms WHERE status NOT IN ('OUT_OF_SERVICE', 'ACTIVE', 'INACTIVE')
UNION ALL SELECT 'Zones', status FROM Zones WHERE status NOT IN ('OUT_OF_SERVICE', 'ACTIVE', 'INACTIVE')
UNION ALL SELECT 'Services', status FROM Services WHERE status NOT IN ('OUT_OF_SERVICE', 'ACTIVE', 'INACTIVE')
UNION ALL SELECT 'Conversations', status FROM Conversations WHERE status NOT IN ('WAITING_FOR_REPLY', 'PROCESSING', 'COMPLETED')
UNION ALL SELECT 'Accounts', status FROM Accounts WHERE status NOT IN ('ACTIVE', 'INACTIVE', 'BANNED')
UNION ALL SELECT 'Bookings', status FROM Bookings WHERE status NOT IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'REJECTED', 'EXPIRED')
UNION ALL SELECT 'Vouchers', status FROM Vouchers WHERE status NOT IN ('UPCOMING', 'ACTIVE', 'EXPIRED', 'DISABLED')
UNION ALL SELECT 'Invoices', status FROM Invoices WHERE status NOT IN ('UNPAID', 'PAID', 'EXPIRED', 'REFUNDED');
-- ActivityLogs do Hibernate tạo kèm CHECK (status IN ('SUCCESS','FAILED')) nên không cần kiểm tra
