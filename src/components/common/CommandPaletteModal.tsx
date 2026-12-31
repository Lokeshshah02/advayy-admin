import React, { useEffect, useMemo, useState } from 'react';
import { Command, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface CommandItem {
  to: string;
  label: string;
  keywords?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
}

export const CommandPaletteModal: React.FC<Props> = ({
  isOpen,
  onClose,
  items,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items;
    }
    return items.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        item.to.toLowerCase().includes(q) ||
        item.keywords?.toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={onClose}>
      <div className="palette-card" onClick={e => e.stopPropagation()}>
        <div className="palette-head">
          <div className="palette-search">
            <Command size={16} className="muted" />
            <Search size={15} className="muted" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Jump to page (orders, stores, coupons, audit, complaints...)"
              className="palette-input"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-icon"
            aria-label="Close quick jump">
            <X size={16} />
          </button>
        </div>

        <div className="palette-list">
          {filtered.length === 0 ? (
            <div className="empty-state">No matching command.</div>
          ) : (
            filtered.map(item => (
              <button
                key={item.to}
                type="button"
                className="palette-item"
                onClick={() => {
                  navigate(item.to);
                  onClose();
                }}>
                <span>{item.label}</span>
                <span className="muted small">{item.to}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
