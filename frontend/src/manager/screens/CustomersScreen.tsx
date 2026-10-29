import { Icon } from '../components/Icon';
import { Badge, Search, Select, ListPage, Pagination } from '../components/UI';
import { customersData } from '../data/mockData';

export function CustomersScreen({ openForm }: { openForm: (name: string) => void }) {
  return (
    <ListPage 
      title="Quản lý khách hàng" 
      subtitle="Tra cứu hồ sơ và lịch sử lưu trú của khách hàng"
    >
      <div className="filters">
        <Search placeholder="Tìm tên, email, số điện thoại..."/>
        <Select>
          <option>Tất cả trạng thái</option>
          <option>Hoạt động</option>
          <option>Tạm khóa</option>
        </Select>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>Mã khách hàng</th>
              <th>Họ và tên</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Ngày đăng ký</th>
              <th>Trạng thái</th>
              <th/>
            </tr>
          </thead>
          <tbody>
            {customersData.map(c => (
              <tr key={c[0]}>
                <td><b>{c[0]}</b></td>
                <td><b>{c[1]}</b></td>
                <td>{c[2]}</td>
                <td>{c[3]}</td>
                <td>{c[4]}</td>
                <td><Badge tone="active">{c[5]}</Badge></td>
                <td>
                  <button className="icon-btn" onClick={() => openForm(`Hồ sơ ${c[1]}`)}>
                    <Icon name="eye"/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination/>
      </div>
    </ListPage>
  );
}
