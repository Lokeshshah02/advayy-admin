import React from 'react';

interface Props {
  label: string;
  value: string | number;
  sublabel?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'accent';
  icon?: React.ReactNode;
}

export const StatCard: React.FC<Props> = ({
  label,
  value,
  sublabel,
  tone = 'default',
  icon,
}) => (
  <div className={`stat-card stat-card--${tone}`}>
    <div className="stat-card__top">
      <span className="stat-card__label">{label}</span>
      {icon && <span className="stat-card__icon">{icon}</span>}
    </div>
    <div className="stat-card__value">{value}</div>
    {sublabel && <div className="stat-card__sublabel">{sublabel}</div>}
  </div>
);
