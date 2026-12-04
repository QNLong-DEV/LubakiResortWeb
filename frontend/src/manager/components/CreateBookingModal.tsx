import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Button } from './UI';
import { CustomerDTO } from '../types';
import { API_URL, getErrorMessage, toLocalDateString } from '../utils/managerAuth';

interface RoomOption {
  id: number;
  roomNumber: string;
  roomName: string;
  basePrice: number;
  maxCapacity?: number;
  status?: string;
}

interface RoomRow {
  key: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
}

interface ServiceOption {
  id: number;
  serviceName: string;
  servicePrice: number;
  serviceTypeName?: string;
}

interface VoucherOption {
  id: number;
  voucherCode: string;
  discountPercent: number;
  maxDiscountValue?: number | null;
  minValueOfBooking?: number;
}

interface QuoteRoomLine {
  roomId: number;
  roomNumber: string;
  roomName: string;
  numberOfNight: number;
  cost: number;
  problem: string | null;
}

interface QuoteResponse {
  rooms: QuoteRoomLine[];
  services: { serviceId: number; serviceName: string; quantity: number; cost: number }[];
  roomTotal: number;
  serviceTotal: number;
  subtotal: number;
  voucherCode: string | null;
  voucherError: string | null;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  payable: boolean;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return toLocalDateString(new Date(Date.now() + days * 86400000));
  return toLocalDateString(new Date(y, m - 1, d + days));
}

function formatVnd(value: number | undefined | null): string {
  return `${Number(value || 0).toLocaleString('vi-VN')} đ`;
}

export function CreateBookingModal({
  close,
  onSuccess,
  toast,
}: {
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const today = toLocalDateString(new Date());
  const tomorrow = addDaysIso(today, 1);

  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [vouchers, setVouchers] = useState<VoucherOption[]>([]);
  const [bookedByRange, setBookedByRange] = useState<Record<string, Set<number>>>({});

  const [accountId, setAccountId] = useState<number | ''>('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [amountOfPeople, setAmountOfPeople] = useState(2);

  const [roomRows, setRoomRows] = useState<RoomRow[]>([
    { key: 1, roomId: 0, checkInDate: today, checkOutDate: tomorrow },
  ]);
  const [nextRowKey, setNextRowKey] = useState(2);

  const [serviceQty, setServiceQty] = useState<Record<number, number>>({});
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState('');

  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoting, setQuoting] = useState(false);

  const [loadingInit, setLoadingInit] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showCreateConfirm, setShowCreateConfirm] = useState(false);

  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [creatingCustomer, setCreatingCustomer] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({ fullName: '', phone: '', email: '' });

  // Tải khách hàng, phòng ACTIVE và dịch vụ ACTIVE khi mở modal
  useEffect(() => {
    let active = true;
    setLoadingInit(true);
    setLoadError('');

    Promise.all([
      axios.get<CustomerDTO[]>(`${API_URL}/manager/customers`),
      axios.get<any[]>(`${API_URL}/rooms`),
      axios.get<ServiceOption[]>(`${API_URL}/services`).catch(() => ({ data: [] as ServiceOption[] })),
    ])
      .then(([custRes, roomRes, srvRes]) => {
        if (!active) return;

        const custList = (Array.isArray(custRes.data) ? custRes.data : []).filter(
          (c) => !c.status || c.status === 'ACTIVE'
        );
        setCustomers(custList);
        if (custList.length > 0) {
          setAccountId(custList[0].accountID);
          setCustomerName(custList[0].customerName || '');
          setPhone(custList[0].phone || '');
          setEmail(custList[0].email || '');
        }

        const roomList: RoomOption[] = (Array.isArray(roomRes.data) ? roomRes.data : []).map((r) => ({
          id: Number(r.id ?? r.roomID ?? r.roomId),
          roomNumber: String(r.roomNumber || ''),
          roomName: r.roomName || r.roomTypeName || `Phòng ${r.roomNumber}`,
          basePrice: Number(r.basePrice || 0),
          maxCapacity: r.maxCapacity != null ? Number(r.maxCapacity) : undefined,
          status: r.status || 'ACTIVE',
        }));
        setRooms(roomList);
        if (roomList.length > 0) {
          setRoomRows([{ key: 1, roomId: roomList[0].id, checkInDate: today, checkOutDate: tomorrow }]);
        }

        setServices(Array.isArray(srvRes.data) ? srvRes.data : []);
      })
      .catch((err) => {
        if (!active) return;
        const msg = getErrorMessage(err, 'Không tải được dữ liệu đặt phòng từ máy chủ.');
        setLoadError(msg);
        toast(msg);
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Tải danh sách voucher khả dụng theo khách hàng được chọn
  useEffect(() => {
    if (!accountId) {
      setVouchers([]);
      return;
    }
    axios
      .get<VoucherOption[]>(`${API_URL}/vouchers/available`, { params: { accountId } })
      .then((res) => setVouchers(Array.isArray(res.data) ? res.data : []))
      .catch(() => setVouchers([]));
  }, [accountId]);

  // Kiểm tra phòng trống cho từng khoảng ngày đang chọn để đánh dấu trong dropdown
  const rangeKeys = useMemo(
    () =>
      Array.from(
        new Set(
          roomRows
            .filter((r) => r.checkInDate && r.checkOutDate && r.checkOutDate > r.checkInDate)
            .map((r) => `${r.checkInDate}|${r.checkOutDate}`)
        )
      ),
    [roomRows]
  );

  useEffect(() => {
    rangeKeys.forEach((rangeKey) => {
      if (bookedByRange[rangeKey]) return;
      const [checkIn, checkOut] = rangeKey.split('|');
      axios
        .get<any[]>(`${API_URL}/rooms`, { params: { checkIn, checkOut } })
        .then((res) => {
          const unavailable = new Set<number>(
            (Array.isArray(res.data) ? res.data : [])
              .filter((r) => r.available === false)
              .map((r) => Number(r.id ?? r.roomID ?? r.roomId))
          );
          setBookedByRange((prev) => ({ ...prev, [rangeKey]: unavailable }));
        })
        .catch(() => {});
    });
  }, [rangeKeys, bookedByRange]);

  const selectedServicesPayload = useMemo(
    () =>
      Object.entries(serviceQty)
        .filter(([, qty]) => qty > 0)
        .map(([serviceId, quantity]) => ({ serviceId: Number(serviceId), quantity })),
    [serviceQty]
  );

  const validRoomRows = useMemo(
    () =>
      roomRows.filter(
        (r) => r.roomId > 0 && r.checkInDate && r.checkOutDate && r.checkOutDate > r.checkInDate
      ),
    [roomRows]
  );

  // Gọi API báo giá backend để tính tiền phòng, dịch vụ, voucher và thuế chính xác
  useEffect(() => {
    if (validRoomRows.length === 0 || validRoomRows.length !== roomRows.length) {
      setQuote(null);
      return;
    }

    let ignore = false;
    setQuoting(true);
    const timer = setTimeout(() => {
      axios
        .post<QuoteResponse>(`${API_URL}/manager/bookings/quote`, {
          accountId: accountId ? Number(accountId) : null,
          rooms: validRoomRows.map((r) => ({
            roomId: r.roomId,
            checkInDate: r.checkInDate,
            checkOutDate: r.checkOutDate,
          })),
          services: selectedServicesPayload,
          voucherCode: appliedVoucherCode || null,
        })
        .then((res) => {
          if (!ignore) setQuote(res.data);
        })
        .catch(() => {
          if (!ignore) setQuote(null);
        })
        .finally(() => {
          if (!ignore) setQuoting(false);
        });
    }, 200);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [accountId, roomRows, validRoomRows, selectedServicesPayload, appliedVoucherCode]);

  const minGuests = Math.max(1, roomRows.length);
  const maxGuests = useMemo(() => {
    const sum = roomRows.reduce((acc, row) => {
      const room = rooms.find((r) => r.id === row.roomId);
      return acc + (room?.maxCapacity || 0);
    }, 0);
    return sum > 0 ? sum : 10;
  }, [roomRows, rooms]);

  const updateRoomRow = (key: number, patch: Partial<RoomRow>) => {
    setRoomRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const addRoomRow = () => {
    const usedIds = new Set(roomRows.map((r) => r.roomId));
    const candidate = rooms.find((r) => !usedIds.has(r.id)) || rooms[0];
    setRoomRows((prev) => [
      ...prev,
      {
        key: nextRowKey,
        roomId: candidate ? candidate.id : 0,
        checkInDate: today,
        checkOutDate: tomorrow,
      },
    ]);
    setNextRowKey((k) => k + 1);
    if (amountOfPeople < roomRows.length + 1) {
      setAmountOfPeople(roomRows.length + 1);
    }
  };

  const removeRoomRow = (key: number) => {
    if (roomRows.length <= 1) return;
    setRoomRows((prev) => prev.filter((r) => r.key !== key));
  };

  const changeServiceQty = (serviceId: number, nextQty: number) => {
    const safeQty = Math.max(0, Math.min(99, Math.floor(nextQty || 0)));
    setServiceQty((prev) => ({ ...prev, [serviceId]: safeQty }));
  };

  const applyVoucher = (code: string) => {
    const normalized = code.trim().toUpperCase();
    setVoucherInput(normalized);
    setAppliedVoucherCode(normalized);
  };

  const clearVoucher = () => {
    setVoucherInput('');
    setAppliedVoucherCode('');
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerForm.fullName.trim()) {
      toast('Vui lòng nhập họ và tên khách hàng');
      return;
    }
    setCreatingCustomer(true);
    axios
      .post<CustomerDTO>(`${API_URL}/manager/customers`, {
        fullName: newCustomerForm.fullName.trim(),
        phone: newCustomerForm.phone.trim() || null,
        email: newCustomerForm.email.trim() || null,
      })
      .then((res) => {
        const created = res.data;
        setCustomers((prev) => [created, ...prev.filter((c) => c.accountID !== created.accountID)]);
        setAccountId(created.accountID);
        setCustomerName(created.customerName || newCustomerForm.fullName.trim());
        setPhone(created.phone || '');
        setEmail(created.email || '');
        setNewCustomerForm({ fullName: '', phone: '', email: '' });
        setShowNewCustomerModal(false);
        toast('Đã tạo khách hàng mới và tự động điền vào đơn!');
      })
      .catch((err) => {
        toast(getErrorMessage(err, 'Không thể tạo khách hàng mới, vui lòng thử lại.'));
      })
      .finally(() => {
        setCreatingCustomer(false);
      });
  };

  const roomProblems = quote?.rooms.filter((r) => r.problem) ?? [];
  const voucherError = appliedVoucherCode ? quote?.voucherError || '' : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) {
      toast('Vui lòng chọn tài khoản khách hàng');
      return;
    }
    if (!customerName.trim()) {
      toast('Vui lòng nhập tên khách hàng');
      return;
    }
    if (validRoomRows.length !== roomRows.length || roomRows.length === 0) {
      toast('Vui lòng chọn phòng và ngày lưu trú hợp lệ cho từng phòng');
      return;
    }
    if (roomRows.some((r) => r.checkInDate < today || r.checkOutDate <= r.checkInDate)) {
      toast('Ngày nhận/trả phòng chưa hợp lệ');
      return;
    }
    if (amountOfPeople < minGuests || amountOfPeople > maxGuests) {
      toast(`Số lượng khách phải từ ${minGuests} đến ${maxGuests} người theo sức chứa phòng đã chọn`);
      return;
    }
    if (roomProblems.length > 0) {
      toast(`Phòng ${roomProblems[0].roomNumber}: ${roomProblems[0].problem}`);
      return;
    }
    if (voucherError) {
      toast(voucherError);
      return;
    }

    setShowCreateConfirm(true);
  };

  const handleConfirmCreate = () => {
    setSubmitting(true);
    axios
      .post(`${API_URL}/manager/bookings`, {
        accountId: Number(accountId),
        nameOfCustomer: customerName.trim(),
        phoneOfCustomer: phone.trim() || null,
        emailOfCustomer: email.trim() || null,
        amountOfPeople: Number(amountOfPeople),
        rooms: roomRows.map((r) => ({
          roomId: r.roomId,
          checkInDate: r.checkInDate,
          checkOutDate: r.checkOutDate,
        })),
        services: selectedServicesPayload,
        voucherCode: appliedVoucherCode && !voucherError ? appliedVoucherCode : null,
      })
      .then(() => {
        toast('Tạo đặt phòng mới thành công!');
        setShowCreateConfirm(false);
        onSuccess();
        close();
      })
      .catch((err) => {
        setShowCreateConfirm(false);
        toast(getErrorMessage(err, 'Không thể tạo đặt phòng, vui lòng thử lại.'));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        className="modal"
        style={{ maxWidth: 680, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <header>
          <div>
            <p>QUẢN LÝ ĐẶT PHÒNG</p>
            <h2>Tạo đặt phòng tại quầy</h2>
          </div>
          <button className="close" onClick={close} type="button">
            ×
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}
        >
          <div className="form-grid" style={{ overflowY: 'auto', flex: 1 }}>
            {loadError && (
              <div
                className="wide"
                style={{
                  padding: '10px 14px',
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                  borderRadius: 8,
                  fontSize: 13,
                }}
              >
                {loadError}
              </div>
            )}

            {/* Khách hàng */}
            <div className="wide">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, fontWeight: 600 }}>Tài khoản khách hàng *</span>
                <button
                  type="button"
                  onClick={() => {
                    setNewCustomerForm({ fullName: '', phone: '', email: '' });
                    setShowNewCustomerModal(true);
                  }}
                  style={{
                    padding: '4px 10px',
                    fontSize: 11,
                    fontWeight: 600,
                    borderRadius: 6,
                    border: '1px solid #0d9488',
                    background: '#f0fdfa',
                    color: '#0f766e',
                    cursor: 'pointer',
                  }}
                >
                  + Tạo khách hàng mới
                </button>
              </div>
              <select
                required
                value={accountId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setAccountId(id || '');
                  const found = customers.find((c) => c.accountID === id);
                  if (found) {
                    setCustomerName(found.customerName || '');
                    setPhone(found.phone || '');
                    setEmail(found.email || '');
                  }
                }}
              >
                <option value="">-- Chọn tài khoản khách hàng --</option>
                {customers.map((c) => (
                  <option key={c.accountID} value={c.accountID}>
                    KH-{c.accountID} · {c.customerName} ({c.phone || c.email || c.userName})
                  </option>
                ))}
              </select>
            </div>

            <label>
              Họ và tên khách hàng *
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="VD: Nguyễn Văn An"
              />
            </label>

            <label>
              Số lượng khách ({minGuests}–{maxGuests} người) *
              <input
                type="number"
                min={minGuests}
                max={maxGuests}
                value={amountOfPeople}
                onChange={(e) => setAmountOfPeople(Number(e.target.value))}
              />
            </label>

            <label>
              Số điện thoại
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="VD: 090 123 4567"
              />
            </label>

            <label>
              Email liên hệ
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="VD: khachhang@gmail.com"
              />
            </label>

            {/* Danh sách phòng (hỗ trợ nhiều phòng, mỗi phòng có ngày riêng) */}
            <div className="wide" style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#16382d' }}>
                  Phòng lưu trú ({roomRows.length} phòng) *
                </span>
                <Button type="button" tone="secondary" onClick={addRoomRow} disabled={loadingInit || rooms.length === 0}>
                  + Thêm phòng
                </Button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {roomRows.map((row, idx) => {
                  const rangeKey = `${row.checkInDate}|${row.checkOutDate}`;
                  const unavailableSet = bookedByRange[rangeKey];
                  const quoteLine = quote?.rooms[idx];

                  return (
                    <div
                      key={row.key}
                      style={{
                        padding: 12,
                        borderRadius: 8,
                        border: quoteLine?.problem ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                        background: '#f8fafc',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
                          Phòng #{idx + 1}
                          {quoteLine && !quoteLine.problem && (
                            <span style={{ color: '#0d9488', marginLeft: 8 }}>
                              ({quoteLine.numberOfNight} đêm · {formatVnd(quoteLine.cost)})
                            </span>
                          )}
                        </span>
                        {roomRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeRoomRow(row.key)}
                            style={{ fontSize: 12, color: '#dc2626', fontWeight: 600 }}
                          >
                            Xóa
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: 10 }}>
                        <label style={{ margin: 0 }}>
                          Chọn phòng
                          <select
                            value={row.roomId || ''}
                            onChange={(e) => updateRoomRow(row.key, { roomId: Number(e.target.value) })}
                          >
                            {loadingInit ? (
                              <option value="">Đang tải phòng...</option>
                            ) : rooms.length === 0 ? (
                              <option value="">Không có phòng khả dụng</option>
                            ) : (
                              rooms.map((r) => {
                                const isBooked = unavailableSet?.has(r.id);
                                return (
                                  <option key={r.id} value={r.id}>
                                    P.{r.roomNumber} - {r.roomName} ({formatVnd(r.basePrice)}/đêm
                                    {r.maxCapacity ? ` · ${r.maxCapacity} khách` : ''}
                                    {isBooked ? ' · Đã kín' : ''})
                                  </option>
                                );
                              })
                            )}
                          </select>
                        </label>

                        <label style={{ margin: 0 }}>
                          Nhận phòng
                          <input
                            type="date"
                            required
                            min={today}
                            value={row.checkInDate}
                            onChange={(e) => {
                              const nextIn = e.target.value;
                              const nextOut =
                                nextIn && row.checkOutDate <= nextIn ? addDaysIso(nextIn, 1) : row.checkOutDate;
                              updateRoomRow(row.key, { checkInDate: nextIn, checkOutDate: nextOut });
                            }}
                          />
                        </label>

                        <label style={{ margin: 0 }}>
                          Trả phòng
                          <input
                            type="date"
                            required
                            min={row.checkInDate ? addDaysIso(row.checkInDate, 1) : tomorrow}
                            value={row.checkOutDate}
                            onChange={(e) => updateRoomRow(row.key, { checkOutDate: e.target.value })}
                          />
                        </label>
                      </div>

                      {quoteLine?.problem && (
                        <div style={{ marginTop: 6, fontSize: 12, color: '#b91c1c' }}>{quoteLine.problem}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dịch vụ bổ sung */}
            {services.length > 0 && (
              <div className="wide" style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#16382d', marginBottom: 8 }}>
                  Dịch vụ bổ sung ({selectedServicesPayload.length} mục đã chọn)
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 8,
                    maxHeight: 165,
                    overflowY: 'auto',
                    paddingRight: 2,
                  }}
                >
                  {services.map((srv) => {
                    const qty = serviceQty[srv.id] || 0;
                    return (
                      <div
                        key={srv.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: qty > 0 ? '1px solid #0d9488' : '1px solid #e2e8f0',
                          background: qty > 0 ? '#f0fdfa' : '#fff',
                          gap: 8,
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {srv.serviceName}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{formatVnd(srv.servicePrice)}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => changeServiceQty(srv.id, qty - 1)}
                            disabled={qty <= 0}
                            style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff' }}
                          >
                            -
                          </button>
                          <span style={{ minWidth: 20, textAlign: 'center', fontSize: 12, fontWeight: 600 }}>{qty}</span>
                          <button
                            type="button"
                            onClick={() => changeServiceQty(srv.id, qty + 1)}
                            style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff' }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mã giảm giá (Voucher) */}
            <div className="wide" style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#16382d', marginBottom: 8 }}>
                Mã giảm giá (Voucher)
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                  placeholder="Nhập mã voucher (VD: SUMMER10)"
                  style={{ flex: 1, marginTop: 0 }}
                />
                <Button type="button" tone="secondary" onClick={() => applyVoucher(voucherInput)} disabled={!voucherInput.trim()}>
                  Áp dụng
                </Button>
                {appliedVoucherCode && (
                  <Button type="button" tone="secondary" onClick={clearVoucher}>
                    Bỏ mã
                  </Button>
                )}
              </div>

              {vouchers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {vouchers.map((v) => {
                    const activeCode = appliedVoucherCode === v.voucherCode;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => applyVoucher(v.voucherCode)}
                        style={{
                          fontSize: 11,
                          padding: '4px 9px',
                          borderRadius: 999,
                          border: activeCode ? '1px solid #0d9488' : '1px solid #cbd5e1',
                          background: activeCode ? '#ccfbf1' : '#f8fafc',
                          color: '#0f172a',
                        }}
                      >
                        {v.voucherCode} (-{Number(v.discountPercent)}%)
                      </button>
                    );
                  })}
                </div>
              )}

              {voucherError && (
                <div style={{ marginTop: 6, fontSize: 12, color: '#b91c1c' }}>{voucherError}</div>
              )}
              {appliedVoucherCode && !voucherError && quote?.voucherCode && (
                <div style={{ marginTop: 6, fontSize: 12, color: '#059669' }}>
                  Đã áp dụng mã <b>{quote.voucherCode}</b> (giảm {formatVnd(quote.discountAmount)})
                </div>
              )}
            </div>

            {/* Tổng kết chi phí từ backend quote */}
            <div
              className="wide"
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '12px 16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Tiền phòng ({roomRows.length} phòng):</span>
                <span style={{ color: '#0f172a' }}>{quoting ? '...' : formatVnd(quote?.roomTotal)}</span>
              </div>
              {Number(quote?.serviceTotal || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                  <span style={{ color: '#64748b' }}>Dịch vụ bổ sung:</span>
                  <span style={{ color: '#0f172a' }}>{formatVnd(quote?.serviceTotal)}</span>
                </div>
              )}
              {Number(quote?.discountAmount || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: '#059669' }}>
                  <span>Giảm giá voucher:</span>
                  <span>-{formatVnd(quote?.discountAmount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Thuế VAT ({Number(quote?.taxPercent ?? 8)}%):</span>
                <span style={{ color: '#64748b' }}>{quoting ? '...' : formatVnd(quote?.taxAmount)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  marginTop: 4,
                  borderTop: '1px dashed #cbd5e1',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                <span style={{ color: '#16382d' }}>Tổng thanh toán:</span>
                <span style={{ color: '#0d9488', fontSize: 16 }}>{quoting ? '...' : formatVnd(quote?.total)}</span>
              </div>
            </div>
          </div>

          <footer style={{ marginTop: 0 }}>
            <Button tone="secondary" onClick={close} type="button">
              Hủy
            </Button>
            <Button
              type="submit"
              tone="primary"
              disabled={submitting || loadingInit || quoting || !quote?.payable || !!voucherError}
            >
              {submitting ? 'Đang tạo...' : 'Xác nhận tạo đơn'}
            </Button>
          </footer>
        </form>
      </div>

      {/* Hộp thoại xác nhận tạo đơn tại quầy */}
      {showCreateConfirm && (
        <div
          className="overlay"
          style={{ zIndex: 30 }}
          onMouseDown={(e) => !submitting && e.target === e.currentTarget && setShowCreateConfirm(false)}
        >
          <div className="modal" style={{ maxWidth: 440 }}>
            <header>
              <div>
                <p>TẠO ĐƠN TẠI QUẦY</p>
                <h2>Xác nhận tạo đặt phòng</h2>
              </div>
              <button
                className="close"
                type="button"
                disabled={submitting}
                onClick={() => setShowCreateConfirm(false)}
              >
                ×
              </button>
            </header>

            <div style={{ padding: '20px 24px', fontSize: 13, color: '#334155', lineHeight: 1.6 }}>
              <p style={{ margin: '0 0 10px' }}>
                Đơn sẽ được tạo ở trạng thái <b>Chờ thanh toán</b>. Sau khi thu tiền tại quầy, bạn có thể bấm xác nhận trong chi tiết đơn.
              </p>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  padding: '10px 14px',
                  fontSize: 13,
                }}
              >
                <div>Khách hàng: <b>{customerName.trim()}</b> ({amountOfPeople} khách)</div>
                <div>Email: <b>{email.trim() || '—'}</b></div>
                <div>Số phòng: <b>{roomRows.length} phòng</b></div>
                {selectedServicesPayload.length > 0 && (
                  <div>Dịch vụ bổ sung: <b>{selectedServicesPayload.length} mục</b></div>
                )}
                {appliedVoucherCode && !voucherError && (
                  <div>Voucher: <b>{appliedVoucherCode}</b></div>
                )}
                <div>Tổng thanh toán: <b style={{ color: '#0d9488' }}>{formatVnd(quote?.total)}</b></div>
              </div>
            </div>

            <footer>
              <Button
                tone="secondary"
                type="button"
                disabled={submitting}
                onClick={() => setShowCreateConfirm(false)}
              >
                Hủy
              </Button>
              <Button tone="primary" type="button" disabled={submitting} onClick={handleConfirmCreate}>
                {submitting ? 'Đang xử lý...' : 'Tạo đơn'}
              </Button>
            </footer>
          </div>
        </div>
      )}

      {/* Hộp thoại tạo nhanh tài khoản khách hàng mới */}
      {showNewCustomerModal && (
        <div
          className="overlay"
          style={{ zIndex: 30 }}
          onMouseDown={(e) => !creatingCustomer && e.target === e.currentTarget && setShowNewCustomerModal(false)}
        >
          <div className="modal" style={{ maxWidth: 440 }}>
            <header>
              <div>
                <p>KHÁCH HÀNG MỚI</p>
                <h2>Tạo nhanh tài khoản khách</h2>
              </div>
              <button
                className="close"
                type="button"
                disabled={creatingCustomer}
                onClick={() => setShowNewCustomerModal(false)}
              >
                ×
              </button>
            </header>

            <form onSubmit={handleCreateCustomer}>
              <div className="form-grid">
                <label className="wide">
                  Họ và tên *
                  <input
                    required
                    autoFocus
                    value={newCustomerForm.fullName}
                    onChange={(e) => setNewCustomerForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="VD: Nguyễn Văn An"
                  />
                </label>

                <label>
                  Số điện thoại
                  <input
                    value={newCustomerForm.phone}
                    onChange={(e) => setNewCustomerForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="VD: 090 123 4567"
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    value={newCustomerForm.email}
                    onChange={(e) => setNewCustomerForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="VD: khachhang@gmail.com"
                  />
                </label>
              </div>

              <footer>
                <Button
                  tone="secondary"
                  type="button"
                  disabled={creatingCustomer}
                  onClick={() => setShowNewCustomerModal(false)}
                >
                  Hủy
                </Button>
                <Button tone="primary" type="submit" disabled={creatingCustomer}>
                  {creatingCustomer ? 'Đang tạo...' : 'Tạo & điền vào đơn'}
                </Button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
