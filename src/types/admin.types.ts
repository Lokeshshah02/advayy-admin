export type UserRole = 'USER' | 'STORE_MANAGER' | 'DELIVERY_PARTNER' | 'ADMIN';

export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKED'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type OrderOutcomeCategory = 'PENDING' | 'SUCCESS' | 'FAILURE';

export type PaymentMethod = 'COD' | 'UPI' | 'CARD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';

export type DeliveryStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'REJECTED';

export interface Address {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

export interface DailyMetricPoint {
  date: string;
  orders: number;
  completedOrders: number;
  failedOrders: number;
  revenue: number;
  newUsers: number;
}

export interface StoreSummaryItem {
  storeId: string;
  name: string;
  city?: string;
  open: boolean;
  rating?: number;
  totalOrders: number;
  revenue: number;
  productCount: number;
}

export interface LowStockProductItem {
  productId: string;
  name: string;
  storeId: string;
  storeName: string;
  stock: number;
  price?: number;
}

export interface CategoryInsight {
  categoryId: string;
  categoryName: string;
  productCount: number;
  outOfStockCount: number;
}

export interface DriverPerformanceItem {
  driverId: string;
  driverName: string;
  completedDeliveries: number;
  activeDeliveries: number;
  rejectedDeliveries: number;
  totalEarnings: number;
}

export interface AdminDashboardMetrics {
  totalUsers: number;
  customerCount: number;
  storeManagerCount: number;
  deliveryPartnerCount: number;
  adminCount: number;
  deletedProfilesCount: number;

  totalStores: number;
  openStores: number;
  pausedStores: number;
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  discountedProducts: number;

  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  failedOrders: number;
  selfPickupOrders: number;
  deliveryOrders: number;

  grossGmv: number;
  completedRevenue: number;
  failedOrderValue: number;
  averageOrderValue: number;
  totalDeliveryFees: number;
  completionRatePercent: number;
  failureRatePercent: number;

  totalDeliveries: number;
  completedDeliveries: number;
  rejectedDeliveries: number;
  totalRiderBookings: number;
  requestedRiderBookings: number;
  activeRiderBookings: number;
  completedRiderBookings: number;
  cancelledRiderBookings: number;
  totalBookedRiderHours: number;
  riderBookingRevenue: number;
  averageOrdersPerBookedHour: number;
  openComplaints: number;
  inReviewComplaints: number;
  resolvedComplaints: number;

  ordersByStatus: Record<string, number>;
  paymentMethodBreakdown: Record<string, number>;
  paymentStatusBreakdown: Record<string, number>;
  bookingDurationBreakdown?: Record<string, number>;
  dailyTrend: DailyMetricPoint[];
  topStores: StoreSummaryItem[];
  lowStockAlerts: LowStockProductItem[];
  categoryInsights: CategoryInsight[];
  driverPerformance: DriverPerformanceItem[];
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  address?: Address;
  ownedStoresCount: number;
  ordersCount: number;
  walletBalance?: number;
  createdAt?: string;
}

export interface DeletedProfileItem {
  id: string;
  originalUserId?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  ownedStoresCount: number;
  ordersCount: number;
  deletedBy?: string;
  reason?: string;
  accountCreatedAt?: string;
  deletedAt?: string;
}

export interface AdminOrderItem {
  id: string;
  userId?: string;
  customerName?: string;
  customerEmail?: string;
  storeId?: string;
  storeName?: string;
  items?: Array<{ productName: string; quantity: number; price: number }>;
  subtotal?: number;
  deliveryFee?: number;
  total?: number;
  status: OrderStatus;
  outcomeCategory: OrderOutcomeCategory;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  cancelledBy?: string;
  selfPickup: boolean;
  deliverySlot?: string;
  substitutionPreference?: string;
  substitutionNote?: string;
  couponCode?: string;
  discountAmount?: number;
  walletAmountUsed?: number;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminStoreItem {
  id: string;
  name: string;
  description?: string;
  managerId?: string;
  managerName?: string;
  managerEmail?: string;
  address?: Address;
  categories?: string[];
  rating?: number;
  totalReviews?: number;
  open: boolean;
  effectivelyOpen: boolean;
  verified?: boolean;
  pausedUntil?: string;
  deliveryRadius?: number;
  productCount: number;
  totalOrders: number;
  revenue: number;
}

export interface AdminProductItem {
  id: string;
  storeId: string;
  storeName: string;
  categoryId?: string;
  categoryName?: string;
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  rating?: number;
  image?: string;
  stock: number;
  unitQuantity?: number;
  unit?: string;
  available: boolean;
}

export interface AdminDeliveryItem {
  id: string;
  orderId: string;
  storeName?: string;
  customerName?: string;
  customerPhone?: string;
  itemCount?: number;
  estimatedDistance?: number;
  estimatedEarning?: number;
  status: DeliveryStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  assignedAt?: string;
  deliveredAt?: string;
}

export type RiderBookingStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED';

export interface AdminRiderBookingItem {
  id: string;
  bookingCode: string;
  storeId: string;
  storeName: string;
  storeCity?: string;
  managerName?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  durationHours: number;
  hourlyRate: number;
  totalPrice: number;
  estimatedBulkOrders: number;
  bulkOrdersDispatched: number;
  vehiclePreference?: string;
  checkInCode?: string;
  status: RiderBookingStatus;
  scheduledStartAt?: string;
  scheduledEndAt?: string;
  createdAt?: string;
}

export interface AuthSession {
  token: string;
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

export interface PromoCouponItem {
  id: string;
  code: string;
  storeId?: string;
  storeName?: string;
  discountType: 'FLAT' | 'PERCENT';
  discountValue: number;
  minOrderAmount?: number;
  active: boolean;
  createdAt?: string;
}

export interface AdminAuditLogItem {
  id: string;
  actorId?: string;
  actorEmail?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: string;
  createdAt?: string;
}
