// Nhãn hiển thị cho TypeOfFees.typeName (dữ liệu chuẩn: LubakiResort_Database_Template_Data.xlsx)
export const feeTypeLabels: Record<string, string> = {
  ROOM_CHANGE_FEE: 'Phí phát sinh đổi phòng',
  SERVICE_FEE: 'Phí phát sinh dịch vụ',
  DAMAGE_COMPENSATION_FEE: 'Phí bồi thường tổn thất',
};

export const getFeeTypeLabel = (typeName?: string | null): string =>
  (typeName && feeTypeLabels[typeName]) || typeName || '';
