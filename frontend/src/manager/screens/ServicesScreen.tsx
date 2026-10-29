import { Button, Badge, Search, Select, ListPage, Pagination } from '../components/UI';
import { servicesData } from '../data/mockData';

export function ServicesScreen({ openForm }: { openForm: (title: string) => void }) {
  return (
    <ListPage 
      title="Quản lý dịch vụ" 
      subtitle="Cập nhật dịch vụ bổ sung và đơn giá" 
      action="Thêm dịch vụ" 
      onAction={() => openForm('Thêm dịch vụ mới')}
    >
      <div className="filters">
        <Search placeholder="Tìm mã hoặc tên dịch vụ..."/>
        <Select><option>Tất cả trạng thái</option></Select>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              {['Mã dịch vụ', 'Tên dịch vụ', 'Nhóm', 'Đơn giá', 'Đơn vị', 'Trạng thái'].map(x => (
                <th key={x}>{x}</th>
              ))}
              <th/>
            </tr>
          </thead>
          <tbody>
            {servicesData.map(r => (
              <tr key={r[0]}>
                <td><b>{r[0]}</b></td>
                <td><b>{r[1]}</b></td>
                <td>{r[2]}</td>
                <td><b>{r[3]}</b></td>
                <td>{r[4]}</td>
                <td>
                  <Badge tone={r[5] === 'Đang hoạt động' ? 'active' : 'pending'}>
                    {r[5]}
                  </Badge>
                </td>
                <td>
                  <Button tone="ghost" onClick={() => openForm(`Chỉnh sửa ${r[1]}`)}>
                    Chỉnh sửa
                  </Button>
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
