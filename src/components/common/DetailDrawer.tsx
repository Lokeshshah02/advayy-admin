import React from 'react';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const DetailDrawer: React.FC<Props> = ({
  isOpen,
  title,
  subtitle,
  onClose,
  children,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}>
      <aside className="drawer-panel" onClick={e => e.stopPropagation()}>
        <header className="drawer-header">
          <div>
            <h3>{title}</h3>
            {subtitle && <p className="muted small">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-icon"
            aria-label="Close drawer">
            <X size={16} />
          </button>
        </header>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  );
};
