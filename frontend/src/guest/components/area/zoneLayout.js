// Vị trí và kích thước các khu trên bản đồ, viết bằng JS thuần (không JSX) để dùng chung cho:
// - trang web (areaZones.jsx, ResortScene.jsx)
// - script sinh model scripts/build-zone-models.mjs (chạy bằng Node)
// Nhờ vậy model .glb sinh ra luôn khớp kích thước nền của từng khu.

// Khung sơ đồ thiết kế (px); bản 2D dùng tỉ lệ này cho aspect-ratio
export const MAP_DESIGN_SIZE = { width: 1918, height: 870 };

// Kích thước vùng đất trong thế giới 3D, cùng tỉ lệ với khung thiết kế
export const WORLD_SIZE = { width: 22, depth: 10 };

// Thu nhỏ nền một chút để giữa các khu có khoảng trống làm lối đi
export const FOOTPRINT_SCALE = 0.88;

// Vị trí theo % của khung thiết kế, khớp với .node-* trong LandingArea.css
export const ZONE_LAYOUTS = {
    parking: { left: 42.2, top: 10.6, width: 20.2, height: 15.9 },
    restaurant: { left: 19.3, top: 25.6, width: 20.8, height: 17 },
    pool: { left: 19.3, top: 52.5, width: 20.8, height: 17 },
    spa: { left: 64.6, top: 24.8, width: 20.8, height: 17 },
    sport: { left: 64.6, top: 52.2, width: 20.8, height: 17 },
    beach: { left: 41.6, top: 73.8, width: 20.8, height: 17 },
    residence: { left: 44.7, top: 36.1, width: 14.4, height: 26.3 },
};

// Tâm (x, z) và kích thước nền [w, d] của một khu trong thế giới 3D
export const layoutToWorld = ({ left, top, width, height }) => ({
    position: [
        ((left + width / 2) / 100) * WORLD_SIZE.width - WORLD_SIZE.width / 2,
        0,
        ((top + height / 2) / 100) * WORLD_SIZE.depth - WORLD_SIZE.depth / 2,
    ],
    size: [
        (width / 100) * WORLD_SIZE.width * FOOTPRINT_SCALE,
        (height / 100) * WORLD_SIZE.depth * FOOTPRINT_SCALE,
    ],
});

// Độ cao mặt nền của mỗi khu (model đặt lên trên mặt này)
export const BASE_HEIGHT = 0.24;
