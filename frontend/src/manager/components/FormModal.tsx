import { Icon } from './Icon';
import { Button, Select } from './UI';

export function FormModal({
  title,
  close,
  toast
}: {
  title: string;
  close: () => void;
  toast: (x: string) => void;
}) {
  return (
    <div className="overlay">
      <div className="modal">
        <header>
          <div>
            <p>BIỂU MẪU QUẢN LÝ</p>
            <h2>{title}</h2>
          </div>
          <button className="close" onClick={close}>×</button>
        </header>
        <div className="form-grid">
          <label>
            Tên / tiêu đề
            <input 
              defaultValue={title.includes('Chỉnh sửa') ? title.replace('Chỉnh sửa ', '') : ''} 
              placeholder="Nhập thông tin"
            />
          </label>
          <label>
            Trạng thái
            <Select>
              <option>Đang hoạt động</option>
              <option>Tạm ngưng</option>
            </Select>
          </label>
          <label>
            Đơn giá
            <input placeholder="0 ₫"/>
          </label>
          <label>
            Loại / nhóm
            <Select>
              <option>Chọn loại</option>
              <option>Deluxe</option>
              <option>Dịch vụ bổ sung</option>
            </Select>
          </label>
          <label className="wide">
            Mô tả
            <textarea placeholder="Nhập mô tả chi tiết..."/>
          </label>
          <div className="upload wide">
            <Icon name="plus"/>
            <b>Tải hình ảnh lên</b>
            <small>PNG, JPG tối đa 5 MB</small>
          </div>
        </div>
        <footer>
          <Button tone="secondary" onClick={close}>Hủy</Button>
          <Button onClick={() => { toast('Đã lưu thay đổi thành công'); close(); }}>
            Lưu thay đổi
          </Button>
        </footer>
      </div>
    </div>
  );
}
