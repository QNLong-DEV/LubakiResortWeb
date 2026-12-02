package com.lubaki.receipt;

/** Bốn loại phiếu gửi kèm email theo vòng đời một đơn (mẫu đã duyệt) */
public enum ReceiptKind {
    PAYMENT("PHIẾU THANH TOÁN", "Gửi kèm email xác nhận thanh toán", "PhieuThanhToan-%d.pdf"),
    MODIFICATION("PHIẾU ĐIỀU CHỈNH ĐƠN", "Gửi kèm email xác nhận cập nhật đơn", "PhieuDieuChinh-%d.pdf"),
    CANCELLATION("PHIẾU HỦY ĐƠN", "Gửi kèm email xác nhận hủy đơn", "PhieuHuyDon-%d.pdf"),
    CHECKOUT("PHIẾU THANH TOÁN", "Gửi kèm email cảm ơn sau khi trả phòng", "PhieuThanhToan-%d-TraPhong.pdf");

    private final String title;
    private final String subtitle;
    private final String fileNamePattern;

    ReceiptKind(String title, String subtitle, String fileNamePattern) {
        this.title = title;
        this.subtitle = subtitle;
        this.fileNamePattern = fileNamePattern;
    }

    public String title() { return title; }
    public String subtitle() { return subtitle; }
    public String fileName(Integer bookingId) { return String.format(fileNamePattern, bookingId); }
}
