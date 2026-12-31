import React from 'react';

interface BarEntry {
  label: string;
  value: number;
  hint?: string;
}

interface Props {
  title: string;
  subtitle?: string;
  entries: BarEntry[];
  tone?: 'accent' | 'success' | 'warning';
}

export const DistributionBars: React.FC<Props> = ({
  title,
  subtitle,
  entries,
  tone = 'accent',
}) => {
  const maxVal = Math.max(1, ...entries.map(e => e.value));

  return (
    <div className="panel">
      <div className="panel__header">
        <div>
          <h3>{title}</h3>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">No data available yet.</div>
      ) : (
        <div className="dist-list">
          {entries.map(item => (
            <div key={item.label} className="dist-row">
              <div className="dist-row__meta">
                <span>{item.label}</span>
                <strong>
                  {item.value}
                  {item.hint ? ` (${item.hint})` : ''}
                </strong>
              </div>
              <div className="dist-track">
                <div
                  className={`dist-fill dist-fill--${tone}`}
                  style={{ width: `${Math.round((item.value / maxVal) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
