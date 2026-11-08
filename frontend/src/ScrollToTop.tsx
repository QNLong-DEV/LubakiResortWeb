import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * React Router không tự cuộn lên đầu khi chuyển trang, nên trang mới giữ vị trí cuộn của trang cũ
 * (ví dụ bấm một phòng ở cuối trang chủ thì trang chi tiết mở ra ở gần cuối).
 *
 * - Đổi đường dẫn (pathname): cuộn lên đầu trang.
 * - Chỉ đổi tham số (?floor=...): giữ nguyên vị trí, để không bị giật lên đầu khi chọn tầng.
 * - Có #mục (ví dụ /home#area): để trang tự cuộn tới mục đó (LandingPage).
 * - Bấm Back/Forward (POP): để trình duyệt trả về vị trí cũ.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  // useLayoutEffect: cuộn trước khi trình duyệt vẽ trang mới, tránh nháy ở vị trí cũ
  useLayoutEffect(() => {
    if (hash || navigationType === 'POP') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return null;
}
