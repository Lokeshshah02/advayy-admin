import React, { useCallback, useEffect, useState } from 'react';
import { Power, Trash2 } from 'lucide-react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { AdminService } from '../services/adminService';
import type { AdminStoreItem } from '../types';
import { formatCurrency } from '../utils/formatters';

export const StoresPage: React.FC = () => {
  const { token } = useAuth();
  const [stores, setStores] = useState<AdminStoreItem[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadStores = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const data = await AdminService.getStores(token, debouncedSearch);
      setStores(data);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load stores.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, debouncedSearch]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  const handleToggleStore = async (store: AdminStoreItem) => {
    if (!token) {
      return;
    }
    setBusyId(store.id);
    setFeedback(null);
    try {
      await AdminService.updateStoreStatus(token, store.id, {
        open: !store.open,
      });
      setFeedback({
        tone: 'success',
        message: `${store.name} is now ${!store.open ? 'OPEN' : 'CLOSED'}.`,
      });
      await loadStores();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to update store.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteStore = async (store: AdminStoreItem) => {
    if (!token) {
      return;
    }
    if (!window.confirm(`Delete ${store.name} and all its products?`)) {
      return;
    }
    setBusyId(store.id);
    setFeedback(null);
    try {
      await AdminService.deleteStore(token, store.id);
      setFeedback({ tone: 'success', message: `${store.name} removed.` });
      await loadStores();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete store.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const columns: TableColumn<AdminStoreItem>[] = [
    {
      key: 'name',
      header: 'Store',
      render: row => (
        <div>
          <strong>{row.name}</strong>
          <div className="muted small">
            {row.address?.city || '—'}, {row.address?.state || ''} • {row.deliveryRadius ?? 5} km
          </div>
        </div>
      ),
    },
    {
      key: 'manager',
      header: 'Manager',
      render: row => (
        <div>
          <span>{row.managerName || '—'}</span>
          <div className="muted small">{row.managerEmail || row.managerId}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: row => (
        <div className="badge-stack">
          <StatusBadge value={row.effectivelyOpen ? 'OPEN_STORE' : 'CLOSED'} />
          <span className="muted small">★ {row.rating ?? '—'} ({row.totalReviews ?? 0})</span>
        </div>
      ),
    },
    {
      key: 'metrics',
      header: 'Catalog & Revenue',
      align: 'right',
      render: row => (
        <div>
          <strong>{formatCurrency(row.revenue)}</strong>
          <div className="muted small">
            {row.totalOrders} orders • {row.productCount} SKUs
          </div>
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
            disabled={busyId === row.id}
            onClick={() => handleToggleStore(row)}
            className="btn btn--outline btn--sm">
            <Power size={14} />
            <span>{row.open ? 'Close' : 'Open'}</span>
          </button>
          <button
            type="button"
            disabled={busyId === row.id}
            onClick={() => handleDeleteStore(row)}
            className="btn-icon btn-icon--danger"
            title="Delete Store">
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Stores Control"
      subtitle="Manage storefront availability, ratings, catalogs, and GMV across every neighborhood"
      onRefresh={loadStores}
      isRefreshing={isLoading}>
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
          placeholder="Search store name or city..."
        />
        <DataTable
          columns={columns}
          rows={stores}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading stores directory..."
        />
      </div>
    </AdminLayout>
  );
};
