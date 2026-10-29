import { Icon } from './Icon';
import { Button, Badge } from './UI';
import { FormModal } from './FormModal';
import { Reservation } from '../types';

export function ReservationDrawer({
  item,
  close,
  toast
}: {
  item: Reservation;
  close: () => void;
  toast: (x: string) => void;
}) {
  if (item?.new) {
    return <FormModal title="Tạo đặt phòng" close={close} toast={toast} />;
  }

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <aside className="drawer">
        <header>
          <div>
            <p>CHI TIẾT ĐẶT PHÒNG</p>
            <h2>{item.id}</h2>
          </div>
          <button className="close" onClick={close}>×</button>
        </header>
        <div className="drawer-body">
          <div className="status-panel">
            <Badge tone={item.tone}>{item.status}</Badge>
            <span>Thanh toán: <b>{item.status === 'Chờ thanh toán' ? 'Chưa thanh toán' : 'Đã thanh toán'}</b></span>
          </div>
          <section>
            <h3>Thông tin khách hàng</h3>
            <div className="info-grid">
              <label>Họ và tên<b>{item.name}</b></label>
              <label>Mã khách hàng<b>{item.customer}</b></label>
              <label>Email<b>minhanh.n***@gmail.com</b></label>
              <label>Số điện thoại<b>090 *** 6812</b></label>
            </div>
          </section>
          <section>
            <h3>Thông tin lưu trú</h3>
            <div className="room-summary">
              <img 
                src="https://images.unsplash.com/photo-1655265172896-8eeedaf38e32?auto=format&fit=crop&w=300&q=80" 
                alt="Room preview"
              />
              <div>
                <b>{item.room} · {item.type}</b>
                <p>2 khách · 1 giường King · Hướng vườn</p>
                <small>{item.in} — {item.out} · 3 đêm</small>
              </div>
            </div>
          </section>
          <section>
            <h3>Chi tiết thanh toán</h3>
            <div className="invoice-lines">
              <p><span>Tiền phòng (3 đêm)</span><b>7.440.000 ₫</b></p>
              <p><span>Dịch vụ bổ sung</span><b>1.200.000 ₫</b></p>
              <p className="total"><span>Tổng thanh toán</span><b>{item.total}</b></p>
            </div>
            <button className="add-charge" onClick={() => toast('Đã mở biểu mẫu thêm chi phí phát sinh')}>
              <Icon name="plus"/> Thêm chi phí phát sinh
            </button>
          </section>
          <section>
            <h3>Lịch sử trạng thái</h3>
            <div className="history">
              <p><i/><span><b>Tạo yêu cầu đặt phòng</b><small>24/05/2026 · 08:32</small></span></p>
              <p><i/><span><b>Đang chờ thanh toán</b><small>Hết hạn lúc 20:32 hôm nay</small></span></p>
            </div>
          </section>
        </div>
        <footer>
          <Button tone="secondary" icon="print" onClick={() => toast('Đã mở bản xem trước hóa đơn')}>
            In hóa đơn
          </Button>
          <div className="spacer"/>
          {item.status === 'Chờ thanh toán' && (
            <>
              <Button tone="danger" onClick={() => toast('Cần xác nhận trước khi từ chối đặt phòng')}>
                Từ chối
              </Button>
              <Button onClick={() => toast('Đã xác nhận đặt phòng thành công')}>
                Xác nhận đặt phòng
              </Button>
            </>
          )}
        </footer>
      </aside>
    </div>
  );
}
