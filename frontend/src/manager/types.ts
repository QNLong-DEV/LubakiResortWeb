export type Page =
  | 'Tổng quan'
  | 'Quản lý đặt phòng'
  | 'Quản lý phòng'
  | 'Quản lý khách hàng'
  | 'Quản lý dịch vụ'
  | 'Quản lý voucher'
  | 'Tin nhắn khách hàng'
  | 'Báo cáo thống kê'
  | 'Nhật ký hoạt động'
  | 'Thông tin cá nhân';

export interface ManagerAccount {
  accountID: number;
  userName: string;
  role: 'MANAGER' | 'CUSTOMER' | string;
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED' | string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  email?: string | null;
  dateBorn?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | '' | null;
  avatarUrl?: string | null;
  createdAt?: string | null;
}

export interface Reservation {
  id: string;
  customer: string;
  name: string;
  room: string;
  type: string;
  in: string;
  out: string;
  total: string;
  status: string;
  tone: 'pending' | 'paid' | 'checkedin' | 'gray' | 'danger' | string;
  new?: boolean;
}

export interface BookingDTO {
  bookingID: number;
  checkInTime?: string;
  checkOutTime?: string;
  checkInDate?: string;
  checkOutDate?: string;
  amountOfRoom: number;
  amountOfPeople: number;
  discountAmount: number;
  /** Giá trị đơn chưa thuế (phòng + dịch vụ - giảm giá + phụ thu) */
  totalOfBooking: number;
  /** Tổng khách phải trả: các hóa đơn (đã có thuế) + phụ thu chưa lập hóa đơn */
  grandTotalAmount?: number;
  isModified: boolean;
  status: string;
  nameOfCustomer: string;
  phoneOfCustomer: string;
  emailOfCustomer: string;
  createdAt: string;
  accountID?: number;
  voucherID?: number;
  roomNumber?: string;
  roomTypeName?: string;
}

/** Hóa đơn của đơn đặt phòng (GET /api/manager/bookings/{id}/invoices) */
export interface InvoiceItem {
  id: number;
  invoiceType: 'BOOKING' | 'EXTRA_FEE' | string;
  taxPercent: number;
  amount: number;
  paymentMethod?: string | null;
  note?: string | null;
  status: 'UNPAID' | 'PAID' | 'EXPIRED' | 'REFUNDED' | 'CANCELLED' | string;
  createAt: string;
  payerBankName?: string | null;
  payerAccountLast4?: string | null;
  payerAccountHolder?: string | null;
}

export interface ExtraFeeItem {
  id: number;
  amount: number;
  note?: string;
  typeName: string;
  /** Hóa đơn phụ thu chứa khoản này; null = chưa lập hóa đơn */
  invoiceID?: number | null;
  evidenceImgUrl?: string | null;
}

export interface BookingServiceItem {
  id: number;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface BookingCancellationInfo {
  bookingId: number;
  reason: string;
  note?: string | null;
  cancelledAt: string;
  penaltyPercent: number;
  penaltyAmount: number;
  paidAmount: number;
  refundAmount: number;
  refundStatus: string;
}

export interface BookingDetailDTO {
  bookingID: number;
  bookingStatus: string;
  paymentStatus: string;

  // Khách hàng
  customerName: string;
  customerID?: number;
  customerEmail?: string;
  customerPhone?: string;

  // Lưu trú
  roomNumber: string;
  roomTypeName?: string;
  roomImageUrl?: string;
  numberOfNight: number;
  checkInDate: string;
  checkOutDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  pricePerNight: number;

  // Tiền tệ
  roomTotalAmount: number;
  serviceTotalAmount: number;
  extraFeeTotalAmount: number;
  discountAmount: number;
  totalOfBooking: number;          // chưa thuế
  taxAmount?: number;              // thuế của hóa đơn đặt phòng
  uninvoicedExtraFeeAmount?: number; // phụ thu chưa lập hóa đơn
  grandTotalAmount?: number;       // tổng khách phải trả
  paidAmount?: number;             // tổng hóa đơn đã thanh toán

  // Thời gian
  createdAt: string;
}

export interface RoomDTO {
  roomID: number;
  roomNumber: string;
  roomName: string;
  description?: string;
  basePrice: number;
  status: string;
  roomTypeID: number;
  roomTypeName: string;
  maxCapacity: number;
  floorID: number;
  floorNumber: number;
  zoneID: number;
  zoneName: string;
  imageUrl?: string;
  /** 1 = đang có khách (đơn CHECKED_IN), 0 = trống */
  occupied?: number;
}

export interface RoomDetailDTO {
  roomID: number;
  roomNumber: string;
  roomName: string;
  description?: string;
  basePrice: number;
  status: string;

  // Loại phòng & Sức chứa
  roomTypeID: number;
  roomTypeName: string;
  maxCapacity: number;
  basePriceOfRoomType: number;

  // Vị trí Tầng & Phân khu
  floorID: number;
  floorNumber: number;
  zoneID: number;
  zoneName: string;
  zoneDescription?: string;

  // Ảnh đại diện
  imageUrl?: string;

  // Thống kê khai thác
  totalBookings: number;
  currentBookingID?: number;
  currentCustomerName?: string;
}

export interface ConversationDTO {
  conversationID: number;
  status: 'WAITING_FOR_REPLY' | 'PROCESSING' | 'COMPLETED' | string;
  createdAt: string;
  bookingID?: number | null;
  customerID: number;
  managerID?: number | null;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
}

export interface ChatMessageDTO {
  messageID: number;
  conversationID: number;
  content: string;
  isRead: boolean;
  createdAt: string;
  accountID: number;
  senderName: string;
  senderRole: 'CUSTOMER' | 'MANAGER' | string;
  timeChangeRequestId?: number | null;
  timeChangeType?: string | null;
  timeChangeTime?: string | null;
  timeChangeStatus?: 'PENDING' | 'APPROVED' | 'DECLINED' | string | null;
}

export interface CustomerDTO {
  accountID: number;
  userName: string;
  firstName?: string;
  lastName?: string;
  customerName: string;
  phone?: string;
  email?: string;
  dateBorn?: string;
  gender?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED' | string;
  createdAt: string;
  totalBookings?: number;
  totalSpent?: number;
}

export interface ServiceDTO {
  serviceId: number;
  serviceName: string;
  serviceDescription?: string;
  imgUrl?: string | null;
  servicePrice: number;
  serviceTypeName?: string;
  serviceTypeId?: number;
  status: string;
}

export interface VoucherDTO {
  id: number;
  voucherId?: number;
  voucherCode: string;
  discountPercent: number;
  maxDiscountValue?: number;
  minValueOfBooking?: number;
  startAt: string;
  endAt: string;
  usageLimit?: number;
  usageCount?: number;
  used?: boolean;
  status: 'UPCOMING' | 'ACTIVE' | 'EXPIRED' | 'DISABLED' | string;
  createdAt?: string;
}

export interface ActivityLogsDTO {
  id: number;
  action: string;
  target: string;
  description: string;
  performedBy: string;
  status: "SUCCESS" | string;
  createdAt: string;
  beforeData?: string | null;
  afterData?: string | null;
}
export interface DashBoardDTO {
  availableRoom: number;
  unavailableRoom: number;
  bookedRoom: number;
  doanhThu: number;
  totalRoom: number;
}
export interface DashBoardDTO2 {
  dashBoardDTO: DashBoardDTO;
  a: ActivityLogsDTO[];
  staticsDTO?: StaticsDTO;
  bookingDTO?: BookingDTO[];
  bookingDTOS?: BookingDTO[];
}
export interface StaticsDTO {
  doanhThuBooking: number | undefined;
  totalDoanhThu: number;
  doanhThuPhuThu: number;
  doanhThuPhiPhat: number;   // phí phạt hủy / khách không đến, ghi nhận theo ngày hủy (QTJ-02)
}

export interface RevenuePointDTO {
  label: string;
  doanhThuBooking: number;
  doanhThuPhuThu: number;
  doanhThuPhiPhat: number;
}

export interface RevenueSeriesDTO {
  period: string;
  points: RevenuePointDTO[];
  previousPoints: RevenuePointDTO[];
  selectedIndex?: number | null;
}

export interface RoomTypeStatDTO {
  nhomPhong: string;
  soLuongRoom: number;
  doanhThuRoom?: number;
}

export interface RoomRatingStatDTO {
  typeName: string;
  avgRating: number;
  reviewCount: number;
}

export interface VoucherStatDTO {
  voucherCode: string;
  discountPercent: number;
  usageLimit?: number | null;
  usedCount: number;
  totalRevenue: number;
  totalDiscount: number;
}

export interface AiChatDraft {
  label: string;
  content: string;
}

export interface AiChatSuggestResponse {
  summary: string;
  intent: string;
  urgency: 'HIGH' | 'NORMAL' | 'LOW' | string;
  drafts: AiChatDraft[];
}

export interface AiReportInsightResponse {
  summary: string;
  anomalies: string[];
  recommendations: string[];
}
