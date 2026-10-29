import { Icon } from '../components/Icon';
import { Button, Badge, Search, Select, ListPage, Pagination } from '../components/UI';
import { vouchersData } from '../data/mockData';

export function VouchersScreen({ openForm }: { openForm: (title: string) => void }) {
  return (
    <ListPage 
      title="Quản lý voucher" 
      subtitle="Quản lý chương trình ưu đãi và điều kiện áp dụng" 
      action="Tạo voucher" 
      onAction={() => openForm('Tạo voucher mới')}
    >
      <div className="filters">
        <Search placeholder="Tìm mã voucher, chương trình..."/>
        <Select><option>Tất cả trạng thái</option></Select>
        <div className="date-chip">
          <Icon name="calendar"/> Thời gian hiệu lực
        </div>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              {['Mã voucher', 'Tên chương trình', 'Loại giảm', 'Giá trị', 'Bắt đầu', 'Kết thúc', 'Trạng thái'].map(x => (
                <th key={x}>{x}</th>
              ))}
              <th/>
            </tr>
          </thead>
          <tbody>
            {vouchersData.map(r => (
              <tr key={r[0]}>
                {r.slice(0, 7).map((x, i) => (
                  <td key={i}>
                    {i === 0 || i === 1 ? <b>{x}</b> : i === 6 ? <Badge tone={r[7]}>{x}</Badge> : x}
                  </td>
                ))}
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
