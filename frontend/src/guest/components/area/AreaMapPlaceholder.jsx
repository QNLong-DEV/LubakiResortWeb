import React from 'react';

// File nhỏ, nằm trong bundle chính (không kéo theo three.js).

// Dòng chữ chờ, dùng chung cho khung chờ trước khi tải chunk 3D và lúc đang dựng cảnh 3D
export const AreaMapLoading = () => (
    <span className="area3d-loading" role="status">
        Đang tải bản đồ 3D…
    </span>
);

// Khung chờ cùng kích thước, cùng màu nền với bản đồ 3D. Hiện thay cho bản 2D khi máy chạy được 3D,
// nên khi 3D sẵn sàng chỉ là hiện dần trên cùng một nền, không có cảnh 2D nhảy sang 3D.
const AreaMapPlaceholder = () => (
    <div className="area-map-3d" aria-busy="true">
        <AreaMapLoading />
    </div>
);

export default AreaMapPlaceholder;

// Chạy fn khi trình duyệt rảnh (sau khi trang đã tải xong), trả về hàm huỷ
export const whenIdle = (fn, timeout = 2500) => {
    if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(fn, { timeout });
        return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(fn, 1200);
    return () => window.clearTimeout(id);
};
