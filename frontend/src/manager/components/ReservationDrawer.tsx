import { useState, useEffect } from 'react';
import axios from 'axios';
import { Icon } from './Icon';
import { Button, Badge } from './UI';
import { AddExtraFeeModal } from './AddExtraFeeModal';
import { NoShowModal } from './NoShowModal';
import { InvoicePrintModal } from './InvoicePrintModal';
import { getFeeTypeLabel } from '../../shared/feeTypes';
import { BOOKING_STATUS, INVOICE_STATUS, statusMeta } from '../statuses';
import { getRoomThumbnail } from '../screens/RoomsScreen';
import { API_URL, getErrorMessage, resolveAssetUrl, toLocalDateString } from '../utils/managerAuth';

const invoiceTypeLabels: Record<string, string> = { BOOKING: 'Hóa đơn đặt phòng', EXTRA_FEE: 'Hóa đơn phụ thu', ADJUSTMENT: 'Chênh lệch cập nhật đơn' };
const paymentMethodLabels: Record<string, string> = {
  CASH: 'Tiền mặt',
  BANK_TRANSFER: 'Chuyển khoản',
  VNPAY: 'VNPay',
  MOCK_CARD: 'Thẻ (mô phỏng)',
  MOCK_MOMO: 'MoMo (mô phỏng)',
};
import { Reservation, BookingDTO, BookingDetailDTO, BookingCancellationInfo, ExtraFeeItem, InvoiceItem, BookingServiceItem } from '../types';


const refundStatusLabels: Record<string, string> = {
  PENDING: 'Chờ kế toán hoàn tiền',
  AWAITING_VERIFICATION: 'Chờ đối soát giao dịch',
  NOT_REQUIRED: 'Không có khoản hoàn',
  REFUNDED: 'Đã hoàn tiền'
};

function getStatusTone(status?: string) {
  return statusMeta(BOOKING_STATUS, status?.toUpperCase()).tone;
}

export function ReservationDrawer({
  item,
  close,
  toast,
  onRefresh
}: {
  item: Reservation | BookingDTO | any;
  close: () => void;
  toast: (x: string) => void;
  onRefresh?: () => void;
}) {
  const bookingId = 
    item?.bookingID || 
    (typeof item?.id === 'number' ? item.id : parseInt(String(item?.id || '').replace(/\D/g, ''), 10)) || 
    1;

  const [detail, setDetail] = useState<BookingDetailDTO | null>(null);
  const [extraFees, setExtraFees] = useState<ExtraFeeItem[]>([]);
  const [services, setServices] = useState<BookingServiceItem[]>([]);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [showExtraFeeModal, setShowExtraFeeModal] = useState<boolean>(false);
  const [showNoShowModal, setShowNoShowModal] = useState<boolean>(false);
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false);
  const [rejectReason, setRejectReason] = useState<string>('');
  const [showPrintPreview, setShowPrintPreview] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [cancellation, setCancellation] = useState<BookingCancellationInfo | null>(null);
  const [editingTime, setEditingTime] = useState<boolean>(false);
  const [timeForm, setTimeForm] = useState({
    checkInDate: '',
    checkInTime: '14:00',
    checkOutDate: '',
    checkOutTime: '12:00',
  });

  const fetchDetail = () => {
    setLoading(true);
    setError('');

    Promise.all([
      axios.get<BookingDetailDTO>(`${API_URL}/manager/bookingdetail/${bookingId}`),
      axios.get<ExtraFeeItem[]>(`${API_URL}/manager/bookings/${bookingId}/extra-fees`).catch(() => ({ data: [] })),
      // Đơn chưa hủy trả về 404
      axios.get<BookingCancellationInfo>(`${API_URL}/manager/bookings/${bookingId}/cancellation`).catch(() => ({ data: null })),
      axios.get<InvoiceItem[]>(`${API_URL}/manager/bookings/${bookingId}/invoices`).catch(() => ({ data: [] })),
      axios.get<BookingServiceItem[]>(`${API_URL}/manager/bookings/${bookingId}/services`).catch(() => ({ data: [] })),
    ])
      .then(([resDetail, resFees, resCancellation, resInvoices, resServices]) => {
        setDetail(resDetail.data);
        setTimeForm({
          checkInDate: resDetail.data.checkInDate || '',
          checkInTime: (resDetail.data.checkInTime || '14:00:00').slice(0, 5),
          checkOutDate: resDetail.data.checkOutDate || '',
          checkOutTime: (resDetail.data.checkOutTime || '12:00:00').slice(0, 5),
        });
        setExtraFees(Array.isArray(resFees.data) ? resFees.data : []);
        setInvoices(Array.isArray(resInvoices.data) ? resInvoices.data : []);
        setServices(Array.isArray(resServices.data) ? resServices.data : []);
        setCancellation(resCancellation.data);
      })
      .catch(err => {
        console.error("Lỗi kết nối API chi tiết đơn đặt phòng:", err);
        setError('Không thể tải dữ liệu thời gian thực từ máy chủ.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDetail();
  }, [bookingId]);

  const handleUpdateStatus = (newStatus: string, msg: string, reason?: string, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) {
      return;
    }
    setActionLoading(true);
    axios.put(`${API_URL}/manager/bookings/${bookingId}/status`, null, {
      params: reason ? { status: newStatus, reason } : { status: newStatus }
    })
      .then(() => {
        toast(msg);
        setShowRejectModal(false);
        setRejectReason('');
        fetchDetail();
        onRefresh?.();
      })
      .catch(err => {
        console.error('Lỗi cập nhật trạng thái:', err);
        toast(getErrorMessage(err, 'Cập nhật trạng thái thất bại, vui lòng thử lại.'));
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  // Xác nhận đã hoàn tiền cho đơn hủy / bị từ chối có khoản hoàn
  const handleMarkRefunded = () => {
    if (!window.confirm(`Xác nhận đã hoàn tiền cho đơn #${bookingId}?`)) {
      return;
    }
    setActionLoading(true);
    axios.put(`${API_URL}/manager/bookings/${bookingId}/cancellation/refunded`)
      .then(() => {
        toast('Đã xác nhận hoàn tiền cho khách hàng');
        fetchDetail();
        onRefresh?.();
      })
      .catch(err => {
        console.error('Lỗi xác nhận hoàn tiền:', err);
        toast(getErrorMessage(err, 'Không thể xác nhận hoàn tiền.'));
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  // Xác nhận đã thu thêm hoặc đã hoàn tiền cho hóa đơn chênh lệch (ADJUSTMENT) tại quầy
  const handleSettleAdjustment = (inv: InvoiceItem) => {
    const isRefund = Number(inv.amount || 0) < 0;
    const msg = isRefund ? 'Đã xác nhận hoàn tiền chênh lệch cho khách' : 'Đã xác nhận thu thêm chênh lệch';
    setActionLoading(true);
    axios.put(`${API_URL}/manager/bookings/${bookingId}/invoices/${inv.id}/settle`)
      .then(() => {
        toast(msg);
        fetchDetail();
        onRefresh?.();
      })
      .catch(err => {
        console.error('Lỗi xử lý hóa đơn chênh lệch:', err);
        toast(getErrorMessage(err, 'Không thể xác nhận hóa đơn chênh lệch.'));
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  // Xác nhận đã thu toàn bộ phụ phí chưa lập hóa đơn khi khách đã CHECKED_OUT
  const handleSettleExtraFees = () => {
    if (!window.confirm(`Xác nhận đã thu đủ các khoản phụ phí phát sinh cho đơn #${bookingId}?`)) {
      return;
    }
    setActionLoading(true);
    axios.post(`${API_URL}/manager/bookings/${bookingId}/extra-fees/settle`)
      .then(() => {
        toast('Đã xác nhận thu phụ phí và lập hóa đơn');
        fetchDetail();
        onRefresh?.();
      })
      .catch(err => {
        console.error('Lỗi xác nhận thu phụ phí:', err);
        toast(getErrorMessage(err, 'Không thể xác nhận thu phụ phí.'));
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  const handleSaveCheckTimes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!timeForm.checkInDate || !timeForm.checkOutDate || timeForm.checkOutDate <= timeForm.checkInDate) {
      toast('Ngày trả phòng phải sau ngày nhận phòng!');
      return;
    }
    setActionLoading(true);
    axios.put(`${API_URL}/manager/bookingdetail`, null, {
      params: {
        CheckInDate: timeForm.checkInDate,
        CheckInTime: timeForm.checkInTime.length === 5 ? `${timeForm.checkInTime}:00` : timeForm.checkInTime,
        CheckOutDate: timeForm.checkOutDate,
        CheckOutTime: timeForm.checkOutTime.length === 5 ? `${timeForm.checkOutTime}:00` : timeForm.checkOutTime,
        bookingId,
      },
    })
      .then(() => {
        toast('Đã cập nhật ngày/giờ nhận - trả phòng!');
        setEditingTime(false);
        fetchDetail();
        onRefresh?.();
      })
      .catch(err => {
        console.error('Lỗi cập nhật giờ check-in/out:', err);
        toast(getErrorMessage(err, 'Không thể cập nhật thời gian lưu trú.'));
      })
      .finally(() => {
        setActionLoading(false);
      });
  };

  const formatVND = (val?: number | null) => `${Number(val || 0).toLocaleString('vi-VN')} ₫`;

  const formatDateTime = (val?: string | null) => {
    if (!val) return '—';
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return val;
      return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return val;
    }
  };

  return (
    <>
      <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
        <aside className="drawer">
          <header>
            <div>
              <p>CHI TIẾT ĐẶT PHÒNG</p>
              <h2>#{detail?.bookingID || bookingId}</h2>
            </div>
            <button className="close" onClick={close} type="button">×</button>
          </header>

          {loading ? (
            <div className="drawer-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
              <p style={{ color: '#888', fontStyle: 'italic' }}>Đang tải dữ liệu từ máy chủ...</p>
            </div>
          ) : error && !detail ? (
            <div className="drawer-body" style={{ padding: 24 }}>
              <div style={{ color: '#e53e3e', marginBottom: 12 }}>{error}</div>
              <Button onClick={() => fetchDetail()}>Thử lại</Button>
            </div>
          ) : detail ? (
            <div className="drawer-body">
              {/* Thanh trạng thái */}
              <div className="status-panel">
                <Badge tone={getStatusTone(detail.bookingStatus)}>{statusMeta(BOOKING_STATUS, detail.bookingStatus).label}</Badge>
                <span>Thanh toán: <b>{statusMeta(INVOICE_STATUS, detail.paymentStatus).label}</b></span>
              </div>

              {detail.bookingStatus === 'REJECTED' ? (
                <section>
                  <h3>Thông tin từ chối đơn</h3>
                  {cancellation ? (() => {
                    const rejectReason = (cancellation.reason || '')
                      .replace(/^Quản lý từ chối:\s*/i, '')
                      .trim() || cancellation.note || '—';
                    const extraNote = cancellation.note && cancellation.note.trim() !== rejectReason
                      ? cancellation.note.trim()
                      : '';
                    return (
                      <>
                        <div className="invoice-lines">
                          <p><span>Lý do từ chối</span><b style={{ color: '#b91c1c' }}>{rejectReason}</b></p>
                          {extraNote && <p><span>Ghi chú</span><b>{extraNote}</b></p>}
                          <p><span>Thời điểm từ chối</span><b>{formatDateTime(cancellation.cancelledAt)}</b></p>
                          {Number(cancellation.refundAmount || 0) > 0 ? (
                            <>
                              <p><span>Số tiền hoàn lại</span><b>{formatVND(cancellation.refundAmount)}</b></p>
                              <p><span>Trạng thái hoàn tiền</span><b>{refundStatusLabels[cancellation.refundStatus] || cancellation.refundStatus}</b></p>
                            </>
                          ) : (
                            <p><span>Hoàn tiền</span><b>Không phát sinh (đơn chưa thanh toán)</b></p>
                          )}
                        </div>
                        {(cancellation.refundStatus === 'PENDING' || cancellation.refundStatus === 'AWAITING_VERIFICATION') &&
                          Number(cancellation.refundAmount || 0) > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                            <Button tone="primary" onClick={handleMarkRefunded} disabled={actionLoading}>
                              Xác nhận đã hoàn tiền
                            </Button>
                          </div>
                        )}
                      </>
                    );
                  })() : (
                    <div className="invoice-lines">
                      <p><span>Lý do từ chối</span><b style={{ color: '#b91c1c' }}>Đơn đã bị quản lý từ chối</b></p>
                    </div>
                  )}
                </section>
              ) : cancellation && (
                <section>
                  <h3>Thông tin hủy phòng</h3>
                  <div className="invoice-lines">
                    <p><span>Lý do hủy</span><b>{cancellation.reason}</b></p>
                    {cancellation.note && <p><span>Ghi chú</span><b>{cancellation.note}</b></p>}
                    <p><span>Thời điểm hủy</span><b>{formatDateTime(cancellation.cancelledAt)}</b></p>
                    <p><span>Phí hủy ({Number(cancellation.penaltyPercent)}%)</span><b>{formatVND(cancellation.penaltyAmount)}</b></p>
                    <p><span>Số tiền hoàn lại</span><b>{formatVND(cancellation.refundAmount)}</b></p>
                    <p><span>Trạng thái hoàn tiền</span><b>{refundStatusLabels[cancellation.refundStatus] || cancellation.refundStatus}</b></p>
                  </div>
                  {(cancellation.refundStatus === 'PENDING' || cancellation.refundStatus === 'AWAITING_VERIFICATION') &&
                    Number(cancellation.refundAmount || 0) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                      <Button tone="primary" onClick={handleMarkRefunded} disabled={actionLoading}>
                        Xác nhận đã hoàn tiền
                      </Button>
                    </div>
                  )}
                </section>
              )}

              {/* Thông tin khách hàng */}
              <section>
                <h3>Thông tin khách hàng</h3>
                <div className="info-grid">
                  <label>Họ và tên<b>{detail.customerName || 'Khách vãng lai'}</b></label>
                  <label>Mã khách hàng<b>{detail.customerID ? `KH-${String(detail.customerID).padStart(4, '0')}` : 'Vãng lai'}</b></label>
                  <label>Email<b>{detail.customerEmail || '—'}</b></label>
                  <label>Số điện thoại<b>{detail.customerPhone || '—'}</b></label>
                </div>
              </section>

              {/* Thông tin lưu trú */}
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ margin: 0 }}>Thông tin lưu trú</h3>
                  {!['CHECKED_OUT', 'CANCELLED', 'REJECTED', 'EXPIRED'].includes(detail.bookingStatus) && (
                    <button
                      type="button"
                      className="add-charge"
                      style={{ margin: 0, padding: '4px 10px', fontSize: 12 }}
                      onClick={() => setEditingTime(v => !v)}
                    >
                      {editingTime ? 'Đóng' : 'Đổi ngày / giờ'}
                    </button>
                  )}
                </div>

                <div className="room-summary">
                  <img 
                    src={getRoomThumbnail(detail.roomImageUrl, detail.roomTypeName)} 
                    alt={detail.roomNumber || 'Phòng'}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getRoomThumbnail(null, detail.roomTypeName);
                    }}
                  />
                  <div>
                    <b>Phòng {detail.roomNumber} · {detail.roomTypeName || 'Phòng tiêu chuẩn'}</b>
                    <p>{detail.numberOfNight} đêm · {formatVND(detail.pricePerNight)} / đêm</p>
                    <small>
                      {detail.checkInDate || '—'} ({(detail.checkInTime || '14:00').slice(0, 5)}) → {detail.checkOutDate || '—'} ({(detail.checkOutTime || '12:00').slice(0, 5)})
                    </small>
                  </div>
                </div>

                {editingTime && (
                  <form
                    onSubmit={handleSaveCheckTimes}
                    className="form-grid"
                    style={{ marginTop: 12, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}
                  >
                    <label>
                      Ngày nhận phòng
                      <input
                        type="date"
                        required
                        value={timeForm.checkInDate}
                        onChange={e => setTimeForm(f => ({ ...f, checkInDate: e.target.value }))}
                      />
                    </label>
                    <label>
                      Giờ nhận phòng
                      <input
                        type="time"
                        required
                        value={timeForm.checkInTime}
                        onChange={e => setTimeForm(f => ({ ...f, checkInTime: e.target.value }))}
                      />
                    </label>
                    <label>
                      Ngày trả phòng
                      <input
                        type="date"
                        required
                        value={timeForm.checkOutDate}
                        onChange={e => setTimeForm(f => ({ ...f, checkOutDate: e.target.value }))}
                      />
                    </label>
                    <label>
                      Giờ trả phòng
                      <input
                        type="time"
                        required
                        value={timeForm.checkOutTime}
                        onChange={e => setTimeForm(f => ({ ...f, checkOutTime: e.target.value }))}
                      />
                    </label>
                    <div className="wide" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <Button tone="secondary" type="button" onClick={() => setEditingTime(false)}>Hủy</Button>
                      <Button type="submit" disabled={actionLoading}>Lưu thời gian</Button>
                    </div>
                  </form>
                )}
              </section>

              {/* Chi tiết phụ phí phát sinh (QTI-01: chỉ thêm khi đang lưu trú hoặc đã trả phòng trước khi thanh toán phụ thu cuối) */}
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ margin: 0 }}>Chi phí phát sinh ({extraFees.length})</h3>
                  {(detail.bookingStatus === 'CHECKED_IN' ||
                    (detail.bookingStatus === 'CHECKED_OUT' &&
                      !invoices.some(inv => inv.invoiceType === 'EXTRA_FEE' && inv.status === 'PAID'))) && (
                    <button 
                      type="button" 
                      className="add-charge" 
                      style={{ margin: 0, padding: '4px 10px', fontSize: 12 }}
                      onClick={() => setShowExtraFeeModal(true)}
                    >
                      <Icon name="plus"/> Thêm phụ phí
                    </button>
                  )}
                </div>

                {extraFees.length === 0 ? (
                  <p style={{ color: '#888', fontStyle: 'italic', fontSize: 13, margin: '8px 0' }}>
                    Chưa có chi phí phát sinh nào được ghi nhận.
                  </p>
                ) : (
                  <div className="invoice-lines" style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                    {extraFees.map(ef => {
                      const imgHref = resolveAssetUrl(ef.evidenceImgUrl) || null;
                      return (
                        <p key={ef.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span>
                            <b>{getFeeTypeLabel(ef.typeName)}</b>
                            {ef.note && <small style={{ display: 'block', color: '#64748b' }}>{ef.note}</small>}
                            {imgHref && (
                              <a
                                href={imgHref}
                                target="_blank"
                                rel="noreferrer"
                                style={{ display: 'inline-block', fontSize: 11.5, color: '#2563eb', marginTop: 2 }}
                              >
                                Xem ảnh minh chứng
                              </a>
                            )}
                            <small style={{ display: 'block', color: ef.invoiceID ? '#059669' : '#b45309' }}>
                              {ef.invoiceID ? `Đã lập hóa đơn #${ef.invoiceID}` : 'Chưa lập hóa đơn · thu khi trả phòng'}
                            </small>
                          </span>
                          <b style={{ color: '#e53e3e' }}>+{formatVND(ef.amount)}</b>
                        </p>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Chi tiết thanh toán */}
              <section>
                <h3>Chi tiết thanh toán</h3>
                <div className="invoice-lines">
                  <p>
                    <span>Tiền phòng ({detail.numberOfNight} đêm)</span>
                    <b>{formatVND(detail.roomTotalAmount)}</b>
                  </p>
                  <p>
                    <span>Dịch vụ bổ sung ({services.length} mục)</span>
                    <b>{formatVND(detail.serviceTotalAmount)}</b>
                  </p>
                  {services.length > 0 && (
                    <div style={{ margin: '4px 0 8px 12px', paddingLeft: 10, borderLeft: '2px solid #cbd5e1' }}>
                      {services.map(sv => (
                        <p key={sv.id} style={{ fontSize: 12, color: '#475569', margin: '2px 0' }}>
                          <span>{sv.serviceName} × {sv.quantity} ({formatVND(sv.unitPrice)})</span>
                          <b>{formatVND(sv.lineTotal)}</b>
                        </p>
                      ))}
                    </div>
                  )}
                  {Number(detail.discountAmount || 0) > 0 && (
                    <p style={{ color: '#10b981' }}>
                      <span>Giảm giá voucher</span>
                      <b>-{formatVND(detail.discountAmount)}</b>
                    </p>
                  )}
                  <p>
                    <span>Thuế VAT (trên phòng + dịch vụ)</span>
                    <b>{formatVND(detail.taxAmount)}</b>
                  </p>
                  <p>
                    <span>Phụ thu phát sinh ({extraFees.length} mục · không tính thuế)</span>
                    <b style={{ color: Number(detail.extraFeeTotalAmount || 0) > 0 ? '#e53e3e' : undefined }}>
                      {formatVND(detail.extraFeeTotalAmount)}
                    </b>
                  </p>
                  <p style={{ color: '#64748b' }}>
                    <span>Giá trị đơn chưa thuế</span>
                    <b>{formatVND(detail.totalOfBooking)}</b>
                  </p>
                  <p className="total">
                    <span>Tổng thanh toán</span>
                    <b>{formatVND(detail.grandTotalAmount ?? detail.totalOfBooking)}</b>
                  </p>
                  <p>
                    <span>Đã thanh toán</span>
                    <b style={{ color: '#059669' }}>{formatVND(detail.paidAmount)}</b>
                  </p>
                  {Number(detail.uninvoicedExtraFeeAmount || 0) > 0 && (
                    <p style={{ color: '#b45309' }}>
                      <span>Phụ thu chờ thu khi trả phòng</span>
                      <b>{formatVND(detail.uninvoicedExtraFeeAmount)}</b>
                    </p>
                  )}
                </div>
              </section>

              {/* Hóa đơn: đặt phòng (có thuế) và phụ thu (không thuế, kèm từng khoản phí) */}
              <section>
                <h3>Hóa đơn ({invoices.length})</h3>
                {invoices.length === 0 ? (
                  <p style={{ color: '#888', fontStyle: 'italic', fontSize: 13, margin: '8px 0' }}>Đơn chưa có hóa đơn.</p>
                ) : (
                  invoices.map(inv => {
                    const meta = statusMeta(INVOICE_STATUS, inv.status);
                    const feesOfInvoice = extraFees.filter(ef => ef.invoiceID === inv.id);
                    return (
                      <div key={inv.id} className="invoice-lines" style={{ background: '#f8faf9', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 10 }}>
                        <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span><b>{invoiceTypeLabels[inv.invoiceType] ?? inv.invoiceType} #{inv.id}</b></span>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </p>
                        <p><span>Phương thức</span><b>{inv.paymentMethod ? (paymentMethodLabels[inv.paymentMethod] ?? inv.paymentMethod) : 'Chưa thanh toán'}</b></p>
                        <p><span>Thuế</span><b>{Number(inv.taxPercent || 0)}%</b></p>
                        <p><span>Ngày tạo</span><b>{formatDateTime(inv.createAt)}</b></p>
                        {inv.payerBankName && (
                          <p><span>Người chuyển khoản</span><b>{inv.payerAccountHolder} · {inv.payerBankName} ***{inv.payerAccountLast4}</b></p>
                        )}
                        {inv.invoiceType === 'EXTRA_FEE' && (
                          <div style={{ margin: '6px 0', paddingLeft: 10, borderLeft: '3px solid #e53e3e' }}>
                            <small style={{ color: '#64748b' }}>Chi tiết phụ thu trong hóa đơn:</small>
                            {feesOfInvoice.length === 0 ? (
                              <p><span style={{ color: '#888' }}>Không tìm thấy khoản phí nào</span><b>—</b></p>
                            ) : feesOfInvoice.map(ef => (
                              <p key={ef.id}>
                                <span>{getFeeTypeLabel(ef.typeName)}{ef.note ? ` · ${ef.note}` : ''}</span>
                                <b>{formatVND(ef.amount)}</b>
                              </p>
                            ))}
                          </div>
                        )}
                        {inv.note && <p><span>Ghi chú</span><b style={{ fontWeight: 400 }}>{inv.note}</b></p>}
                        <p className="total">
                          <span>{Number(inv.amount || 0) < 0 ? 'Số tiền hoàn lại' : 'Số tiền'}</span>
                          <b style={{ color: Number(inv.amount || 0) < 0 ? '#dc2626' : undefined }}>
                            {formatVND(inv.amount)}
                          </b>
                        </p>
                        {inv.invoiceType === 'ADJUSTMENT' && inv.status === 'UNPAID' &&
                          !['CANCELLED', 'REJECTED', 'EXPIRED'].includes(detail.bookingStatus) && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                            <Button
                              tone={Number(inv.amount || 0) < 0 ? 'secondary' : 'primary'}
                              onClick={() => handleSettleAdjustment(inv)}
                              disabled={actionLoading}
                            >
                              {Number(inv.amount || 0) < 0 ? 'Xác nhận đã hoàn tiền' : 'Xác nhận đã thu thêm'}
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                {extraFees.some(ef => !ef.invoiceID) && (
                  <div className="invoice-lines" style={{ background: '#fffbeb', padding: '10px 14px', borderRadius: 8, border: '1px solid #fde68a' }}>
                    <p><b>Phụ thu chưa lập hóa đơn</b><small style={{ color: '#b45309' }}>Sẽ lập khi khách trả phòng</small></p>
                    {extraFees.filter(ef => !ef.invoiceID).map(ef => (
                      <p key={ef.id}>
                        <span>{getFeeTypeLabel(ef.typeName)}{ef.note ? ` · ${ef.note}` : ''}</span>
                        <b>{formatVND(ef.amount)}</b>
                      </p>
                    ))}
                    {detail.bookingStatus === 'CHECKED_OUT' && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                        <Button tone="primary" onClick={handleSettleExtraFees} disabled={actionLoading}>
                          Xác nhận đã thu phụ phí
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Lịch sử trạng thái */}
              <section>
                <h3>Lịch sử trạng thái</h3>
                <div className="history">
                  <p>
                    <i/>
                    <span>
                      <b>Tạo yêu cầu đặt phòng</b>
                      <small>{formatDateTime(detail.createdAt)}</small>
                    </span>
                  </p>
                  <p>
                    <i/>
                    <span>
                      <b>Trạng thái: {statusMeta(BOOKING_STATUS, detail.bookingStatus).label}</b>
                      <small>Thanh toán: {statusMeta(INVOICE_STATUS, detail.paymentStatus).label}</small>
                    </span>
                  </p>
                </div>
              </section>
            </div>
          ) : (
            <div className="drawer-body" style={{ padding: 24, color: '#888' }}>
              Không tìm thấy thông tin đơn đặt phòng #{bookingId}.
            </div>
          )}

          <footer>
            <Button
              tone="secondary"
              icon="print"
              onClick={() => setShowPrintPreview(true)}
              disabled={!detail || ['CANCELLED', 'REJECTED', 'EXPIRED'].includes(detail.bookingStatus)}
            >
              In hóa đơn
            </Button>
            <div className="spacer"/>

            {/* Từ ngày check-in, nhân viên mới ghi nhận được khách không đến */}
            {(detail?.bookingStatus === 'PENDING' || detail?.bookingStatus === 'CONFIRMED') &&
              Boolean(detail.checkInDate) && detail.checkInDate <= toLocalDateString() && (
              <Button tone="danger" onClick={() => setShowNoShowModal(true)} disabled={actionLoading}>
                Khách không đến
              </Button>
            )}

            {/* Các nút hành động workflow theo trạng thái */}
            {detail?.bookingStatus === 'PENDING' && (
              <>
                <Button 
                  tone="danger" 
                  onClick={() => {
                    setRejectReason('');
                    setShowRejectModal(true);
                  }}
                  disabled={actionLoading}
                >
                  Từ chối
                </Button>
                <Button 
                  onClick={() => handleUpdateStatus(
                    'CONFIRMED',
                    'Đã xác nhận đặt phòng thành công',
                    undefined,
                    `Xác nhận đơn #${bookingId} đã thanh toán?`
                  )}
                  disabled={actionLoading}
                >
                  Xác nhận đặt phòng
                </Button>
              </>
            )}

            {detail?.bookingStatus === 'CONFIRMED' && (() => {
              const isBeforeCheckIn = Boolean(detail.checkInDate) && detail.checkInDate > toLocalDateString();
              return (
                <>
                  <Button 
                    tone="danger" 
                    onClick={() => {
                      setRejectReason('');
                      setShowRejectModal(true);
                    }}
                    disabled={actionLoading}
                  >
                    Từ chối
                  </Button>
                  <Button 
                    onClick={() => {
                      if (isBeforeCheckIn) {
                        toast(`Chỉ được nhận phòng từ ngày check-in (${detail.checkInDate}).`);
                        return;
                      }
                      handleUpdateStatus(
                        'CHECKED_IN',
                        'Khách đã nhận phòng thành công (Check-in)',
                        undefined,
                        `Xác nhận khách nhận phòng (Check-in) cho đơn #${bookingId}?`
                      );
                    }}
                    disabled={actionLoading}
                  >
                    Nhận phòng (Check-in)
                  </Button>
                </>
              );
            })()}

            {detail?.bookingStatus === 'CHECKED_IN' && (
              <Button 
                onClick={() => handleUpdateStatus(
                  'CHECKED_OUT',
                  'Khách đã trả phòng thành công (Check-out)',
                  undefined,
                  `Xác nhận khách trả phòng (Check-out) cho đơn #${bookingId}?`
                )}
                disabled={actionLoading}
              >
                Trả phòng (Check-out)
              </Button>
            )}
          </footer>
        </aside>
      </div>

      {showNoShowModal && (
        <NoShowModal
          bookingId={detail?.bookingID || bookingId}
          close={() => setShowNoShowModal(false)}
          onSuccess={() => {
            fetchDetail();
            onRefresh?.();
          }}
          toast={toast}
        />
      )}

      {showExtraFeeModal && (
        <AddExtraFeeModal
          bookingId={detail?.bookingID || bookingId}
          close={() => setShowExtraFeeModal(false)}
          onSuccess={() => {
            fetchDetail();
            onRefresh?.();
          }}
          toast={toast}
        />
      )}

      {showPrintPreview && detail && (
        <InvoicePrintModal
          detail={detail}
          extraFees={extraFees}
          invoices={invoices}
          services={services}
          close={() => setShowPrintPreview(false)}
        />
      )}

      {showRejectModal && (
        <div
          className="overlay"
          style={{ zIndex: 40 }}
          onMouseDown={e => !actionLoading && e.target === e.currentTarget && setShowRejectModal(false)}
        >
          <div className="modal" style={{ maxWidth: 440 }}>
            <header>
              <div>
                <p>ĐƠN ĐẶT PHÒNG #{detail?.bookingID || bookingId}</p>
                <h2>Từ chối đặt phòng</h2>
              </div>
              <button className="close" type="button" onClick={() => setShowRejectModal(false)} disabled={actionLoading}>×</button>
            </header>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (!rejectReason.trim()) {
                  toast('Vui lòng nhập lý do từ chối đơn đặt phòng.');
                  return;
                }
                handleUpdateStatus('REJECTED', 'Đã từ chối đơn đặt phòng', rejectReason.trim());
              }}
            >
              <div className="form-grid">
                {detail?.bookingStatus === 'CONFIRMED' && (
                  <div
                    className="wide"
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: '#fef3c7',
                      color: '#92400e',
                      fontSize: 12.5,
                    }}
                  >
                    Đơn này đã thanh toán. Khi từ chối, hệ thống sẽ ghi nhận hoàn lại 100% số tiền khách đã trả.
                  </div>
                )}
                <label className="wide">
                  Lý do từ chối *
                  <textarea
                    required
                    rows={3}
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="VD: Phòng đang bảo trì đột xuất / Không xác minh được thanh toán..."
                    autoFocus
                  />
                </label>
              </div>
              <footer>
                <Button tone="secondary" type="button" onClick={() => setShowRejectModal(false)} disabled={actionLoading}>
                  Quay lại
                </Button>
                <Button tone="danger" type="submit" disabled={actionLoading}>
                  {actionLoading ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                </Button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
