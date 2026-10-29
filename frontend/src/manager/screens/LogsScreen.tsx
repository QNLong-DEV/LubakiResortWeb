import { Icon } from '../components/Icon';
import { Badge, Search, Select, ListPage, Pagination } from '../components/UI';
import { logsData } from '../data/mockData';

export function LogsScreen() {
  return (
    <ListPage 
      title="Nhật ký hoạt động" 
      subtitle="Truy vết các thao tác quan trọng trong hệ thống"
    >
      <div className="filters">
        <Search placeholder="Tìm hành động, đối tượng..."/>
        <div className="date-chip">
          <Icon name="calendar"/> 18/05/2026 – 24/05/2026
        </div>
        <Select><option>Tất cả quản lý</option></Select>
        <Select><option>Tất cả hành động</option></Select>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              {['Thời gian', 'Người thực hiện', 'Hành động', 'Đối tượng', 'Mô tả', 'Kết quả'].map(x => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logsData.map((r, idx) => (
              <tr key={idx}>
                {r.map((x, i) => (
                  <td key={i}>
                    {i === 2 || i === 3 ? <b>{x}</b> : i === 5 ? <Badge tone="active">{x}</Badge> : x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination/>
      </div>
    </ListPage>
  );
}
