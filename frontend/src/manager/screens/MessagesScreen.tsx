import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button, Badge, Search, ListPage } from '../components/UI';
import { ConversationDTO, ChatMessageDTO, BookingDTO, AiChatSuggestResponse } from '../types';
import { BOOKING_STATUS, CONVERSATION_STATUS, statusMeta } from '../statuses';
import { connectChat, subscribeTopic, chatTopics, onChatReconnect } from '../../shared/chatSocket';
import { API_URL, DEFAULT_MANAGER_ID, getErrorMessage, readManagerSession, removeAccents } from '../utils/managerAuth';

type LocalMessage = ChatMessageDTO & { delivery?: 'sending' | 'sent' | 'failed' };

// Đổi gói tin WebSocket từ backend sang đúng kiểu ChatMessageDTO của màn hình quản lý
function mapSocketMessage(raw: any, conv?: ConversationDTO): LocalMessage {
  return {
    messageID: raw.id,
    conversationID: raw.conversationId ?? conv?.conversationID ?? 0,
    content: raw.content,
    isRead: Boolean(raw.read ?? raw.isRead),
    createdAt: raw.createdAt || new Date().toISOString(),
    accountID: 0,
    senderName: raw.senderName || (raw.fromCustomer ? (conv?.customerName || 'Khách hàng') : 'Quản lý'),
    senderRole: raw.fromCustomer ? 'CUSTOMER' : 'MANAGER',
    timeChangeRequestId: raw.timeChange?.requestId ?? null,
    timeChangeType: raw.timeChange?.type ?? null,
    timeChangeTime: raw.timeChange?.requestedTime ?? null,
    timeChangeStatus: raw.timeChange?.status ?? null,
  };
}

export function MessagesScreen({
  onRefresh,
  toast,
}: {
  onRefresh?: () => void;
  toast?: (msg: string) => void;
}) {
  const notify = toast || ((msg: string) => alert(msg));
  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  // Lọc theo từng trạng thái rõ ràng: Tất cả / Chờ phản hồi / Đang xử lý / Đã xong
  const [tab, setTab] = useState<'ALL' | 'WAITING_FOR_REPLY' | 'PROCESSING' | 'COMPLETED'>('ALL');
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [aiSuggest, setAiSuggest] = useState<AiChatSuggestResponse | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');

  const messageListRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedIdRef = useRef<number | null>(null);
  const conversationsRef = useRef<ConversationDTO[]>([]);
  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // 1. Tải danh sách hội thoại từ DB
  const loadConversations = () => {
    axios.get(`${API_URL}/manager/messages/conversations`)
      .then(res => {
        if (Array.isArray(res.data)) {
          setConversations(res.data);
          // Tự chọn cuộc hội thoại đầu tiên nếu chưa chọn ai
          if (res.data.length > 0 && selectedIdRef.current === null) {
            setSelectedId(res.data[0].conversationID);
          }
        }
      })
      .catch(console.error);
  };

  // 2. Tải tin nhắn của cuộc hội thoại đang chọn & đánh dấu đã đọc
  const loadMessages = (convId: number) => {
    axios.get(`${API_URL}/manager/messages/conversations/${convId}`)
      .then(res => setMessages(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);

    // Đánh dấu đã đọc
    axios.put(`${API_URL}/manager/messages/conversations/${convId}/read`)
      .then(() => {
        setConversations(prev => prev.map(c => 
          c.conversationID === convId ? { ...c, unreadCount: 0 } : c
        ));
        onRefresh?.();
      })
      .catch(console.error);
  };

  const loadBookings = () => {
    axios.get(`${API_URL}/manager/bookings`)
      .then(res => setBookings(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);
  };

  // Khởi động: Lấy danh sách hội thoại và danh sách đặt phòng
  useEffect(() => {
    loadConversations();
    loadBookings();
  }, []);

  // Kết nối WebSocket dùng tài khoản quản lý; tự tải lại nếu bị rớt mạng và nối lại
  useEffect(() => {
    const managerId = readManagerSession()?.accountID ?? DEFAULT_MANAGER_ID;
    connectChat(managerId);
    const unsubReconnect = onChatReconnect(() => {
      loadConversations();
      if (selectedIdRef.current) loadMessages(selectedIdRef.current);
    });
    return () => {
      unsubReconnect();
    };
  }, []);

  // Nghe kênh tổng hợp của quản lý: cập nhật tin mới lẫn hội thoại mới từ khách theo thời gian thực
  useEffect(() => {
    const unsub = subscribeTopic(chatTopics.managerConversations(), (event: any) => {
      if (event?.type !== 'MESSAGE' || !event?.message) return;

      const convId = Number(event.conversationId ?? event.message.conversationId);
      const isOpen = selectedIdRef.current === convId;
      const fromCustomer = Boolean(event.message.fromCustomer);

      if (isOpen) {
        const incoming = mapSocketMessage(event.message);
        setMessages(prev => {
          if (prev.some(m => m.messageID === incoming.messageID)) return prev;
          if (!fromCustomer) {
            const sendingIdx = prev.findIndex(
              m => m.delivery === 'sending' && m.conversationID === convId && m.content === incoming.content
            );
            if (sendingIdx !== -1) {
              return prev.map((m, idx) =>
                idx === sendingIdx ? { ...incoming, delivery: 'sent' } : m
              );
            }
          }
          return [...prev, incoming];
        });
        if (fromCustomer) {
          axios.put(`${API_URL}/manager/messages/conversations/${convId}/read`).catch(() => {});
        }
      }

      // Hội thoại mới vừa được khách nhắn lần đầu -> tải lại danh sách để lấy đủ thông tin khách
      if (!conversationsRef.current.some(c => c.conversationID === convId)) {
        loadConversations();
        return;
      }

      setConversations(prev => {
        const target = prev.find(c => c.conversationID === convId);
        if (!target) return prev;
        const updated: ConversationDTO = {
          ...target,
          lastMessage: event.message.content,
          lastMessageAt: event.message.createdAt || new Date().toISOString(),
          status: fromCustomer ? 'WAITING_FOR_REPLY' : (target.status === 'WAITING_FOR_REPLY' ? 'PROCESSING' : target.status),
          unreadCount: isOpen ? 0 : (fromCustomer ? (target.unreadCount || 0) + 1 : target.unreadCount),
        };
        return [updated, ...prev.filter(c => c.conversationID !== convId)];
      });
    });

    return () => {
      unsub();
    };
  }, []);

  // Đổi cuộc hội thoại thì tải lại tin nhắn và đồng bộ danh sách đơn liên quan
  useEffect(() => {
    setAiSuggest(null);
    setAiError('');
    setAiLoading(false);
    if (selectedId) {
      loadMessages(selectedId);
      loadBookings();
    }
  }, [selectedId]);

  // Tự cuộn bên trong khung tin nhắn xuống tin mới nhất (không cuộn cả trang)
  useEffect(() => {
    const el = messageListRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  // 3. GỬI TIN NHẮN LẠP TỨC (optimistic: hiện "Đang gửi..." -> "Đã gửi" / "Gửi thất bại")
  const handleSendMessage = (retryText?: string, retryTempId?: number) => {
    const text = (retryText ?? input).trim();
    if (!text || !selectedId) return;
    const targetConvId = selectedId;
    const tempId = retryTempId ?? (-Date.now() - Math.floor(Math.random() * 1000));
    const managerId = conversations.find(c => c.conversationID === targetConvId)?.managerID ?? 0;

    if (retryTempId === undefined) {
      setInput('');
      setAiSuggest(null);
      setAiError('');
      const optimisticMsg: LocalMessage = {
        messageID: tempId,
        conversationID: targetConvId,
        content: text,
        isRead: true,
        createdAt: new Date().toISOString(),
        accountID: managerId,
        senderName: 'Quản lý',
        senderRole: 'MANAGER',
        delivery: 'sending',
      };
      setMessages(prev => [...prev, optimisticMsg]);
    } else {
      setMessages(prev =>
        prev.map(m => (m.messageID === tempId ? { ...m, delivery: 'sending' } : m))
      );
    }

    setConversations(prev => {
      const current = prev.find(c => c.conversationID === targetConvId);
      if (!current) return prev;
      const updated = {
        ...current,
        lastMessage: text,
        lastMessageAt: 'Vừa xong',
        status: current.status === 'WAITING_FOR_REPLY' ? 'PROCESSING' : current.status,
      };
      return [updated, ...prev.filter(c => c.conversationID !== targetConvId)];
    });

    axios.post(`${API_URL}/manager/messages/conversations/${targetConvId}`, {
      content: text
    }).then(res => {
      const savedId = res.data?.messageID ?? Math.abs(tempId);
      const savedCreatedAt = res.data?.createdAt || new Date().toISOString();

      setMessages(prev => {
        const hasReal = prev.some(m => m.messageID === savedId);
        if (hasReal) {
          return prev
            .filter(m => m.messageID !== tempId)
            .map(m => (m.messageID === savedId ? { ...m, delivery: 'sent' } : m));
        }
        const hasTemp = prev.some(m => m.messageID === tempId);
        if (hasTemp) {
          return prev.map(m =>
            m.messageID === tempId
              ? { ...m, messageID: savedId, createdAt: savedCreatedAt, delivery: 'sent' }
              : m
          );
        }
        return [...prev, {
          messageID: savedId,
          conversationID: targetConvId,
          content: text,
          isRead: true,
          createdAt: savedCreatedAt,
          accountID: managerId,
          senderName: 'Quản lý',
          senderRole: 'MANAGER',
          delivery: 'sent',
        }];
      });

      setConversations(prev => prev.map(c =>
        c.conversationID === targetConvId ? { ...c, lastMessageAt: savedCreatedAt } : c
      ));
    }).catch(err => {
      console.error('Lỗi khi gửi tin nhắn:', err);
      setMessages(prev =>
        prev.map(m => (m.messageID === tempId ? { ...m, delivery: 'failed' } : m))
      );
    });
  };

  // Đổi trạng thái Hoàn thành / Mở lại
  const handleToggleStatus = (status: 'PROCESSING' | 'COMPLETED') => {
    if (!selectedId) return;
    axios.put(`${API_URL}/manager/messages/conversations/${selectedId}/status?status=${status}`)
      .then(() => {
        setConversations(prev => prev.map(c => 
          c.conversationID === selectedId ? { ...c, status } : c
        ));
        onRefresh?.();
      })
      .catch(console.error);
  };

  // Chấp nhận hoặc từ chối yêu cầu đổi giờ nhận/trả phòng ngay trong khung chat (UC35)
  const handleTimeChangeDecision = (requestId: number, approved: boolean) => {
    axios.put(`${API_URL}/manager/messages/time-change-requests/${requestId}`, { approved })
      .then(() => {
        setMessages(prev => prev.map(m =>
          m.timeChangeRequestId === requestId
            ? { ...m, timeChangeStatus: approved ? 'APPROVED' : 'DECLINED' }
            : m
        ));
        if (selectedId) loadMessages(selectedId);
        if (approved) loadBookings();
        notify(approved ? 'Đã chấp nhận yêu cầu đổi giờ!' : 'Đã từ chối yêu cầu đổi giờ!');
      })
      .catch(err => {
        console.error('Lỗi xử lý yêu cầu đổi giờ:', err);
        notify(err?.response?.data?.message || 'Không thể xử lý yêu cầu đổi giờ!');
      });
  };

  // Gọi Spring AI gợi ý câu trả lời nháp dựa trên dữ liệu thực từ DB
  const handleAiSuggest = () => {
    if (!selectedId || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    axios.post<AiChatSuggestResponse>(`${API_URL}/manager/messages/conversations/${selectedId}/ai-suggest`, {})
      .then(res => {
        setAiSuggest(res.data);
      })
      .catch(err => {
        console.error('Lỗi AI gợi ý trả lời:', err);
        const msg = getErrorMessage(err, 'Không thể tạo gợi ý AI lúc này.');
        setAiError(msg);
        notify(msg);
      })
      .finally(() => {
        setAiLoading(false);
      });
  };

  const handleUseDraft = (content: string) => {
    setInput(content);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  // Lọc danh sách trò chuyện (tìm theo mã khách, tên, SĐT, tin nhắn và không phân biệt dấu)
  const filteredList = conversations.filter(c => {
    const q = removeAccents(search);
    if (q) {
      const target = removeAccents(
        `kh-${c.customerID} ${c.customerID} ${c.customerName || ''} ${c.customerPhone || ''} ${c.lastMessage || ''}`
      );
      if (!target.includes(q)) return false;
    }

    if (tab === 'ALL') return true;
    return c.status === tab;
  });

  // Thông tin cuộc trò chuyện đang được chọn
  const activeConv = conversations.find(c => c.conversationID === selectedId);

  // Đơn đặt phòng liên quan: ưu tiên đúng bookingID của cuộc hội thoại (nếu là hội thoại theo đơn)
  const activeBooking = activeConv?.bookingID
    ? bookings.find(b => b.bookingID === activeConv.bookingID)
    : bookings.find(b =>
        b.accountID === activeConv?.customerID ||
        b.nameOfCustomer === activeConv?.customerName
      );

  return (
    <ListPage title="Tin nhắn khách hàng" subtitle="Hỗ trợ và theo dõi yêu cầu của khách lưu trú">
      <div className="chat-shell card">
        
        {/* CỘT 1: DANH SÁCH CUỘC TRÒ CHUYỆN */}
        <aside className="conversations">
          <Search value={search} onChange={setSearch} placeholder="Tìm khách hàng, số điện thoại..." />

          <div className="chat-filter">
            <button className={tab === 'ALL' ? 'on' : ''} onClick={() => setTab('ALL')}>Tất cả</button>
            <button className={tab === 'WAITING_FOR_REPLY' ? 'on' : ''} onClick={() => setTab('WAITING_FOR_REPLY')}>Chờ phản hồi</button>
            <button className={tab === 'PROCESSING' ? 'on' : ''} onClick={() => setTab('PROCESSING')}>Đang xử lý</button>
            <button className={tab === 'COMPLETED' ? 'on' : ''} onClick={() => setTab('COMPLETED')}>Đã xong</button>
          </div>

          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            {filteredList.map(c => {
              const isSelected = c.conversationID === selectedId;
              const unread = (c.unreadCount || 0) > 0;
              const initials = (c.customerName || 'KH').split(' ').slice(-2).map(x => x[0]).join('').toUpperCase();

              return (
                <button
                  key={c.conversationID}
                  className={`conversation ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(c.conversationID)}
                >
                  <span className="avatar">{initials}</span>
                  <span>
                    <b>{c.customerName}</b>
                    <small style={{ color: unread ? '#0f172a' : '#64748b', fontWeight: unread ? 700 : 400 }}>
                      {c.lastMessage || 'Chưa có tin nhắn...'}
                    </small>
                  </span>
                  <time>
                    {c.lastMessageAt === 'Vừa xong' ? 'Vừa xong' : (c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '')}
                    {unread && <i style={{ background: '#ef4444', color: '#fff', padding: '1px 5px', borderRadius: 10, fontSize: 10 }}>{c.unreadCount}</i>}
                  </time>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CỘT 2: KHUNG CHAT TRUNG TÂM */}
        <main className="messages">
          {activeConv ? (
            <>
              <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <b>{activeConv.customerName}</b>
                  <small>
                    {activeConv.bookingID ? `Hỗ trợ đơn #${activeConv.bookingID}` : 'Trao đổi chung'}
                  </small>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Badge tone={statusMeta(CONVERSATION_STATUS, activeConv.status).tone}>
                    {statusMeta(CONVERSATION_STATUS, activeConv.status).label}
                  </Badge>
                  {activeConv.status !== 'COMPLETED' ? (
                    <Button tone="ghost" onClick={() => handleToggleStatus('COMPLETED')}>✓ Đóng hỗ trợ</Button>
                  ) : (
                    <Button tone="ghost" onClick={() => handleToggleStatus('PROCESSING')}>↺ Mở lại</Button>
                  )}
                </div>
              </header>

              <div className="message-list" ref={messageListRef}>
                <div className="day">LỊCH SỬ TIN NHẮN</div>
                {(() => {
                  const lastSentMineId = [...messages]
                    .reverse()
                    .find(item => item.senderRole === 'MANAGER' && item.delivery !== 'sending' && item.delivery !== 'failed')
                    ?.messageID;
                  return messages.map(m => {
                    const isMine = m.senderRole === 'MANAGER';
                    const time = m.createdAt ? new Date(m.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
                    return (
                      <div key={m.messageID} className={`bubble ${isMine ? 'mine' : ''}`}>
                        <p style={m.delivery === 'sending' ? { opacity: 0.75 } : undefined}>{m.content}</p>
                        {m.timeChangeRequestId && (
                          <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            {m.timeChangeStatus === 'PENDING' ? (
                              <>
                                <Button onClick={() => handleTimeChangeDecision(m.timeChangeRequestId!, true)}>
                                  ✓ Chấp nhận
                                </Button>
                                <Button tone="danger" onClick={() => handleTimeChangeDecision(m.timeChangeRequestId!, false)}>
                                  ✕ Từ chối
                                </Button>
                              </>
                            ) : (
                              <Badge tone={m.timeChangeStatus === 'APPROVED' ? 'active' : 'danger'}>
                                {m.timeChangeStatus === 'APPROVED' ? 'Đã chấp nhận đổi giờ' : 'Đã từ chối đổi giờ'}
                              </Badge>
                            )}
                          </div>
                        )}
                        <small>
                          {time} {isMine ? '· Quản lý' : ''}
                          {isMine && m.delivery === 'sending' && (
                            <span style={{ color: '#64748b', fontWeight: 600 }}> · Đang gửi...</span>
                          )}
                          {isMine && m.delivery !== 'sending' && m.delivery !== 'failed' && m.messageID === lastSentMineId && (
                            <span style={{ color: '#059669', fontWeight: 600 }}> · ✓ Đã gửi</span>
                          )}
                          {m.delivery === 'failed' && (
                            <>
                              {' · '}
                              <span style={{ color: '#dc2626', fontWeight: 600 }}>Gửi thất bại</span>
                              {' · '}
                              <button
                                type="button"
                                onClick={() => handleSendMessage(m.content, m.messageID)}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  color: '#2563eb',
                                  cursor: 'pointer',
                                  padding: 0,
                                  fontSize: 'inherit',
                                  textDecoration: 'underline',
                                }}
                              >
                                Gửi lại
                              </button>
                            </>
                          )}
                        </small>
                      </div>
                    );
                  });
                })()}
              </div>

              {(aiLoading || aiError || aiSuggest) && (
                <div className="ai-suggest-panel">
                  <div className="ai-suggest-head">
                    <div className="ai-suggest-title">
                      <b>✨ Gợi ý trả lời từ AI</b>
                      {aiSuggest && (
                        <>
                          <Badge tone="checkedin">{aiSuggest.intent}</Badge>
                          <Badge tone={aiSuggest.urgency === 'HIGH' ? 'danger' : aiSuggest.urgency === 'LOW' ? 'gray' : 'pending'}>
                            {aiSuggest.urgency === 'HIGH' ? 'Ưu tiên cao' : aiSuggest.urgency === 'LOW' ? 'Thấp' : 'Bình thường'}
                          </Badge>
                        </>
                      )}
                    </div>
                    <div className="ai-suggest-actions">
                      {!aiLoading && (
                        <button type="button" className="ai-mini-btn" onClick={handleAiSuggest}>
                          ↻ Tạo lại
                        </button>
                      )}
                      <button
                        type="button"
                        className="ai-mini-btn"
                        title="Đóng gợi ý"
                        onClick={() => { setAiSuggest(null); setAiError(''); }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {aiLoading && (
                    <p className="ai-suggest-status">Đang đọc ngữ cảnh hội thoại và tra cứu dữ liệu resort...</p>
                  )}

                  {!aiLoading && aiError && (
                    <p className="ai-suggest-error">{aiError}</p>
                  )}

                  {!aiLoading && aiSuggest && (
                    <>
                      <p className="ai-suggest-summary">
                        <b>Tóm tắt:</b> {aiSuggest.summary}
                      </p>
                      <div className="ai-draft-list">
                        {aiSuggest.drafts.map((draft, idx) => (
                          <div className="ai-draft-card" key={`${draft.label}-${idx}`}>
                            <div className="ai-draft-top">
                              <span>{draft.label}</span>
                              <button
                                type="button"
                                className="ai-use-btn"
                                onClick={() => handleUseDraft(draft.content)}
                              >
                                Chèn vào ô nhập
                              </button>
                            </div>
                            <p>{draft.content}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="composer">
                <button
                  type="button"
                  className="ai-suggest-btn"
                  onClick={handleAiSuggest}
                  disabled={aiLoading}
                  title="Tạo gợi ý trả lời từ dữ liệu thực của resort"
                >
                  {aiLoading ? 'Đang tạo...' : '✨ Gợi ý trả lời'}
                </button>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Nhập nội dung tin nhắn và nhấn Enter..."
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  autoFocus
                />
                <Button onClick={() => handleSendMessage()} disabled={!input.trim()}>Gửi</Button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
              Vui lòng chọn một cuộc hội thoại từ danh sách bên trái.
            </div>
          )}
        </main>

        {/* CỘT 3: HỒ SƠ KHÁCH HÀNG & ĐƠN ĐẶT PHÒNG */}
        <aside className="customer-panel">
          {activeConv ? (
            <>
              <div className="profile-avatar">
                {(activeConv.customerName || 'KH').split(' ').slice(-2).map(x => x[0]).join('').toUpperCase()}
              </div>
              <h3>{activeConv.customerName}</h3>
              <p>Khách hàng thành viên</p>
              <hr />
              <label>Email liên hệ</label>
              <b>{activeConv.customerEmail || 'Chưa cập nhật'}</b>

              <label>Số điện thoại</label>
              <b>{activeConv.customerPhone || 'Chưa cập nhật'}</b>

              <hr />
              <h4>Đặt phòng liên quan</h4>
              {activeBooking ? (
                <div className="related" style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', marginTop: 8 }}>
                  <b>Đơn #{activeBooking.bookingID}</b>
                  <Badge tone={statusMeta(BOOKING_STATUS, activeBooking.status).tone}>
                    {statusMeta(BOOKING_STATUS, activeBooking.status).label}
                  </Badge>
                  <p style={{ margin: '6px 0 0', fontSize: 11 }}>
                    Phòng {activeBooking.roomNumber || '—'} · {activeBooking.roomTypeName || 'Tiêu chuẩn'}
                  </p>
                  <small style={{ color: '#64748b' }}>
                    {activeBooking.checkInDate} → {activeBooking.checkOutDate}
                  </small>
                </div>
              ) : (
                <div style={{ fontSize: 11, color: '#94a3b8', textAlign: 'left', marginTop: 8 }}>
                  Khách chưa có đơn đặt phòng nào gần đây.
                </div>
              )}
            </>
          ) : (
            <div style={{ color: '#94a3b8', marginTop: 40 }}>Chưa chọn khách</div>
          )}
        </aside>

      </div>
    </ListPage>
  );
}
