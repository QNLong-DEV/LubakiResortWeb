import * as XLSX from 'xlsx';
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
    const wb = XLSX.utils.book_new();

    const revenueSheet = XLSX.utils.aoa_to_sheet([
      [`BAO CAO LUBAKI RESORT (${period} - ${selectedDate})`],
      [],
      ['Hang muc', 'So tien (VND)'],
      ['Tong doanh thu', Number(data?.totalDoanhThu ?? 0)],
      ['Doanh thu luu tru', Number(data?.doanhThuBooking ?? 0)],
      ['Dich vu & phu thu', Number(data?.doanhThuPhuThu ?? 0)],
      ['Phi phat huy', Number(data?.doanhThuPhiPhat ?? 0)],
    ]);
    XLSX.utils.book_append_sheet(wb, revenueSheet, 'Doanh thu');

    const roomTypeSheet = XLSX.utils.aoa_to_sheet([
      ['Nhom phong', 'So luot dat'],
      ...roomTypeStats.map((r) => [r.nhomPhong, Number(r.soLuongRoom || 0)]),
    ]);
    XLSX.utils.book_append_sheet(wb, roomTypeSheet, 'Loai phong');

    const ratingSheet = XLSX.utils.aoa_to_sheet([
      ['Loai phong', 'Diem trung binh', 'So luot danh gia'],
      ...ratingStats.map((r) => [r.typeName, Number(r.avgRating || 0), Number(r.reviewCount || 0)]),
    ]);
    XLSX.utils.book_append_sheet(wb, ratingSheet, 'Danh gia');

    const voucherSheet = XLSX.utils.aoa_to_sheet([
      ['Ma voucher', '% giam', 'Luot dung', 'Doanh thu (VND)', 'Da giam (VND)'],
      ...voucherStats.map((v) => [
        v.voucherCode,
        Number(v.discountPercent || 0),
        Number(v.usedCount || 0),
        Number(v.totalRevenue || 0),
        Number(v.totalDiscount || 0),
      ]),
    ]);
    XLSX.utils.book_append_sheet(wb, voucherSheet, 'Voucher');

    XLSX.writeFile(wb, `Bao-cao-Lubaki-${selectedDate}.xlsx`);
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
              Tải Excel (.xlsx)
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
