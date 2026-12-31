import React, { useCallback, useEffect, useState } from 'react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { AdminService } from '../services/adminService';
import type { AdminDeliveryItem, DeliveryStatus } from '../types';
import { formatCurrency, formatDateTime, formatShortId } from '../utils/formatters';

const DELIVERY_STATUSES: DeliveryStatus[] = [
  'PENDING',
  'ACCEPTED',
  'PICKED_UP',
  'IN_TRANSIT',
  'DELIVERED',
  'REJECTED',
];

export const DeliveriesPage: React.FC = () => {
  const { token } = useAuth();
  const [deliveries, setDeliveries] = useState<AdminDeliveryItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | ''>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDeliveries = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await AdminService.getDeliveries(token, statusFilter);
      setDeliveries(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load deliveries.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, statusFilter]);

  useEffect(() => {
    loadDeliveries();
  }, [loadDeliveries]);

  const columns: TableColumn<AdminDeliveryItem>[] = [
    {
      key: 'id',
      header: 'Trip / Order',
      render: row => (
        <div>
          <strong>{formatShortId(row.orderId)}</strong>
          <div className="muted small">Assigned {formatDateTime(row.assignedAt)}</div>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Store → Customer',
      render: row => (
        <div>
          <strong>{row.storeName || '—'}</strong>
          <div className="muted small">
            To: {row.customerName || '—'} ({row.itemCount ?? 0} items)
          </div>
        </div>
      ),
    },
    {
      key: 'partner',
      header: 'Delivery Partner',
      render: row => <span>{row.deliveryPartnerName || 'Unassigned'}</span>,
    },
    {
      key: 'metrics',
      header: 'Distance / Earning',
      align: 'right',
      render: row => (
        <div>
          <strong>{formatCurrency(row.estimatedEarning)}</strong>
          <div className="muted small">{row.estimatedDistance ?? 0} km</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: row => <StatusBadge value={row.status} />,
    },
  ];

  return (
    <AdminLayout
      title="Delivery Fleet & Trip Ledger"
      subtitle="Monitor pending queues, active dual-pin routes, completed drops, and payouts"
      onRefresh={loadDeliveries}
      isRefreshing={isLoading}>
      {error && <FeedbackBanner tone="error" message={error} />}

      <div className="panel">
        <div className="filter-bar">
          <div className="pill-group">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={`pill-btn${statusFilter === '' ? ' pill-btn--active' : ''}`}>
              ALL
            </button>
            {DELIVERY_STATUSES.map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`pill-btn${statusFilter === st ? ' pill-btn--active' : ''}`}>
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={deliveries}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading delivery trips..."
        />
      </div>
    </AdminLayout>
  );
};
