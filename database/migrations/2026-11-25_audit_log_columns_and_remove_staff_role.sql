-- 1. Nhật ký thao tác (tài liệu mục 2.3.2, báo cáo rà soát K12): thêm ID người thực hiện,
--    dữ liệu trước và sau khi thay đổi. Backend (ddl-auto=update) cũng tự thêm các cột này,
--    file này dùng khi cập nhật database bằng tay hoặc ddl-auto đang tắt.
-- 2. Bỏ role STAFF (báo cáo rà soát K5): enum AccountRole chỉ còn CUSTOMER và MANAGER.
--    Tài khoản STAFF còn sót sẽ làm Hibernate báo lỗi khi đọc (Enum.valueOf), nên chuyển sang MANAGER.
--
-- Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-25_audit_log_columns_and_remove_staff_role.sql
-- Lệnh ALTER TABLE tự commit nên không rollback được.

ALTER TABLE ActivityLogs
    ADD COLUMN IF NOT EXISTS performerId INT NULL AFTER performedBy,
    ADD COLUMN IF NOT EXISTS beforeData TEXT NULL AFTER description,
    ADD COLUMN IF NOT EXISTS afterData TEXT NULL AFTER beforeData;

UPDATE Accounts SET role = 'MANAGER' WHERE role = 'STAFF';
