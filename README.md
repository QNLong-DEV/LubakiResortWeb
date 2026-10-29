<<<<<<< HEAD
# LubakiHotel Demo

Demo project: React + TypeScript + Vite, Spring Boot + Spring Data JPA/Hibernate, MariaDB.

## Cách project khởi tạo database/schema/data

1. Khi chạy `BackendApplication`, Java tạo database `ResortBookingMockDB` nếu chưa tồn tại (tài khoản MariaDB cần quyền `CREATE DATABASE`).
2. Spring Boot chạy `db/schema.sql` để tạo các bảng theo schema SQL đã cung cấp.
3. Sau khi JPA khởi động, `DataSeeder` chỉ chạy `db/data.sql` nếu bảng `Accounts` còn trống, tránh chèn trùng mỗi lần restart.
4. Hibernate dùng `ddl-auto=validate` để kiểm tra Entity `Room` có khớp bảng `Rooms` không.
5. API `GET /api/rooms` trả danh sách phòng cho React.

Lưu ý: Hibernate không tự tạo database/schema trong bản demo này; schema gốc được tạo từ SQL hiện có để giữ đủ 21 bảng, sau đó Hibernate kiểm tra mapping Entity. Đây là lựa chọn có chủ đích để giữ nguyên schema nguồn.

## Yêu cầu

- JDK 21
- Maven (hoặc mở bằng IntelliJ để Maven Wrapper được cấu hình)
- Node.js + npm
- MariaDB đang chạy local trên cổng 3306

## Chạy Backend trong IntelliJ

1. Open thư mục `backend` (hoặc mở toàn bộ thư mục này).
2. Đặt biến môi trường trong Run Configuration nếu cần:
   - `DB_SERVER_URL=jdbc:mariadb://localhost:3306/`
   - `DB_URL=jdbc:mariadb://localhost:3306/ResortBookingMockDB`
   - `DB_USERNAME=root`
   - `DB_PASSWORD=<mật khẩu MariaDB>`
3. Chạy `src/main/java/com/lubaki/BackendApplication.java`.
4. Lần chạy đầu sẽ tạo database, chạy schema và import data. Các lần restart sau sẽ bỏ qua import nếu bảng `Accounts` đã có dữ liệu. Để reset demo hoàn toàn, xóa database `ResortBookingMockDB` rồi chạy lại.
5. API: `http://localhost:8080/api/rooms`

**Quan trọng:** Tài khoản MariaDB phải có quyền tạo database. Nếu đã có database từ trước, schema dùng `CREATE TABLE IF NOT EXISTS`; dữ liệu mẫu không idempotent, nên chạy import đúng một lần.

## Chạy Frontend

Trong Terminal:
```bash
cd frontend
npm install
npm run dev
```
Mở URL Vite in ra, thường là `http://localhost:5173`.

## Dữ liệu đăng nhập kiểm thử (Môi trường phát triển)

Dữ liệu mẫu trong `data.sql` đã được cập nhật mật khẩu băm chuẩn BCrypt hợp lệ cho các tài khoản:
- `customer01` / Mật khẩu: `Customer01@123` (Vai trò: `CUSTOMER`)
- `customer02` / Mật khẩu: `Customer02@123` (Vai trò: `CUSTOMER`)
- `customer03` / Mật khẩu: `Customer03@123` (Vai trò: `CUSTOMER`)
- `manager01` / Mật khẩu: `Manager01@123` (Vai trò: `MANAGER`)
- `staff01` / Mật khẩu: `Staff01@123` (Vai trò: `STAFF`)

Hệ thống đã hỗ trợ các API xác thực:
- `POST /api/auth/register`: Đăng ký tài khoản (tự động băm mật khẩu bằng BCrypt)
- `POST /api/auth/login`: Đăng nhập (kiểm tra bằng `PasswordEncoder.matches()`)
- `POST /api/auth/change-password/{id}`: Đổi mật khẩu
- `GET /api/auth/profile/{id}`: Xem thông tin tài khoản (không bao giờ lộ mật khẩu)

## Cấu trúc

- `backend/`: REST API, JPA/Hibernate, service/repository/controller.
- `frontend/`: React app demo.
- `database/`: SQL nguồn.
- `documents/`: ghi chú database.
=======
# LubakiResort
>>>>>>> 6586df104f3463fb37c8d039fc367a2b3c1bf960
