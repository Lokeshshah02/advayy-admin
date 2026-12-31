import React from 'react';
import { SyncProgressBar, TableSkeleton } from './Loader';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface Props<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  emptyMessage?: string;
  isLoading?: boolean;
  loadingMessage?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = 'No records match the selected filters.',
  isLoading = false,
  loadingMessage = 'Loading records...',
}: Props<T>) {
  if (isLoading && rows.length === 0) {
    return (
      <TableSkeleton
        columns={columns.length}
        rows={5}
        message={loadingMessage}
      />
    );
  }

  if (rows.length === 0) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return (
    <div>
      {isLoading && <SyncProgressBar label="Refreshing table..." />}
      <div className={`table-wrap${isLoading ? ' table-wrap--dimmed' : ''}`}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={col.align === 'right' ? 'text-right' : undefined}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={rowKey(row, index)}>
                {columns.map(col => (
                  <td
                    key={col.key}
                    className={col.align === 'right' ? 'text-right' : undefined}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
