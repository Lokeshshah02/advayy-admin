import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../contexts/ThemeContext';
import { DashboardPage } from '../pages/DashboardPage';
import { HelpManagerPage } from '../pages/HelpManagerPage';
import { LoginPage } from '../pages/LoginPage';
import { OrdersPage } from '../pages/OrdersPage';
import { formatCurrency, formatPercent } from '../utils/formatters';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    token: 'admin-jwt',
    session: {
      id: 'adm-1',
      name: 'Advayy Admin',
      email: 'admin@advayy.com',
      role: 'ADMIN',
      token: 'admin-jwt',
    },
    logout: vi.fn(),
  }),
}));

const getDashboardMetricsMock = vi.fn();
const getOrdersMock = vi.fn();
const getAllGuidesMock = vi.fn();
const getChatbotRoadmapMock = vi.fn();
const addHelpShortcutMock = vi.fn();

vi.mock('../services/adminService', () => ({
  AdminService: {
    getDashboardMetrics: (...args: unknown[]) => getDashboardMetricsMock(...args),
    getOrders: (...args: unknown[]) => getOrdersMock(...args),
    updateOrderStatus: vi.fn(),
  },
}));

vi.mock('../services/helpService', () => ({
  HelpService: {
    getAllGuides: (...args: unknown[]) => getAllGuidesMock(...args),
    getChatbotRoadmap: (...args: unknown[]) => getChatbotRoadmapMock(...args),
    addHelpShortcut: (...args: unknown[]) => addHelpShortcutMock(...args),
    updateHelpGuide: vi.fn(),
    deleteHelpGuide: vi.fn(),
  },
}));

describe('Advayy Command formatters & pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('formats currency and percentages accurately', () => {
    expect(formatCurrency(1250)).toBe('₹1,250');
    expect(formatPercent(83.33)).toBe('83.3%');
  });

  it('renders platform metrics, order failure/success/pending counts, and alerts on DashboardPage', async () => {
    getDashboardMetricsMock.mockResolvedValue({
      totalUsers: 24,
      customerCount: 18,
      storeManagerCount: 4,
      deliveryPartnerCount: 2,
      adminCount: 1,
      deletedProfilesCount: 2,
      totalStores: 4,
      openStores: 3,
      pausedStores: 1,
      totalProducts: 55,
      availableProducts: 50,
      lowStockProducts: 3,
      outOfStockProducts: 2,
      discountedProducts: 6,
      totalOrders: 30,
      pendingOrders: 4,
      completedOrders: 23,
      failedOrders: 3,
      selfPickupOrders: 10,
      deliveryOrders: 20,
      grossGmv: 14500,
      completedRevenue: 11200,
      failedOrderValue: 950,
      averageOrderValue: 483.33,
      totalDeliveryFees: 600,
      completionRatePercent: 76.7,
      failureRatePercent: 10,
      totalDeliveries: 20,
      completedDeliveries: 18,
      rejectedDeliveries: 1,
      totalRiderBookings: 4,
      requestedRiderBookings: 1,
      activeRiderBookings: 1,
      completedRiderBookings: 2,
      cancelledRiderBookings: 0,
      totalBookedRiderHours: 7,
      riderBookingRevenue: 1400,
      averageOrdersPerBookedHour: 5.5,
      openComplaints: 2,
      inReviewComplaints: 1,
      resolvedComplaints: 5,
      ordersByStatus: { DELIVERED: 23, CANCELLED: 3, PLACED: 4 },
      paymentMethodBreakdown: { UPI: 15, COD: 12, CARD: 3 },
      paymentStatusBreakdown: { PAID: 20, PENDING: 7, REFUNDED: 3 },
      bookingDurationBreakdown: { '1 hr (₹200)': 2, '2 hrs (₹400)': 2 },
      dailyTrend: [],
      topStores: [],
      lowStockAlerts: [],
      categoryInsights: [],
      driverPerformance: [],
    });

    render(
      <ThemeProvider>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(
      screen.getByText('Loading Advayy Command analytics...'),
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByText('₹11,200')).toBeInTheDocument(),
    );
    expect(screen.getByText('Order Failures')).toBeInTheDocument();
    expect(screen.getByText('Archived self-deletes & admin removals')).toBeInTheDocument();
    expect(screen.queryByText(/Platform Control OS/i)).not.toBeInTheDocument();
    expect(screen.getAllByText('Hourly Shift Packages')).toHaveLength(1);
  });

  it('toggles between dark and light theme modes', async () => {
    getOrdersMock.mockResolvedValue([]);

    render(
      <ThemeProvider>
        <MemoryRouter>
          <OrdersPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    const toggle = screen.getByRole('button', { name: /Switch to Light Mode/i });
    fireEvent.click(toggle);

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(
      screen.getByRole('button', { name: /Switch to Dark Mode/i }),
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(
        screen.getByText('No records match the selected filters.'),
      ).toBeInTheDocument(),
    );
  });

  it('shows loader state on OrdersPage instead of flashing empty state while fetching', async () => {
    getOrdersMock.mockReturnValue(new Promise(() => {}));

    render(
      <ThemeProvider>
        <MemoryRouter>
          <OrdersPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText('Loading order telemetry...')).toBeInTheDocument();
    expect(
      screen.queryByText('No records match the selected filters.'),
    ).not.toBeInTheDocument();
  });

  it('filters orders by outcome buckets and renders OrdersPage', async () => {
    getOrdersMock.mockResolvedValue([
      {
        id: '67f123456789abcdef',
        storeName: 'Advayy Daily Mart',
        customerName: 'Lokesh',
        total: 350,
        status: 'CANCELLED',
        outcomeCategory: 'FAILURE',
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        selfPickup: false,
      },
    ]);

    render(
      <MemoryRouter>
        <OrdersPage />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByText('Advayy Daily Mart')).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'FAILURE' }));
    await waitFor(() =>
      expect(getOrdersMock).toHaveBeenLastCalledWith('admin-jwt', {
        outcome: 'FAILURE',
        status: '',
        paymentMethod: '',
        q: '',
      }),
    );
  });

  it('publishes new help shortcut instructions from HelpManagerPage', async () => {
    getAllGuidesMock.mockResolvedValue([]);
    getChatbotRoadmapMock.mockResolvedValue({
      role: 'ADMIN',
      shortcuts: [],
      instructions: [],
      chatbotRoadmap: {
        enabled: false,
        status: 'PLANNED',
        estimatedTotalEffort: '8-11 days',
        phases: [],
      },
    });
    addHelpShortcutMock.mockResolvedValue({ id: 'h-new' });

    render(
      <MemoryRouter>
        <HelpManagerPage />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /Add Help Shortcut Instruction/i }),
      ).toBeInTheDocument(),
    );

    fireEvent.change(screen.getByPlaceholderText('Track Delivery PIN'), {
      target: { value: 'Pickup Code Help' },
    });
    fireEvent.change(
      screen.getByPlaceholderText('One-sentence guidance shown to users'),
      { target: { value: 'Open My Orders to view your 4-digit code.' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Add Help Shortcut Instruction/i }),
    );

    await waitFor(() => expect(addHelpShortcutMock).toHaveBeenCalled());
  });

  it('toggles password visibility on LoginPage', () => {
    render(
      <ThemeProvider>
        <LoginPage />
      </ThemeProvider>,
    );

    const passwordInput = screen.getByPlaceholderText('••••••••') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput.type).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput.type).toBe('password');
  });

  it('opens Quick Jump command palette and Order inspect drawer', async () => {
    getOrdersMock.mockResolvedValue([
      {
        id: '67f123456789abcdef',
        storeName: 'Advayy Daily Mart',
        customerName: 'Lokesh',
        total: 310,
        subtotal: 340,
        deliveryFee: 0,
        couponCode: 'FRESH30',
        discountAmount: 30,
        deliverySlot: 'MORNING_7_9',
        status: 'PLACED',
        outcomeCategory: 'PENDING',
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        selfPickup: true,
        items: [{ productName: 'Milk', quantity: 2, price: 170 }],
      },
    ]);

    render(
      <ThemeProvider>
        <MemoryRouter>
          <OrdersPage />
        </MemoryRouter>
      </ThemeProvider>,
    );

    await waitFor(() =>
      expect(screen.getByText('Advayy Daily Mart')).toBeInTheDocument(),
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Inspect order 67f123456789abcdef' }),
    );
    expect(screen.getByText('MORNING_7_9')).toBeInTheDocument();
    expect(screen.getByText('Coupon (FRESH30)')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Open Quick Jump (Ctrl+K)' }),
    );
    expect(
      screen.getByRole('dialog', { name: 'Quick navigation command palette' }),
    ).toBeInTheDocument();
  });
});
