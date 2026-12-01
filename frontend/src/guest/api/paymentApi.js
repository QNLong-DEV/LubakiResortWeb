import { api } from './client';

/*
 * API THANH TOÁN VNPAY (UC17)
 * 1. createVnPayPayment: xin backend URL thanh toán (backend tự lấy số tiền từ hóa đơn, tự ký).
 * 2. confirmVnPayReturn: VNPay chuyển khách về /payment/vnpay-return?vnp_...; trang đó gửi nguyên
 *    chuỗi tham số cho backend kiểm chữ ký và ghi nhận, rồi nhận kết quả để hiển thị.
 */

// -> { txnRef, paymentUrl }
export const createVnPayPayment = async (bookingId, accountId) => {
    const { data } = await api.post('/payments/vnpay/create', { bookingId, accountId });
    return data;
};

// search: location.search của trang kết quả ("?vnp_Amount=...&vnp_SecureHash=...")
// -> { bookingId, status, bookingStatus, amount, bankCode, transactionNo, needsRefund, message }
export const confirmVnPayReturn = async (search, accountId) => {
    const params = new URLSearchParams(search);
    params.set('accountId', accountId);
    const { data } = await api.get(`/payments/vnpay/return?${params.toString()}`);
    return data;
};
