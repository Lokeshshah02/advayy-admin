import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Power } from 'lucide-react';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { AdminService } from '../services/adminService';
import type { AdminAuditLogItem, PromoCouponItem } from '../types';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export const CouponsAuditPage: React.FC = () => {
  const { token } = useAuth();
  const [coupons, setCoupons] = useState<PromoCouponItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'FLAT' | 'PERCENT'>('FLAT');
  const [discountValue, setDiscountValue] = useState('50');
  const [minOrderAmount, setMinOrderAmount] = useState('199');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'error' | 'success';
    message: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const [couponList, logList] = await Promise.all([
        AdminService.getCoupons(token),
        AdminService.getAuditLogs(token),
      ]);
      setCoupons(couponList);
      setAuditLogs(logList);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load coupons & audit logs.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !code.trim()) {
      return;
    }
    const parsedVal = Number(discountValue);
    const parsedMin = Number(minOrderAmount || '0');
    if (!Number.isFinite(parsedVal) || parsedVal <= 0) {
      setFeedback({ tone: 'error', message: 'Enter a valid discount amount.' });
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      await AdminService.createCoupon(token, {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: parsedVal,
        minOrderAmount: Number.isFinite(parsedMin) ? parsedMin : 0,
      });
      setCode('');
      setFeedback({ tone: 'success', message: 'Promo coupon created & published.' });
      await loadData();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Could not create coupon.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleCoupon = async (coupon: PromoCouponItem) => {
    if (!token) {
      return;
    }
    try {
      await AdminService.toggleCoupon(token, coupon.id);
      await loadData();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to update coupon.',
      });
    }
  };

  const couponCols: TableColumn<PromoCouponItem>[] = [
    {
      key: 'code',
      header: 'Code',
      render: row => (
        <div>
          <strong>{row.code}</strong>
          <div className="muted small">{row.storeName || 'All Stores (Platform)'}</div>
        </div>
      ),
    },
    {
      key: 'discount',
      header: 'Discount',
      render: row => (
        <span>
          {row.discountType === 'PERCENT'
            ? `${row.discountValue}% OFF`
            : `${formatCurrency(row.discountValue)} OFF`}
          <div className="muted small">
            Min order {formatCurrency(row.minOrderAmount ?? 0)}
          </div>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'State',
      render: row => (
        <StatusBadge value={row.active ? 'OPEN_STORE' : 'CLOSED'} />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: row => (
        <button
          type="button"
          onClick={() => handleToggleCoupon(row)}
          className="btn btn--outline btn--sm">
          <Power size={14} />
          <span>{row.active ? 'Disable' : 'Enable'}</span>
        </button>
      ),
    },
  ];

  const auditCols: TableColumn<AdminAuditLogItem>[] = [
    {
      key: 'action',
      header: 'Action',
      render: row => (
        <div>
          <strong>{row.action.replace(/_/g, ' ')}</strong>
          <div className="muted small">{row.actorEmail || 'system'}</div>
        </div>
      ),
    },
    {
      key: 'target',
      header: 'Target',
      render: row => (
        <span>
          {row.targetType} • {row.targetId}
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: row => <span className="muted small">{row.details || '—'}</span>,
    },
    {
      key: 'time',
      header: 'Timestamp',
      align: 'right',
      render: row => <span className="muted small">{formatDateTime(row.createdAt)}</span>,
    },
  ];

  return (
    <AdminLayout
      title="Promo Coupons & Admin Audit Log"
      subtitle="Publish promotional codes and trace every administrative control action"
      onRefresh={loadData}
      isRefreshing={isLoading}>
      {feedback && (
        <FeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid-2">
        <form onSubmit={handleCreateCoupon} className="panel stack-form">
          <h3>Create Promo Coupon</h3>
          <div className="form-row-2">
            <label className="field">
              <span>Coupon Code</span>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="ADVAYY50"
                className="input"
                required
              />
            </label>
            <label className="field">
              <span>Discount Type</span>
              <select
                value={discountType}
                onChange={e => setDiscountType(e.target.value as 'FLAT' | 'PERCENT')}
                className="select">
                <option value="FLAT">FLAT (₹)</option>
                <option value="PERCENT">PERCENT (%)</option>
              </select>
            </label>
          </div>
          <div className="form-row-2">
            <label className="field">
              <span>Value</span>
              <input
                type="number"
                min={1}
                value={discountValue}
                onChange={e => setDiscountValue(e.target.value)}
                className="input"
                required
              />
            </label>
            <label className="field">
              <span>Min Order (₹)</span>
              <input
                type="number"
                min={0}
                value={minOrderAmount}
                onChange={e => setMinOrderAmount(e.target.value)}
                className="input"
              />
            </label>
          </div>
          <button type="submit" disabled={isSaving} className="btn btn--primary">
            <Plus size={16} />
            <span>{isSaving ? 'Creating...' : 'Create Coupon'}</span>
          </button>
        </form>

        <div className="panel">
          <h3>Active &amp; Archived Coupons ({coupons.length})</h3>
          <DataTable
            columns={couponCols}
            rows={coupons}
            rowKey={r => r.id}
            isLoading={isLoading}
            loadingMessage="Loading coupons..."
          />
        </div>
      </div>

      <div className="panel">
        <h3>Admin Governance Audit Log</h3>
        <DataTable
          columns={auditCols}
          rows={auditLogs}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading audit trail..."
          emptyMessage="No admin audit actions recorded yet."
        />
      </div>
    </AdminLayout>
  );
};
