-- =====================================================================================
-- Cho phép phương thức thanh toán VNPAY trong Invoices.paymentMethod
--
-- Nguyên nhân: trước đây Hibernate (ddl-auto=update) tự tạo ràng buộc CHECK gắn với CỘT paymentMethod
-- chỉ cho 4 giá trị cũ ('CASH','BANK_TRANSFER','MOCK_CARD','MOCK_MOMO'). Khi thanh toán VNPay thành công,
-- backend ghi paymentMethod = 'VNPAY' thì database từ chối -> lỗi "CONSTRAINT `Invoices.paymentMethod` failed".
--
-- Lưu ý MariaDB: ràng buộc gắn với cột (LEVEL = Column) KHÔNG xóa được bằng DROP CONSTRAINT
-- (lệnh chạy không báo lỗi nhưng ràng buộc vẫn còn). Phải định nghĩa lại cột bằng MODIFY.
-- Chạy được nhiều lần. Tên bảng phân biệt hoa thường trên Layerbase: giữ đúng `Invoices`.
-- =====================================================================================

-- 1. Định nghĩa lại cột (giữ nguyên kiểu VARCHAR(50) NULL) để bỏ ràng buộc CHECK cũ gắn với cột
ALTER TABLE `Invoices` MODIFY `paymentMethod` VARCHAR(50) NULL;

-- 2. Ràng buộc mới ở mức bảng, có tên rõ ràng, gồm cả VNPAY
ALTER TABLE `Invoices` DROP CONSTRAINT IF EXISTS `CK_Invoices_paymentMethod`;
ALTER TABLE `Invoices`
    ADD CONSTRAINT `CK_Invoices_paymentMethod`
    CHECK (paymentMethod IS NULL OR paymentMethod IN ('CASH', 'BANK_TRANSFER', 'MOCK_CARD', 'MOCK_MOMO', 'VNPAY'));
