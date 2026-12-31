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
import type { AdminProductItem } from '../types';
import { formatCurrency } from '../utils/formatters';

const PRODUCT_FILTERS = [
  { value: 'ALL', label: 'All SKUs' },
  { value: 'LOW_STOCK', label: 'Low Stock (≤5)' },
  { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
  { value: 'DISCOUNTED', label: 'Discounted' },
  { value: 'UNAVAILABLE', label: 'Unavailable' },
];

export const ProductsPage: React.FC = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadProducts = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const data = await AdminService.getProducts(token, {
        filter,
        q: debouncedSearch,
      });
      setProducts(data);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load products.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, filter, debouncedSearch]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleToggleAvailable = async (product: AdminProductItem) => {
    if (!token) {
      return;
    }
    setBusyId(product.id);
    setFeedback(null);
    try {
      await AdminService.updateProduct(token, product.id, {
        available: !product.available,
      });
      setFeedback({
        tone: 'success',
        message: `${product.name} marked ${!product.available ? 'Available' : 'Unavailable'}.`,
      });
      await loadProducts();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to update product.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (product: AdminProductItem) => {
    if (!token) {
      return;
    }
    if (!window.confirm(`Delete ${product.name} from ${product.storeName}?`)) {
      return;
    }
    setBusyId(product.id);
    setFeedback(null);
    try {
      await AdminService.deleteProduct(token, product.id);
      setFeedback({ tone: 'success', message: `${product.name} removed.` });
      await loadProducts();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete product.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const columns: TableColumn<AdminProductItem>[] = [
    {
      key: 'name',
      header: 'Product',
      render: row => (
        <div>
          <strong>{row.name}</strong>
          <div className="muted small">
            {row.categoryName} • {row.unit || 'unit'}
          </div>
        </div>
      ),
    },
    {
      key: 'store',
      header: 'Store',
      render: row => <span>{row.storeName}</span>,
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      render: row => (
        <div>
          <strong>{formatCurrency(row.discountPrice ?? row.price)}</strong>
          {row.discountPrice ? (
            <div className="muted small strike">{formatCurrency(row.price)}</div>
          ) : null}
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: row => (
        <span
          className={`status-badge ${
            row.stock <= 0
              ? 'status-badge--danger'
              : row.stock <= 5
                ? 'status-badge--warning'
                : 'status-badge--success'
          }`}>
          {row.stock}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Visibility',
      render: row => (
        <StatusBadge value={row.available ? 'OPEN_STORE' : 'CLOSED'} />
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
            onClick={() => handleToggleAvailable(row)}
            className="btn btn--outline btn--sm">
            {row.available ? 'Disable' : 'Enable'}
          </button>
          <button
            type="button"
            disabled={busyId === row.id}
            onClick={() => handleDeleteProduct(row)}
            className="btn-icon btn-icon--danger"
            title="Delete Product">
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Master Product Catalog"
      subtitle="All SKUs across every kirana store with low-stock, stockout, and discount filters"
      onRefresh={loadProducts}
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
          placeholder="Search product or store name...">
          <div className="pill-group">
            {PRODUCT_FILTERS.map(item => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`pill-btn${filter === item.value ? ' pill-btn--active' : ''}`}>
                {item.label}
              </button>
            ))}
          </div>
        </SearchFilterBar>

        <DataTable
          columns={columns}
          rows={products}
          rowKey={r => r.id}
          isLoading={isLoading}
          loadingMessage="Loading product catalog..."
        />
      </div>
    </AdminLayout>
  );
};
