import { apiRequest } from '../api/client';
import type {
  AdminAuditLogItem,
  AdminDashboardMetrics,
  AdminDeliveryItem,
  AdminOrderItem,
  AdminProductItem,
  AdminRiderBookingItem,
  AdminStoreItem,
  AdminUserItem,
  DeletedProfileItem,
  DeliveryStatus,
  OrderOutcomeCategory,
  OrderStatus,
  PaymentMethod,
  PromoCouponItem,
  RiderBookingStatus,
  UserRole,
} from '../types';

function buildQuery(params: Record<string, string | undefined>): string {
  const entries = Object.entries(params).filter(
    ([, val]) => val !== undefined && val !== '',
  );
  if (entries.length === 0) {
    return '';
  }
  const qs = entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`)
    .join('&');
  return `?${qs}`;
}

export const AdminService = {
  getDashboardMetrics: (token: string): Promise<AdminDashboardMetrics> =>
    apiRequest<AdminDashboardMetrics>('/api/admin/dashboard', { token }),

  getUsers: (
    token: string,
    role?: UserRole | '',
    q?: string,
  ): Promise<AdminUserItem[]> =>
    apiRequest<AdminUserItem[]>(
      `/api/admin/users${buildQuery({ role: role || undefined, q: q?.trim() })}`,
      { token },
    ),

  updateUserRole: (token: string, userId: string, role: UserRole) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: 'PATCH',
      token,
      body: { role },
    }),

  deleteUser: (token: string, userId: string, reason?: string) =>
    apiRequest(
      `/api/admin/users/${encodeURIComponent(userId)}${buildQuery({ reason: reason?.trim() })}`,
      { method: 'DELETE', token },
    ),

  getDeletedProfiles: (token: string, q?: string): Promise<DeletedProfileItem[]> =>
    apiRequest<DeletedProfileItem[]>(
      `/api/admin/deleted-profiles${buildQuery({ q: q?.trim() })}`,
      { token },
    ),

  getOrders: (
    token: string,
    filters: {
      outcome?: OrderOutcomeCategory | 'ALL';
      status?: OrderStatus | '';
      paymentMethod?: PaymentMethod | '';
      q?: string;
    } = {},
  ): Promise<AdminOrderItem[]> =>
    apiRequest<AdminOrderItem[]>(
      `/api/admin/orders${buildQuery({
        outcome: filters.outcome === 'ALL' ? undefined : filters.outcome,
        status: filters.status || undefined,
        paymentMethod: filters.paymentMethod || undefined,
        q: filters.q?.trim(),
      })}`,
      { token },
    ),

  updateOrderStatus: (token: string, orderId: string, status: OrderStatus) =>
    apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      token,
      body: { status },
    }),

  getStores: (token: string, q?: string): Promise<AdminStoreItem[]> =>
    apiRequest<AdminStoreItem[]>(
      `/api/admin/stores${buildQuery({ q: q?.trim() })}`,
      { token },
    ),

  updateStoreStatus: (
    token: string,
    storeId: string,
    body: { open?: boolean; pauseMinutes?: number; verified?: boolean },
  ) =>
    apiRequest(`/api/admin/stores/${encodeURIComponent(storeId)}/status`, {
      method: 'PATCH',
      token,
      body,
    }),

  getAuditLogs: (token: string): Promise<AdminAuditLogItem[]> =>
    apiRequest<AdminAuditLogItem[]>('/api/admin/audit-logs', { token }),

  getCoupons: (token: string): Promise<PromoCouponItem[]> =>
    apiRequest<PromoCouponItem[]>('/api/coupons', { token }),

  createCoupon: (
    token: string,
    payload: {
      code: string;
      storeId?: string;
      discountType: 'FLAT' | 'PERCENT';
      discountValue: number;
      minOrderAmount?: number;
    },
  ): Promise<PromoCouponItem> =>
    apiRequest<PromoCouponItem>('/api/coupons', {
      method: 'POST',
      token,
      body: payload,
    }),

  toggleCoupon: (token: string, couponId: string): Promise<PromoCouponItem> =>
    apiRequest<PromoCouponItem>(
      `/api/coupons/${encodeURIComponent(couponId)}/toggle`,
      { method: 'PATCH', token },
    ),

  deleteStore: (token: string, storeId: string) =>
    apiRequest(`/api/admin/stores/${encodeURIComponent(storeId)}`, {
      method: 'DELETE',
      token,
    }),

  getProducts: (
    token: string,
    filters: { filter?: string; storeId?: string; q?: string } = {},
  ): Promise<AdminProductItem[]> =>
    apiRequest<AdminProductItem[]>(
      `/api/admin/products${buildQuery({
        filter: filters.filter,
        storeId: filters.storeId,
        q: filters.q?.trim(),
      })}`,
      { token },
    ),

  updateProduct: (
    token: string,
    productId: string,
    body: {
      price?: number;
      discountPrice?: number;
      stock?: number;
      available?: boolean;
    },
  ) =>
    apiRequest(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      token,
      body,
    }),

  deleteProduct: (token: string, productId: string) =>
    apiRequest(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      token,
    }),

  getDeliveries: (
    token: string,
    status?: DeliveryStatus | '',
  ): Promise<AdminDeliveryItem[]> =>
    apiRequest<AdminDeliveryItem[]>(
      `/api/admin/deliveries${buildQuery({ status: status || undefined })}`,
      { token },
    ),

  getRiderBookings: (
    token: string,
    status?: RiderBookingStatus | '',
    q?: string,
  ): Promise<AdminRiderBookingItem[]> =>
    apiRequest<AdminRiderBookingItem[]>(
      `/api/admin/rider-bookings${buildQuery({
        status: status || undefined,
        q: q?.trim(),
      })}`,
      { token },
    ),

  updateRiderBookingStatus: (
    token: string,
    bookingId: string,
    status: RiderBookingStatus,
  ) =>
    apiRequest<AdminRiderBookingItem>(
      `/api/admin/rider-bookings/${encodeURIComponent(bookingId)}/status`,
      {
        method: 'PATCH',
        token,
        body: { status },
      },
    ),
};
