import type {
  CartItem,
  FulfillmentMode,
  MenuItem,
  OrderRecord,
  PaymentMethod,
  ReservationRecord,
} from '../types';
import type { MenuCategory } from '../data/menuData';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://japabackend-production.up.railway.app/api'
).replace(/\/+$/, '');

export interface PromoItem {
  code: string;
  label: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
}

export interface TimeSlotAvailability {
  time: string;
  status: 'available' | 'limited' | 'full';
  remaining?: number;
}

export interface ReservationSlotsResponse {
  date: string;
  lunch: TimeSlotAvailability[];
  dinner: TimeSlotAvailability[];
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;
  if (!res.ok || !body?.success) {
    throw new Error(body?.message || `API request failed (${res.status})`);
  }
  return body.data;
}

export function fetchMenuCategories(): Promise<MenuCategory[]> {
  return request<MenuCategory[]>('/menu/categories');
}

export function fetchMenuItems(): Promise<MenuItem[]> {
  return request<MenuItem[]>('/menu/items');
}

export function fetchPromos(): Promise<PromoItem[]> {
  return request<PromoItem[]>('/promos');
}

export function validatePromoApi(
  code: string,
  subtotal: number
): Promise<{ valid: boolean; promo: PromoItem; discount: number }> {
  return request('/promos/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  });
}

export interface CreateOrderPayload {
  id?: string;
  fulfillment: FulfillmentMode;
  customerName: string;
  phone: string;
  address?: string;
  deliverySlot: string;
  utensils: boolean;
  extraGingerWasabi: boolean;
  orderNote: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  items: CartItem[];
}

export function createOrderApi(payload: CreateOrderPayload): Promise<OrderRecord> {
  return request<OrderRecord>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchOrdersByIdsApi(ids: string[]): Promise<OrderRecord[]> {
  if (ids.length === 0) return Promise.resolve([]);
  const query = encodeURIComponent(ids.join(','));
  return request<OrderRecord[]>(`/orders?ids=${query}`);
}

export function advanceOrderStatusApi(orderId: string): Promise<OrderRecord> {
  return request<OrderRecord>(`/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ action: 'advance' }),
  });
}

export function fetchReservationSlotsApi(date: string): Promise<ReservationSlotsResponse> {
  return request<ReservationSlotsResponse>(
    `/reservations/slots?date=${encodeURIComponent(date)}`
  );
}

export interface CreateReservationPayload {
  guests: number;
  date: string;
  time: string;
  seating: ReservationRecord['seating'];
  experience: ReservationRecord['experience'];
  customerName: string;
  phone: string;
  email: string;
  occasion: string;
  specialRequest: string;
}

export function createReservationApi(
  payload: CreateReservationPayload
): Promise<ReservationRecord> {
  return request<ReservationRecord>('/reservations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchReservationsByIdsApi(ids: string[]): Promise<ReservationRecord[]> {
  if (ids.length === 0) return Promise.resolve([]);
  const query = encodeURIComponent(ids.join(','));
  return request<ReservationRecord[]>(`/reservations?ids=${query}`);
}

// ==================== GUEST REVIEWS APIs ====================

export interface GuestReview {
  id: string;
  customerName: string;
  rating: number;
  visitType: string;
  comment: string;
  createdAt: string;
}

export interface ReviewsResponse {
  reviews: GuestReview[];
  totalCount: number;
  averageRating: number;
}

export function fetchReviewsApi(): Promise<ReviewsResponse> {
  return request<ReviewsResponse>('/reviews');
}

export function createReviewApi(payload: {
  customerName: string;
  rating: number;
  visitType: string;
  comment: string;
}): Promise<GuestReview> {
  return request<GuestReview>('/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==================== ADMIN AUTH & MANAGEMENT APIs ====================

export interface AdminUserProfile {
  _id?: string;
  email: string;
  name: string;
  role: 'admin' | 'staff';
}

function authHeader(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export function adminLoginApi(
  email: string,
  password: string
): Promise<{ token: string; user: AdminUserProfile }> {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function adminGetMeApi(token: string): Promise<AdminUserProfile> {
  return request('/auth/me', {
    headers: authHeader(token),
  });
}

export function adminListOrdersApi(token: string): Promise<OrderRecord[]> {
  return request('/orders?limit=100', {
    headers: authHeader(token),
  });
}

export function adminUpdateOrderStatusApi(
  token: string,
  orderId: string,
  payload: { status?: OrderRecord['status']; paymentStatus?: OrderRecord['paymentStatus'] }
): Promise<OrderRecord> {
  return request(`/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminListReservationsApi(token: string): Promise<ReservationRecord[]> {
  return request('/reservations?limit=100', {
    headers: authHeader(token),
  });
}

export function adminUpdateReservationStatusApi(
  token: string,
  reservationId: string,
  status: NonNullable<ReservationRecord['status']>
): Promise<ReservationRecord> {
  return request(`/reservations/${encodeURIComponent(reservationId)}/status`, {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify({ status }),
  });
}

export function adminListMenuItemsApi(token: string): Promise<MenuItem[]> {
  return request('/menu/items?includeUnavailable=true', {
    headers: authHeader(token),
  });
}

export function adminCreateMenuItemApi(
  token: string,
  payload: Omit<MenuItem, 'modifiers'>
): Promise<MenuItem> {
  return request('/menu/items', {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminUpdateMenuItemApi(
  token: string,
  id: string,
  patch: Partial<MenuItem>
): Promise<MenuItem> {
  return request(`/menu/items/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify(patch),
  });
}

export function adminDeleteMenuItemApi(token: string, id: string): Promise<MenuItem> {
  return request(`/menu/items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeader(token),
  });
}

export function adminCreatePromoApi(
  token: string,
  payload: PromoItem
): Promise<PromoItem> {
  return request('/promos', {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function adminDeletePromoApi(token: string, code: string): Promise<void> {
  return request(`/promos/${encodeURIComponent(code)}`, {
    method: 'DELETE',
    headers: authHeader(token),
  });
}

export function adminDeleteReviewApi(token: string, reviewId: string): Promise<void> {
  return request(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
    headers: authHeader(token),
  });
}

export async function adminUploadImageApi(
  token: string,
  file: File
): Promise<{ url: string; path: string; filename: string; size: number }> {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_BASE_URL}/upload/image`, {
    method: 'POST',
    headers: authHeader(token),
    body: formData,
  });

  const body = (await res.json().catch(() => null)) as ApiResponse<{
    url: string;
    path: string;
    filename: string;
    size: number;
  }> | null;

  if (!res.ok || !body?.success) {
    throw new Error(body?.message || `Tải ảnh thất bại (${res.status})`);
  }
  return body.data;
}
