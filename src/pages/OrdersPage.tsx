import React, { useCallback, useEffect, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { DetailDrawer } from '../components/common/DetailDrawer';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { AdminService } from '../services/adminService';
import type {
  AdminOrderItem,
  OrderOutcomeCategory,
  OrderStatus,
  PaymentMethod,
} from '../types';
import { exportRowsToCsv } from '../utils/csvExport';
import { formatCurrency, formatDateTime, formatShortId } from '../utils/formatters';

const ORDER_STATUSES: OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'READY_FOR_PICKUP',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const OrdersPage: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [outcome, setOutcome] = useState<OrderOutcomeCategory | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderItem | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const data = await AdminService.getOrders(token, {
        outcome,
        status: statusFilter,
        paymentMethod,
        q: debouncedSearch,
      });
      setOrders(data);
    } catch (loadError) {
      setFeedback({
        tone: 'error',
        message: loadError instanceof Error ? loadError.message : 'Unable to load orders.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, outcome, statusFilter, paymentMethod, debouncedSearch]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    if (!token) {
      return;
    }
    setBusyId(orderId);
    setFeedback(null);
    try {
      await AdminService.updateOrderStatus(token, orderId, nextStatus);
      setFeedback({
        tone: 'success',
        message: `Order ${formatShortId(orderId)} updated to ${nextStatus}.`,
      });
      await loadOrders();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Order status update failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = orders.filter(o => o.outcomeCategory === 'PENDING').length;
  const successCount = orders.filter(o => o.outcomeCategory === 'SUCCESS').length;
  const failedCount = orders.filter(o => o.outcomeCategory === 'FAILURE').length;

  const columns: TableColumn<AdminOrderItem>[] = [
    {
      key: 'id',
      header: 'Order',
      render: row => (
        <div>
          <strong>{formatShortId(row.id)}</strong>
          <div className="muted small">{formatDateTime(row.createdAt)}</div>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: row => (
        <div>
          <strong>{row.customerName || 'Unknown'}</strong>
          <div className="muted small">{row.customerEmail || row.userId}</div>
        </div>
      ),
    },
    {
      key: 'store',
      header: 'Store / Mode',
      render: row => (
        <div>
          <strong>{row.storeName || '—'}</strong>
          <div className="muted small">
            {row.selfPickup ? 'Self-Pickup (₹0)' : `Delivery (${row.deliveryPartnerName || 'Unassigned'})`}
          </div>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total / Payment',
      align: 'right',
      render: row => (
        <div>
          <strong>{formatCurrency(row.total)}</strong>
          <div className="muted small">
            {row.paymentMethod || 'COD'} • {row.paymentStatus || 'PENDING'}
          </div>
        </div>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome / State',
      render: row => (
        <div className="badge-stack">
          <StatusBadge value={row.outcomeCategory} />
          <StatusBadge value={row.status} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Controls',
      align: 'right',
      render: row => (
        <div className="action-row">
          <button
            type="button"
            onClick={() => setSelectedOrder(row)}
            className="btn btn--outline btn--sm"
            aria-label={`Inspect order ${row.id}`}>
            <Eye size={14} />
            <span>Inspect</span>
          </button>
          <select
            aria-label={`Status for order ${row.id}`}
            value={row.status}
            disabled={busyId === row.id}
            onChange={e => handleStatusChange(row.id, e.target.value as OrderStatus)}
            className="select select--compact">
            {ORDER_STATUSES.map(st => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      ),
    },
  ];

  const handleExport = () => {
    exportRowsToCsv(
      'advayy-orders.csv',
      ['OrderID', 'Outcome', 'Status', 'Store', 'Customer', 'Total', 'PaymentMethod', 'PaymentStatus', 'CreatedAt'],
      orders.map(o => [
        o.id,
        o.outcomeCategory,
        o.status,
        o.storeName,
        o.customerName,
        o.total,
        o.paymentMethod,
        o.paymentStatus,
        o.createdAt,
      ]),
    );
  };

  return (
    <AdminLayout
      title="Orders Monitor & Outcomes"
      subtitle="Track active pending orders, delivered successes, and failed/cancelled orders"
      onRefresh={loadOrders}
      isRefreshing={isLoading}>
      <div className="kpi-grid kpi-grid--compact">
        <StatCard label="Pending (Active)" value={pendingCount} tone="warning" />
        <StatCard label="Successful (Delivered)" value={successCount} tone="success" />
        <StatCard label="Failures (Cancelled)" value={failedCount} tone="danger" />
      </div>

      {feedback && (
        <FeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="panel">
        <SearchFilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Search by order ID, customer, or store...">
          <div className="pill-group">
            {(['ALL', 'PENDING', 'SUCCESS', 'FAILURE'] as const).map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => setOutcome(opt)}
                className={`pill-btn${outcome === opt ? ' pill-btn--active' : ''}`}>
                {opt}
              </button>
            ))}
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as OrderStatus | '')}
            className="select">
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map(st => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            value={paymentMethod}
            onChange={e => setPaymentMethod(e.target.value as PaymentMethod | '')}
            className="select">
            <option value="">All Payments</option>
            <option value="COD">COD</option>
            <option value="UPI">UPI</option>
            <option value="CARD">CARD</option>
          </select>
          <button type="button" onClick={handleExport} className="btn btn--outline">
            <Download size={14} />
            <span>CSV</span>
          </button>
        </SearchFilterBar>

        <DataTable
          columns={columns}
          rows={orders}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading order telemetry..."
        />
      </div>

      <DetailDrawer
        isOpen={Boolean(selectedOrder)}
        title={`Order ${selectedOrder ? formatShortId(selectedOrder.id) : ''}`}
        subtitle={selectedOrder?.storeName || 'Order details'}
        onClose={() => setSelectedOrder(null)}>
        {selectedOrder && (
          <div className="drawer-stack">
            <div className="badge-stack">
              <StatusBadge value={selectedOrder.outcomeCategory} />
              <StatusBadge value={selectedOrder.status} />
            </div>
            <div className="drawer-kv">
              <span>Customer</span>
              <strong>{selectedOrder.customerName || 'Unknown'}</strong>
            </div>
            <div className="drawer-kv">
              <span>Fulfillment</span>
              <strong>{selectedOrder.selfPickup ? 'Self-Pickup' : 'Delivery'}</strong>
            </div>
            <div className="drawer-kv">
              <span>Delivery Slot</span>
              <strong>{selectedOrder.deliverySlot || 'INSTANT'}</strong>
            </div>
            <div className="drawer-kv">
              <span>If Out of Stock</span>
              <strong>{selectedOrder.substitutionPreference || 'REMOVE_UNAVAILABLE'}</strong>
            </div>
            {selectedOrder.substitutionNote && (
              <FeedbackBanner tone="info" message={selectedOrder.substitutionNote} />
            )}
            <div className="drawer-section">
              <h4>Line Items</h4>
              {(selectedOrder.items ?? []).map((item, idx) => (
                <div key={idx} className="drawer-kv">
                  <span>
                    {item.quantity} × {item.productName}
                  </span>
                  <strong>{formatCurrency(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="drawer-section">
              <div className="drawer-kv">
                <span>Subtotal</span>
                <strong>{formatCurrency(selectedOrder.subtotal ?? 0)}</strong>
              </div>
              <div className="drawer-kv">
                <span>Delivery Fee</span>
                <strong>{formatCurrency(selectedOrder.deliveryFee ?? 0)}</strong>
              </div>
              {(selectedOrder.discountAmount ?? 0) > 0 && (
                <div className="drawer-kv">
                  <span>Coupon ({selectedOrder.couponCode})</span>
                  <strong>-{formatCurrency(selectedOrder.discountAmount ?? 0)}</strong>
                </div>
              )}
              {(selectedOrder.walletAmountUsed ?? 0) > 0 && (
                <div className="drawer-kv">
                  <span>Wallet Credit</span>
                  <strong>-{formatCurrency(selectedOrder.walletAmountUsed ?? 0)}</strong>
                </div>
              )}
              <div className="drawer-kv">
                <span>Total</span>
                <strong>{formatCurrency(selectedOrder.total ?? 0)}</strong>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </AdminLayout>
  );
};
