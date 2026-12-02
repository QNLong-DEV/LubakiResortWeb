package com.lubaki.receipt;

import java.util.List;

/**
 * Toàn bộ nội dung một tờ phiếu, đã định dạng sẵn thành chữ để mẫu HTML (templates/receipt/receipt.html) chỉ việc in ra.
 * Dựng bởi ReceiptBuilder từ database, đổi sang PDF bởi ReceiptPdfRenderer.
 */
public record ReceiptView(
        ReceiptKind kind,
        String receiptNo,
        String bookingCode,
        String stay,
        String issuedAt,
        String resortLegalName,
        String resortTaxCode,
        String resortAddress,
        String resortPhone,
        String customerName,
        String customerPhone,
        String customerEmail,
        int people,
        List<String> priceHeads,          // "Đơn giá ngày thường", "Đơn giá cuối tuần (120%)", [ "Đơn giá ngày lễ (150%)" ]
        List<RoomRow> rooms,
        List<Row> services,
        Row discount,                     // null nếu đơn không dùng voucher
        List<Row> fees,                   // phí phát sinh, chỉ phiếu trả phòng
        List<SumRow> sums,
        String wordsLabel,
        String words,
        String stamp,
        String stampSub,
        List<String> payments
) {
    /** priceCells: mỗi cột đơn giá một ô, null = không có đêm loại đó */
    public record RoomRow(String name, String note, int nights, List<PriceCell> priceCells, String amount, String tax) {
    }

    public record PriceCell(String price, String nights) {
    }

    /** Dòng dịch vụ / giảm giá / phí phát sinh: chỉ dùng cột đơn giá đầu */
    public record Row(String name, String note, String unit, String qty, String price, String amount, String tax) {
    }

    /** style: "" | "sub" | "red" | "total" */
    public record SumRow(String label, String value, String style) {
    }
}
