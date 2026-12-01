-- =====================================================================================
-- Thanh toán online qua VNPay (UC17) + tự hết hạn đơn sau 15 phút (QTC-01)
-- Mỗi lần khách bấm "Thanh toán qua VNPay" tạo 1 dòng PaymentTransactions (một đơn có thể có nhiều lần thử).
-- Chạy được nhiều lần (IF NOT EXISTS). Tên bảng/cột phân biệt hoa thường trên Layerbase: giữ đúng chữ.
-- =====================================================================================

CREATE TABLE IF NOT EXISTS `PaymentTransactions` (
    transactionID        INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    txnRef               VARCHAR(50)   NOT NULL,              -- mã giao dịch gửi sang VNPay (vnp_TxnRef), duy nhất
    gateway              VARCHAR(30)   NOT NULL,              -- VNPAY (để sau thêm MOMO...)
    amount               DECIMAL(12,2) NOT NULL,              -- số tiền yêu cầu thanh toán (lấy từ hóa đơn)
    status               VARCHAR(20)   NOT NULL,              -- PENDING / SUCCESS / FAILED
    gatewayTransactionNo VARCHAR(50)   NULL,                  -- mã giao dịch phía VNPay (vnp_TransactionNo)
    bankCode             VARCHAR(30)   NULL,                  -- ngân hàng khách dùng (vnp_BankCode)
    responseCode         VARCHAR(10)   NULL,                  -- mã kết quả VNPay (00 = thành công)
    needsRefund          BOOLEAN       NOT NULL DEFAULT FALSE,-- tiền về khi đơn đã hết hạn / đã hủy -> cần hoàn
    rawData              LONGTEXT      NULL,                  -- toàn bộ tham số VNPay trả về, để đối soát
    createdAt            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paidAt               DATETIME      NULL,
    bookingID            INT NOT NULL,
    invoiceID            INT NOT NULL,
    CONSTRAINT UQ_PaymentTransactions_txnRef UNIQUE (txnRef),
    CONSTRAINT FK_PaymentTransactions_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
    CONSTRAINT FK_PaymentTransactions_Invoices FOREIGN KEY (invoiceID) REFERENCES Invoices(invoiceID),
    CONSTRAINT CK_PaymentTransactions_amount CHECK (amount > 0),
    INDEX IX_PaymentTransactions_booking_status (bookingID, status)
);
