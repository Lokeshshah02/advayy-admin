import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { AdminService } from '../services/adminService';
import type { AdminUserItem, UserRole } from '../types';
import { formatDateTime } from '../utils/formatters';

const ROLES: UserRole[] = ['USER', 'STORE_MANAGER', 'DELIVERY_PARTNER', 'ADMIN'];

export const UsersPage: React.FC = () => {
  const { token, session } = useAuth();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadUsers = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const data = await AdminService.getUsers(token, roleFilter, debouncedSearch);
      setUsers(data);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load users.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, roleFilter, debouncedSearch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    if (!token) {
      return;
    }
    setBusyId(userId);
    setFeedback(null);
    try {
      await AdminService.updateUserRole(token, userId, role);
      setFeedback({ tone: 'success', message: `User role updated to ${role}.` });
      await loadUsers();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to update role.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteUser = async (user: AdminUserItem) => {
    if (!token) {
      return;
    }
    if (!window.confirm(`Archive and remove ${user.email}? This moves the account into Deleted Profiles.`)) {
      return;
    }
    setBusyId(user.id);
    setFeedback(null);
    try {
      await AdminService.deleteUser(token, user.id, 'Admin dashboard removal');
      setFeedback({
        tone: 'success',
        message: `${user.email} archived to Deleted Profiles.`,
      });
      await loadUsers();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete user.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const columns: TableColumn<AdminUserItem>[] = [
    {
      key: 'user',
      header: 'User',
      render: row => (
        <div>
          <strong>{row.name}</strong>
          <div className="muted small">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone / City',
      render: row => (
        <div>
          <span>{row.phone || '—'}</span>
          <div className="muted small">{row.address?.city || 'No city'}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: row => <StatusBadge value={row.role} />,
    },
    {
      key: 'activity',
      header: 'Activity',
      align: 'right',
      render: row => (
        <div>
          <span>{row.ordersCount} orders</span>
          <div className="muted small">{row.ownedStoresCount} stores</div>
        </div>
      ),
    },
    {
      key: 'created',
      header: 'Joined',
      render: row => <span className="muted small">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'controls',
      header: 'Controls',
      align: 'right',
      render: row => (
        <div className="action-row">
          <select
            value={row.role}
            disabled={busyId === row.id || row.id === session?.id}
            onChange={e => handleRoleChange(row.id, e.target.value as UserRole)}
            className="select select--compact">
            {ROLES.map(r => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busyId === row.id || row.id === session?.id}
            onClick={() => handleDeleteUser(row)}
            className="btn-icon btn-icon--danger"
            title="Archive and Delete User">
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Users & Role Governance"
      subtitle="Inspect all customers, store managers, delivery partners, and admins"
      onRefresh={loadUsers}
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
          placeholder="Search name, email, or phone...">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value as UserRole | '')}
            className="select">
            <option value="">All Roles</option>
            {ROLES.map(r => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </SearchFilterBar>

        <DataTable
          columns={columns}
          rows={users}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading users..."
        />
      </div>
    </AdminLayout>
  );
};
