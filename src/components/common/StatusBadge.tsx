import React from 'react';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent';

const TONE_MAP: Record<string, BadgeTone> = {
  DELIVERED: 'success',
  SUCCESS: 'success',
  PAID: 'success',
  OPEN_STORE: 'success',
  VERIFIED: 'success',
  RESOLVED: 'success',
  COMPLETED: 'success',
  UNVERIFIED: 'warning',
  ACTIVE: 'info',
  REQUESTED: 'warning',
  CLOSED: 'neutral',
  IN_REVIEW: 'info',
  IN_TRANSIT: 'info',
  PICKED_UP: 'info',
  ACCEPTED: 'info',
  CONFIRMED: 'info',
  PACKED: 'accent',
  READY_FOR_PICKUP: 'accent',
  PLACED: 'warning',
  PENDING: 'warning',
  OPEN: 'warning',
  MEDIUM: 'warning',
  LOW: 'neutral',
  HIGH: 'danger',
  URGENT: 'danger',
  CANCELLED: 'danger',
  FAILURE: 'danger',
  REJECTED: 'danger',
  REFUNDED: 'danger',
  ADMIN: 'accent',
  STORE_MANAGER: 'info',
  DELIVERY_PARTNER: 'success',
  USER: 'neutral',
};

interface Props {
  value: string;
  tone?: BadgeTone;
}

export const StatusBadge: React.FC<Props> = ({ value, tone }) => {
  const resolvedTone = tone || TONE_MAP[value.toUpperCase()] || 'neutral';
  return (
    <span className={`status-badge status-badge--${resolvedTone}`}>
      {value.replace(/_/g, ' ')}
    </span>
  );
};
