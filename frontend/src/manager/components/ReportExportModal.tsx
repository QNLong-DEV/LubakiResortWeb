import { Button } from './UI';
import {
  StaticsDTO,
  RoomTypeStatDTO,
  RoomRatingStatDTO,
  VoucherStatDTO,
} from '../types';

export function ReportExportModal({
  mode,
  period,
  selectedDate,
  data,
  roomTypeStats,
  ratingStats,
  voucherStats,
  close,
}: {
  mode: 'excel' | 'pdf';
  period: string;
  selectedDate: string;
  data: StaticsDTO | null;
  roomTypeStats: RoomTypeStatDTO[];
  ratingStats: RoomRatingStatDTO[];
  voucherStats: VoucherStatDTO[];
  close: () => void;
}) {
  const money = (n?: number) => `${Number(n || 0).toLocaleString('vi-VN')} ₫`;

  const downloadExcel = () => {
    const csvCell = (val: string | number | undefined) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;

    const lines = [
      `BAO CAO LUBAKI RESORT (${period} - ${selectedDate})`,
      '',
      '1. DOANH THU,SO TIEN (VND)',
      `Tong doanh thu,${data?.totalDoanhThu ?? 0}`,
      `Doanh thu luu tru,${data?.doanhThuBooking ?? 0}`,
      `Dich vu & phu thu,${data?.doanhThuPhuThu ?? 0}`,
      `Phi phat huy,${data?.doanhThuPhiPhat ?? 0}`,
      '',
      '2. NHOM PHONG,SO LUOT DAT',
      ...roomTypeStats.map((r) => `${csvCell(r.nhomPhong)},${r.soLuongRoom}`),
      '',
      '3. LOAI PHONG,DIEM TB,SO DANH GIA',
      ...ratingStats.map((r) => `${csvCell(r.typeName)},${r.avgRating},${r.reviewCount}`),
      '',
      '4. MA VOUCHER,% GIAM,LUOT DUNG,DOANH THU,DA GIAM',
      ...voucherStats.map(
        (v) =>
          `${csvCell(v.voucherCode)},${v.discountPercent},${v.usedCount},${v.totalRevenue},${v.totalDiscount}`
      ),
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bao-cao-Lubaki-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    close();
  };

  return (
    <div
      className="overlay print-invoice-overlay"
      style={{ zIndex: 40 }}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="modal print-invoice-sheet"
        style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }}
      >
        <header className="no-print">
          <div>
            <p>XUẤT BÁO CÁO THỐNG KÊ</p>
            <h2>Xem trước trước khi xuất ({mode === 'excel' ? 'Excel' : 'PDF'})</h2>
          </div>
          <button className="close" type="button" onClick={close}>
            ×
          </button>
        </header>

        <div style={{ padding: 24, fontSize: 13, lineHeight: 1.6 }}>
          <h3 style={{ marginTop: 0, color: '#16382d' }}>
            LUBAKI RESORT — Báo cáo kỳ {period} ({selectedDate})
          </h3>
          <p>
            <b>Tổng doanh thu:</b> {money(data?.totalDoanhThu)} (Lưu trú:{' '}
            {money(data?.doanhThuBooking)} · Phụ thu:{' '}
            {money(data?.doanhThuPhuThu)} · Phí phạt:{' '}
            {money(data?.doanhThuPhiPhat)})
          </p>
          <p>
            <b>Đặt phòng theo nhóm:</b>{' '}
            {roomTypeStats
              .map((r) => `${r.nhomPhong}: ${r.soLuongRoom} lượt`)
              .join(' | ') || 'Không có'}
          </p>
          <p>
            <b>Đánh giá loại phòng:</b>{' '}
            {ratingStats
              .map((r) => `${r.typeName}: ${Number(r.avgRating).toFixed(1)}/5 (${r.reviewCount})`)
              .join(' | ') || 'Chưa có'}
          </p>
          <p>
            <b>Voucher:</b>{' '}
            {voucherStats
              .map((v) => `${v.voucherCode}: ${v.usedCount} lượt (${money(v.totalRevenue)})`)
              .join(' | ') || 'Chưa có'}
          </p>
        </div>

        <footer className="no-print">
          <Button tone="secondary" type="button" onClick={close}>
            Đóng
          </Button>
          {mode === 'excel' ? (
            <Button type="button" icon="download" onClick={downloadExcel}>
              Tải Excel (.csv)
            </Button>
          ) : (
            <Button type="button" icon="print" onClick={() => window.print()}>
              In / Lưu PDF
            </Button>
          )}
        </footer>
      </div>
    </div>
  );
}
