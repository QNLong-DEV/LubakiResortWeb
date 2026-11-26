# Kế hoạch: Bản đồ Khu Vực 3D và Tòa nhà 3D (three.js)

- **Branch:** `feature/ban-do-3d` (tách từ `data_new_11_8`)
- **Trạng thái:** **phần code đã hoàn thành theo phạm vi đã chốt** (sau review vòng 4: không làm Blender, giữ ngưỡng 40 FPS, không làm ngày/đêm). Còn lại: kiểm tra trên thiết bị thật (nhóm tự làm), xác nhận lại các mục "chưa kiểm tra" ở 2.5, và commit.
- **Phạm vi:** chỉ frontend: phần "Khu Vực" ở trang chủ (`/home#area`) và hero của trang `/rooms`. Không đụng backend.

---

## 1. Mục tiêu

Làm phần Khu Vực ở trang chủ và trang danh sách phòng sinh động hơn bằng 3D, nhưng:

1. **Không làm chậm trang.** three.js chỉ được tải khi cần.
2. **Không bỏ rơi ai.** Máy yếu, không có WebGL, màn hình hẹp, người bật "giảm chuyển động" vẫn dùng được giao diện 2D như cũ.
3. **Không đổi luồng điều hướng.** Bấm vào khu, tầng hay phòng vẫn đi đúng trang như trước.

## 2. Đã làm

### 2.1 Bản đồ Khu Vực: phong cách luxury, có sóng biển (trang chủ)

![](01-ban-do-luxury.png)

- 7 khu đặt **đúng vị trí như bản 2D**, quy đổi từ các số % trong `LandingArea.css`.
- **Phong cách:** đế các khu sơn mài đen bóng viền vàng, lối đi dát vàng, công trình màu kem, cây dừa, bụi vàng lấp lánh. Ánh sáng hoàng hôn ấm, có phản chiếu môi trường dựng tại chỗ (không tải HDR từ mạng). Nền đất cùng màu `#1c1c1c` với thanh tiêu đề.
- **Bãi biển sóng đánh** (shader riêng, `Ocean.jsx`): các vệt bọt sóng chạy vào bờ; mép nước dâng lên bãi cát rồi rút, để lại cát ướt và bọt trắng; mặt nước nhấp nhô, có ánh nắng lấp lánh. Bãi cát mờ dần vào nền đất, không có đường viền cứng.
- **Góc nhìn** gần từ trên xuống (~23°) để tòa nhà không che Bãi Đỗ Xe. Tiêu đề mỗi khu đặt ở mép trên của khu. Tiêu đề Khu Lưu Trú đặt giữa nóc nhà, không còn tag "5 TẦNG".
- **Hover** vào khu: khối nhấc lên, viền sáng. **Click**: camera bay tới rồi mới chuyển trang.
- Nút **2D / 3D**. Mặc định 3D. Con lăn chuột không zoom bản đồ (zoom bằng nút +/−).

### 2.2 Tòa nhà 3D tương tác (trang `/rooms`), giai đoạn 3

| Mặc định (Tầng 2 đang chọn) | Hover cửa sổ phòng |
|---|---|
| ![](02-toa-nha-3d.png) | ![](03-toa-nha-hover-phong.png) |

- Tòa Grand Tower 6 cấp theo `floorsData`: sảnh kính cột vàng, 4 tầng phòng, Sky Bar có hộp kính và dù.
- **Mỗi cửa sổ là một phòng thật** lấy từ API. Sáng cam ấm nghĩa là còn trống; khi có bộ lọc thì phải khớp bộ lọc. Tối nghĩa là không khả dụng.
- **Bấm vào tầng** (khối 3D hoặc nhãn bên trái) sẽ gọi `setSelectedFloor`. URL đổi `?floor=` và danh sách phòng bên dưới đổi theo. Tầng đang chọn được kéo ra phía trước.
- **Rê chuột vào cửa sổ** hiện tooltip: mã phòng, tên, giá, tình trạng. **Bấm** cửa sổ sáng thì mở `/rooms/:id`.
- Kéo để xoay quanh tòa nhà, thả ra thì tự về góc nhìn ban đầu.
- **Thanh chọn tầng 2D** chỉ hiện khi không có tòa nhà 3D: 3D lỗi, màn hình hẹp hơn 861px, không có WebGL, hoặc khách chọn 2D.
- **Bộ tìm kiếm & lọc** mặc định thu gọn, thay bằng **nút icon lọc** cạnh panel "Quay lại bản đồ". Bấm để mở hoặc đóng. Áp dụng lọc xong thì tự thu lại. Đang có bộ lọc thì nút có chấm vàng. Bộ lọc chỉ bị ẩn nên không mất các giá trị đã nhập.
- **Nút 2D / 3D riêng** ở góc trên bên phải hero (theo review vòng 2). Lựa chọn lưu riêng (`lubaki_tower_mode`), không ảnh hưởng bản đồ trang chủ (`lubaki_area_map_mode`). Chọn 2D thì hiện lại ảnh hero cũ và thanh chọn tầng 2D.

### 2.3 Model `.glb` cho bản đồ Khu Vực, có cơ chế rollback (theo review vòng 2)

- **Nguồn model:** `frontend/public/models/resort-zones.glb` (390 KB), sinh bằng script `npm run models:build` (`frontend/scripts/build-zone-models.mjs`). Mỗi khu là một node (`parking`, `pool`, ...), thêm node `palm` cho cây dừa. Model chi tiết hơn bản code: xe có bánh, đèn cột, hàng cột vàng, dù sân hiên, jacuzzi, chòi bát giác, quầy bar mái lá, cây dừa thân cong.
- **Tối ưu cho máy yếu:** mỗi khu chỉ dùng 5 vật liệu (`matte`, `metal`, `glass`, `glow`, `water`), màu lưu theo từng đỉnh, nên mọi chi tiết cùng vật liệu được gộp thành **1 lần vẽ**. Mỗi khu còn 2–4 mesh, mỗi cây dừa 1 mesh.
- **Thay bằng model Blender sau này:** chỉ cần xuất `.glb` giữ đúng **tên node** và **tên vật liệu** `glow` / `water` (dùng cho hiệu ứng sáng khi hover), rồi chép đè file.
- Chỉ áp dụng cho bản đồ trang chủ. Tòa nhà trang `/rooms` vẫn dựng bằng code, vì mỗi cửa sổ là một phòng thật cần tương tác riêng.

**Đo trên bản build production** (Chrome headless, cùng góc nhìn):

| Nguồn model | Số lần vẽ / khung hình | Tam giác | Geometry trong bộ nhớ |
|---|---|---|---|
| Code (bản cũ) | 568 | ~28 nghìn | 310 |
| `.glb` | **115** (giảm ~5 lần) | ~47 nghìn | 54 |

Số lần vẽ là chi phí chính với máy yếu (mỗi lần vẽ tốn CPU). Số tam giác tăng do model chi tiết hơn, nhưng vẫn thấp với GPU hiện nay. **Chưa đo FPS trên máy thật.**

**Cách rollback về model code cũ** (model code vẫn giữ nguyên trong `ZoneModels.jsx`):

1. **Thử nhanh, không sửa code:** thêm `?models=code` vào URL, ví dụ `/home?models=code#area`.
2. **Quay hẳn về model cũ:** trong `frontend/src/guest/components/area/modelSource.js`, đổi `DEFAULT_ZONE_MODEL_SOURCE = 'glb'` thành `'code'`.
3. **Tự động:** bản đồ luôn bắt đầu bằng model code, kiểm tra file `.glb` bằng request `HEAD`, có thì mới chuyển sang `.glb`. File thiếu hoặc hỏng thì ở lại model code và chỉ cảnh báo một lần trên console.
4. **Gỡ hẳn `.glb`:** xoá `public/models/resort-zones.glb`, `scripts/build-zone-models.mjs`, `ZoneModelSwitch.jsx`, `modelSource.js` và lệnh `models:build`; trong `ResortScene.jsx` dùng lại `zoneModels[zone.key]` và `Palm` như trước.

### 2.4 Giai đoạn 2: hoàn thiện (phần làm được bằng code)

- **Thẻ mô tả khu khi hover / focus** (bản đồ trang chủ): dưới nhãn hiện mô tả ngắn, giờ mở cửa và sức chứa, lấy từ `data/zones.js` (`subtitle`, `serviceHours`, `capacityInfo`). Thẻ luôn có trong DOM và gắn vào nhãn bằng `aria-describedby`, nên trình đọc màn hình đọc được kể cả khi không hover. Nhãn đang hover được nâng lên trên các nhãn khác.
- **Cảm ứng, bản đồ:** vuốt 1 ngón để cuộn trang (không xoay bản đồ); 2 ngón để xoay; chạm vào khu vẫn mở trang khu. Dòng hướng dẫn đổi theo thiết bị.
- **Cảm ứng, tòa nhà:** trên thiết bị cảm ứng tắt kéo để xoay (để vuốt cuộn trang); chạm tầng / cửa sổ vẫn hoạt động.
- **Tự hạ chất lượng trên máy yếu** (`PerformanceMonitor` của drei, file `three/usePerformanceGuard.js`), áp dụng cho cả bản đồ và tòa nhà:
  - FPS trung bình dưới 40 lần đầu: độ phân giải 1x, tắt bóng đổ (bản đồ), tắt bụi lấp lánh, bóng dưới chân tòa nhà chỉ vẽ một lần.
  - Vẫn chậm thêm 2 lần nữa (~5 giây): tự chuyển về giao diện 2D.
  - Không tự nâng chất lượng lại, tránh bật/tắt qua lại.

### 2.5 Đã kiểm tra

Chrome headless qua DevTools Protocol, WebGL phần mềm SwiftShader. Dữ liệu phòng thật từ backend qua dev server `:5173`.

| Tình huống | Kết quả |
|---|---|
| Trang chủ 1600px | Bản đồ 3D, đủ 7 nhãn, sóng chuyển động (so 2 ảnh cách 1,5 giây), không lỗi console |
| Hover / click khu hồ bơi | Khối nhấc lên; camera bay tới; URL `/area/3` |
| Trang chủ 800px | Bản 2D, không có nút 2D/3D |
| Bấm 2D, tải lại | Vẫn 2D |
| `/rooms` 1600px | Tòa nhà 3D; nhãn tầng đúng số phòng thật (12 / 14 / 9 / 5); không có thanh chọn tầng 2D |
| Bấm nhãn "Tầng 4" | URL `?floor=Tầng 4`, danh sách phòng đổi theo |
| Hover cửa sổ | Tooltip "Phòng 301 · Luxury Phòng đơn 301 · 3.750.000 ₫ / đêm · Còn trống" |
| Bấm cửa sổ | Mở `/rooms/31` |
| `/rooms` 800px | Không có 3D, thanh chọn tầng 2D hiện lại |
| `/rooms` không có WebGL (`--disable-webgl`) | Không có 3D, ảnh hero cũ và thanh chọn tầng 2D hiện lại |
| Nút lọc: mở → áp dụng | Bộ lọc mở; áp dụng xong tự thu lại, có chấm vàng |
| Bản đồ `?models=code` / `.glb` | Cả hai hiện 3D, đủ 7 nhãn; số đo ở mục 2.3 |
| `.glb` bị chặn tải | Bản đồ vẫn 3D, tự dùng model code, đủ 7 nhãn |
| `npm run build` | Thành công (lần cuối sau mọi thay đổi) |

**Chưa kiểm tra lại sau các thay đổi cuối** (theo yêu cầu tránh chạy test vì máy lag; mới chỉ build thành công):

- Cơ chế kiểm tra `.glb` bằng `HEAD` và cảnh báo một lần. Lần đo trước khi sửa: khi `.glb` bị chặn, bản đồ vẫn quay về model code đúng, nhưng console in lặp lại rất nhiều cảnh báo sai nội dung ("chuyển sang sơ đồ 2D"). Đã sửa nhưng **chưa chạy lại** để xác nhận console sạch.
- Nút 2D/3D riêng trên `/rooms`: chưa xem bằng mắt vị trí nút (góc trên phải hero) và chưa bấm thử.
- **Chưa xem ảnh model `.glb`** để đánh giá thẩm mỹ: mới có số đo, chưa so sánh hình ảnh với bản code. Có thể cần chỉnh kích thước hoặc màu một số chi tiết.
- **Toàn bộ giai đoạn 2 (mục 2.4) chưa chạy thử**, mới build thành công. Những điểm cần nhóm kiểm tra:
  - Thẻ mô tả khu: có bị tràn ra ngoài khung bản đồ ở các khu sát mép không (thẻ rộng 240px nằm dưới nhãn).
  - Cảm ứng: trên tablet thật, vuốt 1 ngón có cuộn được trang không; 2 ngón có xoay được bản đồ không (trình duyệt có thể dùng thao tác 2 ngón để cuộn).
  - Tự hạ chất lượng: máy khá có thể bị hạ chất lượng oan nếu lúc mới tải (biên dịch shader, đổi sang `.glb`) FPS tụt dưới 40 trong ~2,5 giây đầu. Nếu gặp, nâng ngưỡng thời gian hoặc hạ ngưỡng FPS trong `usePerformanceGuard.js`.
  - Trong Chrome headless (WebGL phần mềm) FPS rất thấp nên 3D sẽ tự chuyển về 2D sau vài giây. Các bài kiểm tra tự động sau này cần tính tới điều này.

**Chưa kiểm tra từ trước:** máy thật có GPU, Safari, Firefox, tablet cảm ứng, điện thoại, trình đọc màn hình. Chưa kích hoạt thử error boundary bằng một lỗi WebGL thật (trường hợp không có WebGL thì đã kiểm tra). Chưa kiểm tra bằng mắt cửa sổ tối đi khi lọc theo ngày có phòng đã kín lịch.

## 3. Kiến trúc

```
guest/components/
├── LandingArea.jsx                  trang chủ: chọn 2D/3D, lazy-load bản đồ
├── RoomBanner.jsx                   trang /rooms: hero có tòa nhà 3D, nút lọc
├── three/LuxuryLighting.jsx         ánh sáng + môi trường phản chiếu dùng chung
├── three/usePerformanceGuard.js     tự hạ chất lượng / chuyển 2D khi máy yếu; nhận biết thiết bị cảm ứng
├── area/
│   ├── areaZones.jsx                dữ liệu các khu (dùng chung 2D/3D)
│   ├── zoneLayout.js                vị trí / kích thước các khu (JS thuần, dùng chung với script sinh model)
│   ├── modelSource.js               chọn nguồn model 'glb' | 'code' (cấu hình rollback)
│   ├── ZoneModelSwitch.jsx          hiện model .glb, tự quay về model code khi lỗi
│   ├── useAreaMapMode.js            WebGL? màn ≥ 861px? reduced-motion? lựa chọn đã lưu (theo khoá)?
│   ├── AreaMap2D.jsx                sơ đồ 2D cũ (fallback)
│   ├── AreaMapErrorBoundary.jsx     3D lỗi thì quay về 2D (dùng cho cả tòa nhà)
│   ├── AreaMap3D.jsx                lazy: Canvas, camera bay, thanh công cụ
│   ├── ResortScene.jsx              đất, lối đi, cây dừa, khối các khu, nhãn
│   ├── Ocean.jsx                    shader biển + bãi cát + sóng đánh vào bờ
│   └── ZoneModels.jsx               mô hình từng khu dựng bằng code (bản cũ, nguồn rollback)
└── tower/
    ├── RoomTower3D.jsx              lazy: dữ liệu phòng theo tầng, Canvas, xoay
    └── TowerModel.jsx               các cấp, cửa sổ = phòng, nhãn tầng, tooltip
guest/screens/RoomListPage.jsx       truyền filters cho tòa nhà; state đóng/mở bộ lọc

frontend/scripts/build-zone-models.mjs   sinh public/models/resort-zones.glb (npm run models:build)
frontend/public/models/resort-zones.glb  model các khu + cây dừa
```

### Các quyết định (đã được reviewer trả lời)

1. Dùng `@react-three/fiber` và `drei`. **Chấp nhận.**
2. Con lăn chuột không zoom bản đồ. **Chấp nhận.**
3. Nhãn là thẻ `<a href>` / `<button>` thật. **Chấp nhận.**
4. Mặc định 3D, người bật "giảm chuyển động" mặc định xem 2D. **Chấp nhận.**
5. Model `.glb` hay dựng bằng code → **thử `.glb`, có sẵn rollback.** Đã làm cho bản đồ Khu Vực (mục 2.3), model code vẫn giữ làm nguồn dự phòng.

## 4. Số đo (gzip)

| | Kích thước |
|---|---|
| Bundle chính | **~171 KB** (không chứa three.js) |
| three.js + R3F + drei (chunk dùng chung, chỉ tải khi cần) | ~272 KB |
| Chunk bản đồ (có thêm bộ đọc .glb) / chunk tòa nhà | ~38 KB / ~17 KB |
| File `resort-zones.glb` (chưa nén gzip) | 390 KB, chỉ tải khi bản đồ 3D hiện ra |

*Có thể giảm dung lượng `.glb` bằng `gltf-transform quantize` hoặc `meshopt`. Lệnh tải công cụ này từ npm bị chặn trong phiên làm việc, nên chưa làm. Nếu muốn, nhóm có thể chạy tay: `npx @gltf-transform/cli quantize public/models/resort-zones.glb public/models/resort-zones.glb`.*

Phần 3D cuộn ra khỏi màn hình thì ngừng vẽ (`frameloop="never"`).

## 5. Rủi ro và cách xử lý

| Rủi ro | Mức | Trạng thái / cách xử lý |
|---|---|---|
| Máy yếu bị giật (shader sóng, phản chiếu môi trường) | Trung bình | `dpr ≤ 1.75`, môi trường chỉ render 1 lần, model `.glb` giảm số lần vẽ từ 568 xuống 115. **Cần đo máy thật.** Nếu chậm: dùng `PerformanceMonitor` để tắt sóng / bóng hoặc chuyển 2D. |
| Model `.glb` không đẹp bằng mong đợi | Trung bình | Chưa xem ảnh. Rollback bằng `?models=code` hoặc đổi `DEFAULT_ZONE_MODEL_SOURCE` (mục 2.3). |
| File `.glb` 390 KB làm chậm lần đầu trên mạng yếu | Thấp | Trong lúc tải vẫn hiện model code. Có thể nén thêm (mục 4). |
| Tablet cảm ứng: kéo 1 ngón để xoay sẽ chặn cuộn trang | Trung bình | Đã xử lý bằng code (mục 2.4), **chưa thử trên thiết bị thật**. |
| Máy khá bị hạ chất lượng oan lúc mới tải | Thấp | Ngưỡng 40 FPS, chỉnh được trong `usePerformanceGuard.js`. Chưa đo trên máy thật. |
| Nhãn đầu tiên bị mất (lỗi `<Html>` của drei) | Đã sửa | Mọi nhãn gắn vào lớp DOM cố định (`portal`). Kiểm tra lại khi nâng cấp drei. |
| Tòa nhà che bãi xe | Đã sửa | Đổi góc nhìn ~23°. |
| Thư viện ghi `"latest"` | Đã sửa | Ghim `three 0.187.0`, `@react-three/fiber 9.8.2`, `@react-three/drei 10.7.9`. |
| Tooltip phòng có thể che nhãn tầng phía trên | Thấp | Tooltip chỉ hiện khi hover. Có thể đổi sang hiện bên phải cửa sổ. |
| SEO / trình đọc màn hình | Thấp | Nhãn và nút là DOM thật. Bản 2D vẫn còn. |

## 6. Lộ trình

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| **1. Prototype bản đồ** | Sơ đồ 3D, hover, click bay tới, 2D/3D, lazy-load, fallback | ✅ Xong |
| **3. Tòa nhà tương tác** *(ưu tiên theo review)* | Tòa nhà 3D trên `/rooms`, cửa sổ theo phòng thật và bộ lọc, chọn tầng, tooltip, mở trang phòng | ✅ Prototype xong |
| **Phong cách luxury + sóng biển** *(theo review)* | Vật liệu, ánh sáng, cây dừa, shader biển | ✅ Prototype xong |
| **2. Hoàn thiện** | Xử lý cảm ứng 1 ngón ✅; thẻ mô tả khu khi hover ✅; `PerformanceMonitor` tự hạ chất lượng / về 2D ✅. Còn lại: **test máy thật, tablet, Safari, Firefox, trình đọc màn hình** (nhóm tự làm) | Code xong, chờ test thiết bị |
| **4. Không khí** | Chế độ ngày/đêm | ❌ Bỏ (review vòng 4) |
| **5. Model thật** | Pipeline `.glb` + rollback cho bản đồ ✅ (model sinh bằng script). Model Blender ❌ bỏ (review vòng 4). Tuỳ chọn chưa làm: nén `.glb` (meshopt/quantize), panorama 360° cho `ZoneDetailPage` | Xong phần đã chốt |
| **Nút 2D/3D riêng `/rooms`** *(theo review vòng 2)* | | ✅ Xong, chưa kiểm tra bằng mắt |

## 7. Câu hỏi cho reviewer

Vòng 1 (đã trả lời):

1. Phong cách → *"Hãy thử 1 phong cách nào đó, màu vẫn hợp với tổng thể landing page theo dạng luxury, thêm hình ảnh 3D bãi biển sóng đánh."* **Đã làm** (mục 2.1).
2. Mặc định → *3D.* **Giữ nguyên.**
3. Zoom con lăn → *không cần.* **Giữ nguyên.**
4. Ưu tiên giai đoạn 3 → *Có.* **Đã làm** (mục 2.2).

Vòng 2 (đã trả lời):

1. Phong cách luxury và sóng biển → *Đã ổn.* **Giữ nguyên.**
2. Mục 5 → *"Hãy triển khai thử .glb, nếu không ưng ý hãy chuẩn bị sẵn cơ chế roll back lại phần model cũ."* **Đã làm** (mục 2.3).
3. Nút 2D/3D riêng trên `/rooms` → *Có.* **Đã làm** (mục 2.2).

Vòng 3 (đã trả lời):

1. Giữ `.glb` hay rollback → *"Cứ giữ .glb là mặc định, nếu có lỗi thì hãy dùng model code."* **Đúng với hiện tại**, không cần sửa (mục 2.3, cách rollback số 3).
2. `.glb` cho tòa nhà `/rooms` → *Chỉ để bằng code.* **Giữ nguyên.**
3. Đặt làm model thật bằng Blender → *chưa trả lời.*

Vòng 4:

1. Câu 3 vòng 3: có đặt làm model Blender không?
không cần blender
2. Sau khi nhóm test trên thiết bị thật (mục 2.5), có cần chỉnh ngưỡng tự hạ chất lượng (40 FPS) hoặc cách xoay bằng cảm ứng không?
giữ mức 40fps là được rồi
3. Có bắt đầu giai đoạn 4 (chế độ ngày/đêm) không?
không cần ngày đêm
## 8. Cách chạy thử

```bash
git checkout feature/ban-do-3d
cd frontend
npm install
npm run dev
# Trang chủ: http://localhost:5173/home → cuộn xuống "Khu Vực"
# Tòa nhà:  http://localhost:5173/rooms (cần backend chạy để có dữ liệu phòng)
```

- Muốn xem bản 2D: bấm nút **2D** ở bản đồ trang chủ hoặc ở hero trang `/rooms`, hoặc thu cửa sổ xuống dưới 861px.
- So sánh model: `/home#area` (`.glb`) và `/home?models=code#area` (model code).
- Sinh lại file `.glb` sau khi sửa script: `npm run models:build`.
- Muốn xem lại từ đầu: xoá key `lubaki_area_map_mode` và `lubaki_tower_mode` trong localStorage.

## 9. yêu cầu của tôi
+ làm cách nào để khi lướt đến nó không giật từ 2D sau đó mới chuyển qua 3D (1 là để 3D trước 2D cho tôi,2 là hãy cho tôi một đề xuất làm mượt khác), báo cáo cho tôi cách làm

+ gen ra 1 file word về phần làm 3D này trong project cho tôi về thư viện sử dụng, cách dựng file, lý thuyết luồng chạy,...
**Kết quả thực hiện mục 9** (chỉ mới build thành công, chưa chạy thử trên trình duyệt):

- **Làm mượt khi cuộn tới bản đồ (cách 1: 3D trước 2D):** máy chạy được 3D thì không hiện bản 2D tạm nữa, chỉ hiện khung chờ cùng nền `#1c1c1c` với bản 3D. Chunk three.js và file `.glb` được tải sẵn lúc trình duyệt rảnh; cảnh được dựng từ khi còn cách ~1200px; canvas ẩn tới khi cả cảnh (kể cả `.glb`) dựng xong và vẽ xong khung đầu, rồi hiện dần 0,6 giây. `.glb` tải quá 8 giây thì dùng model code. Đo FPS chỉ bắt đầu sau khi bản đồ đã hiện. (File: `LandingArea.jsx`, `AreaMapPlaceholder.jsx`, `AreaMap3D.jsx`, `ZoneModelSwitch.jsx`, `AreaMap3D.css`.)
- **Đề xuất làm mượt khác (chưa áp dụng):** giữ bản 2D làm nền rồi chồng mờ dần (crossfade) bản 3D lên khi sẵn sàng. Ưu: khách dùng được 2D ngay khi mạng rất chậm. Nhược: phải giữ hai bản cùng lúc, bố cục 2D và 3D khác nhau nên lúc chuyển vẫn thấy nhãn đổi chỗ.
- **File Word:** `documents/ban-do-3d/Tai-lieu-ban-do-3D.docx` (thư viện, cấu trúc file, kiến thức nền, luồng chạy, cách dựng model, hiệu năng, bảo trì, hạn chế).
