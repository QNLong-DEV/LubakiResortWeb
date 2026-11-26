import { useCallback, useRef, useState } from 'react';

// Ngưỡng FPS cho <PerformanceMonitor> của drei: trung bình dưới 40 (đo mỗi ~2,5 giây) là "chậm".
// Đặt thấp hơn mặc định (50) để khoảng giật lúc mới tải model / biên dịch shader không bị tính là máy yếu.
export const PERFORMANCE_BOUNDS = () => [40, 60];

// Tự hạ chất lượng khi máy yếu:
// - lần chậm đầu tiên: bật lowQuality (độ phân giải 1x, tắt bóng đổ, tắt bụi lấp lánh)
// - vẫn chậm thêm 2 lần nữa: gọi onFallback để chuyển về giao diện 2D
// Không tự nâng chất lượng trở lại, tránh bật/tắt qua lại liên tục.
export const usePerformanceGuard = (onFallback) => {
    const [lowQuality, setLowQuality] = useState(false);
    const declinesRef = useRef(0);

    const handleDecline = useCallback(() => {
        declinesRef.current += 1;
        if (declinesRef.current === 1) {
            setLowQuality(true);
        } else if (declinesRef.current === 3) {
            console.info('Máy chạy 3D chậm, chuyển sang giao diện 2D.');
            onFallback?.();
        }
    }, [onFallback]);

    return { lowQuality, handleDecline };
};

// Thiết bị dùng cảm ứng là chính (điện thoại, tablet)
export const isCoarsePointer = () => {
    try {
        return window.matchMedia('(pointer: coarse)').matches;
    } catch {
        return false;
    }
};
