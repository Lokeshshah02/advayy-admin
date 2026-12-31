import React from 'react';

interface Props {
  tone: 'error' | 'success' | 'info';
  message: string;
  onDismiss?: () => void;
}

export const FeedbackBanner: React.FC<Props> = ({
  tone,
  message,
  onDismiss,
}) => (
  <div className={`feedback-banner feedback-banner--${tone}`} role="status">
    <span>{message}</span>
    {onDismiss && (
      <button type="button" onClick={onDismiss} className="btn-link">
        Dismiss
      </button>
    )}
  </div>
);
