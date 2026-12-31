import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface Props {
  compact?: boolean;
}

export const ThemeToggle: React.FC<Props> = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Light Mode' : 'Dark Mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={compact ? 'btn-icon' : 'btn btn--outline'}
      aria-label={`Switch to ${label}`}
      title={`Switch to ${label}`}>
      {isDark ? <Sun size={15} /> : <Moon size={15} />}
      {!compact && <span>{label}</span>}
    </button>
  );
};
