import { countNights, getToday } from './roomAvailability';

export const REFUND_PROCESSING_TIME = '5–10 ngày';

// Xếp từ mức sớm nhất, đơn thuộc mức đầu tiên có số ngày còn lại >= minDays.
// Hủy trước đúng 07 ngày vẫn được hoàn 100% nên mức hủy sớm bắt đầu từ 07 ngày.
export const cancellationTiers = [
    {
        id: 'EARLY',
        minDays: 7,
        penaltyPercent: 0,
        title: 'Hủy sớm · Trước 07 ngày',
        outcome: 'Miễn phí hủy · Hoàn 100%',
        summary: 'Hủy sớm · Miễn phí hủy phòng',
        description:
            'Hủy trước ngày check-in từ 07 ngày trở lên: khách hàng được miễn phí hủy phòng. Hệ thống ghi nhận và bộ phận kế toán tiến hành hoàn lại 100% số tiền đã thanh toán.',
    },
    {
        id: 'STANDARD',
        minDays: 3,
        penaltyPercent: 50,
        title: 'Từ 03 đến dưới 07 ngày',
        outcome: 'Phí phạt 50% giá trị đơn',
        summary: 'Hủy từ 03 đến dưới 07 ngày · Phí phạt 50%',
        description:
            'Hủy từ 03 đến dưới 07 ngày trước check-in: phí phạt tương đương 50% tổng giá trị đơn đặt phòng (hoặc bằng giá trị 1 đêm lưu trú đầu tiên, tùy quy định của ban quản lý). Số tiền còn lại được hoàn trả.',
    },
    {
        id: 'LATE',
        minDays: 0,
        penaltyPercent: 100,
        title: 'Dưới 03 ngày / Không đến',
        outcome: 'Phí phạt 100% · Không hoàn tiền',
        summary: 'Hủy trễ · Phí phạt 100%',
        description:
            'Hủy phòng trễ dưới 03 ngày trước check-in hoặc khách không đến: khách hàng không được hoàn tiền. Hệ thống ghi nhận đơn hàng "Đã hủy" với mức phí phạt 100% giá trị đơn đặt phòng.',
    },
];

// Đơn nhiều phòng tính theo ngày nhận sớm nhất và ngày trả muộn nhất
export const getCheckInDate = (order) => order.rooms.map((room) => room.checkIn).sort()[0];
export const getCheckOutDate = (order) => order.rooms.map((room) => room.checkOut).sort().at(-1);

// Khách chỉ tự hủy được trước khi qua ngày check-in, sau đó là trường hợp không đến do nhân viên ghi nhận
export const canCancelOrder = (order, today = getToday()) =>
    ['PENDING', 'CONFIRMED'].includes(order.status) && getCheckInDate(order) >= today;

// PAID: đã thu tiền. REPORTED: khách báo đã chuyển khoản, nhân viên chưa đối soát. UNPAID: chưa có giao dịch
const getPaymentState = (order) => {
    if (order.invoice?.status === 'PAID') return 'PAID';
    return order.paymentReported ? 'REPORTED' : 'UNPAID';
};

export const calculateCancellation = (order, today = getToday()) => {
    const daysBeforeCheckIn = countNights(today, getCheckInDate(order));
    const tier = cancellationTiers.find((item) => daysBeforeCheckIn >= item.minDays);
    const paymentState = getPaymentState(order);

    // Đơn chưa có giao dịch thì không có tiền để hoàn và không thu phí phạt
    const hasPayment = paymentState !== 'UNPAID';
    const paidAmount = hasPayment ? order.invoice.amount : 0;
    const penaltyAmount = hasPayment ? Math.round((order.total * tier.penaltyPercent) / 100) : 0;

    return {
        daysBeforeCheckIn,
        tier,
        paymentState,
        paidAmount,
        penaltyAmount,
        refundAmount: Math.max(paidAmount - penaltyAmount, 0),
    };
};
