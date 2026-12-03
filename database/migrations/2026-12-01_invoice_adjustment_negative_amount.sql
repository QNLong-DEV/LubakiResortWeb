-- =====================================================================================
-- Cho phép hóa đơn chênh lệch ADJUSTMENT có số tiền âm (UC13, QTE-05)
--
-- Thiết kế: khi khách sửa đơn, hóa đơn ADJUSTMENT lưu số tiền CÓ DẤU:
--   dương = khách trả thêm phần chênh lệch, âm = khách được hoàn phần chênh lệch.
-- Lỗi: schema.sql có CK_Invoices_amount CHECK (amount >= 0) nên database tạo từ script
-- (Docker, máy cá nhân) từ chối khi đơn mới rẻ hơn đơn cũ -> "Không lưu được dữ liệu".
-- (Database tạo bởi Hibernate như Layerbase không có ràng buộc này nên không gặp lỗi.)
--
-- Sửa: các loại hóa đơn khác vẫn phải >= 0, riêng ADJUSTMENT được âm.
-- Ràng buộc có tên ở mức bảng nên DROP CONSTRAINT xóa được. Chạy được nhiều lần.
-- =====================================================================================

ALTER TABLE `Invoices` DROP CONSTRAINT IF EXISTS `CK_Invoices_amount`;

ALTER TABLE `Invoices`
    ADD CONSTRAINT `CK_Invoices_amount`
    CHECK (amount >= 0 OR invoiceType = 'ADJUSTMENT');
