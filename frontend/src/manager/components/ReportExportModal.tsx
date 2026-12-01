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
      [`BÁO CÁO THỐNG KÊ LUBAKI RESORT (${period} - ${selectedDate})`],
      [],
      ['Hạng mục', 'Số tiền (VNĐ)'],
      ['Tổng doanh thu', Number(data?.totalDoanhThu ?? 0)],
      ['Doanh thu lưu trú', Number(data?.doanhThuBooking ?? 0)],
      ['Dịch vụ & phụ thu', Number(data?.doanhThuPhuThu ?? 0)],
      ['Phí phạt hủy', Number(data?.doanhThuPhiPhat ?? 0)],
    ]);
    XLSX.utils.book_append_sheet(wb, revenueSheet, 'Doanh thu');

    const roomTypeSheet = XLSX.utils.aoa_to_sheet([
      ['Nhóm loại phòng', 'Số lượt đặt'],
      ...roomTypeStats.map((r) => [r.nhomPhong, Number(r.soLuongRoom || 0)]),
    ]);
    XLSX.utils.book_append_sheet(wb, roomTypeSheet, 'Loại phòng');

    const ratingSheet = XLSX.utils.aoa_to_sheet([
      ['Loại phòng', 'Điểm trung bình', 'Số lượt đánh giá'],
      ...ratingStats.map((r) => [r.typeName, Number(r.avgRating || 0), Number(r.reviewCount || 0)]),
    ]);
    XLSX.utils.book_append_sheet(wb, ratingSheet, 'Đánh giá');

    const voucherSheet = XLSX.utils.aoa_to_sheet([
      ['Mã voucher', '% giảm', 'Lượt dùng', 'Doanh thu (VNĐ)', 'Đã giảm (VNĐ)'],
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

        <div style={{ padding: 24, fontSize: 12.5, lineHeight: 1.5, color: '#0f172a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #16382d', paddingBottom: 10, marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, color: '#16382d', fontSize: 16 }}>LUBAKI RESORT &amp; SPA</h3>
              <small style={{ color: '#64748b' }}>Báo cáo thống kê hoạt động · Kỳ {period} ({selectedDate})</small>
            </div>
            <small style={{ color: '#64748b' }}>Ngày xuất: {new Date().toLocaleDateString('vi-VN')}</small>
          </div>

          <h4 style={{ margin: '10px 0 6px', color: '#16382d' }}>1. Tổng hợp doanh thu</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 12 }}>
            <tbody>
              <tr><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>Doanh thu lưu trú</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(data?.doanhThuBooking)}</td></tr>
              <tr><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>Dịch vụ &amp; phụ thu</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(data?.doanhThuPhuThu)}</td></tr>
              <tr><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>Phí phạt hủy</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(data?.doanhThuPhiPhat)}</td></tr>
              <tr style={{ background: '#f8fafc', fontWeight: 700 }}><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>TỔNG DOANH THU</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right', color: '#16382d' }}>{money(data?.totalDoanhThu)}</td></tr>
            </tbody>
          </table>

          <h4 style={{ margin: '10px 0 6px', color: '#16382d' }}>2. Tần suất đặt phòng theo loại</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 12 }}>
            <thead><tr style={{ background: '#f1f5f9' }}><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'left' }}>Nhóm phòng</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Số lượt</th></tr></thead>
            <tbody>
              {roomTypeStats.map((r) => (
                <tr key={r.nhomPhong}><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>{r.nhomPhong}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{r.soLuongRoom}</td></tr>
              ))}
            </tbody>
          </table>

          <h4 style={{ margin: '10px 0 6px', color: '#16382d' }}>3. Mức độ hài lòng</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 12 }}>
            <thead><tr style={{ background: '#f1f5f9' }}><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'left' }}>Loại phòng</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Điểm TB</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Lượt đánh giá</th></tr></thead>
            <tbody>
              {ratingStats.length === 0 ? (
                <tr><td colSpan={3} style={{ padding: '6px 8px', border: '1px solid #cbd5e1', color: '#64748b' }}>Chưa có đánh giá</td></tr>
              ) : ratingStats.map((r) => (
                <tr key={r.typeName}><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>{r.typeName}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{Number(r.avgRating).toFixed(1)} / 5</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{r.reviewCount}</td></tr>
              ))}
            </tbody>
          </table>

          <h4 style={{ margin: '10px 0 6px', color: '#16382d' }}>4. Hiệu quả khuyến mãi (Voucher)</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f1f5f9' }}><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'left' }}>Mã</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Lượt</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Doanh thu</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Đã giảm</th></tr></thead>
            <tbody>
              {voucherStats.length === 0 ? (
                <tr><td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #cbd5e1', color: '#64748b' }}>Chưa có dữ liệu</td></tr>
              ) : voucherStats.map((v) => (
                <tr key={v.voucherCode}><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>{v.voucherCode}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{v.usedCount}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(v.totalRevenue)}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(v.totalDiscount)}</td></tr>
              ))}
            </tbody>
          </table>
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
