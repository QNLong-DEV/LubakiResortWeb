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
| Swagger / OpenAPI UI | http://localhost:8080/swagger-ui/index.html |
| OpenAPI JSON spec | http://localhost:8080/v3/api-docs |
| MariaDB (công cụ như DBeaver) | `localhost:3307`, user `root`, mật khẩu `DB_ROOT_PASSWORD` trong `.env` (mặc định `lubaki_root`) |

Lần chạy đầu, container MariaDB **tự tạo 27 bảng và dữ liệu mẫu** từ `database/schema.sql` và `database/data.sql`.

**Lệnh hay dùng**

```bash
docker compose logs -f backend   # xem log backend
docker compose down              # dừng (dữ liệu vẫn giữ trong volume)
docker compose down -v           # dừng và XÓA dữ liệu -> lần up sau database về lại dữ liệu mẫu
docker compose up -d --build     # build lại sau khi sửa code
```

### Thử thanh toán VNPay khi chạy bằng Docker (không bắt buộc)

Cần: tài khoản **VNPay sandbox** (đăng ký miễn phí, nhận `vnp_TmnCode`, `vnp_HashSecret` qua email) và **ngrok** để VNPay gọi được IPN vào máy.

1. Điền khóa vào file `.env` (copy từ `.env.example` nếu chưa có):
   ```properties
   VNPAY_TMN_CODE=<mã website VNPay cấp>
   VNPAY_HASH_SECRET=<chuỗi bí mật VNPay cấp>
   ```
   Container **không đọc** `application-secret.properties`; trong Docker, khóa chỉ lấy từ `.env`.
2. Tạo lại container backend để nhận khóa (không cần build lại), rồi kiểm tra:
   ```bash
   docker compose up -d
   docker compose exec backend printenv VNPAY_TMN_CODE
   ```
3. Mở đường hầm ngrok tới cổng 8080 (cổng này đang trỏ vào container backend):
   ```bash
   ngrok http --url=<tên-miền-ngrok-của-bạn> 8080
   ```
   IPN URL khai với VNPay: `https://<tên-miền-ngrok>/api/payments/vnpay/ipn`. Return URL: `http://localhost:5173/payment/vnpay-return` (đã gửi sẵn trong từng giao dịch).
4. Mở http://localhost:5173, đăng nhập `customer1 / 123456`, **đặt một phòng mới**, bấm **Thanh toán qua VNPay**, chọn **Thẻ nội địa và tài khoản ngân hàng → NCB**, nhập thẻ test bên dưới.

   **Thẻ ATM nội địa test (VNPay sandbox, tiền giả)**

   | Trường | Giá trị |
   |---|---|
   | Ngân hàng | NCB |
   | Số thẻ | `9704198526191432198` |
   | Tên chủ thẻ | `NGUYEN VAN A` |
   | Ngày phát hành | `07/15` |
   | Mật khẩu OTP | `123456` |

   Nếu VNPay báo thẻ không hợp lệ, dùng bộ thẻ test ghi trong email đăng ký sandbox hoặc trang tài liệu của VNPay.
5. Kiểm tra: trang kết quả báo **Thanh toán thành công**; http://127.0.0.1:4040 có request `/api/payments/vnpay/ipn` trả `RspCode 00`; trong database (`localhost:3307`) bảng `PaymentTransactions` có dòng `SUCCESS`, hóa đơn `PAID / VNPAY`, đơn `CONFIRMED`.

Không chạy ngrok thì thanh toán vẫn được xác nhận qua Return URL, chỉ không có IPN. Muốn đưa database về dữ liệu mẫu: `docker compose down -v` rồi `docker compose up -d`.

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

#### Dùng database chung trên Layerbase (MariaDB trên mạng)

Nhóm dùng chung một database MariaDB đặt trên **Layerbase** khi phát triển. Database đó **đã có đủ bảng và dữ liệu**, không chạy lại `schema.sql` / `data.sql`.

1. Điền vào `application-secret.properties` (thông tin kết nối lấy từ trang quản lý Layerbase, hỏi trưởng nhóm):
   ```properties
   DB_URL=jdbc:mariadb://<host-layerbase>:<port>/resortbooking?sslMode=trust
   DB_USERNAME=<user>
   DB_PASSWORD=<mật khẩu>
   ```
2. Chạy backend như mục 2.3 (trước đó `docker compose down` nếu đang chạy Docker, vì trùng cổng 8080).
3. Khi cập nhật cấu trúc bảng: viết file mới trong `database/migrations/`, **sao lưu trước**, rồi chạy file đó lên Layerbase:
   ```bash
   mariadb-dump -h <host> -P <port> -u <user> -p --ssl --ssl-verify-server-cert=0 --single-transaction --result-file=backup.sql resortbooking
   mariadb -h <host> -P <port> -u <user> -p --ssl --ssl-verify-server-cert=0 resortbooking -e "source database/migrations/<file>.sql"
   ```

Lưu ý khi dùng Layerbase:
- MariaDB trên Layerbase **phân biệt chữ hoa thường** tên bảng: viết đúng `Bookings`, `Invoices`... trong SQL.
- Gói miễn phí giới hạn số kết nối: backend đã giới hạn `hikari.maximum-pool-size=3`; chỉ chạy **một** backend nối Layerbase, đóng DBeaver / HeidiSQL khi không dùng.
- Không commit `application-secret.properties`, không dán mật khẩu vào README hay chat nhóm.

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
| Thanh toán online VNPay (sandbox) | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` | Nút VNPay báo chưa cấu hình, khách không tự thanh toán được (VNPay là cách thanh toán duy nhất); nhân viên vẫn xác nhận đơn được ở trang quản lý |
| Email kèm phiếu PDF khi thanh toán, sửa đơn, hủy đơn, trả phòng | `MAIL_HOST=smtp.gmail.com`, `MAIL_USERNAME` (Gmail riêng của project), `MAIL_PASSWORD` (App Password 16 ký tự, cần bật xác minh 2 bước) | Bỏ qua bước gửi email, ghi log; mọi chức năng khác chạy bình thường |
| Thông tin resort in trên phiếu | `RESORT_NAME`, `RESORT_LEGAL_NAME`, `RESORT_TAX_CODE`, `RESORT_ADDRESS`, `RESORT_PHONE`, `FRONTEND_URL` | Dùng giá trị mẫu có sẵn trong `ResortInfo.java` |

## Kiểm thử & Tài liệu API

### Automated tests (JUnit + MockMvc)

```bash
cd backend
mvn test
```

### Tài liệu API (Swagger / OpenAPI 3)

Khi backend đang chạy tại cổng `8080`:
- Swagger UI: http://localhost:8080/swagger-ui/index.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

Cách thử API có phân quyền trên Swagger UI:
1. Gọi `POST /api/auth/login` với tài khoản mẫu (`customer1` / `123456` hoặc `manager1` / `123456`).
2. Sao chép `accessToken` trong kết quả trả về.
3. Nhấn nút **Authorize** ở góc trên bên phải Swagger UI và dán `accessToken`.

### Postman Collection

File collection đặt tại: `postman/LubakiResort.postman_collection.json`.

- Mở Postman -> **Import** -> chọn `postman/LubakiResort.postman_collection.json`.
- Dùng **Collection Runner** (chạy từ thư mục `01` đến `06`): request đăng nhập tự động lưu `customerToken` và `managerToken` vào collection variables, đồng thời kiểm thử cả luồng thành công lẫn các trường hợp lỗi (`400`, `401`, `403`, `404`, `409`).
- Lưu ý: khi thử trên local bằng Postman, đảm bảo `recaptcha.enabled=false` (đã là mặc định trong `application.properties`).

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `backend/` | REST API Spring Boot, chia package theo chức năng (xem bảng dưới) |
| `frontend/` | React: `src/guest` (khách hàng), `src/manager` (quản lý) |
| `database/` | `schema.sql`, `data.sql`, `migrations/` |
| `postman/` | `LubakiResort.postman_collection.json` (kèm test script) |
| `documents/` | Đặc tả, báo cáo, tài liệu luồng code |
| `docker-compose.yml` | Chạy toàn bộ hệ thống bằng Docker |

### Backend: package theo chức năng (`backend/src/main/java/com/lubaki/`)

Mỗi chức năng có các thư mục con theo tầng (chỉ có thư mục nào cần): `controller/`, `service/` (+ `impl/`), `repository/`, `entity/`, `enums/`, `dto/`. Lớp có chữ `Manager` trong tên là của phía quản lý, còn lại là của phía khách.

| Package | Chức năng | Use case |
|---|---|---|
| `common/` | `config/` (Security, WebSocket, Async...), `security/` (JWT, khóa đăng nhập), `util/` (tính giá phòng, lưu ảnh) | Dùng chung |
| `account/` | Đăng ký, đăng nhập, hồ sơ, đổi mật khẩu, reCAPTCHA | UC01–UC10 |
| `customer/` | Quản lý khách hàng | UC28–UC30 |
| `room/` | Xem phòng, khu vực · quản lý phòng, lịch phòng | UC11–UC12, UC37–UC41 |
| `booking/` | Báo giá, đặt, sửa, hủy, thanh toán lại · quản lý đơn, no-show, đổi giờ; `event/` sự kiện đổi trạng thái đơn | UC13–UC19, UC31–UC35 |
| `fee/` | Phụ phí phát sinh, ảnh minh chứng (entity, repository; API nằm trong `booking`) | UC34 |
| `payment/` | VNPay (`vnpay/`), hóa đơn, giao dịch, hết hạn giữ phòng (`job/`) | UC16, UC18 |
| `receipt/` | Phiếu thanh toán PDF | UC36 |
| `notification/` | Thông báo trên Navbar, email (`mail/`) | — |
| `review/` | Đánh giá phòng | UC24–UC27 |
| `amenity/` | Dịch vụ, tiện ích | UC42–UC45 |
| `voucher/` | Áp mã · quản lý voucher | UC46–UC50 |
| `chat/` | Chat khách – quản lý, duyệt đổi giờ; `realtime/` WebSocket | UC20–UC23, UC51–UC53 |
| `statistics/` | Dashboard, báo cáo thống kê, xuất báo cáo | UC54–UC58 |
| `activitylog/` | Nhật ký thao tác quản lý | BM-09 |
| `ai/` | Gợi ý trả lời chat, phân tích báo cáo (Gemini) | — |
