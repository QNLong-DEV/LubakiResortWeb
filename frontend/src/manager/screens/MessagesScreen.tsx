import { useState } from 'react';
import { Button, Badge, Search, ListPage } from '../components/UI';

export function MessagesScreen() {
  const [selected, setSelected] = useState(0);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    'Chào Lubaki, tôi muốn đổi giờ nhận phòng sớm hơn.',
    'Chào chị Minh Anh, Lubaki đang kiểm tra tình trạng phòng giúp chị.'
  ]);

  const people = [
    ['Nguyễn Minh Anh', 'Tôi muốn đổi giờ nhận phòng...', '09:42', '2'],
    ['Trần Gia Huy', 'Cảm ơn bạn, tôi đã nhận được...', '08:16', ''],
    ['Lê Hoàng Yến', 'Dịch vụ spa còn lịch lúc 17h không?', 'Hôm qua', '1'],
    ['Phạm Tuấn Kiệt', 'Tôi đã để thẻ phòng tại quầy.', 'Hôm qua', '']
  ];

  return (
    <ListPage 
      title="Tin nhắn khách hàng" 
      subtitle="Hỗ trợ và theo dõi yêu cầu của khách lưu trú"
    >
      <div className="chat-shell card">
        <aside className="conversations">
          <Search placeholder="Tìm cuộc trò chuyện..."/>
          <div className="chat-filter">
            <button className="on">Tất cả</button>
            <button>Chờ xử lý</button>
            <button>Đang xử lý</button>
          </div>
          {people.map((p, i) => (
            <button 
              key={p[0]} 
              className={`conversation ${selected === i ? 'selected' : ''}`} 
              onClick={() => setSelected(i)}
            >
              <span className="avatar">{p[0].split(' ').slice(-2).map(x => x[0]).join('')}</span>
              <span>
                <b>{p[0]}</b>
                <small>{p[1]}</small>
              </span>
              <time>
                {p[2]}
                {p[3] && <i>{p[3]}</i>}
              </time>
            </button>
          ))}
        </aside>

        <main className="messages">
          <header>
            <div>
              <b>{people[selected][0]}</b>
              <small><i className="online"/> Đang trực tuyến</small>
            </div>
            <Badge tone="pending">Đang xử lý</Badge>
          </header>

          <div className="message-list">
            <div className="day">HÔM NAY</div>
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${i % 2 ? 'mine' : ''}`}>
                <p>{m}</p>
                <small>{i % 2 ? '09:45' : '09:42'}</small>
              </div>
            ))}
          </div>

          <div className="composer">
            <input 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              placeholder="Nhập nội dung tin nhắn..."
              onKeyDown={e => {
                if (e.key === 'Enter' && message.trim()) {
                  setMessages([...messages, message.trim()]);
                  setMessage('');
                }
              }}
            />
            <Button onClick={() => {
              if (message.trim()) {
                setMessages([...messages, message.trim()]);
                setMessage('');
              }
            }}>
              Gửi
            </Button>
          </div>
        </main>

        <aside className="customer-panel">
          <div className="profile-avatar">MA</div>
          <h3>{people[selected][0]}</h3>
          <p>Khách hàng thành viên</p>
          <hr/>
          <label>Email</label>
          <b>minhanh.n***@gmail.com</b>
          <label>Số điện thoại</label>
          <b>090 *** 6812</b>
          <hr/>
          <h4>Đặt phòng liên quan</h4>
          <div className="related">
            <b>LBK-240518</b>
            <Badge tone="pending">Chờ thanh toán</Badge>
            <p>A.203 · 24–27/05/2026</p>
          </div>
        </aside>
      </div>
    </ListPage>
  );
}
