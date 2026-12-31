import React from 'react';
import { Search } from 'lucide-react';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}

export const SearchFilterBar: React.FC<Props> = ({
  search,
  onSearchChange,
  placeholder = 'Search...',
  children,
}) => (
  <div className="filter-bar">
    <div className="search-input-wrap">
      <Search size={16} className="search-input-icon" />
      <input
        type="search"
        value={search}
        onChange={e => onSearchChange(e.target.value)}
        placeholder={placeholder}
        className="input search-input"
      />
    </div>
    {children && <div className="filter-controls">{children}</div>}
  </div>
);
