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
 * Column definition interface with optional sortability.
 */
export interface ColumnDef {
  key: string;
  label: string;
  width: string;
  sortable: boolean;
  ariaLabel: string;
}

/**
 * Column definitions with fixed widths to prevent horizontal scroll.
 * Includes both sortable and non-sortable columns.
 */
export const COLUMNS: ColumnDef[] = [
  { key: 'name', label: 'Name', width: '14%', sortable: true, ariaLabel: 'Name' },
  { key: 'nationality', label: 'Nationality', width: '9%', sortable: true, ariaLabel: 'Nationality' },
  { key: 'riskScore', label: 'Risk Score', width: '9%', sortable: true, ariaLabel: 'Risk score' },
  { key: 'arrivalDateTime', label: 'Arrival', width: '14%', sortable: true, ariaLabel: 'Arrival date and time' },
  { key: 'claimStatus', label: 'Status', width: '9%', sortable: false, ariaLabel: 'Claim status' },
  { key: 'claimedByName', label: 'Claimed By', width: '11%', sortable: false, ariaLabel: 'Officer who claimed the case' },
  { key: 'departurePort', label: 'From', width: '12%', sortable: true, ariaLabel: 'Departure port' },
  { key: 'arrivalPort', label: 'To', width: '12%', sortable: true, ariaLabel: 'Arrival port' },
  { key: 'actions', label: 'Actions', width: '10%', sortable: false, ariaLabel: 'Actions for this case' },
];

/**
 * Get the ARIA sort direction for a column.
 */
function getSortDirection(
  column: string,
  sortConfig?: SortConfig
): 'ascending' | 'descending' | 'none' {
  if (!sortConfig || sortConfig.column !== column) return 'none';
  return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
}

/**
 * Sort indicator component showing current sort state.
 * Shows muted ↕ for inactive sortable columns, ↑/↓ for active column.
 */
function SortIndicator({ column, sortConfig }: { column: string; sortConfig?: SortConfig }) {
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
  const [hoveredColumn, setHoveredColumn] = useState<string | null>(null);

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
              cursor: col.sortable ? 'pointer' : 'default',
              userSelect: 'none',
              transition: 'background-color 0.15s ease',
              backgroundColor: hoveredColumn === col.key ? '#eee' : '#f5f5f5',
            }}
            onClick={() => col.sortable && onSortChange?.(col.key as SortableColumn)}
            onKeyDown={(e) => {
              if (col.sortable && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onSortChange?.(col.key as SortableColumn);
              }
            }}
            onMouseEnter={() => setHoveredColumn(col.key)}
            onMouseLeave={() => setHoveredColumn(null)}
            tabIndex={col.sortable ? 0 : -1}
            role="columnheader"
            aria-sort={getSortDirection(col.key, sortConfig)}
            aria-label={col.ariaLabel}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
              {col.label}
              {col.sortable && <SortIndicator column={col.key} sortConfig={sortConfig} />}
            </span>
          </th>
        ))}
      </tr>
    </thead>
  );
}
