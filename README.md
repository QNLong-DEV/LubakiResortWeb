# Lubaki Resort – Website đặt phòng khu nghỉ dưỡng

Đồ án môn Lập trình WWW (Java).
**Frontend:** React 19 + Vite · **Backend:** Spring Boot 3.4 (Java 21), Spring Data JPA · **Database:** MariaDB 11.

---

## Cách 1: Chạy bằng Docker (khuyên dùng, không cần cài Java / Node / MariaDB)

**Yêu cầu:** Docker Desktop (đang chạy, trạng thái *Engine running*).

```bash
git clone <địa chỉ repository>
cd LubakiResortWeb

# (Không bắt buộc) đổi mật khẩu DB của container, điền khóa VNPay sandbox nếu muốn thử thanh toán online
cp .env.example .env            # Windows cmd: copy .env.example .env

docker compose up -d --build    # lần đầu mất vài phút để tải image và build
```

Khi `docker compose ps` thấy 3 container `lubaki-db` (healthy), `lubaki-backend`, `lubaki-frontend` đang chạy:

| Thành phần | Địa chỉ |
|---|---|
| Website | http://localhost:5173 |
| Trang quản lý | http://localhost:5173/manager |
| API backend | http://localhost:8080/api/rooms |
| MariaDB (công cụ như DBeaver) | `localhost:3307`, user `root`, mật khẩu `DB_ROOT_PASSWORD` trong `.env` (mặc định `lubaki_root`) |

Lần chạy đầu, container MariaDB **tự tạo 27 bảng và dữ liệu mẫu** từ `database/schema.sql` và `database/data.sql`.

**Lệnh hay dùng**

```bash
docker compose logs -f backend   # xem log backend
docker compose down              # dừng (dữ liệu vẫn giữ trong volume)
docker compose down -v           # dừng và XÓA dữ liệu -> lần up sau database về lại dữ liệu mẫu
docker compose up -d --build     # build lại sau khi sửa code
```

---

## Cách 2: Chạy thủ công (phát triển hằng ngày)

**Yêu cầu:** JDK 21, Maven, Node.js 20+, MariaDB 11 (hoặc database MariaDB trên mạng).

### 2.1 Tạo database (chỉ lần đầu, với database trống)

```bash
mariadb -u root -p < database/schema.sql   # tạo database ResortBookingMockDB và 27 bảng
mariadb -u root -p < database/data.sql     # dữ liệu mẫu (chạy đúng MỘT lần)
```

Khi đã có database mà cần cập nhật cấu trúc, chạy các file trong `database/migrations/` (theo thứ tự ngày). Không chạy lại `data.sql`.

### 2.2 Cấu hình kết nối

Copy `backend/src/main/resources/application-secret.properties.example` thành `application-secret.properties` (cùng thư mục) rồi điền `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.
File này nằm trong `.gitignore` nên mật khẩu không bị đẩy lên Git. Không có file này, backend mặc định dùng `jdbc:mariadb://localhost:3306/ResortBookingMockDB`.

### 2.3 Chạy

```bash
# Backend (cổng 8080) - hoặc chạy BackendApplication trong IntelliJ
cd backend
mvn spring-boot:run

# Frontend (cổng 5173) - mở terminal khác
cd frontend
npm install
npm run dev
```

---

## Tài khoản dùng thử (dữ liệu mẫu)

| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Khách hàng | `customer1` … `customer17` | `123456` |
| Quản lý | `manager1` … `manager3` | `123456` |

Đăng nhập / đăng ký có ô reCAPTCHA. Mặc định dùng **khóa thử nghiệm công khai của Google** (luôn qua, có dòng chữ "chỉ dùng thử nghiệm").

## Chức năng tùy chọn

| Chức năng | Cần cấu hình | Không cấu hình thì |
|---|---|---|
| Thanh toán online VNPay (sandbox) | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` | Nút VNPay báo chưa cấu hình; chuyển khoản tay vẫn dùng được |
| Email khi hủy đơn | `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Bỏ qua bước gửi email |

## Kiểm thử

```bash
cd backend
mvn test
```

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `backend/` | REST API Spring Boot: controller, service, repository, entity, dto |
| `frontend/` | React: `src/guest` (khách hàng), `src/manager` (quản lý) |
| `database/` | `schema.sql`, `data.sql`, `migrations/` |
| `documents/` | Đặc tả, báo cáo, tài liệu luồng code |
| `docker-compose.yml` | Chạy toàn bộ hệ thống bằng Docker |
