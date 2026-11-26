import { useEffect, useState } from 'react';

// Khoá lưu lựa chọn 2D/3D: bản đồ trang chủ và tòa nhà trang /rooms nhớ riêng
export const AREA_MODE_KEY = 'lubaki_area_map_mode';
export const TOWER_MODE_KEY = 'lubaki_tower_mode';
// Trùng với breakpoint của LandingArea.css: hẹp hơn thì sơ đồ đã chuyển sang dạng danh sách
const WIDE_QUERY = '(min-width: 861px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// Tạo thử một WebGL context rồi giải phóng ngay để không chiếm giới hạn context của trình duyệt
const supportsWebGL = () => {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        return Boolean(gl);
    } catch {
        return false;
    }
};

const readSavedMode = (storageKey) => {
    try {
        const value = localStorage.getItem(storageKey);
        return value === '2d' || value === '3d' ? value : null;
    } catch {
        return null;
    }
};

const useMediaQuery = (query) => {
    const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

    useEffect(() => {
        const media = window.matchMedia(query);
        const handleChange = () => setMatches(media.matches);
        handleChange();
        media.addEventListener('change', handleChange);
        return () => media.removeEventListener('change', handleChange);
    }, [query]);

    return matches;
};

// Quyết định hiển thị sơ đồ 2D hay 3D:
// - available: thiết bị chạy được WebGL và màn hình đủ rộng
// - mặc định 3D, trừ khi khách bật "giảm chuyển động" trong hệ điều hành
// - khách bấm chọn 2D/3D thì nhớ lựa chọn trong trình duyệt, theo storageKey
//   (AREA_MODE_KEY cho bản đồ trang chủ, TOWER_MODE_KEY cho tòa nhà trang /rooms)
export const useAreaMapMode = (storageKey = AREA_MODE_KEY) => {
    const [webgl] = useState(supportsWebGL);
    const wide = useMediaQuery(WIDE_QUERY);
    const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
    const [savedMode, setSavedMode] = useState(() => readSavedMode(storageKey));

    const available = webgl && wide;
    const mode = !available ? '2d' : savedMode ?? (reducedMotion ? '2d' : '3d');

    const setMode = (next) => {
        setSavedMode(next);
        try {
            localStorage.setItem(storageKey, next);
        } catch {
            // Trình duyệt chặn lưu trữ thì chỉ giữ lựa chọn trong phiên hiện tại
        }
    };

    return { mode, setMode, available, reducedMotion };
};

// true khi phần tử đã cuộn tới gần màn hình (và giữ nguyên true sau đó),
// để chỉ tải bundle three.js khi khách sắp xem tới phần Khu Vực
export const useNearViewport = (ref, rootMargin = '400px') => {
    const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');

    useEffect(() => {
        if (near || !ref.current) return undefined;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) setNear(true);
            },
            { rootMargin }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [near, ref, rootMargin]);

    return near;
};
