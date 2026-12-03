import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingContactInfo from '../components/BookingContactInfo';
import BookingExtraServices from '../components/BookingExtraServices';
import RoomPickerModal from '../components/RoomPickerModal';
import { fetchRoomAvailability } from '../api/roomApi';
import { previewBookingModification, toUpdateBookingPayload, updateBooking } from '../api/bookingApi';
import { getErrorMessage } from '../api/client';
import { useRooms } from '../hooks/useRooms';
import { useMyBooking } from '../hooks/useMyBookings';
import { useCurrentUser } from '../utils/authStore';
import { getCheckInDate, getCheckOutDate } from '../utils/cancellationPolicy';
import {
    CHECK_IN_TIME,
    CHECK_OUT_TIME,
    EDIT_LOCK_HOURS,
    checkEditEligibility,
    findConflict,
} from '../utils/editBookingPolicy';
import { addDays, countNights, getToday } from '../utils/roomAvailability';
import { calculateRoomStayTotal } from '../../shared/roomPricing';
import { PRICE_RULE_TEXT, getSurchargeNights, summarizeStayPrice } from '../components/StayPriceBreakdown';
import '../styles/StayPriceBreakdown.css';
import { formatDate, formatPrice } from '../utils/format';
import { bookingStatusLabels, formatBookingCode, getOrderCosts } from '../utils/bookingFormat';
import { EMAIL_PATTERN, PHONE_PATTERN } from '../utils/validators';
import '../styles/BookingPage.css';
import '../styles/EditBookingPage.css';

/*
 * UC13 - Cập nhật thông tin đơn đặt phòng.
 * - Khách sửa xong và dữ liệu hợp lệ: tự gọi API xem trước (POST /bookings/{id}/modification/quote),
 *   bảng so sánh hiện đúng số tiền backend tính (voucher cũ được kiểm tra lại theo QTE-04).
 * - Bấm "Xác nhận cập nhật": gọi PUT /bookings/{id}. Backend kiểm tra và tính lại từ đầu trước khi lưu.
 * Kiểm tra ở trình duyệt (ngày, số khách, phòng trống) chỉ để báo lỗi sớm; backend vẫn là nơi quyết định.
 */

const PREVIEW_DELAY_MS = 500;

const STEPS = ['Chỉnh sửa thông tin', 'Xem chênh lệch', 'Xác nhận cập nhật'];

const StatusNote = ({ status }) =>
    status ? <p className={`edit-status edit-status-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.message}</p> : null;

// Dòng phòng dùng trong trang: roomId (số) để kiểm tra lịch, code là "Phòng 101" để hiển thị.
// Mỗi phòng có ngày nhận / trả riêng (checkIn, checkOut), không dùng chung cho cả đơn.
const toRoomRow = (room, catalog) => {
    const info = catalog.find((item) => item.id === room.roomId);
    return {
        roomId: room.roomId,
        code: room.id ?? info?.code,
        name: room.name ?? info?.name,
        pricePerNight: Number(info?.basePrice ?? room.pricePerNight ?? 0),
        typeName: info?.typeName ?? '',
        floorLabel: info?.floorLabel ?? '',
        maxCapacity: info?.maxCapacity ?? null,
        checkIn: room.checkIn,
        checkOut: room.checkOut,
    };
};

// Phòng mới thêm lấy sẵn ngày của phòng cuối danh sách (khách sửa lại nếu cần)
const fromCatalogRoom = (room, stay) => ({
    roomId: room.id,
    code: room.code,
    name: room.name,
    pricePerNight: Number(room.basePrice),
    typeName: room.typeName,
    floorLabel: room.floorLabel,
    maxCapacity: room.maxCapacity,
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
    isNew: true,
});

// Kiểm tra ngày lưu trú của một phòng. Quy tắc 72 giờ chỉ áp cho đơn cũ (điều kiện được sửa);
// ngày nhận phòng mới chỉ cần từ hôm nay trở đi, phòng còn trống hay không do lịch phòng và backend quyết định.
const checkStay = (room, today) => {
    if (!room.checkIn || !room.checkOut) return { type: 'error', message: 'Vui lòng chọn đủ ngày nhận phòng và trả phòng.' };
    if (room.checkOut <= room.checkIn) return { type: 'error', message: 'Ngày trả phòng phải sau ngày nhận phòng.' };
    if (room.checkIn < today) return { type: 'error', message: 'Ngày nhận phòng mới không được ở trong quá khứ.' };
    return null;
};

const EditBookingPage = () => {
    const { id } = useParams();
    const user = useCurrentUser();
    const booking = useMyBooking(id, user.accountID);

    if (booking.notFound) return <Navigate to="/bookinghistory" replace />;
    if (booking.loading || booking.error) {
        return (
            <div className="edit-page">
                <Navbar />
                <main className="edit-container">
                    <p className="edit-muted">{booking.loading ? 'Đang tải đơn đặt phòng...' : booking.error}</p>
                </main>
            </div>
        );
    }
    return <EditBookingForm order={booking.order} accountId={user.accountID} />;
};

const EditBookingForm = ({ order, accountId }) => {
    const navigate = useNavigate();
    const { rooms: catalog } = useRooms();

    const orderCode = formatBookingCode(order);
    const { eligible, rules } = checkEditEligibility(order);
    const originalCheckIn = getCheckInDate(order);
    const originalCheckOut = getCheckOutDate(order);
    // Đơn đã thanh toán: chênh lệch xử lý tại quầy (QTE-05). Chưa thanh toán: khách trả theo số tiền mới
    const isPaid = order.invoice?.status === 'PAID';

    // ----- Dữ liệu khách đang chỉnh sửa -----
    const [amountOfPeople, setAmountOfPeople] = useState(String(order.amountOfPeople));
    const [contact, setContact] = useState({
        fullName: order.contact?.fullName ?? '',
        phone: order.contact?.phone ?? '',
        email: order.contact?.email ?? '',
    });
    const [rooms, setRooms] = useState(() => order.rooms.map((room) => toRoomRow(room, catalog)));
    const [services, setServices] = useState(() =>
        order.services.map((srv) => ({
            serviceId: srv.serviceId,
            serviceName: srv.serviceName,
            unitPrice: Number(srv.unitPrice),
            quantity: String(srv.quantity),
        }))
    );

    const [schedules, setSchedules] = useState({}); // roomId -> { status, ranges }
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [step, setStep] = useState(0); // 0: chỉnh sửa, 1: xác nhận, 2: đã cập nhật
    const [agreed, setAgreed] = useState(false);

    // Kết quả xem trước của backend, gắn với đúng dữ liệu đã gửi (key) để bỏ kết quả cũ về muộn
    const [preview, setPreview] = useState(null); // { key, data, error }
    const [previewing, setPreviewing] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [savedResult, setSavedResult] = useState(null);

    // Danh sách phòng tải về sau khi trang mở: bổ sung loại phòng, tầng, sức chứa cho các dòng phòng
    useEffect(() => {
        if (catalog.length === 0) return;
        setRooms((prev) => prev.map((room) => (room.typeName ? room : { ...toRoomRow({ ...room, id: room.code }, catalog), isNew: room.isNew })));
    }, [catalog]);

    // Lịch đã đặt của các phòng, dùng để báo sớm phòng không còn trống theo thời gian lưu trú mới
    const loadSchedule = (roomId, force = false) => {
        if (schedules[roomId] && !force) return;
        setSchedules((prev) => ({ ...prev, [roomId]: { status: 'loading', ranges: [] } }));
        fetchRoomAvailability(roomId)
            .then((data) => setSchedules((prev) => ({ ...prev, [roomId]: { status: 'loaded', ranges: data.bookedRanges ?? [] } })))
            .catch(() => setSchedules((prev) => ({ ...prev, [roomId]: { status: 'error', ranges: [] } })));
    };

    const roomKey = rooms.map((room) => room.roomId).join(',');
    useEffect(() => {
        rooms.forEach((room) => loadSchedule(room.roomId));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomKey]);

    // ----- Kiểm tra dữ liệu ở trình duyệt (bước 7–18 của UC13) -----
    const minCheckIn = getToday();

    // Trạng thái của từng phòng: ngày lưu trú hợp lệ chưa, rồi phòng có trống trong khoảng ngày của chính nó không.
    // Lịch của phòng có chứa chính đơn này: bỏ khoảng ngày cũ của phòng đó khi kiểm tra trùng.
    const getRoomStatus = (room) => {
        const stayError = checkStay(room, minCheckIn);
        if (stayError) return { ...stayError, invalidStay: true };

        const nights = countNights(room.checkIn, room.checkOut);
        const schedule = schedules[room.roomId];
        if (!schedule || schedule.status === 'loading') return { type: 'info', message: 'Đang kiểm tra lịch phòng...' };
        if (schedule.status === 'error') return { type: 'info', message: 'Chưa kiểm tra được lịch phòng, hệ thống sẽ kiểm tra lại khi tính đơn mới.' };

        const own = order.rooms.find((item) => item.roomId === room.roomId);
        const ranges = schedule.ranges.filter((range) => !(own && range.checkIn === own.checkIn && range.checkOut === own.checkOut));
        const conflict = findConflict(ranges, room.checkIn, room.checkOut);
        return conflict
            ? { type: 'error', conflict: true, message: `Phòng đã có khách từ ${formatDate(conflict.checkIn)} đến ${formatDate(conflict.checkOut)}.` }
            : { type: 'success', message: `Phòng còn trống · ${nights} đêm.` };
    };

    const capacity = rooms.every((room) => room.maxCapacity != null)
        ? rooms.reduce((sum, room) => sum + room.maxCapacity, 0)
        : null;
    const people = parseInt(amountOfPeople, 10) || 0;
    let peopleStatus;
    if (people < 1) {
        peopleStatus = { type: 'error', message: 'Vui lòng nhập số khách.' };
    } else if (capacity !== null && people > capacity) {
        peopleStatus = { type: 'error', message: `Số khách vượt quá sức chứa của các phòng (tối đa ${capacity} khách).` };
    } else {
        peopleStatus = { type: 'success', message: capacity !== null ? `Số khách hợp lệ · tối đa ${capacity} khách.` : 'Số khách hợp lệ.' };
    }

    let contactStatus;
    if (!contact.fullName.trim()) {
        contactStatus = { type: 'error', message: 'Vui lòng nhập tên người đặt.' };
    } else if (!PHONE_PATTERN.test(contact.phone.trim())) {
        contactStatus = { type: 'error', message: 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.' };
    } else if (!EMAIL_PATTERN.test(contact.email.trim())) {
        contactStatus = { type: 'error', message: 'Email không đúng định dạng.' };
    } else {
        contactStatus = { type: 'success', message: 'Thông tin người đặt hợp lệ.' };
    }

    // ----- Có thay đổi gì không -----
    const snapshot = (value) => JSON.stringify(value);
    const initialState = useMemo(() => snapshot({
        people: String(order.amountOfPeople),
        contact: { fullName: order.contact?.fullName ?? '', phone: order.contact?.phone ?? '', email: order.contact?.email ?? '' },
        rooms: order.rooms.map((room) => [room.roomId, room.checkIn, room.checkOut]),
        services: order.services.map((srv) => [srv.serviceId, String(srv.quantity)]),
    }), [order]);
    const hasChanges = initialState !== snapshot({
        people: amountOfPeople,
        contact,
        rooms: rooms.map((room) => [room.roomId, room.checkIn, room.checkOut]),
        services: services.map((srv) => [srv.serviceId, srv.quantity]),
    });

    const roomStatuses = rooms.map(getRoomStatus);
    const invalidStayRooms = rooms.filter((_, index) => roomStatuses[index]?.invalidStay).map((room) => room.code);
    const localProblems = [
        invalidStayRooms.length > 0 && `Ngày lưu trú chưa hợp lệ ở ${invalidStayRooms.join(', ')}.`,
        peopleStatus.type === 'error' && peopleStatus.message,
        contactStatus.type === 'error' && contactStatus.message,
        rooms.length === 0 && 'Đơn cần có ít nhất một phòng.',
        roomStatuses.some((status) => status?.conflict) && 'Có phòng không còn trống trong thời gian lưu trú đã chọn. Vui lòng đổi ngày của phòng đó, hoặc bỏ phòng rồi thêm phòng khác.',
    ].filter(Boolean);
    const canPreview = eligible && hasChanges && localProblems.length === 0;

    // ----- Xem trước bằng backend: chạy lại mỗi khi dữ liệu đổi, đợi khách ngừng sửa một chút -----
    const payload = toUpdateBookingPayload({ accountId, contact, amountOfPeople, rooms, services });
    const payloadKey = JSON.stringify(payload);

    useEffect(() => {
        if (!canPreview) {
            setPreviewing(false);
            return undefined;
        }
        let ignore = false;
        setPreviewing(true);
        const timer = setTimeout(async () => {
            try {
                const data = await previewBookingModification(order.id, JSON.parse(payloadKey));
                if (!ignore) setPreview({ key: payloadKey, data, error: '' });
            } catch (error) {
                if (!ignore) {
                    setPreview({ key: payloadKey, data: null, error: getErrorMessage(error, 'Không tính được đơn mới, vui lòng thử lại.') });
                }
            } finally {
                if (!ignore) setPreviewing(false);
            }
        }, PREVIEW_DELAY_MS);
        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [canPreview, payloadKey, order.id]);

    const currentPreview = canPreview && preview?.key === payloadKey ? preview : null;
    const modification = currentPreview?.data ?? null;

    const problems = [
        ...localProblems,
        !hasChanges && 'Bạn chưa thay đổi thông tin nào.',
        currentPreview?.error,
    ].filter(Boolean);
    const canContinue = problems.length === 0 && Boolean(modification) && !previewing;

    // ----- Tiền đơn hiện tại (lấy từ đơn đã lưu) -----
    const oldCosts = getOrderCosts(order);
    const oldTotal = modification?.oldTotal ?? (order.invoice?.amount ?? order.total);

    // ----- Thao tác phòng -----
    const handleAddRooms = (selected) => {
        setRooms((prev) => {
            const last = prev.at(-1);
            const stay = last ? { checkIn: last.checkIn, checkOut: last.checkOut } : { checkIn: originalCheckIn, checkOut: originalCheckOut };
            const added = selected.filter((room) => !prev.some((item) => item.roomId === room.id)).map((room) => fromCatalogRoom(room, stay));
            return [...prev, ...added];
        });
        setIsPickerOpen(false);
    };
    const handleRemoveRoom = (roomId) => setRooms((prev) => prev.filter((room) => room.roomId !== roomId));
    // Đổi ngày nhận / trả của MỘT phòng, các phòng khác giữ nguyên
    const handleRoomDate = (roomId, field, value) =>
        setRooms((prev) => prev.map((room) => (room.roomId === roomId ? { ...room, [field]: value } : room)));

    // Phòng bị trùng lịch: không tự đề xuất phòng thay thế, khách đổi ngày của phòng đó,
    // hoặc bỏ phòng rồi tự chọn phòng khác (nút "Thêm phòng").

    const goBack = () => navigate(`/bookings/${order.id}`);

    // ----- Bước 21: xác nhận, lưu vào database -----
    const handleConfirm = async () => {
        setSubmitting(true);
        setSubmitError('');
        try {
            const result = await updateBooking(order.id, payload);
            setSavedResult(result);
            setStep(2);
        } catch (error) {
            setSubmitError(getErrorMessage(error, 'Không cập nhật được đơn, vui lòng thử lại.'));
            // Có thể phòng vừa bị người khác đặt: tải lại lịch để báo đúng dưới từng phòng
            if (error?.response?.status === 409) {
                rooms.forEach((room) => loadSchedule(room.roomId, true));
            }
        } finally {
            setSubmitting(false);
        }
    };

    // ----- Đơn không đủ điều kiện sửa (luồng 6.1) -----
    if (!eligible && step !== 2) {
        return (
            <div className="edit-page">
                <Navbar />
                <main className="edit-container">
                    <Breadcrumb order={order} />
                    <PageHeader orderCode={orderCode} />
                    <section className="edit-card edit-blocked-card" role="alert">
                        <h2 className="edit-card-title">Không thể cập nhật đơn {orderCode}</h2>
                        <p className="edit-muted">Đơn này không đáp ứng quy định chỉnh sửa của khu nghỉ dưỡng Lubaki:</p>
                        <EligibilityList rules={rules} />
                        <p className="edit-muted">Nếu cần hỗ trợ thêm, vui lòng nhắn tin với nhân viên quản lý.</p>
                        <div className="edit-footer-actions">
                            <button type="button" className="edit-btn-back" onClick={goBack}>Quay lại chi tiết đơn</button>
                        </div>
                    </section>
                </main>
            </div>
        );
    }

    // ----- Đã cập nhật thành công -----
    if (step === 2 && savedResult) {
        return (
            <div className="edit-page">
                <Navbar />
                <main className="edit-container">
                    <section className="edit-card edit-done-card">
                        <span className="edit-done-icon" aria-hidden="true">✓</span>
                        <h1 className="edit-done-title">Đã cập nhật đơn đặt phòng {orderCode}</h1>
                        <p className="edit-muted">
                            {isPaid
                                ? 'Đơn đã được lưu với thông tin mới và đã dùng lượt chỉnh sửa duy nhất nên không thể sửa thêm.'
                                : 'Đơn đã được lưu với thông tin mới. Đơn chưa thanh toán nên bạn vẫn có thể chỉnh sửa tiếp trước khi thanh toán.'}
                        </p>
                        <DifferenceBox modification={savedResult} isPaid={isPaid} />
                        {savedResult.voucherMessage && <p className="edit-status edit-status-info">{savedResult.voucherMessage}</p>}
                        <div className="edit-footer-actions">
                            <button type="button" className="edit-btn-confirm" onClick={goBack}>Về chi tiết đơn</button>
                        </div>
                    </section>
                </main>
            </div>
        );
    }

    return (
        <div className="edit-page">
            <Navbar />

            <main className="edit-container">
                <Breadcrumb order={order} />
                <PageHeader orderCode={orderCode} />

                <ol className="edit-steps" aria-label="Các bước cập nhật">
                    {STEPS.map((label, index) => {
                        const current = step === 1 ? 2 : canContinue ? 1 : 0;
                        return (
                            <li key={label} className={index === current ? 'active' : index < current ? 'done' : ''}>
                                <span>{index + 1}</span>{label}
                            </li>
                        );
                    })}
                </ol>

                {/* Thông tin đơn hiện tại và điều kiện chỉnh sửa */}
                <section className="edit-card edit-order-card">
                    <div className="edit-order-heading">
                        <h2>Đơn đặt phòng {orderCode}</h2>
                        <span className="edit-badge">{bookingStatusLabels[order.status]}</span>
                    </div>
                    <dl className="edit-order-grid">
                        <div><dt>Lưu trú hiện tại</dt><dd>{formatDate(originalCheckIn)} – {formatDate(originalCheckOut)}</dd></div>
                        <div><dt>Số phòng · số khách</dt><dd>{order.rooms.length} phòng · {order.amountOfPeople} khách</dd></div>
                        <div><dt>Voucher đã áp dụng</dt><dd>{order.voucherCode ?? 'Không có'}</dd></div>
                        <div><dt>Tổng đơn hiện tại</dt><dd className="edit-gold">{formatPrice(oldTotal)}</dd></div>
                    </dl>
                    <EligibilityList rules={rules} compact />
                </section>

                {/* 1. Người đặt và số khách: dùng lại khối của form đặt phòng */}
                <BookingContactInfo
                    contact={contact}
                    setContact={setContact}
                    amountOfPeople={amountOfPeople}
                    setAmountOfPeople={setAmountOfPeople}
                />
                <div className="edit-inline-status">
                    <StatusNote status={peopleStatus} />
                    <StatusNote status={contactStatus} />
                </div>

                {/* 2. Danh sách phòng, mỗi phòng có ngày nhận / trả riêng */}
                <section className="booking-card edit-section">
                    <div className="booking-card-header">
                        <div>
                            <h2 className="booking-card-title">Phòng và thời gian lưu trú</h2>
                            <p className="booking-card-sub">
                                Mỗi phòng có ngày nhận và trả riêng. Thêm, bỏ hoặc đổi ngày từng phòng; phòng phải còn trống trong khoảng ngày đã chọn (QTE-03).
                                Giờ nhận phòng {CHECK_IN_TIME}, trả phòng {CHECK_OUT_TIME}.
                            </p>
                        </div>
                        <button type="button" className="btn-outline-add" onClick={() => setIsPickerOpen(true)}>
                            <span>+</span> Thêm phòng
                        </button>
                    </div>

                    {rooms.length === 0 && <p className="edit-muted">Đơn chưa có phòng nào.</p>}
                    <div className="edit-room-list">
                        {rooms.map((room, index) => {
                            const status = roomStatuses[index];
                            const validStay = !status?.invalidStay;
                            const nights = validStay ? countNights(room.checkIn, room.checkOut) : 0;
                            const surcharge = validStay ? getSurchargeNights(room.pricePerNight, room.checkIn, room.checkOut) : [];
                            return (
                                <article key={room.roomId} className={`edit-room${status?.conflict || status?.invalidStay ? ' has-conflict' : ''}`}>
                                    <div className="edit-room-main">
                                        <div className="edit-room-title">
                                            <strong>{room.code} · {room.name}</strong>
                                            {room.isNew && <span className="edit-badge">Mới thêm</span>}
                                        </div>
                                        <small>{[room.typeName, room.floorLabel, room.maxCapacity && `Tối đa ${room.maxCapacity} khách`].filter(Boolean).join(' · ')}</small>
                                        <div className="edit-room-dates">
                                            <label className="edit-field">
                                                <span>Ngày nhận phòng <small>· {CHECK_IN_TIME}</small></span>
                                                <input
                                                    type="date"
                                                    className="edit-input"
                                                    min={minCheckIn}
                                                    value={room.checkIn ?? ''}
                                                    onChange={(e) => handleRoomDate(room.roomId, 'checkIn', e.target.value)}
                                                />
                                            </label>
                                            <label className="edit-field">
                                                <span>Ngày trả phòng <small>· {CHECK_OUT_TIME}</small></span>
                                                <input
                                                    type="date"
                                                    className="edit-input"
                                                    min={room.checkIn ? addDays(room.checkIn, 1) : minCheckIn}
                                                    value={room.checkOut ?? ''}
                                                    onChange={(e) => handleRoomDate(room.roomId, 'checkOut', e.target.value)}
                                                />
                                            </label>
                                        </div>
                                        <StatusNote status={status} />
                                        {surcharge.length > 0 && (
                                            <div className="stay-price-note" role="note">
                                                <strong>Vì sao giá tăng?</strong>
                                                <ul>
                                                    {surcharge.map((n) => <li key={n.date}>Đêm {n.label}: {n.reason}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                    <div className="edit-room-side">
                                        {validStay ? (
                                            <>
                                                <span>{summarizeStayPrice(room.pricePerNight, room.checkIn, room.checkOut) || `${formatPrice(room.pricePerNight)} × ${nights} đêm`}</span>
                                                <strong>{formatPrice(calculateRoomStayTotal(room.pricePerNight, room.checkIn, room.checkOut).total)}</strong>
                                            </>
                                        ) : (
                                            <span>{formatPrice(room.pricePerNight)} / đêm</span>
                                        )}
                                        <div className="edit-room-actions">
                                            <button
                                                type="button"
                                                className="btn-cancel-orange"
                                                disabled={rooms.length === 1}
                                                title={rooms.length === 1 ? 'Đơn cần có ít nhất một phòng' : undefined}
                                                onClick={() => handleRemoveRoom(room.roomId)}
                                            >
                                                Bỏ phòng
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    {rooms.some((room, index) => !roomStatuses[index]?.invalidStay
                        && getSurchargeNights(room.pricePerNight, room.checkIn, room.checkOut).length > 0) && (
                        <p className="edit-hint">{PRICE_RULE_TEXT}</p>
                    )}
                    <p className="edit-hint">Muốn đổi giờ nhận phòng hoặc trả phòng, vui lòng nhắn tin với nhân viên quản lý sau khi cập nhật đơn.</p>
                </section>

                {/* 3. Dịch vụ bổ sung: dùng lại khối của form đặt phòng */}
                <BookingExtraServices services={services} setServices={setServices} />

                {/* 4. So sánh và chênh lệch (số liệu của đơn mới do backend tính) */}
                <section className="edit-card edit-compare-card">
                    <h2 className="edit-card-title">So sánh giá trị đơn</h2>
                    <div className="edit-compare-grid">
                        <CostColumn
                            title="Đơn hiện tại"
                            rows={[
                                ['Tiền phòng', oldCosts.roomTotal],
                                ['Dịch vụ', oldCosts.serviceTotal],
                                [`Giảm giá${order.voucherCode ? ` (${order.voucherCode})` : ''}`, -order.discountAmount],
                                ['Thuế', oldCosts.tax],
                            ]}
                            total={oldTotal}
                        />
                        {modification ? (
                            <CostColumn
                                title="Đơn sau cập nhật"
                                highlight
                                rows={[
                                    ['Tiền phòng', modification.quote.roomTotal],
                                    ['Dịch vụ', modification.quote.serviceTotal],
                                    [`Giảm giá${modification.quote.voucherCode ? ` (${modification.quote.voucherCode})` : ''}`, -modification.quote.discountAmount],
                                    [`Thuế (${Number(modification.quote.taxPercent)}%)`, modification.quote.taxAmount],
                                ]}
                                total={modification.newTotal}
                            />
                        ) : (
                            <div className="edit-cost-column highlight edit-cost-pending">
                                <h3>Đơn sau cập nhật</h3>
                                <p className="edit-muted">
                                    {previewing
                                        ? 'Đang tính giá trị đơn mới...'
                                        : 'Thay đổi thông tin hợp lệ để hệ thống tính giá trị đơn mới.'}
                                </p>
                            </div>
                        )}
                    </div>
                    {modification && <DifferenceBox modification={modification} isPaid={isPaid} />}
                    {modification?.voucherMessage && (
                        <p className="edit-status edit-status-info" role="status">{modification.voucherMessage}</p>
                    )}
                    {order.voucherCode && !modification?.voucherMessage && (
                        <p className="edit-hint">
                            Voucher {order.voucherCode} được kiểm tra lại với giá trị đơn mới (giá trị đơn tối thiểu, mức giảm tối đa). Nếu đơn mới không còn đạt điều kiện, voucher sẽ không được áp dụng (QTE-04).
                        </p>
                    )}
                </section>

                {/* Chân trang */}
                <div className="edit-footer">
                    {problems.length > 0 ? (
                        <ul className="edit-problems" role="alert">
                            {problems.map((problem) => <li key={problem}>{problem}</li>)}
                        </ul>
                    ) : (
                        <p className="edit-muted">
                            {previewing ? 'Đang tính giá trị đơn mới...' : isPaid
                                ? 'Đơn đã thanh toán chỉ được cập nhật một lần. Vui lòng kiểm tra kỹ trước khi tiếp tục.'
                                : 'Đơn chưa thanh toán: bạn có thể cập nhật nhiều lần trước khi thanh toán.'}
                        </p>
                    )}
                    <div className="edit-footer-actions">
                        <button type="button" className="edit-btn-back" onClick={goBack}>Hủy thay đổi</button>
                        <button
                            type="button"
                            className="edit-btn-confirm"
                            disabled={!canContinue}
                            onClick={() => { setAgreed(false); setSubmitError(''); setStep(1); }}
                        >
                            Tiếp tục <span aria-hidden="true">→</span>
                        </button>
                    </div>
                </div>
            </main>

            {isPickerOpen && (
                <RoomPickerModal
                    addedRoomCodes={rooms.map((room) => room.code)}
                    onConfirm={handleAddRooms}
                    onClose={() => setIsPickerOpen(false)}
                />
            )}

            {/* Bước 19–21: xem chênh lệch và xác nhận */}
            {step === 1 && modification && (
                <div className="edit-overlay" onMouseDown={(e) => e.target === e.currentTarget && !submitting && setStep(0)}>
                    <div className="edit-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
                        <h2 id="confirm-title" className="edit-card-title">Bạn có muốn cập nhật đơn {orderCode} không?</h2>
                        <dl className="edit-cost-list">
                            {rooms.map((room) => (
                                <div key={room.roomId}>
                                    <dt>{room.code}</dt>
                                    <dd>{formatDate(room.checkIn)} – {formatDate(room.checkOut)} · {countNights(room.checkIn, room.checkOut)} đêm</dd>
                                </div>
                            ))}
                            <div><dt>Số khách</dt><dd>{people} khách</dd></div>
                            <div><dt>Tổng đơn cũ</dt><dd>{formatPrice(modification.oldTotal)}</dd></div>
                            <div><dt>Tổng đơn mới</dt><dd className="edit-gold">{formatPrice(modification.newTotal)}</dd></div>
                        </dl>
                        <DifferenceBox modification={modification} isPaid={isPaid} />
                        {modification.voucherMessage && <p className="edit-status edit-status-info">{modification.voucherMessage}</p>}
                        <label className="edit-agree">
                            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                            <span>
                                <strong>Tôi đồng ý cập nhật đơn đặt phòng</strong>
                                <small>
                                    {isPaid
                                        ? 'Đơn đã thanh toán: sau khi xác nhận, đơn không thể chỉnh sửa thêm (QTE-02).'
                                        : 'Đơn chưa thanh toán: hóa đơn được cập nhật theo số tiền mới, bạn vẫn có thể sửa tiếp trước khi thanh toán.'}
                                </small>
                            </span>
                        </label>
                        {submitError && <p className="edit-status edit-status-error" role="alert">{submitError}</p>}
                        <div className="edit-footer-actions">
                            <button type="button" className="edit-btn-back" disabled={submitting} onClick={() => setStep(0)}>
                                Quay lại chỉnh sửa
                            </button>
                            <button type="button" className="edit-btn-confirm" disabled={!agreed || submitting} onClick={handleConfirm}>
                                {submitting ? 'Đang cập nhật...' : 'Đồng ý cập nhật'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const Breadcrumb = ({ order }) => (
    <nav className="edit-breadcrumb" aria-label="Đường dẫn">
        <Link to="/bookinghistory">Lịch sử đặt phòng</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/bookings/${order.id}`}>Chi tiết đơn đặt phòng</Link>
        <span aria-hidden="true">/</span>
        <span className="edit-breadcrumb-current">Cập nhật đơn</span>
    </nav>
);

const PageHeader = ({ orderCode }) => (
    <header className="edit-header">
        <span className="booking-kicker">CẬP NHẬT ĐƠN · {orderCode}</span>
        <h1>Cập nhật thông tin đơn đặt phòng</h1>
        <p>Thay đổi ngày nhận / trả của từng phòng, số khách, thông tin người đặt, phòng và dịch vụ. Chỉ được cập nhật trước giờ check-in ít nhất {EDIT_LOCK_HOURS} giờ; đơn đã thanh toán chỉ được cập nhật một lần.</p>
    </header>
);

const EligibilityList = ({ rules, compact = false }) => (
    <ul className={`edit-rules${compact ? ' compact' : ''}`}>
        {rules.map((rule) => (
            <li key={rule.id} className={rule.passed ? 'passed' : 'failed'}>
                <span aria-hidden="true">{rule.passed ? '✓' : '✕'}</span>
                {rule.label}{rule.detail && <small> · {rule.detail}</small>}
            </li>
        ))}
    </ul>
);

const CostColumn = ({ title, rows, total, highlight = false }) => (
    <div className={`edit-cost-column${highlight ? ' highlight' : ''}`}>
        <h3>{title}</h3>
        <dl className="edit-cost-list">
            {rows.map(([label, amount]) => (
                <div key={label}>
                    <dt>{label}</dt>
                    <dd>{amount < 0 ? `-${formatPrice(-amount)}` : formatPrice(amount || 0)}</dd>
                </div>
            ))}
        </dl>
        <div className="edit-cost-total"><span>Tổng thanh toán</span><strong>{formatPrice(total)}</strong></div>
    </div>
);

/*
 * QTE-05:
 * - Đơn đã thanh toán: chênh lệch thanh toán thêm hoặc hoàn lại tại quầy lễ tân khi check-in.
 * - Đơn chưa thanh toán: không có chênh lệch phải xử lý, khách thanh toán theo tổng đơn mới.
 */
const DifferenceBox = ({ modification, isPaid }) => {
    const { difference, newTotal } = modification;

    if (!isPaid) {
        return (
            <div className="edit-difference pay">
                <span>Số tiền cần thanh toán theo đơn mới</span>
                <strong>{formatPrice(newTotal)}</strong>
                <small>Đơn chưa thanh toán nên hóa đơn được cập nhật theo số tiền mới; bạn thanh toán số tiền này như bình thường.</small>
            </div>
        );
    }

    const label = difference > 0
        ? 'Bạn cần thanh toán thêm'
        : difference < 0 ? 'Bạn sẽ được hoàn lại' : 'Không phát sinh chênh lệch';
    return (
        <div className={`edit-difference${difference > 0 ? ' pay' : difference < 0 ? ' refund' : ''}`}>
            <span>{label}</span>
            <strong>{formatPrice(Math.abs(difference))}</strong>
            <small>
                {difference === 0
                    ? 'Giá trị đơn mới bằng đơn cũ.'
                    : 'Khoản chênh lệch được xử lý tại quầy lễ tân khi bạn làm thủ tục check-in (QTE-05).'}
            </small>
        </div>
    );
};

export default EditBookingPage;
