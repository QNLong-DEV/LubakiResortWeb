import axios from 'axios';
import { ManagerAccount } from '../types';

export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';

/** Chuyển đường dẫn tương đối (/uploads/...) thành URL đầy đủ theo API_URL hoặc origin hiện tại. */
export function resolveAssetUrl(url?: string | null): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  try {
    const base = /^https?:\/\//i.test(API_URL) ? API_URL : window.location.origin;
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

export const DEFAULT_ROOM_TYPE_GROUPS = ['Standard', 'VIP', 'Luxury', 'President'];

/** Lấy danh sách nhóm loại phòng duy nhất từ backend để dùng cho bộ lọc. */
export async function fetchRoomTypeGroups(): Promise<string[]> {
  try {
    const res = await axios.get(`${API_URL}/manager/rooms/room-types`);
    if (!Array.isArray(res.data) || res.data.length === 0) {
      return DEFAULT_ROOM_TYPE_GROUPS;
    }
    const groups = res.data
      .map((item: any) => String(item.name ?? item.typeName ?? '').split(' - ')[0].trim())
      .filter(Boolean);
    return groups.length > 0 ? Array.from(new Set(groups)) : DEFAULT_ROOM_TYPE_GROUPS;
  } catch {
    return DEFAULT_ROOM_TYPE_GROUPS;
  }
}

export const DEFAULT_MANAGER_ID = 18;

export const SESSION_STORAGE_KEY = 'lubaki_session';

export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,100}$/;

export const DEFAULT_MANAGER_FALLBACK: ManagerAccount = {
  accountID: DEFAULT_MANAGER_ID,
  userName: 'manager1',
  role: 'MANAGER',
  status: 'ACTIVE',
  firstName: 'Phạm',
  lastName: 'Thu Hà',
  phone: '0910000001',
  email: 'manager1@lubaki.vn',
  dateBorn: '1987-03-11',
  gender: 'FEMALE',
  avatarUrl: null,
  createdAt: '2026-01-01T08:00:00',
};

export function getManagerDisplayName(account?: Partial<ManagerAccount> | null): string {
  if (!account) return 'Quản lý';
  return [account.firstName, account.lastName].filter(Boolean).join(' ') || account.userName || 'Quản lý';
}

export function getManagerShortName(account?: Partial<ManagerAccount> | null): string {
  if (!account) return 'Quản lý';
  return account.lastName?.trim() || account.firstName?.trim() || account.userName || 'Quản lý';
}

export function getManagerInitials(account?: Partial<ManagerAccount> | null): string {
  const fullName = getManagerDisplayName(account).trim();
  if (!fullName) return 'QL';
  const parts = fullName.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[parts.length - 2][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function getManagerAvatarUrl(account?: Partial<ManagerAccount> | null): string | null {
  return resolveAssetUrl(account?.avatarUrl) || null;
}

export function getErrorMessage(error: any, fallback: string): string {
  return error?.response?.data?.message || fallback;
}

/** Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu và chữ hoa/thường. */
export function removeAccents(str?: string | null): string {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

/** Trả về ngày dạng yyyy-MM-dd theo giờ máy hiện tại (tránh lệch múi giờ UTC của toISOString) */
export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function readManagerSession(): ManagerAccount | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ManagerAccount;
    if (parsed && parsed.role === 'MANAGER' && parsed.accountID) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}
