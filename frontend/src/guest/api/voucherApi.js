import { api } from './client';

// Voucher đang dùng được. Có accountId thì backend bỏ các mã tài khoản này đã dùng (QTB-02)
export const fetchAvailableVouchers = async (accountId) => {
    const { data } = await api.get('/vouchers/available', { params: { accountId } });
    return data.map((voucher) => ({
        ...voucher,
        discountPercent: Number(voucher.discountPercent),
        maxDiscountValue: voucher.maxDiscountValue == null ? null : Number(voucher.maxDiscountValue),
        minValueOfBooking: Number(voucher.minValueOfBooking),
    }));
};
