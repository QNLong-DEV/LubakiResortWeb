-- Tách thuế khỏi Bookings và lập hóa đơn riêng cho phụ thu.
--   Bookings.totalOfBooking : giá trị đơn CHƯA thuế (phòng + dịch vụ - giảm giá + phụ thu)
--   Invoices (BOOKING)       : tiền đặt phòng đã gồm thuế (taxPercent = 8)
--   Invoices (EXTRA_FEE)     : phụ thu, không tính thuế (taxPercent = 0), lập khi khách trả phòng
--   ExtraFees.invoiceID      : khoản phí thuộc hóa đơn phụ thu nào (NULL = chưa lập hóa đơn)
--   Tổng khách phải trả      = SUM(Invoices.amount) của đơn + phụ thu có invoiceID IS NULL
--
-- Chạy SAU 2026-11-08_normalize_status_enums.sql. Sao lưu trước khi chạy:
--   mariadb-dump -uroot -p ResortBookingMockDB > backup.sql
--   mariadb -uroot -p ResortBookingMockDB < 2026-11-08_extra_fee_invoices.sql
-- Lệnh ALTER TABLE tự commit nên không rollback được.

ALTER TABLE ExtraFees
    ADD COLUMN IF NOT EXISTS invoiceID INT NULL AFTER bookingID;

-- Hibernate (ddl-auto=update) có thể đã tự tạo cột và khóa ngoại này, nên dùng IF NOT EXISTS
ALTER TABLE ExtraFees
    ADD CONSTRAINT FK_ExtraFees_Invoices FOREIGN KEY IF NOT EXISTS (invoiceID) REFERENCES Invoices(invoiceID);

START TRANSACTION;

-- totalOfBooking = giá trị chưa thuế: tiền phòng + dịch vụ - giảm giá + phụ thu (phụ thu không tính thuế)
UPDATE Bookings b
SET b.totalOfBooking = GREATEST(0,
      COALESCE((SELECT SUM(d.pricePerNight * d.numberOfNight) FROM BookingDetails d WHERE d.bookingID = b.bookingID), 0)
    + COALESCE((SELECT SUM(s.quantity * s.unitPrice) FROM BookingServices s WHERE s.bookingID = b.bookingID), 0)
    - b.discountAmount
    + COALESCE((SELECT SUM(f.amountOfFee) FROM ExtraFees f WHERE f.bookingID = b.bookingID), 0));

-- Đơn đã trả phòng: gom phụ thu chưa lập hóa đơn vào một hóa đơn EXTRA_FEE (thuế 0%)
INSERT INTO Invoices (invoiceType, taxPercent, amount, paymentMethod, note, status, createAt, bookingID)
SELECT 'EXTRA_FEE', 0, SUM(f.amountOfFee), 'CASH', 'Phụ thu phát sinh khi trả phòng (không tính thuế)', 'PAID',
       COALESCE((SELECT TIMESTAMP(MAX(d.checkOutDate), '12:00:00') FROM BookingDetails d WHERE d.bookingID = f.bookingID), NOW()),
       f.bookingID
FROM ExtraFees f
JOIN Bookings b ON b.bookingID = f.bookingID
WHERE b.status = 'CHECKED_OUT' AND f.invoiceID IS NULL
GROUP BY f.bookingID;

UPDATE ExtraFees f
JOIN Invoices i ON i.bookingID = f.bookingID AND i.invoiceType = 'EXTRA_FEE'
SET f.invoiceID = i.invoiceID
WHERE f.invoiceID IS NULL;

COMMIT;

-- Kiểm tra: hóa đơn đặt phòng phải bằng (totalOfBooking - phụ thu) x (1 + thuế); câu dưới phải trả về 0 dòng
SELECT b.bookingID, b.totalOfBooking, i.amount AS bookingInvoice,
       ROUND((b.totalOfBooking - COALESCE((SELECT SUM(f.amountOfFee) FROM ExtraFees f WHERE f.bookingID = b.bookingID), 0))
             * (1 + i.taxPercent / 100)) AS expectedInvoice
FROM Bookings b JOIN Invoices i ON i.bookingID = b.bookingID AND i.invoiceType = 'BOOKING'
HAVING ABS(bookingInvoice - expectedInvoice) > 1;
