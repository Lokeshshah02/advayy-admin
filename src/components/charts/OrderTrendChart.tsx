import React from 'react';
import type { DailyMetricPoint } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface Props {
  points: DailyMetricPoint[];
}

export const OrderTrendChart: React.FC<Props> = ({ points }) => {
  const maxOrders = Math.max(1, ...points.map(p => p.orders));

  return (
    <div className="panel">
      <div className="panel__header">
        <div>
          <h3>14-Day Order &amp; Revenue Pulse</h3>
          <p className="muted">Daily completed, pending, and failed order volume</p>
        </div>
        <div className="legend-row">
          <span className="legend-dot legend-dot--success">Completed</span>
          <span className="legend-dot legend-dot--accent">Active/Other</span>
          <span className="legend-dot legend-dot--danger">Failed</span>
        </div>
      </div>

      <div className="trend-chart">
        {points.map(point => {
          const totalHeight = Math.max(6, Math.round((point.orders / maxOrders) * 140));
          const completedRatio = point.orders ? point.completedOrders / point.orders : 0;
          const failedRatio = point.orders ? point.failedOrders / point.orders : 0;
          const completedH = Math.round(totalHeight * completedRatio);
          const failedH = Math.round(totalHeight * failedRatio);
          const pendingH = Math.max(0, totalHeight - completedH - failedH);

          return (
            <div
              key={point.date}
              className="trend-bar-col"
              title={`${point.date}: ${point.orders} orders (${point.completedOrders} success, ${point.failedOrders} failed), Rev ${formatCurrency(point.revenue)}`}>
              <div className="trend-bar-stack" style={{ height: '148px' }}>
                {point.orders > 0 && (
                  <>
                    {failedH > 0 && (
                      <div
                        className="trend-segment trend-segment--danger"
                        style={{ height: `${failedH}px` }}
                      />
                    )}
                    {pendingH > 0 && (
                      <div
                        className="trend-segment trend-segment--accent"
                        style={{ height: `${pendingH}px` }}
                      />
                    )}
                    {completedH > 0 && (
                      <div
                        className="trend-segment trend-segment--success"
                        style={{ height: `${completedH}px` }}
                      />
                    )}
                  </>
                )}
              </div>
              <span className="trend-label">{point.date.slice(5)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
