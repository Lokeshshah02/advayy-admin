import React from 'react';
import { Loader2 } from 'lucide-react';

interface InlineLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export const InlineLoader: React.FC<InlineLoaderProps> = ({
  label = 'Loading...',
  fullScreen = false,
}) => (
  <div
    className={fullScreen ? 'page-loader page-loader--fullscreen' : 'page-loader'}
    role="status"
    aria-live="polite">
    <Loader2 size={22} className="spin loader-spinner" />
    <span>{label}</span>
  </div>
);

interface SyncBarProps {
  label?: string;
}

export const SyncProgressBar: React.FC<SyncBarProps> = ({ label }) => (
  <div className="sync-bar" role="status" aria-live="polite">
    <div className="sync-bar__track">
      <div className="sync-bar__indicator" />
    </div>
    {label && <span className="sync-bar__label">{label}</span>}
  </div>
);

interface TableSkeletonProps {
  columns: number;
  rows?: number;
  message?: string;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  columns,
  rows = 5,
  message = 'Loading records...',
}) => (
  <div className="skeleton-wrap" role="status" aria-live="polite" aria-busy="true">
    <div className="skeleton-header-note">
      <Loader2 size={15} className="spin loader-spinner" />
      <span>{message}</span>
    </div>
    <div className="table-wrap">
      <table className="data-table" aria-hidden="true">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, idx) => (
              <th key={idx}>
                <div className="skeleton skeleton-line skeleton-line--sm" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <tr key={rowIdx}>
              {Array.from({ length: columns }).map((__, colIdx) => (
                <td key={colIdx}>
                  <div
                    className={`skeleton skeleton-line ${
                      colIdx === 0 ? 'skeleton-line--lg' : 'skeleton-line--md'
                    }`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

interface CardsSkeletonProps {
  count?: number;
  message?: string;
}

export const CardsSkeleton: React.FC<CardsSkeletonProps> = ({
  count = 4,
  message = 'Loading items...',
}) => (
  <div className="skeleton-wrap" role="status" aria-live="polite" aria-busy="true">
    <div className="skeleton-header-note">
      <Loader2 size={15} className="spin loader-spinner" />
      <span>{message}</span>
    </div>
    <div className="ticket-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="ticket-card">
          <div className="skeleton skeleton-line skeleton-line--sm" />
          <div className="skeleton skeleton-line skeleton-line--lg" />
          <div className="skeleton skeleton-line skeleton-line--md" />
          <div className="skeleton skeleton-line skeleton-line--lg" />
        </div>
      ))}
    </div>
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div
    className="dashboard-stack"
    role="status"
    aria-live="polite"
    aria-busy="true">
    <div className="skeleton-header-note">
      <Loader2 size={16} className="spin loader-spinner" />
      <span>Loading Advayy Command analytics...</span>
    </div>
    <section className="kpi-grid" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="stat-card">
          <div className="skeleton skeleton-line skeleton-line--sm" />
          <div className="skeleton skeleton-value" />
          <div className="skeleton skeleton-line skeleton-line--lg" />
        </div>
      ))}
    </section>
    <section className="grid-2" aria-hidden="true">
      <div className="panel skeleton-panel">
        <div className="skeleton skeleton-line skeleton-line--md" />
        <div className="skeleton skeleton-chart" />
      </div>
      <div className="panel skeleton-panel">
        <div className="skeleton skeleton-line skeleton-line--md" />
        <div className="skeleton skeleton-chart" />
      </div>
    </section>
  </div>
);
