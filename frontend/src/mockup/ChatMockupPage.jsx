import React, { useEffect, useRef, useState } from 'react';
import './ChatMockupPage.css';

/*
 * MOCKUP - Hộp thoại hỗ trợ khách hàng: MỖI ĐƠN MỘT HỘP THOẠI NHỎ (route: /mockup/chat)
 *
 * - Danh sách hộp thoại: 1 hộp "Trao đổi chung" + 1 hộp cho mỗi đơn còn hiệu lực.
 *   Đơn đã trả phòng / đã hủy được xếp vào mục "Đơn đã kết thúc" (chỉ xem lại).
 * - Trong mỗi hộp thoại, trợ lý AI trả lời trước; cần con người thì chuyển cho nhân viên
 *   kèm tóm tắt, khách không phải hỏi lại. Khi nhân viên đang hỗ trợ, AI không chen vào.
 * - Hộp thoại của đơn đã biết sẵn đơn nào, nên AI trả lời đúng đơn đó và nút "Đổi giờ"
 *   điền sẵn đơn, chỉ cần chọn phòng và giờ.
 * - AI chỉ hướng dẫn và đưa nút hành động (mở trang sửa / hủy đơn, form đổi giờ); khách tự xác nhận.
 * Dữ liệu và câu trả lời AI ở đây là giả lập để xem giao diện.
 *
 * Lưu ý thiết kế dữ liệu: cách chia này cần thêm cột Conversations.bookingID (null = Trao đổi chung)
 * và sửa API ở tài liệu mục 3.9 (hiện ghi GET /api/conversations/me là một hội thoại cho mỗi khách).
 */

// ---------------------- Dữ liệu mẫu ----------------------
const CUSTOMER = { id: 1, name: 'Nguyễn Minh Anh' };

const BOOKINGS = [
  { id: 23, code: '#23', status: 'Đã thanh toán', active: true, checkIn: '2026-12-05', checkOut: '2026-12-07', rooms: ['Villa Hướng Biển 301', 'Villa Hướng Biển 302'] },
  { id: 21, code: '#21', status: 'Đang lưu trú', active: true, checkIn: '2026-11-30', checkOut: '2026-12-02', rooms: ['Deluxe Garden 102'] },
  { id: 15, code: '#15', status: 'Đã trả phòng', active: false, checkIn: '2026-10-10', checkOut: '2026-10-12', rooms: ['Suite Panorama 402'] },
];

const STAFF_NAME = 'Quản lý Lan';
const AI_NAME = 'Trợ lý AI Lubaki';

// Khung giờ cho phép (QTA-03: nhận phòng 14:00, trả phòng 12:00)
const EARLY_CHECKIN = { min: '06:00', max: '13:30', label: 'Nhận phòng sớm' };
const LATE_CHECKOUT = { min: '12:30', max: '18:00', label: 'Trả phòng muộn' };

// Chọn giờ theo định dạng 24 giờ (00:00 – 23:45), không phụ thuộc SA/CH của trình duyệt
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

const SUGGESTIONS_GENERAL = ['Giờ nhận / trả phòng?', 'Chính sách hủy phòng', 'Voucher đang có', 'Có đưa đón sân bay không?'];
const suggestionsForBooking = (b) => [`Đơn ${b.code} hủy mất phí bao nhiêu?`, 'Thêm dịch vụ vào đơn', 'Cần chuẩn bị gì khi nhận phòng?'];

const nowLabel = () => new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
const formatDate = (value) => value.split('-').reverse().join('/');
let idCounter = 0;
const newId = (prefix) => `${prefix}-${Date.now()}-${idCounter++}`;
const findBooking = (id) => BOOKINGS.find((b) => b.id === id) ?? null;

const welcome = (booking, loggedIn) => ({
  id: newId('welcome'),
  sender: 'ai',
  type: 'text',
  time: '18:50',
  content: booking
    ? `Đây là hộp thoại riêng của đơn ${booking.code} (${booking.rooms.join(', ')}, ${formatDate(booking.checkIn)} – ${formatDate(booking.checkOut)}). Bạn cứ hỏi về đơn này, việc cần nhân viên xác nhận mình sẽ chuyển ngay.`
    : loggedIn
      ? `Xin chào ${CUSTOMER.name}! Mình là trợ lý AI của Lubaki. Bạn có thể hỏi về phòng, dịch vụ, chính sách. Câu hỏi về một đơn cụ thể, bạn mở hộp thoại của đơn đó để được hỗ trợ nhanh hơn.`
      : 'Xin chào! Mình là trợ lý AI của Lubaki. Bạn có thể hỏi về phòng, tiện ích và chính sách. Để trao đổi với nhân viên hoặc hỏi về đơn đặt phòng, vui lòng đăng nhập.',
});

// Tạo danh sách hộp thoại ban đầu: Trao đổi chung + mỗi đơn một hộp
const buildThreads = (loggedIn) => {
  const general = { id: 'general', bookingId: null, status: 'COMPLETED', mode: 'ai', assignedManager: null, summary: null, messages: [welcome(null, loggedIn)] };
  if (!loggedIn) return [general];
  return [
    general,
    ...BOOKINGS.map((b) => ({
      id: `booking-${b.id}`,
      bookingId: b.id,
      status: 'COMPLETED',
      mode: 'ai',
      assignedManager: null,
      summary: null,
      messages: b.id === 21
        ? [
          { id: newId('c'), sender: 'customer', type: 'text', time: '17:10', delivery: 'sent', content: 'Mình muốn nhờ chuẩn bị thêm nôi em bé trong phòng được không ạ?' },
          { id: newId('s'), sender: 'staff', type: 'text', time: '17:15', content: 'Dạ được ạ, bên em đã ghi chú chuẩn bị nôi miễn phí cho phòng 102 rồi ạ.' },
        ]
        : b.id === 15
          ? [{ id: newId('s'), sender: 'staff', type: 'text', time: '12/10', content: 'Cảm ơn anh/chị đã lưu trú tại Lubaki. Hẹn gặp lại!' }]
          : [welcome(b, true)],
    })),
  ];
};

// ---------------------- "AI" giả lập: nhận diện ý định bằng từ khóa ----------------------
// Bản thật: backend gọi API AI (khóa API không nằm ở trình duyệt), AI chỉ đọc dữ liệu của chính khách.
const mockAiReply = (text, booking, loggedIn) => {
  const q = text.toLowerCase();

  if (q.includes('hủy') || q.includes('huỷ')) {
    return {
      content:
        'Theo chính sách hủy QTD-01: hủy trước từ 7 ngày được hoàn 100%; từ 3 đến 6 ngày phạt 50%; dưới 3 ngày hoặc không đến phạt 100%. Tiền hoàn về tài khoản đã thanh toán trong 5–10 ngày.'
        + (booking ? `\nĐơn ${booking.code} nhận phòng ngày ${formatDate(booking.checkIn)}, bạn xem được số tiền hoàn chính xác trước khi quyết định.` : ''),
      actions: booking ? [{ kind: 'link', label: `Xem phí hủy đơn ${booking.code}`, to: `/bookings/${booking.id}/cancel` }] : [],
    };
  }
  if (q.includes('giờ') || q.includes('check') || q.includes('sớm') || q.includes('muộn')) {
    return {
      content: 'Giờ nhận phòng tiêu chuẩn là 14:00 và trả phòng là 12:00. Cần nhận sớm hoặc trả muộn, bạn gửi yêu cầu để nhân viên kiểm tra lịch phòng và xác nhận.',
      actions: !loggedIn
        ? [{ kind: 'login', label: 'Đăng nhập để gửi yêu cầu' }]
        : booking
          ? [{ kind: 'timeChange', label: 'Gửi yêu cầu đổi giờ' }]
          : [{ kind: 'openBookings', label: 'Chọn đơn cần đổi giờ' }],
    };
  }
  if (q.includes('dịch vụ') || q.includes('sửa') || q.includes('thay đổi') || q.includes('thêm')) {
    return {
      content: booking
        ? `Bạn có thể tự cập nhật đơn ${booking.code} (ngày lưu trú, phòng, dịch vụ) nếu còn trước giờ nhận phòng ít nhất 72 giờ. Mỗi đơn chỉ được cập nhật một lần.`
        : 'Bạn có thể tự cập nhật đơn (ngày lưu trú, phòng, dịch vụ) trước giờ nhận phòng ít nhất 72 giờ. Mở hộp thoại của đơn cần sửa để mình hướng dẫn cụ thể.',
      actions: booking ? [{ kind: 'link', label: `Cập nhật đơn ${booking.code}`, to: `/bookings/${booking.id}/edit` }] : [],
    };
  }
  if (q.includes('voucher') || q.includes('khuyến mãi') || q.includes('giảm')) {
    return {
      content: 'Hiện có WELCOME10 (giảm 10%, tối đa 500.000đ, đơn từ 1.000.000đ) và SUMMER15 (giảm 15%, tối đa 800.000đ, đơn từ 2.000.000đ). Mỗi mã chỉ dùng một lần cho mỗi tài khoản.',
      actions: [{ kind: 'link', label: 'Xem phòng để đặt', to: '/rooms' }],
    };
  }
  if (q.includes('chuẩn bị') || q.includes('nhận phòng')) {
    return {
      content: 'Khi nhận phòng, bạn mang theo CCCD hoặc hộ chiếu của người đặt và mã đơn. Nhận phòng từ 14:00 tại quầy lễ tân sảnh chính.',
      actions: [],
    };
  }
  if (q.includes('đưa đón') || q.includes('sân bay') || q.includes('xe')) {
    return {
      content: 'Lubaki có xe đưa đón sân bay (4 và 7 chỗ). Bạn thêm dịch vụ này khi đặt phòng hoặc cập nhật đơn. Đi đoàn đông người, nhân viên sẽ báo giá riêng.',
      actions: [{ kind: 'handoff', label: 'Hỏi nhân viên báo giá' }],
    };
  }
  if (q.includes('khiếu nại') || q.includes('nhân viên') || q.includes('gặp') || q.includes('hoàn tiền')) {
    return { handoff: true };
  }
  return {
    content: 'Mình chưa chắc chắn về câu hỏi này. Bạn có muốn mình chuyển cho nhân viên không?',
    actions: [{ kind: 'handoff', label: 'Chuyển cho nhân viên' }],
  };
};

// Tóm tắt gửi kèm khi chuyển cho nhân viên (bản thật do AI viết từ đoạn hội thoại)
const buildSummary = (messages, booking) => {
  const asked = messages.filter((m) => m.sender === 'customer' && m.type === 'text').map((m) => m.content);
  return {
    topic: asked[asked.length - 1] ?? 'Khách muốn gặp nhân viên',
    booking: booking ? `Đơn ${booking.code} · ${booking.rooms.join(', ')} · ${formatDate(booking.checkIn)} – ${formatDate(booking.checkOut)} · ${booking.status}` : 'Trao đổi chung (không gắn đơn)',
    note: `Khách đã hỏi AI ${asked.length} câu trong hộp thoại này trước khi chuyển.`,
  };
};

const STATUS_TEXT = { WAITING_FOR_REPLY: 'Chờ phản hồi', PROCESSING: 'Đang xử lý', COMPLETED: 'Đã hoàn tất' };

export default function ChatMockupPage() {
  // ---------- Điều khiển xem mockup ----------
  const [viewRole, setViewRole] = useState('customer');
  const [loggedIn, setLoggedIn] = useState(true);
  const [offline, setOffline] = useState(false);
  const [toast, setToast] = useState('');

  // ---------- Các hộp thoại của khách ----------
  const [threads, setThreads] = useState(() => buildThreads(true));
  const [activeThreadId, setActiveThreadId] = useState(null); // null = đang xem danh sách hộp thoại
  const [readCounts, setReadCounts] = useState({}); // threadId -> số tin đến đã đọc

  // ---------- Cửa sổ chat ----------
  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [typingThreadId, setTypingThreadId] = useState(null);
  const [showTimeForm, setShowTimeForm] = useState(false);
  const [showEnded, setShowEnded] = useState(false);

  // ---------- Phía nhân viên ----------
  const [mgrThreadId, setMgrThreadId] = useState('general');
  const [mgrInput, setMgrInput] = useState('');

  const messagesEndRef = useRef(null);
  const threadsRef = useRef(threads);
  threadsRef.current = threads; // đọc bản mới nhất trong setTimeout

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const activeBooking = activeThread ? findBooking(activeThread.bookingId) : null;

  const incoming = (t) => t.messages.filter((m) => m.sender !== 'customer').length;
  const unreadOf = (t) => (isOpen && t.id === activeThreadId ? 0 : Math.max(incoming(t) - (readCounts[t.id] ?? incoming(t)), 0));
  const totalUnread = threads.reduce((sum, t) => sum + unreadOf(t), 0);

  // Mở một hộp thoại thì đánh dấu đã đọc
  useEffect(() => {
    if (isOpen && activeThread) setReadCounts((prev) => ({ ...prev, [activeThread.id]: incoming(activeThread) }));
  }, [isOpen, activeThread]);

  // Đổi trạng thái đăng nhập: dựng lại danh sách hộp thoại mẫu
  useEffect(() => {
    const fresh = buildThreads(loggedIn);
    setThreads(fresh);
    setReadCounts(Object.fromEntries(fresh.map((t) => [t.id, incoming(t)])));
    setActiveThreadId(loggedIn ? null : 'general');
    setShowTimeForm(false);
  }, [loggedIn]);

  // Luôn cuộn xuống tin mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length, typingThreadId, activeThreadId, showTimeForm]);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(''), 2600);
  };

  const updateThread = (threadId, change) =>
    setThreads((prev) => prev.map((t) => (t.id === threadId ? change(t) : t)));

  const pushMessages = (threadId, ...messages) =>
    updateThread(threadId, (t) => ({ ...t, messages: [...t.messages, ...messages] }));

  const openThread = (threadId) => {
    setActiveThreadId(threadId);
    setShowTimeForm(false);
    setInput('');
  };

  // ---------- Chuyển cho nhân viên (trong đúng hộp thoại đang mở) ----------
  const handOff = (threadId) => {
    if (!loggedIn) {
      pushMessages(threadId, { id: newId('sys'), sender: 'system', type: 'login', time: nowLabel() });
      return;
    }
    updateThread(threadId, (t) => {
      if (t.mode !== 'ai') return t;
      return {
        ...t,
        mode: 'waiting',
        status: 'WAITING_FOR_REPLY',
        summary: buildSummary(t.messages, findBooking(t.bookingId)),
        messages: [
          ...t.messages,
          {
            id: newId('sys'),
            sender: 'system',
            type: 'handoff',
            time: nowLabel(),
            content: 'Đã chuyển cho nhân viên kèm tóm tắt cuộc trò chuyện. Thời gian phản hồi dự kiến khoảng 5 phút (7:00 – 22:00).',
          },
        ],
      };
    });
  };

  // ---------- AI trả lời (giả lập độ trễ; bản thật hiện chữ dần) ----------
  const replyWithAi = (threadId, text) => {
    const thread = threadsRef.current.find((t) => t.id === threadId);
    const booking = findBooking(thread?.bookingId);
    setTypingThreadId(threadId);
    setTimeout(() => {
      setTypingThreadId(null);
      const reply = mockAiReply(text, booking, loggedIn);
      if (reply.handoff) {
        handOff(threadId);
        return;
      }
      pushMessages(threadId, { id: newId('ai'), sender: 'ai', type: 'text', time: nowLabel(), content: reply.content, actions: reply.actions });
    }, 900);
  };

  // ---------- Khách gửi tin ----------
  const deliver = (threadId, message) => {
    const mode = threadsRef.current.find((t) => t.id === threadId)?.mode;
    updateThread(threadId, (t) => ({
      ...t,
      status: t.mode === 'ai' ? t.status : 'WAITING_FOR_REPLY',
      messages: t.messages.map((m) => (m.id === message.id ? { ...m, delivery: 'sent' } : m)),
    }));
    if (mode === 'ai') replyWithAi(threadId, message.content);
  };

  const sendText = (text) => {
    const content = text.trim();
    if (!content || !activeThread) return;
    const message = { id: newId('c'), sender: 'customer', type: 'text', time: nowLabel(), content, delivery: offline ? 'failed' : 'sending' };
    const threadId = activeThread.id;
    pushMessages(threadId, message);
    setInput('');
    if (!offline) setTimeout(() => deliver(threadId, message), 250);
  };

  // UC53 luồng 5.1–5.2 (áp dụng cả phía khách): gửi lỗi thì cho gửi lại
  const retry = (message) => {
    if (offline) {
      showToast('Vẫn chưa có kết nối. Vui lòng kiểm tra mạng rồi thử lại.');
      return;
    }
    const threadId = activeThread.id;
    updateThread(threadId, (t) => ({ ...t, messages: t.messages.map((m) => (m.id === message.id ? { ...m, delivery: 'sending' } : m)) }));
    setTimeout(() => deliver(threadId, message), 250);
  };

  const runAction = (action) => {
    if (action.kind === 'link') showToast(`Mockup: sẽ mở trang ${action.to}`);
    if (action.kind === 'handoff') handOff(activeThread.id);
    if (action.kind === 'login') showToast('Mockup: sẽ mở trang đăng nhập /login');
    if (action.kind === 'timeChange') setShowTimeForm(true);
    if (action.kind === 'openBookings') openThread(null);
  };

  // ---------- Yêu cầu đổi giờ: luôn cần nhân viên duyệt ----------
  const submitTimeChange = (request) => {
    const threadId = activeThread.id;
    pushMessages(threadId, {
      id: newId('req'),
      sender: 'customer',
      type: 'time_change',
      time: nowLabel(),
      delivery: 'sent',
      requestStatus: 'PENDING',
      requestData: { ...request, bookingCode: activeBooking.code },
    });
    setShowTimeForm(false);
    handOff(threadId);
  };

  // ---------- Nhân viên ----------
  const managerReply = (threadId, text) => {
    const content = text.trim();
    if (!content) return;
    updateThread(threadId, (t) => ({
      ...t,
      mode: 'staff',
      status: 'PROCESSING',
      assignedManager: t.assignedManager ?? STAFF_NAME,
      messages: [...t.messages, { id: newId('s'), sender: 'staff', type: 'text', time: nowLabel(), content }],
    }));
    setMgrInput('');
  };

  const decideRequest = (threadId, messageId, decision) => {
    updateThread(threadId, (t) => {
      const { changeType, time, date, room } = t.messages.find((m) => m.id === messageId).requestData;
      return {
        ...t,
        mode: 'staff',
        status: 'PROCESSING',
        assignedManager: t.assignedManager ?? STAFF_NAME,
        messages: [
          ...t.messages.map((m) => (m.id === messageId ? { ...m, requestStatus: decision } : m)),
          {
            id: newId('s'),
            sender: 'staff',
            type: 'text',
            time: nowLabel(),
            content: decision === 'APPROVED'
              ? `Đã xác nhận ${changeType.toLowerCase()} lúc ${time} ngày ${formatDate(date)} cho ${room}. Giờ mới đã được cập nhật vào đơn của bạn.`
              : `Rất tiếc ${room} chưa thể ${changeType.toLowerCase()} lúc ${time} vì lịch phòng đã kín. Bạn có muốn chọn khung giờ khác không?`,
          },
        ],
      };
    });
  };

  const completeThread = (threadId) =>
    updateThread(threadId, (t) => ({
      ...t,
      mode: 'ai',
      status: 'COMPLETED',
      messages: [
        ...t.messages,
        { id: newId('sys'), sender: 'system', type: 'notice', time: nowLabel(), content: 'Nhân viên đã đánh dấu hoàn tất. Trợ lý AI tiếp tục hỗ trợ; cần nhân viên, bạn bấm "Gặp nhân viên".' },
      ],
    }));

  // ---------- Danh sách hộp thoại phía khách ----------
  const q = search.trim().toLowerCase();
  const matches = (t) => {
    const b = findBooking(t.bookingId);
    return !q || (b && (b.code.includes(q) || b.rooms.join(' ').toLowerCase().includes(q) || formatDate(b.checkIn).includes(q)));
  };
  const generalThread = threads.find((t) => t.bookingId === null);
  const activeBookingThreads = threads.filter((t) => findBooking(t.bookingId)?.active && matches(t));
  const endedBookingThreads = threads.filter((t) => t.bookingId !== null && !findBooking(t.bookingId)?.active && matches(t));

  const lastPreview = (t) => {
    const last = t.messages[t.messages.length - 1];
    if (!last) return '';
    if (last.type === 'time_change') return `Yêu cầu ${last.requestData.changeType.toLowerCase()} lúc ${last.requestData.time}`;
    if (last.type === 'login') return 'Cần đăng nhập để gặp nhân viên';
    const who = last.sender === 'customer' ? 'Bạn: ' : last.sender === 'ai' ? 'AI: ' : last.sender === 'staff' ? 'Nhân viên: ' : '';
    return who + last.content;
  };

  const threadState = (t) =>
    t.mode === 'waiting' ? { text: 'Chờ nhân viên', cls: 'waiting' }
      : t.mode === 'staff' ? { text: 'Nhân viên đang hỗ trợ', cls: 'staff' }
        : null;

  const renderThreadCard = (t) => {
    const b = findBooking(t.bookingId);
    const unread = unreadOf(t);
    const state = threadState(t);
    return (
      <button key={t.id} type="button" className="chat-mini-thread" onClick={() => openThread(t.id)}>
        <div className="chat-mini-thread-top">
          <strong>{b ? b.rooms.join(', ') : 'Tư vấn & hỗ trợ chung'}</strong>
          <span className="lc-thread-badges">
            {unread > 0 && <span className="lc-unread" aria-label={`${unread} tin chưa đọc`}>{unread}</span>}
            <span className="chat-mini-code">{b ? `Đơn ${b.code}` : 'Hỏi đáp'}</span>
          </span>
        </div>
        {b && <span className="chat-mini-sub">{formatDate(b.checkIn)} – {formatDate(b.checkOut)} · {b.status}</span>}
        {state && <span className={`lc-thread-state ${state.cls}`}>{state.text}</span>}
        <span className="chat-mini-preview">{lastPreview(t)}</span>
      </button>
    );
  };

  const statusLine = activeThread
    ? { ai: 'Trợ lý AI đang hỗ trợ · trả lời ngay', waiting: 'Đang chờ nhân viên · khoảng 5 phút', staff: `${activeThread.assignedManager ?? STAFF_NAME} đang hỗ trợ bạn` }[activeThread.mode]
    : 'Chọn hộp thoại để bắt đầu';
  const suggestions = activeBooking ? suggestionsForBooking(activeBooking) : SUGGESTIONS_GENERAL;
  const canTalk = !activeBooking || activeBooking.active;

  return (
    <div className="mockup-shell">
      <header className="mockup-topbar">
        <div className="mockup-brand">
          <span className="mockup-badge">Mockup Review</span>
          <h1 className="mockup-title">Hộp thoại hỗ trợ · Mỗi đơn một hộp thoại, AI trả lời trước</h1>
        </div>
        <div className="mockup-role-tabs" role="tablist" aria-label="Chuyển góc nhìn review">
          <button type="button" className={`mockup-role-btn ${viewRole === 'customer' ? 'active' : ''}`} onClick={() => setViewRole('customer')}>
            Góc nhìn Khách hàng
          </button>
          <button type="button" className={`mockup-role-btn ${viewRole === 'manager' ? 'active' : ''}`} onClick={() => setViewRole('manager')}>
            Góc nhìn Nhân viên
          </button>
        </div>
      </header>

      {viewRole === 'customer' ? (
        <>
          <main className="mockup-home-stage">
            <section className="mockup-hero-card">
              <span className="mockup-hero-kicker">Bảng điều khiển xem thử</span>
              <h2>Mỗi đơn một hộp thoại nhỏ, trợ lý AI trả lời trước trong từng hộp</h2>
              <div className="lc-controls">
                <label>
                  <span>Trạng thái</span>
                  <select value={loggedIn ? 'member' : 'guest'} onChange={(e) => setLoggedIn(e.target.value === 'member')}>
                    <option value="member">Khách thành viên (đã đăng nhập)</option>
                    <option value="guest">Khách vãng lai (chưa đăng nhập)</option>
                  </select>
                </label>
                <label className="lc-check">
                  <input type="checkbox" checked={offline} onChange={(e) => setOffline(e.target.checked)} />
                  <span>Giả lập mất kết nối</span>
                </label>
              </div>
              <ul className="mockup-spec-list">
                <li><strong>Thử AI:</strong> mở hộp thoại đơn #23, hỏi “hủy phòng”, “đổi giờ”, “sửa đơn”, hoặc một câu bất kỳ để thấy AI đề nghị chuyển nhân viên.</li>
                <li><strong>Thử chuyển nhân viên:</strong> bấm “Gặp nhân viên”, rồi sang <em>Góc nhìn Nhân viên</em> để xem tóm tắt, trả lời; quay lại sẽ thấy số tin chưa đọc trên hộp thoại.</li>
                <li><strong>Thử gửi lỗi:</strong> bật “Giả lập mất kết nối”, gửi tin, tắt đi rồi bấm “Gửi lại”.</li>
              </ul>
            </section>
          </main>

          {!isOpen && (
            <button type="button" className="chat-fab" onClick={() => setIsOpen(true)}>
              <span>Hỗ trợ Lubaki</span>
              {totalUnread > 0 && <span className="chat-fab-badge" aria-label={`${totalUnread} tin chưa đọc`}>{totalUnread}</span>}
            </button>
          )}

          {isOpen && (
            <section className="chat-widget lc-widget" aria-label="Hộp thoại hỗ trợ khách hàng">
              <div className="chat-widget-header">
                <div className="chat-widget-top">
                  <div className="chat-widget-identity">
                    <div className="chat-avatar">{!activeThread || activeThread.mode === 'ai' ? 'AI' : 'LR'}</div>
                    <div>
                      <h3>Hỗ trợ Lubaki</h3>
                      <span>
                        <i className={`chat-online-dot ${activeThread?.mode === 'waiting' ? 'lc-dot-waiting' : ''}`} />
                        {statusLine}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="chat-close-btn" onClick={() => setIsOpen(false)} aria-label="Thu gọn hộp thoại">✕</button>
                </div>
              </div>

              {/* ----- Danh sách hộp thoại nhỏ ----- */}
              {!activeThread && (
                <div className="chat-thread-picker">
                  <p className="chat-picker-section-title">Trao đổi chung</p>
                  {generalThread && renderThreadCard(generalThread)}

                  {loggedIn ? (
                    <>
                      <p className="chat-picker-section-title">Hộp thoại theo đơn đặt phòng</p>
                      <input
                        type="text"
                        className="chat-search-input"
                        placeholder="Tìm theo mã đơn (#23), tên phòng hoặc ngày..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Tìm hộp thoại theo đơn"
                      />
                      {activeBookingThreads.length > 0
                        ? activeBookingThreads.map(renderThreadCard)
                        : <div className="chat-empty-search">Không có đơn còn hiệu lực phù hợp.</div>}

                      {endedBookingThreads.length > 0 && (
                        <>
                          <button type="button" className="lc-ended-toggle" onClick={() => setShowEnded((v) => !v)} aria-expanded={showEnded}>
                            {showEnded ? '▾' : '▸'} Đơn đã kết thúc ({endedBookingThreads.length})
                          </button>
                          {showEnded && endedBookingThreads.map(renderThreadCard)}
                        </>
                      )}
                    </>
                  ) : (
                    <div className="lc-system-card">
                      <strong>Đăng nhập để xem hộp thoại theo đơn</strong>
                      <span>Bạn sẽ có hộp thoại riêng cho từng đơn đặt phòng và được trao đổi trực tiếp với nhân viên.</span>
                      <button type="button" className="chat-mini-send" onClick={() => showToast('Mockup: sẽ mở trang đăng nhập /login')}>Đăng nhập</button>
                    </div>
                  )}
                </div>
              )}

              {/* ----- Một hộp thoại đang mở ----- */}
              {activeThread && (
                <>
                  <div className="chat-thread-bar">
                    <div className="chat-thread-bar-left">
                      {loggedIn && (
                        <button type="button" className="chat-back-btn" aria-label="Quay lại danh sách hộp thoại" onClick={() => openThread(null)}>
                          ←
                        </button>
                      )}
                      <div className="chat-thread-bar-title">
                        <strong>{activeBooking ? `Đơn ${activeBooking.code} · ${activeBooking.rooms.join(', ')}` : 'Tư vấn & hỗ trợ chung'}</strong>
                        <span>{activeBooking ? `${formatDate(activeBooking.checkIn)} – ${formatDate(activeBooking.checkOut)} · ${activeBooking.status}` : 'Hỏi về phòng, dịch vụ, chính sách'}</span>
                      </div>
                    </div>
                    <div className="lc-header-actions">
                      {activeBooking?.active && (
                        <button type="button" className="chat-time-btn" onClick={() => setShowTimeForm((v) => !v)}>
                          {showTimeForm ? 'Đóng' : 'Đổi giờ'}
                        </button>
                      )}
                      {activeThread.mode === 'ai' && canTalk && (
                        <button type="button" className="lc-handoff-btn" onClick={() => handOff(activeThread.id)}>
                          {loggedIn ? 'Gặp nhân viên' : 'Đăng nhập để gặp nhân viên'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="chat-messages" aria-live="polite">
                    {activeThread.messages.map((msg) => (
                      <MessageItem
                        key={msg.id}
                        msg={msg}
                        staffName={activeThread.assignedManager ?? STAFF_NAME}
                        onAction={runAction}
                        onRetry={retry}
                        onLogin={() => showToast('Mockup: sẽ mở trang đăng nhập /login')}
                      />
                    ))}
                    {typingThreadId === activeThread.id && (
                      <div className="chat-bubble-wrap ai">
                        <span className="chat-sender-label"><span className="lc-ai-tag">AI</span>{AI_NAME}</span>
                        <div className="chat-bubble lc-typing" aria-label="AI đang soạn câu trả lời"><i /><i /><i /></div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {showTimeForm && activeBooking && (
                    <TimeChangeForm booking={activeBooking} onCancel={() => setShowTimeForm(false)} onSubmit={submitTimeChange} />
                  )}

                  {!showTimeForm && canTalk && activeThread.mode === 'ai' && (
                    <div className="chat-ai-prompts">
                      {suggestions.map((s) => (
                        <button key={s} type="button" className="chat-ai-chip" onClick={() => sendText(s)}>{s}</button>
                      ))}
                    </div>
                  )}

                  {!showTimeForm && (
                    canTalk ? (
                      <div className="lc-composer-wrap">
                        <form className="chat-composer" onSubmit={(e) => { e.preventDefault(); sendText(input); }}>
                          <input
                            type="text"
                            placeholder={activeBooking ? `Nhắn về đơn ${activeBooking.code}...` : 'Nhập câu hỏi của bạn...'}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            aria-label="Nội dung tin nhắn"
                          />
                          <button type="submit" className="chat-send-btn" disabled={!input.trim()}>Gửi</button>
                        </form>
                        <p className="lc-disclaimer">
                          {activeThread.mode === 'ai'
                            ? 'Trợ lý AI có thể nhầm. Phí và hoàn tiền chính thức theo chính sách của Lubaki.'
                            : 'Nhân viên đang xử lý, trợ lý AI tạm không trả lời để tránh nhầm lẫn.'}
                        </p>
                      </div>
                    ) : (
                      <div className="lc-ended-note">
                        Đơn này đã kết thúc nên hộp thoại chỉ để xem lại.
                        <button type="button" className="lc-action-btn" onClick={() => openThread('general')}>Hỏi ở Trao đổi chung</button>
                      </div>
                    )
                  )}
                </>
              )}

              {toast && <div className="lc-toast" role="status">{toast}</div>}
            </section>
          )}
        </>
      ) : (
        <ManagerView
          threads={threads}
          selectedId={mgrThreadId}
          onSelect={setMgrThreadId}
          mgrInput={mgrInput}
          setMgrInput={setMgrInput}
          onReply={managerReply}
          onDecide={decideRequest}
          onComplete={completeThread}
        />
      )}
    </div>
  );
}

// ---------------------- Một tin nhắn trong hộp thoại ----------------------
function MessageItem({ msg, staffName, onAction, onRetry, onLogin }) {
  if (msg.sender === 'system') {
    if (msg.type === 'login') {
      return (
        <div className="lc-system-card">
          <strong>Đăng nhập để trao đổi với nhân viên</strong>
          <span>Nhân viên chỉ hỗ trợ khách thành viên để bảo mật thông tin đơn đặt phòng.</span>
          <button type="button" className="chat-mini-send" onClick={onLogin}>Đăng nhập</button>
        </div>
      );
    }
    return <div className={`lc-system-line ${msg.type}`}>{msg.content}</div>;
  }

  const label = msg.sender === 'customer' ? 'Bạn' : msg.sender === 'ai' ? AI_NAME : staffName;

  return (
    <div className={`chat-bubble-wrap ${msg.sender}`}>
      <span className="chat-sender-label">
        {msg.sender === 'ai' && <span className="lc-ai-tag">AI</span>}
        {label} · {msg.time}
      </span>

      {msg.type === 'time_change' ? (
        <div className="chat-request-card">
          <span className="chat-request-tag">Yêu cầu đổi giờ · Đơn {msg.requestData.bookingCode}</span>
          <strong>{msg.requestData.changeType} lúc {msg.requestData.time}</strong>
          <span>Phòng: {msg.requestData.room}</span>
          <span>Ngày: {formatDate(msg.requestData.date)}</span>
          <span>Lý do: {msg.requestData.reason}</span>
          <span className={`chat-request-status ${msg.requestStatus}`}>
            {msg.requestStatus === 'PENDING' ? 'Đang chờ nhân viên duyệt' : msg.requestStatus === 'APPROVED' ? 'Đã xác nhận' : 'Chưa thể hỗ trợ'}
          </span>
        </div>
      ) : (
        <div className="chat-bubble">{msg.content}</div>
      )}

      {msg.actions?.length > 0 && (
        <div className="lc-actions">
          {msg.actions.map((action) => (
            <button key={action.label} type="button" className="lc-action-btn" onClick={() => onAction(action)}>
              {action.label}
            </button>
          ))}
        </div>
      )}

      {msg.sender === 'customer' && msg.delivery && msg.delivery !== 'sent' && (
        <span className={`lc-delivery ${msg.delivery}`}>
          {msg.delivery === 'sending' ? 'Đang gửi...' : <>Gửi không thành công · <button type="button" onClick={() => onRetry(msg)}>Gửi lại</button></>}
        </span>
      )}
    </div>
  );
}

// ---------------------- Form yêu cầu đổi giờ (đơn đã biết từ hộp thoại) ----------------------
function TimeChangeForm({ booking, onCancel, onSubmit }) {
  const [room, setRoom] = useState(booking.rooms[0]);
  const [kind, setKind] = useState('early'); // early | late
  const [time, setTime] = useState('11:00');
  const [reason, setReason] = useState('');

  const rule = kind === 'early' ? EARLY_CHECKIN : LATE_CHECKOUT;
  // Nhận sớm áp dụng cho ngày nhận phòng, trả muộn cho ngày trả phòng của đơn
  const date = kind === 'early' ? booking.checkIn : booking.checkOut;
  const error = time < rule.min || time > rule.max
    ? `${rule.label} chỉ nhận yêu cầu từ ${rule.min} đến ${rule.max} (giờ tiêu chuẩn: nhận 14:00, trả 12:00).`
    : '';

  const chooseKind = (value) => {
    setKind(value);
    setTime(value === 'early' ? '11:00' : '15:00');
  };

  return (
    <div className="lc-time-form" role="dialog" aria-label={`Yêu cầu đổi giờ cho đơn ${booking.code}`}>
      <div className="lc-time-form-head">
        <strong>Yêu cầu đổi giờ · Đơn {booking.code}</strong>
        <span>Nhân viên sẽ kiểm tra lịch phòng và trả lời ngay trong hộp thoại này.</span>
      </div>

      {booking.rooms.length > 1 && (
        <label>
          <span>Phòng</span>
          <select value={room} onChange={(e) => setRoom(e.target.value)}>
            {booking.rooms.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
      )}

      <div className="lc-kind-row" role="radiogroup" aria-label="Loại yêu cầu">
        <button type="button" role="radio" aria-checked={kind === 'early'} className={`lc-attach-chip ${kind === 'early' ? 'active' : ''}`} onClick={() => chooseKind('early')}>
          Nhận phòng sớm
        </button>
        <button type="button" role="radio" aria-checked={kind === 'late'} className={`lc-attach-chip ${kind === 'late' ? 'active' : ''}`} onClick={() => chooseKind('late')}>
          Trả phòng muộn
        </button>
      </div>

      <div className="chat-time-popover-row">
        <label>
          <span>Ngày</span>
          <input type="text" value={formatDate(date)} disabled />
        </label>
        <label>
          <span>Giờ mong muốn</span>
          <div className="lc-time-24">
            <select aria-label="Giờ" value={time.slice(0, 2)} onChange={(e) => setTime(`${e.target.value}:${time.slice(3)}`)}>
              {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            <b>:</b>
            <select aria-label="Phút" value={time.slice(3)} onChange={(e) => setTime(`${time.slice(0, 2)}:${e.target.value}`)}>
              {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </label>
      </div>

      <label>
        <span>Lý do (không bắt buộc)</span>
        <input type="text" placeholder="VD: chuyến bay hạ cánh lúc 9:00" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} />
      </label>

      {error && <p className="lc-form-error" role="alert">{error}</p>}
      <p className="lc-form-hint">Nhận sớm / trả muộn có thể phát sinh phụ thu, nhân viên sẽ báo trước khi xác nhận.</p>

      <div className="chat-time-popover-actions">
        <button type="button" className="chat-mini-cancel" onClick={onCancel}>Hủy</button>
        <button
          type="button"
          className="chat-mini-send"
          disabled={Boolean(error)}
          onClick={() => onSubmit({ room, changeType: rule.label, date, time, reason: reason.trim() || 'Không ghi lý do' })}
        >
          Gửi yêu cầu
        </button>
      </div>
    </div>
  );
}

// ---------------------- Phía nhân viên (tối thiểu, để thử luồng chuyển giao) ----------------------
function ManagerView({ threads, selectedId, onSelect, mgrInput, setMgrInput, onReply, onDecide, onComplete }) {
  const thread = threads.find((t) => t.id === selectedId) ?? threads[0];
  const booking = findBooking(thread.bookingId);

  return (
    <main className="manager-inbox-wrap">
      <aside className="mgr-panel">
        <div className="mgr-panel-head">
          <h3>Hộp thư chung</h3>
          <p className="lc-mgr-note">Hội thoại do AI tự trả lời xong vẫn ở trạng thái Đã hoàn tất; chỉ khi khách gặp nhân viên mới chuyển sang Chờ phản hồi.</p>
        </div>
        <div className="mgr-conv-list">
          {threads.map((t) => {
            const b = findBooking(t.bookingId);
            return (
              <button key={t.id} type="button" className={`mgr-conv-item lc-mgr-item ${t.id === thread.id ? 'selected' : ''}`} onClick={() => onSelect(t.id)}>
                <div className="mgr-conv-top">
                  <strong>{CUSTOMER.name}</strong>
                  <span className={`mgr-tag status-${t.status}`}>{STATUS_TEXT[t.status]}</span>
                </div>
                <div className="mgr-conv-meta">
                  <span className={`mgr-tag ${b ? 'booking' : ''}`}>{b ? `Đơn ${b.code} · ${b.rooms[0]}` : 'Trao đổi chung'}</span>
                  <span className="mgr-tag">{t.mode === 'ai' ? 'AI đang hỗ trợ' : t.assignedManager ? `Phụ trách: ${t.assignedManager}` : 'Chưa phân công'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="mgr-panel">
        <div className="mgr-thread-head">
          <div>
            <strong style={{ fontSize: 15, color: '#f6f2e9' }}>{CUSTOMER.name}</strong>
            <div style={{ fontSize: 12, color: '#a8a296', marginTop: 3 }}>
              {booking ? `Hộp thoại đơn ${booking.code} · ${booking.rooms.join(', ')} (${formatDate(booking.checkIn)} – ${formatDate(booking.checkOut)})` : 'Hộp thoại trao đổi chung'} · gồm cả phần trò chuyện với AI
            </div>
          </div>
          <div className="mgr-thread-actions">
            <button type="button" className="mgr-action-btn" onClick={() => onComplete(thread.id)} disabled={thread.status === 'COMPLETED'}>
              Đánh dấu hoàn tất
            </button>
          </div>
        </div>

        {thread.summary && thread.mode !== 'ai' && (
          <div className="lc-summary-card">
            <span className="chat-request-tag">Tóm tắt từ trợ lý AI</span>
            <span><strong>Khách cần:</strong> {thread.summary.topic}</span>
            <span><strong>Đơn liên quan:</strong> {thread.summary.booking}</span>
            <span>{thread.summary.note}</span>
          </div>
        )}

        <div className="chat-messages">
          {thread.messages.map((msg) => (
            <div key={msg.id} className="lc-mgr-msg">
              <MessageItem msg={msg} staffName={thread.assignedManager ?? STAFF_NAME} onAction={() => {}} onRetry={() => {}} onLogin={() => {}} />
              {msg.type === 'time_change' && msg.requestStatus === 'PENDING' && (
                <div className="mgr-inline-actions">
                  <button type="button" className="mgr-approve-btn" onClick={() => onDecide(thread.id, msg.id, 'APPROVED')}>Chấp nhận</button>
                  <button type="button" className="mgr-decline-btn" onClick={() => onDecide(thread.id, msg.id, 'DECLINED')}>Từ chối</button>
                </div>
              )}
            </div>
          ))}
        </div>

        <form className="chat-composer" onSubmit={(e) => { e.preventDefault(); onReply(thread.id, mgrInput); }}>
          <input type="text" placeholder={`Trả lời với tư cách ${STAFF_NAME}...`} value={mgrInput} onChange={(e) => setMgrInput(e.target.value)} />
          <button type="submit" className="chat-send-btn">Gửi phản hồi</button>
        </form>
      </section>
    </main>
  );
}
