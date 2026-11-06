import { useMemo, useState } from 'react';
import './manager.css';
import { Page, Reservation, BookingDTO } from './types';
import { Icon } from './components/Icon';
import { ReservationDrawer } from './components/ReservationDrawer';
import { FormModal } from './components/FormModal';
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

export default function ManagerApp() {
  const [page, setPage] = useState<Page>('Tổng quan');
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState<Reservation | BookingDTO | any>(null);
  const [form, setForm] = useState<string>('');
  const [toast, setToast] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const currentScreen = useMemo(() => {
    switch (page) {
      case 'Tổng quan':
        return <DashboardScreen openReservation={setDrawer} />;
      case 'Quản lý đặt phòng':
        return <ReservationsScreen open={setDrawer as any} />;
      case 'Quản lý phòng':
        return <RoomsScreen openForm={setForm} />;
      case 'Quản lý khách hàng':
        return <CustomersScreen openForm={setForm} />;
      case 'Quản lý dịch vụ':
        return <ServicesScreen openForm={setForm} />;
      case 'Quản lý voucher':
        return <VouchersScreen openForm={setForm} />;
      case 'Tin nhắn khách hàng':
        return <MessagesScreen />;
      case 'Báo cáo thống kê':
        return <ReportsScreen />;
      case 'Nhật ký hoạt động':
        return <LogsScreen />;
      default:
        return <DashboardScreen openReservation={setDrawer} />;
    }
  }, [page]);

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
          <button>
            <span className="avatar small">QA</span>
            <span>
              <b>Quốc Anh</b>
              <small>Quản lý hệ thống</small>
            </span>
          </button>
          <button className="logout">
            <Icon name="chevron" />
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
            <button className="notification" title="Thông báo">
              <Icon name="bell" />
              <i />
            </button>
            <div className="manager">
              <span className="avatar">QA</span>
              <div>
                <b>Nguyễn Quốc Anh</b>
                <small>Quản lý</small>
              </div>
              <span>⌄</span>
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
        />
      )}

      {form && (
        <FormModal 
          title={form} 
          close={() => setForm('')} 
          toast={showToast} 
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
