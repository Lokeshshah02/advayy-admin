import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { AdminService } from '../services/adminService';
import type { AdminRiderBookingItem, RiderBookingStatus } from '../types';
import { exportRowsToCsv } from '../utils/csvExport';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const SHIFT_STATUSES: RiderBookingStatus[] = [
  'REQUESTED',
  'ACCEPTED',
  'ACTIVE',
  'COMPLETED',
  'CANCELLED',
];

export const RiderBookingsPage: React.FC = () => {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<AdminRiderBookingItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<RiderBookingStatus | ''>('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const data = await AdminService.getRiderBookings(
        token,
        statusFilter,
        debouncedSearch,
      );
      setBookings(data);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load hourly rider shifts.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, statusFilter, debouncedSearch]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleStatusChange = async (
    booking: AdminRiderBookingItem,
    status: RiderBookingStatus,
  ) => {
    if (!token) {
      return;
    }
    setBusyId(booking.id);
    setFeedback(null);
    try {
      await AdminService.updateRiderBookingStatus(token, booking.id, status);
      setFeedback({
        tone: 'success',
        message: `Shift ${booking.bookingCode} updated to ${status}.`,
      });
      await loadBookings();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Status update failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const totalHours = bookings
    .filter(b => b.status !== 'CANCELLED')
    .reduce((sum, b) => sum + b.durationHours, 0);
  const totalRevenue = bookings
    .filter(b => b.status !== 'CANCELLED')
    .reduce((sum, b) => sum + b.totalPrice, 0);
  const totalBulkOrders = bookings
    .filter(b => b.status !== 'CANCELLED')
    .reduce((sum, b) => sum + (b.bulkOrdersDispatched || b.estimatedBulkOrders || 0), 0);

  const columns: TableColumn<AdminRiderBookingItem>[] = [
    {
      key: 'code',
      header: 'Booking',
      render: row => (
        <div>
          <strong>{row.bookingCode}</strong>
          <div className="muted small">{formatDateTime(row.createdAt)}</div>
        </div>
      ),
    },
    {
      key: 'store',
      header: 'Store & Manager',
      render: row => (
        <div>
          <strong>{row.storeName}</strong>
          <div className="muted small">
            {row.storeCity || '—'} • {row.managerName || 'Manager'}
          </div>
        </div>
      ),
    },
    {
      key: 'driver',
      header: 'Assigned Rider',
      render: row => (
        <div>
          <span>{row.deliveryPartnerName || 'Awaiting Rider'}</span>
          <div className="muted small">
            {row.vehiclePreference || 'ANY'}
            {row.checkInCode ? ` • PIN ${row.checkInCode}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'hours',
      header: 'Shift & Cost',
      align: 'right',
      render: row => (
        <div>
          <strong>
            {row.durationHours}h • {formatCurrency(row.totalPrice)}
          </strong>
          <div className="muted small">₹{row.hourlyRate}/hr</div>
        </div>
      ),
    },
    {
      key: 'bulk',
      header: 'Bulk Drops',
      align: 'right',
      render: row => {
        const count = row.bulkOrdersDispatched || row.estimatedBulkOrders || 1;
        return (
          <div>
            <strong>
              {row.bulkOrdersDispatched} / {row.estimatedBulkOrders}
            </strong>
            <div className="muted small">
              ~{formatCurrency(row.totalPrice / Math.max(1, count))}/order
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: row => <StatusBadge value={row.status} />,
    },
    {
      key: 'actions',
      header: 'Override',
      align: 'right',
      render: row => (
        <select
          value={row.status}
          disabled={busyId === row.id}
          onChange={e =>
            handleStatusChange(row, e.target.value as RiderBookingStatus)
          }
          className="select select--compact">
          {SHIFT_STATUSES.map(st => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
  ];

  const handleExport = () => {
    exportRowsToCsv(
      'advayy-hourly-rider-bookings.csv',
      ['Code', 'Store', 'Manager', 'Rider', 'Hours', 'TotalINR', 'EstimatedBulk', 'Dispatched', 'Status'],
      bookings.map(b => [
        b.bookingCode,
        b.storeName,
        b.managerName,
        b.deliveryPartnerName,
        b.durationHours,
        b.totalPrice,
        b.estimatedBulkOrders,
        b.bulkOrdersDispatched,
        b.status,
      ]),
    );
  };

  return (
    <AdminLayout
      title="Hourly Rider Shifts (₹200/hr)"
      subtitle="Analytics and operational control for Store Manager bulk-delivery rider bookings"
      onRefresh={loadBookings}
      isRefreshing={isLoading}>
      <div className="kpi-grid kpi-grid--compact">
        <StatCard
          label="Booked Shift Revenue"
          value={formatCurrency(totalRevenue)}
          tone="accent"
        />
        <StatCard
          label="Total Booked Hours"
          value={`${totalHours} hrs`}
          sublabel="Fixed ₹200/hr shift pricing"
          tone="success"
        />
        <StatCard
          label="Bulk Orders Covered"
          value={totalBulkOrders}
          sublabel={
            totalHours > 0
              ? `~${(totalBulkOrders / totalHours).toFixed(1)} orders / booked hour`
              : 'No shifts yet'
          }
        />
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
          placeholder="Search code, store, manager, or rider...">
          <div className="pill-group">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={`pill-btn${statusFilter === '' ? ' pill-btn--active' : ''}`}>
              ALL
            </button>
            {SHIFT_STATUSES.map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`pill-btn${statusFilter === st ? ' pill-btn--active' : ''}`}>
                {st}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleExport} className="btn btn--outline">
            <Download size={14} />
            <span>CSV</span>
          </button>
        </SearchFilterBar>

        <DataTable
          columns={columns}
          rows={bookings}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading hourly rider shifts..."
        />
      </div>
    </AdminLayout>
  );
};
