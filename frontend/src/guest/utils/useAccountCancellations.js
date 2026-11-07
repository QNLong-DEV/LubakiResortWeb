import { useEffect } from 'react';
import axios from 'axios';
import { API_URL } from './authStore';
import { mergeServerCancellations, useSeedCancellations } from './orderStore';

// Lấy các đơn nhân viên đã hủy từ database, trang sẽ vẽ lại khi có dữ liệu mới
export const useAccountCancellations = (accountId) => {
    useSeedCancellations();

    useEffect(() => {
        axios
            .get(`${API_URL}/bookings/cancellations`, { params: { accountId } })
            .then(({ data }) => mergeServerCancellations(data))
            .catch((error) => console.error('Không tải được thông tin hủy phòng:', error));
    }, [accountId]);
};
