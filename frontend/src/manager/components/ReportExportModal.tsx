import { useRef, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Button } from './UI';
import { formatPeriodShort, RevenuePeriod } from './PeriodDateFilter';
import { API_URL, getErrorMessage, readManagerSession } from '../utils/managerAuth';
import {
  StaticsDTO,
  RoomTypeStatDTO,
  RoomRatingStatDTO,
  VoucherStatDTO,
  AiReportInsightResponse,
} from '../types';

export function ReportExportModal({
  mode,
  period,
  selectedDate,
  data,
  roomTypeStats,
  ratingStats,
  voucherStats,
  aiInsight,
  toast,
  close,
}: {
  mode: 'excel' | 'pdf';
  period: RevenuePeriod;
  selectedDate: string;
  data: StaticsDTO | null;
  roomTypeStats: RoomTypeStatDTO[];
  ratingStats: RoomRatingStatDTO[];
  voucherStats: VoucherStatDTO[];
  aiInsight?: AiReportInsightResponse | null;
  toast?: (msg: string) => void;
  close: () => void;
}) {
  const [recipientEmail, setRecipientEmail] = useState<string>(() => readManagerSession()?.email || '');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [emailNote, setEmailNote] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  const money = (n?: number) => `${Number(n || 0).toLocaleString('vi-VN')} ₫`;
  const periodLabel = formatPeriodShort(period, selectedDate);

  const buildWorkbook = () => {
    const wb = XLSX.utils.book_new();

    const revenueSheet = XLSX.utils.aoa_to_sheet([
      [`BÁO CÁO THỐNG KÊ LUBAKI RESORT (${periodLabel})`],
      [],
      ['Hạng mục', 'Số tiền (VNĐ)'],
      ['Tổng doanh thu', Number(data?.totalDoanhThu ?? 0)],
      ['Doanh thu lưu trú', Number(data?.doanhThuBooking ?? 0)],
      ['Dịch vụ & phụ thu', Number(data?.doanhThuPhuThu ?? 0)],
      ['Phí phạt hủy', Number(data?.doanhThuPhiPhat ?? 0)],
    ]);
    XLSX.utils.book_append_sheet(wb, revenueSheet, 'Doanh thu');

    const roomTypeSheet = XLSX.utils.aoa_to_sheet([
      ['Nhóm loại phòng', 'Số lượt đặt', 'Doanh thu phòng (VNĐ)'],
      ...roomTypeStats.map((r) => [r.nhomPhong, Number(r.soLuongRoom || 0), Number(r.doanhThuRoom || 0)]),
    ]);
    XLSX.utils.book_append_sheet(wb, roomTypeSheet, 'Loại phòng');

    const ratingSheet = XLSX.utils.aoa_to_sheet([
      ['Loại phòng', 'Điểm trung bình', 'Số lượt đánh giá'],
      ...ratingStats.map((r) => [r.typeName, Number(r.avgRating || 0), Number(r.reviewCount || 0)]),
    ]);
    XLSX.utils.book_append_sheet(wb, ratingSheet, 'Đánh giá');

    const voucherSheet = XLSX.utils.aoa_to_sheet([
      ['Mã voucher', '% giảm', 'Lượt dùng', 'Lượt tối đa', 'Doanh thu (VNĐ)', 'Đã giảm (VNĐ)'],
      ...voucherStats.map((v) => [
        v.voucherCode,
        Number(v.discountPercent || 0),
        Number(v.usedCount || 0),
        v.usageLimit != null ? Number(v.usageLimit) : 'Không giới hạn',
        Number(v.totalRevenue || 0),
        Number(v.totalDiscount || 0),
      ]),
    ]);
    XLSX.utils.book_append_sheet(wb, voucherSheet, 'Voucher');

    return wb;
  };

  const recordExportLog = (format: 'EXCEL' | 'PDF') => {
    axios.post(`${API_URL}/manager/statics/export-log`, null, {
      params: { format, period, selectedDate },
    }).catch(() => {});
  };

  const downloadExcel = () => {
    const wb = buildWorkbook();
    XLSX.writeFile(wb, `Bao-cao-Lubaki-${selectedDate}.xlsx`);
    recordExportLog('EXCEL');
    toast?.('Đã tải file báo cáo Excel!');
    close();
  };

  const buildPdfDoc = async () => {
    if (!previewRef.current) return null;
    const canvas = await html2canvas(previewRef.current, {
      scale: 2,
      backgroundColor: '#ffffff',
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = margin;
    pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - margin * 2;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - margin * 2;
    }
    return pdf;
  };

  // Chụp vùng xem trước (giữ nguyên font tiếng Việt) rồi lưu trực tiếp thành file PDF khổ A4
  const downloadPdf = async () => {
    setExportingPdf(true);
    try {
      const pdf = await buildPdfDoc();
      if (!pdf) return;
      pdf.save(`Bao-cao-Lubaki-${selectedDate}.pdf`);
      recordExportLog('PDF');
      toast?.('Đã tải file báo cáo PDF!');
      close();
    } catch (err) {
      console.error('Lỗi xuất PDF:', err);
      toast?.('Không tạo được file PDF, vui lòng thử lại.');
    } finally {
      setExportingPdf(false);
    }
  };

  const buildEmailSummary = () => {
    const lines = [
      '1. TỔNG HỢP DOANH THU',
      `- Doanh thu lưu trú: ${money(data?.doanhThuBooking)}`,
      `- Dịch vụ & phụ thu: ${money(data?.doanhThuPhuThu)}`,
      `- Phí phạt hủy: ${money(data?.doanhThuPhiPhat)}`,
      `- TỔNG DOANH THU: ${money(data?.totalDoanhThu)}`,
      '',
      '2. ĐẶT PHÒNG THEO LOẠI',
      ...(roomTypeStats.length > 0
        ? roomTypeStats.map((r) => `- ${r.nhomPhong}: ${r.soLuongRoom} lượt (${money(r.doanhThuRoom)})`)
        : ['- Chưa có dữ liệu']),
    ];
    if (aiInsight) {
      lines.push(
        '',
        '3. NHẬN XÉT & ĐỀ XUẤT TỪ AI',
        `Nhận định: ${aiInsight.summary}`,
        ...(aiInsight.anomalies.length > 0
          ? ['Điểm bất thường:', ...aiInsight.anomalies.map((a) => `- ${a}`)]
          : []),
        ...(aiInsight.recommendations.length > 0
          ? ['Đề xuất hành động:', ...aiInsight.recommendations.map((r) => `- ${r}`)]
          : []),
      );
    }
    return lines.join('\n');
  };

  const sendByEmail = async () => {
    const email = recipientEmail.trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setEmailNote({ type: 'error', text: 'Vui lòng nhập địa chỉ email nhận báo cáo hợp lệ.' });
      return;
    }

    setSendingEmail(true);
    setEmailNote(null);
    try {
      let fileBlob: Blob;
      let fileName: string;

      if (mode === 'pdf') {
        const pdf = await buildPdfDoc();
        if (!pdf) {
          throw new Error('Không tạo được file PDF.');
        }
        fileBlob = pdf.output('blob');
        fileName = `Bao-cao-Lubaki-${selectedDate}.pdf`;
      } else {
        const wb = buildWorkbook();
        const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        fileBlob = new Blob([arrayBuffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        fileName = `Bao-cao-Lubaki-${selectedDate}.xlsx`;
      }

      const formData = new FormData();
      formData.append('period', period);
      formData.append('selectedDate', selectedDate);
      formData.append('recipientEmail', email);
      formData.append('summary', buildEmailSummary());
      formData.append('file', fileBlob, fileName);

      const res = await axios.post<{ message?: string; email?: string }>(
        `${API_URL}/manager/statics/export-email`,
        formData
      );
      const msg = res.data?.message || 'Đã gửi báo cáo tới email quản lý!';
      setEmailNote({ type: 'success', text: msg });
      toast?.(msg);
    } catch (err) {
      const msg = getErrorMessage(err, 'Không thể gửi báo cáo qua email. Vui lòng thử lại.');
      setEmailNote({ type: 'error', text: msg });
      toast?.(msg);
    } finally {
      setSendingEmail(false);
    }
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

        <div ref={previewRef} style={{ padding: 24, fontSize: 12.5, lineHeight: 1.5, color: '#0f172a', background: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #16382d', paddingBottom: 10, marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, color: '#16382d', fontSize: 16 }}>LUBAKI RESORT &amp; SPA</h3>
              <small style={{ color: '#64748b' }}>Báo cáo thống kê hoạt động · {periodLabel}</small>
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
            <thead><tr style={{ background: '#f1f5f9' }}><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'left' }}>Nhóm phòng</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Số lượt</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Doanh thu phòng</th></tr></thead>
            <tbody>
              {roomTypeStats.map((r) => (
                <tr key={r.nhomPhong}><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>{r.nhomPhong}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{r.soLuongRoom}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(r.doanhThuRoom)}</td></tr>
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
            <thead><tr style={{ background: '#f1f5f9' }}><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'left' }}>Mã</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Lượt dùng / Tối đa</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Doanh thu</th><th style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Đã giảm</th></tr></thead>
            <tbody>
              {voucherStats.length === 0 ? (
                <tr><td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #cbd5e1', color: '#64748b' }}>Chưa có dữ liệu</td></tr>
              ) : voucherStats.map((v) => {
                const rev = Number(v.totalRevenue || 0);
                const disc = Number(v.totalDiscount || 0);
                const pct = rev > 0 ? `${((disc / rev) * 100).toFixed(1)}%` : '0%';
                return (
                  <tr key={v.voucherCode}><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1' }}>{v.voucherCode}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{v.usedCount} / {v.usageLimit ?? '∞'}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(rev)}</td><td style={{ padding: '6px 8px', border: '1px solid #cbd5e1', textAlign: 'right' }}>{money(disc)} ({pct})</td></tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div
          className="no-print"
          style={{
            margin: '0 24px 12px',
            padding: '10px 12px',
            borderRadius: 8,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <label htmlFor="report-email-input" style={{ fontSize: 12.5, fontWeight: 600, color: '#334155', whiteSpace: 'nowrap' }}>
            Email nhận báo cáo:
          </label>
          <input
            id="report-email-input"
            type="email"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder="Nhập email quản lý nhận báo cáo..."
            style={{
              flex: 1,
              minWidth: 220,
              padding: '6px 10px',
              borderRadius: 6,
              border: '1px solid #cbd5e1',
              fontSize: 13,
            }}
          />
          {aiInsight && (
            <small style={{ width: '100%', color: '#166534', fontWeight: 600 }}>
              ✓ Nội dung email sẽ tự động kèm nhận xét &amp; đề xuất từ AI.
            </small>
          )}
        </div>

        {emailNote && (
          <div
            className="no-print"
            style={{
              margin: '0 24px 12px',
              padding: '10px 12px',
              borderRadius: 8,
              fontSize: 13,
              background: emailNote.type === 'success' ? '#ecfdf5' : '#fef2f2',
              color: emailNote.type === 'success' ? '#065f46' : '#b91c1c',
              border: `1px solid ${emailNote.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            }}
          >
            {emailNote.text}
          </div>
        )}

        <footer className="no-print">
          <Button tone="secondary" type="button" onClick={close} disabled={sendingEmail || exportingPdf}>
            Đóng
          </Button>
          <div className="spacer" />
          <Button tone="secondary" type="button" icon="mail" onClick={sendByEmail} disabled={sendingEmail || exportingPdf}>
            {sendingEmail ? 'Đang gửi email...' : 'Xuất qua Email'}
          </Button>
          {mode === 'excel' ? (
            <Button type="button" icon="download" onClick={downloadExcel} disabled={sendingEmail || exportingPdf}>
              Tải Excel (.xlsx)
            </Button>
          ) : (
            <>
              <Button tone="secondary" type="button" icon="print" onClick={() => window.print()} disabled={sendingEmail || exportingPdf}>
                In trang
              </Button>
              <Button type="button" icon="download" onClick={downloadPdf} disabled={sendingEmail || exportingPdf}>
                {exportingPdf ? 'Đang tạo PDF...' : 'Tải PDF (.pdf)'}
              </Button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
