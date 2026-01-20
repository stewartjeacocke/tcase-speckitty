/**
 * Table header component for the case list.
 * Renders sortable column headers with visual indicators.
 */

import React, { useState } from 'react';
import { SortableColumn, SortConfig } from '../../types/caseDisplay';

interface CaseListHeaderProps {
  /** Current sort configuration for showing indicators */
  sortConfig?: SortConfig;
  /** Callback when a column header is clicked for sorting */
  onSortChange?: (column: SortableColumn) => void;
}

/**
 * Column definitions with fixed widths to prevent horizontal scroll.
 * Widths sum to 100% for table-layout: fixed.
 */
export const COLUMNS: { key: SortableColumn; label: string; width: string }[] = [
  { key: 'name', label: 'Name', width: '20%' },
  { key: 'nationality', label: 'Nationality', width: '12%' },
  { key: 'riskScore', label: 'Risk Score', width: '12%' },
  { key: 'arrivalDateTime', label: 'Arrival', width: '18%' },
  { key: 'departurePort', label: 'From', width: '19%' },
  { key: 'arrivalPort', label: 'To', width: '19%' },
];

/**
 * Get the ARIA sort direction for a column.
 */
function getSortDirection(
  column: SortableColumn,
  sortConfig?: SortConfig
): 'ascending' | 'descending' | 'none' {
  if (!sortConfig || sortConfig.column !== column) return 'none';
  return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
}

/**
 * Sort indicator component showing current sort state.
 * Shows muted ↕ for inactive sortable columns, ↑/↓ for active column.
 */
function SortIndicator({ column, sortConfig }: { column: SortableColumn; sortConfig?: SortConfig }) {
  const isActive = sortConfig?.column === column;
  const direction = sortConfig?.direction;

  if (!isActive) {
    return (
      <span
        aria-hidden="true"
        style={{
          marginLeft: '4px',
          opacity: 0.3,
          fontSize: '12px',
        }}
      >
        ↕
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{
        marginLeft: '4px',
        fontSize: '12px',
        fontWeight: 700,
      }}
    >
      {direction === 'asc' ? '↑' : '↓'}
    </span>
  );
}

/**
 * Renders the table header row with sortable column headers.
 */
export function CaseListHeader({ sortConfig, onSortChange }: CaseListHeaderProps) {
  const [hoveredColumn, setHoveredColumn] = useState<SortableColumn | null>(null);

  return (
    <thead>
      <tr style={{ backgroundColor: '#f5f5f5' }}>
        {COLUMNS.map((col) => (
          <th
            key={col.key}
            scope="col"
            style={{
              width: col.width,
              padding: '12px 8px',
              textAlign: 'left',
              fontWeight: 600,
              borderBottom: '2px solid #ddd',
              cursor: 'pointer',
              userSelect: 'none',
              transition: 'background-color 0.15s ease',
              backgroundColor: hoveredColumn === col.key ? '#eee' : '#f5f5f5',
            }}
            onClick={() => onSortChange?.(col.key)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSortChange?.(col.key);
              }
            }}
            onMouseEnter={() => setHoveredColumn(col.key)}
            onMouseLeave={() => setHoveredColumn(null)}
            tabIndex={0}
            role="columnheader"
            aria-sort={getSortDirection(col.key, sortConfig)}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
              {col.label}
              <SortIndicator column={col.key} sortConfig={sortConfig} />
            </span>
          </th>
        ))}
      </tr>
    </thead>
  );
}
