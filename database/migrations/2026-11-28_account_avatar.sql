-- Ảnh đại diện của tài khoản (UC09 - Cập nhật thông tin cá nhân).
-- Backend (ddl-auto=update) cũng tự thêm cột này, file dùng khi cập nhật database bằng tay.
-- Cột chỉ lưu đường dẫn (vd /uploads/avatars/5-1a2b3c.png), file ảnh nằm ở thư mục app.upload-dir của backend.
ALTER TABLE Accounts
    ADD COLUMN IF NOT EXISTS avatarUrl VARCHAR(255) NULL AFTER gender;
