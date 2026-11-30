import React from 'react';
import { WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
  mobileHide?: boolean;
}

interface ResponsiveTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyState?: React.ReactNode;
}

export function ResponsiveTable<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  emptyState,
}: ResponsiveTableProps<T>) {
  const { isMobile, isTablet } = useBreakpoint();

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  // Mobile: Stacked sketch cards with label-value pairs
  if (isMobile) {
    return (
      <div className="flex flex-col gap-3">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            onClick={() => onRowClick?.(row)}
            className={`p-4 bg-white border-2 border-[#2d2d2d] flex flex-col gap-2.5 ${
              onRowClick ? 'cursor-pointer sketch-pressable' : ''
            }`}
            style={{
              borderRadius: WOBBLY.wobblyMd,
              boxShadow: '3px 3px 0px 0px #2d2d2d',
            }}
          >
            {columns
              .filter((c) => !c.mobileHide)
              .map((col, idx) => (
                <div
                  key={col.key}
                  className={`flex items-start justify-between gap-3 ${
                    idx > 0 ? 'pt-2 border-t border-dashed border-[#2d2d2d]/25' : ''
                  }`}
                >
                  <span className="text-sm text-[#2d2d2d]/70 shrink-0">{col.header}</span>
                  <div className="text-right text-base text-[#2d2d2d] font-normal min-w-0">
                    {col.render(row)}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    );
  }

  // Tablet (scrollable with sticky first column) & Desktop (full table)
  return (
    <div
      className="w-full overflow-x-auto bg-white border-2 border-[#2d2d2d] sketch-scroll"
      style={{
        borderRadius: WOBBLY.wobblyMd,
        boxShadow: '4px 4px 0px 0px #2d2d2d',
      }}
    >
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-[#2d2d2d] bg-[#FFFEF3]">
            {columns.map((col, idx) => (
              <th
                key={col.key}
                className={`py-3 px-4 font-heading text-base whitespace-nowrap ${
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                } ${
                  isTablet && idx === 0
                    ? 'sticky left-0 z-10 bg-[#FFFEF3] border-r-2 border-dashed border-[#2d2d2d]'
                    : ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-dashed border-[#2d2d2d]/30 last:border-b-0 ${
                onRowClick ? 'cursor-pointer hover:bg-[#FFFEF3]' : ''
              }`}
            >
              {columns.map((col, idx) => (
                <td
                  key={col.key}
                  className={`py-3 px-4 text-base align-middle tabular-nums ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  } ${
                    isTablet && idx === 0
                      ? 'sticky left-0 z-10 bg-white border-r-2 border-dashed border-[#2d2d2d]'
                      : ''
                  }`}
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
