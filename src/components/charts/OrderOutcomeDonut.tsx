import React from 'react';
import { formatPercent } from '../../utils/formatters';

interface Props {
  completed: number;
  pending: number;
  failed: number;
}

export const OrderOutcomeDonut: React.FC<Props> = ({
  completed,
  pending,
  failed,
}) => {
  const total = Math.max(1, completed + pending + failed);
  const completedDeg = (completed / total) * 360;
  const pendingDeg = (pending / total) * 360;

  const gradient = `conic-gradient(
    #22c55e 0deg ${completedDeg}deg,
    #f59e0b ${completedDeg}deg ${completedDeg + pendingDeg}deg,
    #ff4a5a ${completedDeg + pendingDeg}deg 360deg
  )`;

  return (
    <div className="panel">
      <div className="panel__header">
        <div>
          <h3>Order Outcome Health</h3>
          <p className="muted">Delivered vs active pending vs failures/cancellations</p>
        </div>
      </div>

      <div className="donut-layout">
        <div className="donut-ring" style={{ background: completed + pending + failed === 0 ? 'var(--donut-empty)' : gradient }}>
          <div className="donut-hole">
            <strong>{completed + pending + failed}</strong>
            <span>Total</span>
          </div>
        </div>

        <div className="donut-legend">
          <div className="donut-row">
            <span className="legend-dot legend-dot--success">Success (Delivered)</span>
            <strong>
              {completed} ({formatPercent((completed / total) * 100)})
            </strong>
          </div>
          <div className="donut-row">
            <span className="legend-dot legend-dot--warning">Pending (In-Flight)</span>
            <strong>
              {pending} ({formatPercent((pending / total) * 100)})
            </strong>
          </div>
          <div className="donut-row">
            <span className="legend-dot legend-dot--danger">Failures (Cancelled)</span>
            <strong>
              {failed} ({formatPercent((failed / total) * 100)})
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};
