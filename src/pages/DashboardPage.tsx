import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  IndianRupee,
  Megaphone,
  Package,
  Store,
  UserMinus,
  Users,
  XCircle,
} from 'lucide-react';
import { DistributionBars } from '../components/charts/DistributionBars';
import { OrderOutcomeDonut } from '../components/charts/OrderOutcomeDonut';
import { OrderTrendChart } from '../components/charts/OrderTrendChart';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { AdminService } from '../services/adminService';
import type { AdminDashboardMetrics } from '../types';
import { formatCurrency, formatPercent } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const { token } = useAuth();
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await AdminService.getDashboardMetrics(token);
      setMetrics(data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to fetch platform metrics.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  return (
    <AdminLayout
      title="Platform Metrics & Dashboard"
      subtitle="Live telemetry across orders, users, stores, inventory, fleet, and complaints"
      onRefresh={loadMetrics}
      isRefreshing={isLoading}>
      {error && <FeedbackBanner tone="error" message={error} />}

      {isLoading && !metrics ? (
        <div className="empty-state">Loading Advayy Command analytics...</div>
      ) : metrics ? (
        <div className="dashboard-stack">
          <section className="kpi-grid">
            <StatCard
              label="Completed Revenue"
              value={formatCurrency(metrics.completedRevenue)}
              sublabel={`Gross GMV ${formatCurrency(metrics.grossGmv)} • AOV ${formatCurrency(metrics.averageOrderValue)}`}
              tone="accent"
              icon={<IndianRupee size={18} />}
            />
            <StatCard
              label="Successful Orders"
              value={metrics.completedOrders}
              sublabel={`${formatPercent(metrics.completionRatePercent)} completion rate • ${metrics.selfPickupOrders} pickup`}
              tone="success"
              icon={<CheckCircle2 size={18} />}
            />
            <StatCard
              label="Order Failures"
              value={metrics.failedOrders}
              sublabel={`${formatPercent(metrics.failureRatePercent)} rate • ${formatCurrency(metrics.failedOrderValue)} lost GMV`}
              tone="danger"
              icon={<XCircle size={18} />}
            />
            <StatCard
              label="Current Pending"
              value={metrics.pendingOrders}
              sublabel={`Total ${metrics.totalOrders} orders • Delivery fees ${formatCurrency(metrics.totalDeliveryFees)}`}
              tone="warning"
              icon={<Clock size={18} />}
            />
            <StatCard
              label="Active Users"
              value={metrics.totalUsers}
              sublabel={`${metrics.customerCount} buyers • ${metrics.storeManagerCount} managers • ${metrics.deliveryPartnerCount} riders`}
              icon={<Users size={18} />}
            />
            <StatCard
              label="Deleted Profiles"
              value={metrics.deletedProfilesCount}
              sublabel="Archived self-deletes & admin removals"
              tone={metrics.deletedProfilesCount > 0 ? 'warning' : 'default'}
              icon={<UserMinus size={18} />}
            />
            <StatCard
              label="Stores Online"
              value={`${metrics.openStores} / ${metrics.totalStores}`}
              sublabel={`${metrics.pausedStores} currently on break pause`}
              icon={<Store size={18} />}
            />
            <StatCard
              label="Catalog & Low Stock"
              value={metrics.totalProducts}
              sublabel={`${metrics.lowStockProducts} low stock • ${metrics.outOfStockProducts} out of stock`}
              tone={metrics.outOfStockProducts > 0 ? 'warning' : 'default'}
              icon={<Package size={18} />}
            />
            <StatCard
              label="Hourly Shifts (₹200/hr)"
              value={formatCurrency(metrics.riderBookingRevenue ?? 0)}
              sublabel={`${metrics.totalBookedRiderHours ?? 0} hrs booked • ${metrics.activeRiderBookings ?? 0} active • ~${metrics.averageOrdersPerBookedHour ?? 0} orders/hr`}
              tone="accent"
              icon={<Clock size={18} />}
            />
            <StatCard
              label="Open Complaints"
              value={metrics.openComplaints + metrics.inReviewComplaints}
              sublabel={`${metrics.openComplaints} open • ${metrics.inReviewComplaints} reviewing • ${metrics.resolvedComplaints} resolved`}
              tone={metrics.openComplaints > 0 ? 'danger' : 'success'}
              icon={<Megaphone size={18} />}
            />
            <DistributionBars
              title="Hourly Shift Packages"
              subtitle="1h vs 2h vs 3h+ bulk delivery bookings"
              tone="accent"
              entries={Object.entries(metrics.bookingDurationBreakdown ?? {}).map(([label, value]) => ({
                label,
                value,
              }))}
            />
          </section>

          <section className="grid-2">
            <OrderTrendChart points={metrics.dailyTrend} />
            <OrderOutcomeDonut
              completed={metrics.completedOrders}
              pending={metrics.pendingOrders}
              failed={metrics.failedOrders}
            />
            <DistributionBars
              title="Hourly Shift Packages"
              subtitle="1h vs 2h vs 3h+ bulk delivery bookings"
              tone="accent"
              entries={Object.entries(metrics.bookingDurationBreakdown ?? {}).map(([label, value]) => ({
                label,
                value,
              }))}
            />
          </section>

          <section className="grid-3">
            <DistributionBars
              title="Order Status Pipeline"
              subtitle="Live distribution across fulfillment states"
              entries={Object.entries(metrics.ordersByStatus).map(([label, value]) => ({
                label: label.replace(/_/g, ' '),
                value,
              }))}
            />
            <DistributionBars
              title="Payment Mix"
              subtitle="COD vs UPI vs Card checkouts"
              tone="success"
              entries={Object.entries(metrics.paymentMethodBreakdown).map(([label, value]) => ({
                label,
                value,
              }))}
            />
            <DistributionBars
              title="Category Inventory Health"
              subtitle="SKUs & stockouts per category"
              tone="warning"
              entries={metrics.categoryInsights.map(c => ({
                label: c.categoryName,
                value: c.productCount,
                hint: `${c.outOfStockCount} out`,
              }))}
            />
            <DistributionBars
              title="Hourly Shift Packages"
              subtitle="1h vs 2h vs 3h+ bulk delivery bookings"
              tone="accent"
              entries={Object.entries(metrics.bookingDurationBreakdown ?? {}).map(([label, value]) => ({
                label,
                value,
              }))}
            />
          </section>

          <section className="grid-2">
            <div className="panel">
              <div className="panel__header">
                <div>
                  <h3>Top Performing Stores</h3>
                  <p className="muted">Ranked by delivered GMV across all clusters</p>
                </div>
              </div>
              {metrics.topStores.length === 0 ? (
                <div className="empty-state">No stores registered yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Store</th>
                        <th>City</th>
                        <th>Status</th>
                        <th className="text-right">Orders</th>
                        <th className="text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.topStores.map(store => (
                        <tr key={store.storeId}>
                          <td>
                            <strong>{store.name}</strong>
                            <div className="muted small">
                              {store.productCount} SKUs • ★ {store.rating ?? '—'}
                            </div>
                          </td>
                          <td>{store.city || '—'}</td>
                          <td>
                            <StatusBadge
                              value={store.open ? 'OPEN_STORE' : 'CLOSED'}
                            />
                          </td>
                          <td className="text-right">{store.totalOrders}</td>
                          <td className="text-right">
                            <strong>{formatCurrency(store.revenue)}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="panel">
              <div className="panel__header">
                <div>
                  <h3>Low &amp; Out-of-Stock Alerts</h3>
                  <p className="muted">Products with 5 or fewer units left</p>
                </div>
                <AlertTriangle size={18} className="text-warning" />
              </div>
              {metrics.lowStockAlerts.length === 0 ? (
                <div className="empty-state">All catalog inventory levels look healthy.</div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Store</th>
                        <th className="text-right">Price</th>
                        <th className="text-right">Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.lowStockAlerts.map(item => (
                        <tr key={item.productId}>
                          <td><strong>{item.name}</strong></td>
                          <td className="muted">{item.storeName}</td>
                          <td className="text-right">{formatCurrency(item.price)}</td>
                          <td className="text-right">
                            <span
                              className={`status-badge ${
                                item.stock <= 0
                                  ? 'status-badge--danger'
                                  : 'status-badge--warning'
                              }`}>
                              {item.stock} left
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <DistributionBars
              title="Hourly Shift Packages"
              subtitle="1h vs 2h vs 3h+ bulk delivery bookings"
              tone="accent"
              entries={Object.entries(metrics.bookingDurationBreakdown ?? {}).map(([label, value]) => ({
                label,
                value,
              }))}
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h3>Delivery Fleet Performance</h3>
                <p className="muted">
                  {metrics.completedDeliveries} / {metrics.totalDeliveries} trips delivered •{' '}
                  {metrics.rejectedDeliveries} rejected
                </p>
              </div>
            </div>
            {metrics.driverPerformance.length === 0 ? (
              <div className="empty-state">No delivery assignments recorded yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Partner</th>
                      <th className="text-right">Completed</th>
                      <th className="text-right">Active</th>
                      <th className="text-right">Rejected</th>
                      <th className="text-right">Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.driverPerformance.map(driver => (
                      <tr key={driver.driverId}>
                        <td><strong>{driver.driverName}</strong></td>
                        <td className="text-right">{driver.completedDeliveries}</td>
                        <td className="text-right">{driver.activeDeliveries}</td>
                        <td className="text-right">{driver.rejectedDeliveries}</td>
                        <td className="text-right">
                          <strong>{formatCurrency(driver.totalEarnings)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <DistributionBars
              title="Hourly Shift Packages"
              subtitle="1h vs 2h vs 3h+ bulk delivery bookings"
              tone="accent"
              entries={Object.entries(metrics.bookingDurationBreakdown ?? {}).map(([label, value]) => ({
                label,
                value,
              }))}
            />
          </section>
        </div>
      ) : null}
    </AdminLayout>
  );
};
