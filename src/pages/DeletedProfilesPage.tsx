import React, { useCallback, useEffect, useState } from 'react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { AdminService } from '../services/adminService';
import type { DeletedProfileItem } from '../types';
import { formatDateTime } from '../utils/formatters';

export const DeletedProfilesPage: React.FC = () => {
  const { token } = useAuth();
  const [profiles, setProfiles] = useState<DeletedProfileItem[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await AdminService.getDeletedProfiles(token, debouncedSearch);
      setProfiles(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load deleted profiles.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, debouncedSearch]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const columns: TableColumn<DeletedProfileItem>[] = [
    {
      key: 'user',
      header: 'Deleted Account',
      render: row => (
        <div>
          <strong>{row.name || 'Unnamed User'}</strong>
          <div className="muted small">{row.email || row.originalUserId}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Former Role',
      render: row => <StatusBadge value={row.role || 'USER'} />,
    },
    {
      key: 'phone',
      header: 'Phone',
      render: row => <span>{row.phone || '—'}</span>,
    },
    {
      key: 'history',
      header: 'Historical Footprint',
      align: 'right',
      render: row => (
        <div>
          <span>{row.ordersCount} orders</span>
          <div className="muted small">{row.ownedStoresCount} stores</div>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Deleted By / Reason',
      render: row => (
        <div>
          <strong>{row.deletedBy || 'SELF'}</strong>
          <div className="muted small">{row.reason || '—'}</div>
        </div>
      ),
    },
    {
      key: 'deletedAt',
      header: 'Deleted On',
      render: row => <span className="muted small">{formatDateTime(row.deletedAt)}</span>,
    },
  ];

  return (
    <AdminLayout
      title="Deleted Profiles Archive"
      subtitle="Audit history of self-deleted accounts and admin removals"
      onRefresh={loadProfiles}
      isRefreshing={isLoading}>
      {error && <FeedbackBanner tone="error" message={error} />}

      <div className="panel">
        <SearchFilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Search deleted user name, email, or phone..."
        />
        <DataTable
          columns={columns}
          rows={profiles}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading deleted profile records..."
          emptyMessage="No deleted profiles have been recorded yet."
        />
      </div>
    </AdminLayout>
  );
};
