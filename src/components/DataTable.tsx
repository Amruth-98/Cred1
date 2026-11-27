import React from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyTitle = 'No matching records',
  emptyMessage = 'There are currently no items to display.',
  emptyAction,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[12px] border border-[#26336B]/70 bg-[#0B1433]/60 px-6 py-10 text-center">
        <p className="font-sora text-[14px] font-medium text-white">
          {emptyTitle}
        </p>
        <p className="mt-1 max-w-md text-[13px] text-[#A9B4D6]">
          {emptyMessage}
        </p>
        {emptyAction ? <div className="mt-4">{emptyAction}</div> : null}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[#26336B] text-[11px] font-semibold uppercase tracking-wider text-[#A9B4D6]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-2.5 px-3 whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                } ${col.className || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#26336B]/60">
          {data.map((row) => (
            <tr
              key={rowKey(row)}
              className="transition-colors hover:bg-[#1B2552]/45"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 px-3 text-[#C7D0EA] ${
                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                  } ${col.className || ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
