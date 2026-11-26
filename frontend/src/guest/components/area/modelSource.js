// Nguồn mô hình các khu trên bản đồ Khu Vực 3D.
//
//   'glb'  : đọc public/models/resort-zones.glb (sinh bằng `npm run models:build`, hoặc xuất từ Blender)
//   'code' : mô hình dựng bằng code trong ZoneModels.jsx (bản cũ, vẫn giữ nguyên)
//
// CÁCH ROLLBACK VỀ MODEL CŨ
//   1. Thử nhanh, không sửa code: thêm `?models=code` vào URL (ví dụ /home?models=code#area).
//      Ngược lại `?models=glb` để ép dùng .glb.
//   2. Quay hẳn về model cũ: đổi DEFAULT_ZONE_MODEL_SOURCE thành 'code'.
//   3. Tự động: file .glb lỗi / không tải được / thiếu node thì bản đồ tự chuyển sang model code.
export const DEFAULT_ZONE_MODEL_SOURCE = 'glb';

export const ZONE_MODELS_URL = '/models/resort-zones.glb';

export const getZoneModelSource = () => {
    try {
        const fromUrl = new URLSearchParams(window.location.search).get('models');
        if (fromUrl === 'code' || fromUrl === 'glb') return fromUrl;
    } catch {
        // Không đọc được URL thì dùng mặc định
    }
    return DEFAULT_ZONE_MODEL_SOURCE;
};
