import { BookingDetailDTO, BookingServiceItem, ExtraFeeItem, InvoiceItem } from '../types';
import { getFeeTypeLabel } from '../../shared/feeTypes';
import { BOOKING_STATUS, statusMeta } from '../statuses';
import { Button } from './UI';

interface InvoicePrintModalProps {
  detail: BookingDetailDTO;
  extraFees: ExtraFeeItem[];
  invoices?: InvoiceItem[];
  services?: BookingServiceItem[];
  close: () => void;
}

const formatVND = (val?: number | null) => `${Number(val || 0).toLocaleString('vi-VN')} ₫`;

export function InvoicePrintModal({ detail, extraFees, invoices = [], services = [], close }: InvoicePrintModalProps) {
  const grandTotal = Number(detail.grandTotalAmount ?? detail.totalOfBooking ?? 0);
  const paidAmount = Number(detail.paidAmount ?? 0);
  const remaining = grandTotal - paidAmount;
  const adjustments = invoices.filter(inv => inv.invoiceType === 'ADJUSTMENT');
  const isMultiRoom = (detail.roomNumber || '').includes(',');
  return (
    <div
      className="overlay print-invoice-overlay"
      style={{ zIndex: 40 }}
      onMouseDown={e => e.target === e.currentTarget && close()}
    >
      <div className="modal print-invoice-sheet" style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }}>
        <header className="no-print">
          <div>
            <p>HÓA ĐƠN THANH TOÁN</p>
            <h2>Đơn đặt phòng #{detail.bookingID}</h2>
          </div>
          <button className="close" type="button" onClick={close}>×</button>
        </header>

        <div style={{ padding: '24px 28px', color: '#0f172a', fontSize: 13.5, lineHeight: 1.6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #16382d', paddingBottom: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0, color: '#16382d', fontSize: 18 }}>LUBAKI RESORT &amp; SPA</h2>
              <small style={{ color: '#64748b' }}>Phiếu thanh toán lưu trú &amp; dịch vụ</small>
            </div>
            <div style={{ textAlign: 'right' }}>
              <b>Mã đơn: #{detail.bookingID}</b>
              <div style={{ fontSize: 12, color: '#334155' }}>
                Trạng thái: <b>{statusMeta(BOOKING_STATUS, detail.bookingStatus).label}</b>
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Ngày in: {new Date().toLocaleString('vi-VN')}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <div>Khách hàng: <b>{detail.customerName}</b></div>
            <div>Số điện thoại: <b>{detail.customerPhone || '—'}</b></div>
            <div>Phòng: <b>Phòng {detail.roomNumber} ({detail.roomTypeName || 'Tiêu chuẩn'})</b></div>
            <div>Thời gian: <b>{detail.checkInDate} → {detail.checkOutDate} ({detail.numberOfNight} đêm)</b></div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
            <thead>
              <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
                <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Khoản mục</th>
                <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                  {isMultiRoom
                    ? `Tiền phòng (${detail.roomNumber} · ${detail.numberOfNight} đêm)`
                    : `Tiền phòng (${detail.numberOfNight} đêm × ${formatVND(detail.pricePerNight)})`}
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>
                  {formatVND(detail.roomTotalAmount)}
                </td>
              </tr>
              {services.length > 0 ? (
                services.map(sv => (
                  <tr key={`sv-${sv.id}`}>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                      Dịch vụ: {sv.serviceName} ({sv.quantity} × {formatVND(sv.unitPrice)})
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>
                      {formatVND(sv.lineTotal)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Dịch vụ bổ sung</td>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>
                    {formatVND(detail.serviceTotalAmount)}
                  </td>
                </tr>
              )}
              {Number(detail.discountAmount || 0) > 0 && (
                <tr>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Giảm giá voucher</td>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right', color: '#059669' }}>
                    -{formatVND(detail.discountAmount)}
                  </td>
                </tr>
              )}
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Thuế VAT</td>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>
                  {formatVND(detail.taxAmount)}
                </td>
              </tr>
              {extraFees.map(ef => (
                <tr key={ef.id}>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                    Phụ thu: {getFeeTypeLabel(ef.typeName)}{ef.note ? ` (${ef.note})` : ''}
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>
                    {formatVND(ef.amount)}
                  </td>
                </tr>
              ))}
              {adjustments.map(adj => (
                <tr key={`adj-${adj.id}`}>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                    Chênh lệch cập nhật đơn #{adj.id}{adj.note ? ` (${adj.note})` : ''}
                  </td>
                  <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right' }}>
                    {formatVND(adj.amount)}
                  </td>
                </tr>
              ))}
              <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                <td style={{ padding: '10px', border: '1px solid #cbd5e1' }}>TỔNG THANH TOÁN</td>
                <td style={{ padding: '10px', border: '1px solid #cbd5e1', textAlign: 'right', color: '#16382d', fontSize: 15 }}>
                  {formatVND(grandTotal)}
                </td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Đã thanh toán</td>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right', color: '#059669' }}>
                  <b>{formatVND(paidAmount)}</b>
                </td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                  {remaining < 0 ? 'Chênh lệch cần hoàn lại khách' : 'Còn phải thanh toán'}
                </td>
                <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'right', color: remaining === 0 ? '#059669' : '#dc2626' }}>
                  <b>{formatVND(Math.abs(remaining))}</b>
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, textAlign: 'center', fontSize: 12 }}>
            <div style={{ width: '40%' }}><b>Khách hàng</b><br /><small>(Ký, ghi rõ họ tên)</small></div>
            <div style={{ width: '40%' }}><b>Nhân viên lập phiếu</b><br /><small>(Ký, đóng dấu)</small></div>
          </div>
        </div>

        <footer className="no-print">
          <Button tone="secondary" type="button" onClick={close}>Đóng</Button>
          <Button type="button" icon="print" onClick={() => window.print()}>In hóa đơn / Lưu PDF</Button>
        </footer>
      </div>
    </div>
  );
}
