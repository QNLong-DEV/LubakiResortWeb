-- Ảnh dịch vụ (UC43 - Thêm / chỉnh sửa dịch vụ, tiện ích).
-- Backend (ddl-auto=update) cũng tự thêm cột này, file dùng khi cập nhật database (Docker / Layerbase) bằng tay.
ALTER TABLE Services
    ADD COLUMN IF NOT EXISTS imgUrl VARCHAR(255) NULL AFTER serviceDescription;
