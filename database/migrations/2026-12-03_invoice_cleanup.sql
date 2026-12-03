-- Dọn dữ liệu hóa đơn cũ (chạy được nhiều lần, chỉ sửa dữ liệu, không đổi cấu trúc bảng).

-- 1. Hóa đơn đặt phòng chưa từng thanh toán không có phương thức: trước đây tạo đơn ghi sẵn BANK_TRANSFER
--    dù khách chỉ thanh toán được qua VNPay. Phương thức chỉ được ghi khi thực sự thu tiền
--    (VNPAY khi VNPay báo thành công, CASH khi nhân viên xác nhận thu tại quầy).
UPDATE Invoices
SET paymentMethod = NULL
WHERE invoiceType = 'BOOKING'
  AND status IN ('UNPAID', 'EXPIRED')
  AND paymentMethod = 'BANK_TRANSFER';

-- 2. Đơn đã hủy / bị từ chối: tiền khách đã trả được hoàn qua BookingCancellations,
--    nên hóa đơn chênh lệch sửa đơn còn mở (chưa thu / hoàn tại quầy) không còn hiệu lực.
UPDATE Invoices i
JOIN Bookings b ON b.bookingID = i.bookingID
SET i.status = 'CANCELLED'
WHERE i.invoiceType = 'ADJUSTMENT'
  AND i.status = 'UNPAID'
  AND b.status IN ('CANCELLED', 'REJECTED');
