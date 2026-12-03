import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './manager.css';
import { ManagerAccount, Page, Reservation, BookingDTO } from './types';
import { Icon } from './components/Icon';
import { ReservationDrawer } from './components/ReservationDrawer';
import { logout } from '../guest/utils/authStore';
import { connectChat, subscribeTopic, chatTopics } from '../shared/chatSocket';
import {
  API_URL,
  DEFAULT_MANAGER_FALLBACK,
  DEFAULT_MANAGER_ID,
  getManagerAvatarUrl,
  getManagerDisplayName,
  getManagerInitials,
  getManagerShortName,
  readManagerSession,
  SESSION_STORAGE_KEY,
} from './utils/managerAuth';
import {
  DashboardScreen,
  ReservationsScreen,
  RoomsScreen,
  CustomersScreen,
  ServicesScreen,
  VouchersScreen,
  MessagesScreen,
  ReportsScreen,
  LogsScreen,
  ProfileScreen,
} from './screens';

const navItems: { label: Page; icon: string }[] = [
  { label: 'Tổng quan', icon: 'grid' },
  { label: 'Quản lý đặt phòng', icon: 'calendar' },
  { label: 'Quản lý phòng', icon: 'bed' },
  { label: 'Quản lý khách hàng', icon: 'users' },
  { label: 'Quản lý dịch vụ', icon: 'bell' },
  { label: 'Quản lý voucher', icon: 'ticket' },
  { label: 'Tin nhắn khách hàng', icon: 'chat' },
  { label: 'Báo cáo thống kê', icon: 'chart' },
  { label: 'Nhật ký hoạt động', icon: 'clock' },
];

interface ManagerNotification {
  id: string;
  title: string;
  detail: string;
  targetPage: Page;
}

export default function ManagerApp() {
  const navigate = useNavigate();
  const [page, setPage] = useState<Page>('Tổng quan');
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState<Reservation | BookingDTO | any>(null);
  const [toast, setToast] = useState<string>('');
  // Tăng giá trị này mỗi khi thao tác ở drawer để Dashboard / Danh sách đơn / Lịch phòng tự tải lại
  const [refreshKey, setRefreshKey] = useState(0);

  // Thông tin tài khoản quản lý hiện tại (ưu tiên phiên đăng nhập MANAGER, mặc định lấy manager1 id=18)
  const [managerAccount, setManagerAccount] = useState<ManagerAccount>(
    () => readManagerSession() ?? DEFAULT_MANAGER_FALLBACK
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ManagerNotification[]>([]);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Tải thông tin mới nhất của quản lý từ backend khi mở trang
  useEffect(() => {
    const session = readManagerSession();
    const targetId = session?.accountID ?? DEFAULT_MANAGER_ID;

    axios
      .get<ManagerAccount>(`${API_URL}/auth/profile/${targetId}`)
      .then((res) => {
        setManagerAccount(res.data);
        if (session?.accountID === res.data.accountID) {
          sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(res.data));
        }
      })
      .catch(() => {
        // Nếu chưa chạy backend thì vẫn giữ dữ liệu hiện có để không vỡ giao diện
      });
  }, []);

  // Tải danh sách thông báo thực tế (đơn chờ thanh toán + tin nhắn chờ phản hồi)
  const loadNotifications = () => {
    Promise.allSettled([
      axios.get(`${API_URL}/manager/bookings`),
      axios.get(`${API_URL}/manager/messages/conversations`),
    ]).then(([resBookings, resConvs]) => {
      const items: ManagerNotification[] = [];
      if (resBookings.status === 'fulfilled' && Array.isArray(resBookings.value.data)) {
        resBookings.value.data
          .filter((b: any) => b.status === 'PENDING')
          .slice(0, 5)
          .forEach((b: any) => {
            items.push({
              id: `booking-${b.bookingID}`,
              title: `Đơn #${b.bookingID} chờ xác nhận`,
              detail: `${b.nameOfCustomer || 'Khách hàng'} · Phòng ${b.roomNumber || '—'}`,
              targetPage: 'Quản lý đặt phòng',
            });
          });
      }
      if (resConvs.status === 'fulfilled' && Array.isArray(resConvs.value.data)) {
        resConvs.value.data
          .filter((c: any) => c.status === 'WAITING_FOR_REPLY' || (c.unreadCount || 0) > 0)
          .slice(0, 5)
          .forEach((c: any) => {
            items.push({
              id: `conv-${c.conversationID}`,
              title: `Tin nhắn từ ${c.customerName || 'Khách hàng'}`,
              detail: c.lastMessage || 'Đang chờ phản hồi',
              targetPage: 'Tin nhắn khách hàng',
            });
          });
      }
      setNotifications(items);
    });
  };

  useEffect(() => {
    loadNotifications();
  }, [refreshKey, page]);

  // Đóng menu dropdown ở góc trên phải khi bấm ra ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (!notifRef.current?.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Lắng nghe tin nhắn mới real-time ở mọi màn hình để chấm chuông thông báo tự cập nhật
  useEffect(() => {
    const managerId = readManagerSession()?.accountID ?? DEFAULT_MANAGER_ID;
    connectChat(managerId);
    const unsub = subscribeTopic(chatTopics.managerConversations(), (event: any) => {
      if (event?.type === 'MESSAGE') {
        loadNotifications();
      }
    });
    return () => {
      unsub();
    };
  }, []);

  const handleAccountUpdated = (updated: ManagerAccount) => {
    setManagerAccount(updated);
    const session = readManagerSession();
    if (session?.accountID === updated.accountID) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    if (readManagerSession()) {
      logout();
    }
    navigate('/login', { state: { from: { pathname: '/manager' } } });
  };

  const openProfilePage = () => {
    setPage('Thông tin cá nhân');
    setMenuOpen(false);
  };

  const avatarUrl = getManagerAvatarUrl(managerAccount);
  const initials = getManagerInitials(managerAccount);
  const fullName = getManagerDisplayName(managerAccount);
  const shortName = getManagerShortName(managerAccount);

  const currentScreen = useMemo(() => {
    switch (page) {
      case 'Tổng quan':
        return <DashboardScreen openReservation={setDrawer} managerName={shortName} refreshKey={refreshKey} />;
      case 'Quản lý đặt phòng':
        return <ReservationsScreen open={setDrawer as any} refreshKey={refreshKey} toast={showToast} />;
      case 'Quản lý phòng':
        return <RoomsScreen openReservation={setDrawer} toast={showToast} refreshKey={refreshKey} />;
      case 'Quản lý khách hàng':
        return <CustomersScreen toast={showToast} openReservation={setDrawer} />;
      case 'Quản lý dịch vụ':
        return <ServicesScreen toast={showToast} />;
      case 'Quản lý voucher':
        return <VouchersScreen toast={showToast} />;
      case 'Tin nhắn khách hàng':
        return <MessagesScreen onRefresh={() => setRefreshKey((k) => k + 1)} toast={showToast} />;
      case 'Báo cáo thống kê':
        return <ReportsScreen toast={showToast} />;
      case 'Nhật ký hoạt động':
        return <LogsScreen />;
      case 'Thông tin cá nhân':
        return (
          <ProfileScreen
            account={managerAccount}
            onAccountUpdated={handleAccountUpdated}
            toast={showToast}
          />
        );
      default:
        return <DashboardScreen openReservation={setDrawer} managerName={shortName} refreshKey={refreshKey} />;
    }
  }, [page, managerAccount, shortName, refreshKey]);

  return (
    <div className={`app ${collapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand">
          <span className="logo-mark">L</span>
          <div>
            <b>LUBAKI</b>
            <small>RESORT MANAGER</small>
          </div>
        </div>

        <nav>
          {navItems.map(item => (
            <button
              key={item.label}
              title={item.label}
              className={page === item.label ? 'active' : ''}
              onClick={() => setPage(item.label)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="side-bottom">
          <button
            type="button"
            title="Thông tin cá nhân"
            className={page === 'Thông tin cá nhân' ? 'active' : ''}
            onClick={openProfilePage}
          >
            <span className="avatar small">
              {avatarUrl ? <img src={avatarUrl} alt={fullName} /> : initials}
            </span>
            <span>
              <b>{shortName}</b>
              <small>Quản lý hệ thống</small>
            </span>
          </button>
          <button type="button" className="logout" onClick={handleLogout}>
            <Icon name="logout" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="workspace">
        <header className="topbar">
          <button
            className="collapse"
            onClick={() => setCollapsed(!collapsed)}
            title="Thu gọn menu"
          >
            <Icon name="menu" />
          </button>

          <div className="breadcrumb">
            <span>Quản lý</span>
            <Icon name="chevron" size={13} />
            <b>{page}</b>
          </div>

          <div className="top-actions">
            <div className="manager-menu-wrap" ref={notifRef}>
              <button
                type="button"
                className="notification"
                title="Thông báo"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
              >
                <Icon name="bell" />
                {notifications.length > 0 && <i />}
              </button>

              {notifOpen && (
                <div className="manager-dropdown" style={{ width: 310, padding: '8px 0' }}>
                  <div style={{ padding: '6px 14px 8px', borderBottom: '1px solid #e2e8f0', fontSize: 12, fontWeight: 700, color: '#16382d' }}>
                    Thông báo cần xử lý ({notifications.length})
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '14px', fontSize: 12.5, color: '#64748b', textAlign: 'center' }}>
                      Không có đơn chờ hoặc tin nhắn mới.
                    </div>
                  ) : notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setPage(n.targetPage);
                        setNotifOpen(false);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}
                    >
                      <span style={{ fontWeight: 600, fontSize: 12.5 }}>{n.title}</span>
                      <small style={{ color: '#64748b', fontSize: 11.5 }}>{n.detail}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="manager-menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="manager"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span className="avatar">
                  {avatarUrl ? <img src={avatarUrl} alt={fullName} /> : initials}
                </span>
                <div>
                  <b>{fullName}</b>
                  <small>Quản lý</small>
                </div>
                <span className={`manager-chevron ${menuOpen ? 'open' : ''}`}>
                  <Icon name="chevronDown" size={16} />
                </span>
              </button>

              {menuOpen && (
                <div className="manager-dropdown">
                  <button type="button" onClick={openProfilePage}>
                    <Icon name="user" size={15} />
                    <span>Thông tin cá nhân</span>
                  </button>
                  <button type="button" className="danger" onClick={handleLogout}>
                    <Icon name="logout" size={15} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          {currentScreen}
        </main>
      </div>

      {/* Detail Drawer & Modals */}
      {drawer && (
        <ReservationDrawer
          item={drawer}
          close={() => setDrawer(null)}
          toast={showToast}
          onRefresh={() => setRefreshKey((k) => k + 1)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="toast">
          <span>✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}
