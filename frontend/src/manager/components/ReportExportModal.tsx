import { useMemo, useRef, useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Button } from './UI';
import { Icon } from './Icon';
import { formatPeriodShort, RevenuePeriod } from './PeriodDateFilter';
import { API_URL, getErrorMessage, readManagerSession } from '../utils/managerAuth';
import { buildReportExcelBuffer } from '../utils/reportExcelExport';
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
  const periodLabel = formatPeriodShort(period, selectedDate);
  const defaultSubject = `[Lubaki Resort] Báo cáo thống kê ${periodLabel}`;
  const session = readManagerSession();

  const [recipientEmail, setRecipientEmail] = useState<string>(() => session?.email || '');
  const [emailSubject, setEmailSubject] = useState<string>(defaultSubject);
  const [emailMessage, setEmailMessage] = useState<string>('');
  const [includeAiInEmail, setIncludeAiInEmail] = useState<boolean>(true);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [emailNote, setEmailNote] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  const exportDateLabel = useMemo(() => new Date().toLocaleDateString('vi-VN'), []);
  const money = (n?: number) => `${Number(n || 0).toLocaleString('vi-VN')} ₫`;
  const totalRevenue = Number(data?.totalDoanhThu ?? 0);
  const bookingRevenue = Number(data?.doanhThuBooking ?? 0);
  const serviceRevenue = Number(data?.doanhThuPhuThu ?? 0);
  const penaltyRevenue = Number(data?.doanhThuPhiPhat ?? 0);
  const sharePct = (part: number, total: number) => (total > 0 ? `${((part / total) * 100).toFixed(1)}%` : '0.0%');

  const attachmentFileName = `Bao-cao-Lubaki-${selectedDate}.${mode === 'excel' ? 'xlsx' : 'pdf'}`;
  const totalRoomBookings = useMemo(
    () => roomTypeStats.reduce((sum, r) => sum + Number(r.soLuongRoom || 0), 0),
    [roomTypeStats],
  );
  const totalRoomRevenue = useMemo(
    () => roomTypeStats.reduce((sum, r) => sum + Number(r.doanhThuRoom || 0), 0),
    [roomTypeStats],
  );

  const recordExportLog = (format: 'EXCEL' | 'PDF') => {
    axios.post(`${API_URL}/manager/statics/export-log`, null, {
      params: { format, period, selectedDate },
    }).catch(() => {});
  };

  const downloadExcel = async () => {
    setExportingExcel(true);
    try {
      const buffer = await buildReportExcelBuffer({
        periodLabel,
        exportDateLabel,
        data,
        roomTypeStats,
        ratingStats,
        voucherStats,
        aiInsight,
      });
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Bao-cao-Lubaki-${selectedDate}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      recordExportLog('EXCEL');
      toast?.('Đã tải file báo cáo Excel!');
      close();
    } catch (err) {
      console.error('Lỗi xuất Excel:', err);
      toast?.('Không tạo được file Excel, vui lòng thử lại.');
    } finally {
      setExportingExcel(false);
    }
  };

  const buildPdfDoc = async () => {
    if (!previewRef.current) return null;
    const canvas = await html2canvas(previewRef.current, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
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
      `- Doanh thu lưu trú: ${money(bookingRevenue)} (${sharePct(bookingRevenue, totalRevenue)})`,
      `- Dịch vụ & phụ thu: ${money(serviceRevenue)} (${sharePct(serviceRevenue, totalRevenue)})`,
      `- Phí phạt hủy: ${money(penaltyRevenue)} (${sharePct(penaltyRevenue, totalRevenue)})`,
      `- TỔNG DOANH THU: ${money(totalRevenue)}`,
      '',
      '2. ĐẶT PHÒNG THEO LOẠI',
      ...(roomTypeStats.length > 0
        ? roomTypeStats.map((r) => `- ${r.nhomPhong}: ${r.soLuongRoom} lượt (${money(r.doanhThuRoom)})`)
        : ['- Chưa có dữ liệu']),
    ];
    if (aiInsight && includeAiInEmail) {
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

  const buildEmailReportPayload = () =>
    JSON.stringify({
      periodLabel,
      exportDate: exportDateLabel,
      formatLabel: mode === 'excel' ? 'Excel (.xlsx)' : 'PDF (A4)',
      totalRevenue: money(totalRevenue),
      bookingRevenue: money(bookingRevenue),
      bookingShare: sharePct(bookingRevenue, totalRevenue),
      serviceRevenue: money(serviceRevenue),
      serviceShare: sharePct(serviceRevenue, totalRevenue),
      penaltyRevenue: money(penaltyRevenue),
      penaltyShare: sharePct(penaltyRevenue, totalRevenue),
      roomTypes: roomTypeStats.map((r) => ({
        name: r.nhomPhong,
        count: Number(r.soLuongRoom || 0),
        revenue: money(r.doanhThuRoom),
        share: sharePct(Number(r.doanhThuRoom || 0), totalRoomRevenue),
      })),
      ratings: ratingStats.map((r) => ({
        name: r.typeName,
        score: `${Number(r.avgRating || 0).toFixed(1)} / 5`,
        count: Number(r.reviewCount || 0),
      })),
      vouchers: voucherStats.map((v) => {
        const rev = Number(v.totalRevenue || 0);
        const disc = Number(v.totalDiscount || 0);
        return {
          code: v.voucherCode,
          discountPercent: `${Number(v.discountPercent || 0)}%`,
          usage: `${v.usedCount} / ${v.usageLimit ?? '∞'}`,
          revenue: money(rev),
          discounted: money(disc),
        };
      }),
      aiInsight:
        aiInsight && includeAiInEmail
          ? {
              summary: aiInsight.summary,
              anomalies: aiInsight.anomalies,
              recommendations: aiInsight.recommendations,
            }
          : null,
    });

  const sendByEmail = async () => {
    const email = recipientEmail.trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setEmailNote({ type: 'error', text: 'Vui lòng nhập địa chỉ email người nhận hợp lệ.' });
      return;
    }

    setSendingEmail(true);
    setEmailNote(null);
    try {
      let fileBlob: Blob;

      if (mode === 'pdf') {
        const pdf = await buildPdfDoc();
        if (!pdf) {
          throw new Error('Không tạo được file PDF.');
        }
        fileBlob = pdf.output('blob');
      } else {
        const buffer = await buildReportExcelBuffer({
          periodLabel,
          exportDateLabel,
          data,
          roomTypeStats,
          ratingStats,
          voucherStats,
          aiInsight: includeAiInEmail ? aiInsight : null,
        });
        fileBlob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
      }

      const formData = new FormData();
      formData.append('period', period);
      formData.append('selectedDate', selectedDate);
      formData.append('recipientEmail', email);
      formData.append('subject', emailSubject.trim() || defaultSubject);
      if (emailMessage.trim()) {
        formData.append('note', emailMessage.trim());
      }
      formData.append('summary', buildEmailSummary());
      formData.append('reportData', buildEmailReportPayload());
      formData.append('file', fileBlob, attachmentFileName);

      const res = await axios.post<{ message?: string; email?: string }>(
        `${API_URL}/manager/statics/export-email`,
        formData,
      );
      const msg = res.data?.message || `Đã gửi báo cáo tới ${email}!`;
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

  const isBusy = sendingEmail || exportingPdf || exportingExcel;

  return (
    <div
      className="overlay print-invoice-overlay"
      style={{ zIndex: 40 }}
      onMouseDown={(e) => e.target === e.currentTarget && !isBusy && close()}
    >
      <div className="modal print-invoice-sheet report-export-modal">
        <header className="no-print report-export-header">
          <div>
            <p>BÁO CÁO QUẢN TRỊ LUBAKI RESORT</p>
            <h2>Xuất báo cáo {periodLabel}</h2>
          </div>
          <div className="report-export-header-meta">
            <span className={`report-mode-badge ${mode}`}>
              {mode === 'excel' ? 'Excel (.xlsx)' : 'PDF (Khổ A4)'}
            </span>
            <button className="close" type="button" onClick={close} disabled={isBusy} aria-label="Đóng">
              ×
            </button>
          </div>
        </header>

        <div className="report-export-body">
          {/* Cột trái: Bản xem trước báo cáo (cũng là nguồn xuất PDF A4) */}
          <div className="report-preview-pane">
            {mode === 'excel' && (
              <div className="no-print report-excel-sheets-bar">
                <strong style={{ color: '#16382d' }}>4 sheet được định dạng trong file Excel:</strong>
                <span className="report-sheet-chip">Doanh thu</span>
                <span className="report-sheet-chip">Loại phòng</span>
                <span className="report-sheet-chip">Đánh giá</span>
                <span className="report-sheet-chip">Voucher</span>
              </div>
            )}

            <div className="report-paper-sheet">
              <div
                ref={previewRef}
                style={{
                  background: '#ffffff',
                  color: '#1f2937',
                  fontSize: 12,
                  lineHeight: 1.5,
                }}
              >
                {/* Header thương hiệu Lubaki */}
                <div
                  style={{
                    background: '#16382d',
                    color: '#ffffff',
                    padding: '18px 22px',
                    borderBottom: '3px solid #c5a46d',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        border: '1.5px solid #c5a46d',
                        color: '#c5a46d',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'Georgia, serif',
                        fontSize: 20,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      L
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1.4, color: '#ffffff' }}>
                        LUBAKI RESORT &amp; SPA
                      </div>
                      <div style={{ fontSize: 11, color: '#d8e2dc', marginTop: 2 }}>
                        Báo cáo thống kê hoạt động &amp; hiệu quả kinh doanh
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 11, color: '#e5ebe7', whiteSpace: 'nowrap' }}>
                    <div>
                      Kỳ báo cáo: <strong style={{ color: '#e9cf96' }}>{periodLabel}</strong>
                    </div>
                    <div style={{ marginTop: 2 }}>Ngày xuất: {exportDateLabel}</div>
                  </div>
                </div>

                {/* Nội dung báo cáo */}
                <div style={{ padding: '18px 22px 20px' }}>
                  {/* 4 thẻ KPI tóm tắt */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                      gap: 8,
                      marginBottom: 16,
                    }}
                  >
                    <div
                      style={{
                        background: '#e1eae2',
                        border: '1px solid #c3d4c6',
                        borderRadius: 8,
                        padding: '9px 10px',
                      }}
                    >
                      <div style={{ fontSize: 10, color: '#214e3d', fontWeight: 600 }}>TỔNG DOANH THU</div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#16382d', marginTop: 3 }}>
                        {money(totalRevenue)}
                      </div>
                    </div>
                    <div
                      style={{
                        background: '#f7f5ef',
                        border: '1px solid #e5e0d4',
                        borderRadius: 8,
                        padding: '9px 10px',
                      }}
                    >
                      <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 600 }}>LƯU TRÚ ({sharePct(bookingRevenue, totalRevenue)})</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f2937', marginTop: 3 }}>
                        {money(bookingRevenue)}
                      </div>
                    </div>
                    <div
                      style={{
                        background: '#f7f5ef',
                        border: '1px solid #e5e0d4',
                        borderRadius: 8,
                        padding: '9px 10px',
                      }}
                    >
                      <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 600 }}>DỊCH VỤ ({sharePct(serviceRevenue, totalRevenue)})</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f2937', marginTop: 3 }}>
                        {money(serviceRevenue)}
                      </div>
                    </div>
                    <div
                      style={{
                        background: '#f7f5ef',
                        border: '1px solid #e5e0d4',
                        borderRadius: 8,
                        padding: '9px 10px',
                      }}
                    >
                      <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 600 }}>PHÍ PHẠT ({sharePct(penaltyRevenue, totalRevenue)})</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f2937', marginTop: 3 }}>
                        {money(penaltyRevenue)}
                      </div>
                    </div>
                  </div>

                  {/* Bảng 1: Tổng hợp doanh thu */}
                  <h4 style={sectionHeadingStyle}>1. Tổng hợp cơ cấu doanh thu</h4>
                  <table style={tableStyle}>
                    <thead>
                      <tr style={theadRowStyle}>
                        <th style={{ ...thStyle, textAlign: 'left' }}>Hạng mục doanh thu</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 78 }}>Tỷ trọng</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 130 }}>Số tiền (VNĐ)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>Doanh thu lưu trú (Tiền phòng)</td>
                        <td style={{ ...tdStyle, textAlign: 'right', color: '#64748b' }}>
                          {sharePct(bookingRevenue, totalRevenue)}
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>{money(bookingRevenue)}</td>
                      </tr>
                      <tr style={{ background: '#faf9f5' }}>
                        <td style={tdStyle}>Dịch vụ bổ sung &amp; phụ thu</td>
                        <td style={{ ...tdStyle, textAlign: 'right', color: '#64748b' }}>
                          {sharePct(serviceRevenue, totalRevenue)}
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>{money(serviceRevenue)}</td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>Phí phạt hủy / khách không đến</td>
                        <td style={{ ...tdStyle, textAlign: 'right', color: '#64748b' }}>
                          {sharePct(penaltyRevenue, totalRevenue)}
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>{money(penaltyRevenue)}</td>
                      </tr>
                      <tr style={{ background: '#e1eae2', fontWeight: 700 }}>
                        <td style={{ ...tdStyle, color: '#16382d' }}>TỔNG DOANH THU GHI NHẬN</td>
                        <td style={{ ...tdStyle, textAlign: 'right', color: '#16382d' }}>
                          {totalRevenue > 0 ? '100.0%' : '0.0%'}
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right', color: '#16382d' }}>{money(totalRevenue)}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Bảng 2: Đặt phòng theo loại */}
                  <h4 style={sectionHeadingStyle}>2. Tần suất đặt phòng theo loại</h4>
                  <table style={tableStyle}>
                    <thead>
                      <tr style={theadRowStyle}>
                        <th style={{ ...thStyle, textAlign: 'left' }}>Nhóm phòng</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 70 }}>Số lượt</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 72 }}>Tỷ trọng</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 125 }}>Doanh thu phòng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roomTypeStats.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ ...tdStyle, color: '#64748b', textAlign: 'center', fontStyle: 'italic' }}>
                            Chưa có dữ liệu đặt phòng trong kỳ này
                          </td>
                        </tr>
                      ) : (
                        <>
                          {roomTypeStats.map((r, idx) => {
                            const rev = Number(r.doanhThuRoom || 0);
                            return (
                              <tr key={r.nhomPhong} style={{ background: idx % 2 === 1 ? '#faf9f5' : '#ffffff' }}>
                                <td style={tdStyle}>{r.nhomPhong}</td>
                                <td style={{ ...tdStyle, textAlign: 'right' }}>{r.soLuongRoom}</td>
                                <td style={{ ...tdStyle, textAlign: 'right', color: '#64748b' }}>
                                  {sharePct(rev, totalRoomRevenue)}
                                </td>
                                <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600 }}>{money(rev)}</td>
                              </tr>
                            );
                          })}
                          <tr style={{ background: '#e1eae2', fontWeight: 700 }}>
                            <td style={{ ...tdStyle, color: '#16382d' }}>Tổng cộng</td>
                            <td style={{ ...tdStyle, textAlign: 'right', color: '#16382d' }}>{totalRoomBookings}</td>
                            <td style={{ ...tdStyle, textAlign: 'right', color: '#16382d' }}>
                              {totalRoomRevenue > 0 ? '100.0%' : '0.0%'}
                            </td>
                            <td style={{ ...tdStyle, textAlign: 'right', color: '#16382d' }}>{money(totalRoomRevenue)}</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>

                  {/* Bảng 3: Mức độ hài lòng */}
                  <h4 style={sectionHeadingStyle}>3. Mức độ hài lòng của khách hàng</h4>
                  <table style={tableStyle}>
                    <thead>
                      <tr style={theadRowStyle}>
                        <th style={{ ...thStyle, textAlign: 'left' }}>Loại phòng</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 95 }}>Điểm TB</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 95 }}>Lượt đánh giá</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ratingStats.length === 0 ? (
                        <tr>
                          <td colSpan={3} style={{ ...tdStyle, color: '#64748b', textAlign: 'center', fontStyle: 'italic' }}>
                            Chưa có đánh giá trong kỳ này
                          </td>
                        </tr>
                      ) : (
                        ratingStats.map((r, idx) => (
                          <tr key={r.typeName} style={{ background: idx % 2 === 1 ? '#faf9f5' : '#ffffff' }}>
                            <td style={tdStyle}>{r.typeName}</td>
                            <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, color: '#b45309' }}>
                              ★ {Number(r.avgRating).toFixed(1)} / 5
                            </td>
                            <td style={{ ...tdStyle, textAlign: 'right' }}>{r.reviewCount}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  {/* Bảng 4: Voucher */}
                  <h4 style={sectionHeadingStyle}>4. Hiệu quả khuyến mãi (Voucher)</h4>
                  <table style={{ ...tableStyle, marginBottom: aiInsight ? 14 : 6 }}>
                    <thead>
                      <tr style={theadRowStyle}>
                        <th style={{ ...thStyle, textAlign: 'left' }}>Mã voucher</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 95 }}>Lượt / Tối đa</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 108 }}>Doanh thu</th>
                        <th style={{ ...thStyle, textAlign: 'right', width: 122 }}>Đã giảm</th>
                      </tr>
                    </thead>
                    <tbody>
                      {voucherStats.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ ...tdStyle, color: '#64748b', textAlign: 'center', fontStyle: 'italic' }}>
                            Chưa có dữ liệu sử dụng voucher
                          </td>
                        </tr>
                      ) : (
                        voucherStats.map((v, idx) => {
                          const rev = Number(v.totalRevenue || 0);
                          const disc = Number(v.totalDiscount || 0);
                          const pct = rev > 0 ? `${((disc / rev) * 100).toFixed(1)}%` : '0%';
                          return (
                            <tr key={v.voucherCode} style={{ background: idx % 2 === 1 ? '#faf9f5' : '#ffffff' }}>
                              <td style={{ ...tdStyle, fontWeight: 600 }}>
                                {v.voucherCode} <span style={{ color: '#64748b', fontWeight: 400 }}>(-{v.discountPercent}%)</span>
                              </td>
                              <td style={{ ...tdStyle, textAlign: 'right' }}>
                                {v.usedCount} / {v.usageLimit ?? '∞'}
                              </td>
                              <td style={{ ...tdStyle, textAlign: 'right' }}>{money(rev)}</td>
                              <td style={{ ...tdStyle, textAlign: 'right', color: '#b91c1c' }}>
                                {money(disc)} <span style={{ color: '#64748b' }}>({pct})</span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>

                  {/* Mục 5: Nhận xét từ AI (nếu có) */}
                  {aiInsight && (
                    <div
                      style={{
                        background: '#fdfaf3',
                        border: '1px solid #eadcc2',
                        borderRadius: 8,
                        padding: '11px 13px',
                        marginTop: 8,
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#16382d', marginBottom: 6 }}>
                        5. Nhận xét &amp; đề xuất từ AI
                      </div>
                      <p style={{ margin: '0 0 6px', fontSize: 11.5, color: '#1f2937' }}>{aiInsight.summary}</p>
                      {aiInsight.anomalies.length > 0 && (
                        <div style={{ marginTop: 5 }}>
                          <strong style={{ fontSize: 11, color: '#92400e' }}>Điểm bất thường:</strong>
                          <ul style={{ margin: '3px 0 0', paddingLeft: 16, fontSize: 11, color: '#374151' }}>
                            {aiInsight.anomalies.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {aiInsight.recommendations.length > 0 && (
                        <div style={{ marginTop: 5 }}>
                          <strong style={{ fontSize: 11, color: '#16382d' }}>Đề xuất hành động:</strong>
                          <ul style={{ margin: '3px 0 0', paddingLeft: 16, fontSize: 11, color: '#374151' }}>
                            {aiInsight.recommendations.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Footer tài liệu */}
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 8,
                      borderTop: '1px solid #e5e7eb',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 10.5,
                      color: '#6b7280',
                    }}
                  >
                    <span>Tài liệu nội bộ · Hệ thống quản trị Lubaki Resort &amp; Spa</span>
                    <span>Xuất ngày {exportDateLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cột phải: Form gửi Email báo cáo */}
          <aside className="no-print report-email-pane">
            <div className="report-email-card">
              <div className="report-email-card-head">
                <div className="report-email-icon-box">
                  <Icon name="mail" size={17} />
                </div>
                <div>
                  <h3>Gửi báo cáo qua Email</h3>
                  <p>Gửi kèm file {mode === 'excel' ? 'Excel' : 'PDF'} và bảng tóm tắt số liệu định dạng HTML.</p>
                </div>
              </div>

              <div className="report-field">
                <label htmlFor="report-email-input">
                  Email người nhận <span style={{ color: '#b91c1c' }}>*</span>
                </label>
                <input
                  id="report-email-input"
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="vd: quanly@lubakiresort.vn"
                  disabled={isBusy}
                />
              </div>

              <div className="report-field">
                <label htmlFor="report-email-subject">Tiêu đề email</label>
                <input
                  id="report-email-subject"
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder={defaultSubject}
                  disabled={isBusy}
                />
              </div>

              <div className="report-field">
                <label htmlFor="report-email-message">Lời nhắn kèm theo (tùy chọn)</label>
                <textarea
                  id="report-email-message"
                  rows={3}
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Nhập ghi chú gửi Ban Giám đốc hoặc bộ phận liên quan..."
                  disabled={isBusy}
                />
              </div>

              <div className="report-attachment-pill">
                <span className={`report-attachment-ext ${mode === 'excel' ? 'xlsx' : 'pdf'}`}>
                  {mode === 'excel' ? 'XLSX' : 'PDF'}
                </span>
                <div className="report-attachment-info">
                  <b title={attachmentFileName}>{attachmentFileName}</b>
                  <small>Đính kèm tự động khi bấm gửi</small>
                </div>
              </div>

              {aiInsight ? (
                <label className="report-ai-toggle">
                  <input
                    type="checkbox"
                    checked={includeAiInEmail}
                    onChange={(e) => setIncludeAiInEmail(e.target.checked)}
                    disabled={isBusy}
                  />
                  <span>Đính kèm nhận xét &amp; đề xuất từ AI vào nội dung email và file báo cáo.</span>
                </label>
              ) : (
                <div className="report-ai-hint">
                  Mẹo: Bấm <strong>“Phân tích bằng AI”</strong> ở màn hình Báo cáo trước khi xuất nếu muốn kèm nhận xét AI.
                </div>
              )}

              {emailNote && (
                <div className={`report-email-alert ${emailNote.type}`}>{emailNote.text}</div>
              )}

              <Button
                type="button"
                icon="mail"
                onClick={sendByEmail}
                disabled={isBusy}
                tone="primary"
              >
                {sendingEmail ? 'Đang gửi email...' : 'Gửi báo cáo qua Email'}
              </Button>
            </div>
          </aside>
        </div>

        <footer className="no-print">
          <Button tone="secondary" type="button" onClick={close} disabled={isBusy}>
            Đóng
          </Button>
          <div className="spacer" />
          {mode === 'excel' ? (
            <Button type="button" icon="download" onClick={downloadExcel} disabled={isBusy}>
              {exportingExcel ? 'Đang tạo Excel...' : 'Tải Excel (.xlsx)'}
            </Button>
          ) : (
            <>
              <Button tone="secondary" type="button" icon="print" onClick={() => window.print()} disabled={isBusy}>
                In trang
              </Button>
              <Button type="button" icon="download" onClick={downloadPdf} disabled={isBusy}>
                {exportingPdf ? 'Đang tạo PDF...' : 'Tải PDF (.pdf)'}
              </Button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}

const sectionHeadingStyle: React.CSSProperties = {
  margin: '12px 0 6px',
  color: '#16382d',
  fontSize: 12.5,
  fontWeight: 700,
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  marginBottom: 12,
  fontSize: 11.5,
};

const theadRowStyle: React.CSSProperties = {
  background: '#eaf0ec',
};

const thStyle: React.CSSProperties = {
  padding: '7px 9px',
  border: '1px solid #d4dad3',
  borderBottom: '2px solid #16382d',
  color: '#16382d',
  fontWeight: 700,
  fontSize: 11,
};

const tdStyle: React.CSSProperties = {
  padding: '6px 9px',
  border: '1px solid #dce3dd',
};
