export function formatCurrency(amount?: number | null): string {
  const safe = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) {
    return '—';
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortId(id?: string | null): string {
  if (!id) {
    return '—';
  }
  return id.length > 8 ? `#${id.slice(-6).toUpperCase()}` : id;
}

export function formatPercent(value?: number | null): string {
  const safe = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(1)}%`;
}
