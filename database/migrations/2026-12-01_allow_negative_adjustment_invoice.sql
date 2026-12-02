-- Cho phép hóa đơn chênh lệch (ADJUSTMENT) mang giá trị âm khi hoàn tiền cho khách (UC13, UC35, QTE-05)
ALTER TABLE Invoices
    DROP CONSTRAINT IF EXISTS CK_Invoices_amount;

ALTER TABLE Invoices
    ADD CONSTRAINT CK_Invoices_amount CHECK (amount >= 0 OR invoiceType = 'ADJUSTMENT');
