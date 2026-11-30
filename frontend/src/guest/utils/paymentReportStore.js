import { createLocalStore } from './localStore';

/*
 * GHI NHỚ "KHÁCH ĐÃ BÁO CHUYỂN KHOẢN" Ở TRÌNH DUYỆT
 * Luồng thanh toán: khách chuyển khoản -> bấm "Tôi đã chuyển khoản" -> sang trang xác nhận,
 * đơn vẫn PENDING chờ nhân viên kiểm tra giao dịch rồi chuyển CONFIRMED.
 *
 * Backend CHƯA có API để khách báo đã chuyển khoản, nên lưu tạm danh sách mã đơn đã báo ở localStorage.
 * Khi có API thì chỉ cần dùng order.paymentReported từ backend và bỏ file này.
 *
 * (Trước đây file orderStore.js chép cả đơn vào localStorage; giờ đơn luôn lấy từ API, chỉ còn giữ cờ này.)
 */
const reportedStore = createLocalStore('lubaki_payment_reports', []);

// Dọn bản sao đơn cũ của phiên bản trước (không còn dùng)
try {
    localStorage.removeItem('lubaki_orders');
} catch {
    // Trình duyệt chặn localStorage (chế độ riêng tư): bỏ qua
}

// Đơn đã được báo chuyển khoản chưa: backend báo (đã có thông tin người chuyển) HOẶC khách đã bấm ở máy này
export const isPaymentReported = (order) =>
    Boolean(order.paymentReported) || reportedStore.get().includes(order.id);

// Khách bấm "Tôi đã chuyển khoản": thêm mã đơn vào danh sách (không thêm trùng)
export const markPaymentReported = (bookingId) => {
    const id = Number(bookingId);
    const reported = reportedStore.get();
    if (!reported.includes(id)) reportedStore.set([...reported, id]);
};
