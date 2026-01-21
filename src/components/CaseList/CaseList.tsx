/**
 * Main case list component that composes header, rows, and states.
 * Uses hooks from WP01 for data fetching and sorting.
 */

import React, { useState } from 'react';
import { CaseListHeader, COLUMNS } from './CaseListHeader';
import { CaseListRow } from './CaseListRow';
import { EmptyState } from './EmptyState';
import { useCases } from '../../hooks/useCases';
import { useSorting, DEFAULT_SORT } from '../../hooks/useSorting';
import { toCaseListItem } from '../../utils/caseTransform';
import { CaseListItem, SortableColumn, StatusFilterValue } from '../../types/caseDisplay';

// Type assertion for useSorting compatibility
type SortableCaseListItem = CaseListItem & Record<string, unknown>;

interface CaseListProps {
  /** Callback when a case is selected */
  onCaseSelect?: (caseId: string) => void;
  /** Filter cases by claim status */
  filter: StatusFilterValue;
  /** Handler for claiming a case */
  onClaim?: (id: string) => void;
}

/**
 * Loading state indicator
 */
function LoadingState() {
  return (
    <div role="status" aria-live="polite" style={{ textAlign: 'center', padding: '48px' }}>
      <p>Loading cases...</p>
    </div>
  );
}

/**
 * Error state with message
 */
function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" style={{ textAlign: 'center', padding: '48px', color: '#d32f2f' }}>
      <p>Error loading cases: {message}</p>
    </div>
  );
}

/**
 * Get human-readable label for a sort column.
 */
function getColumnLabel(column: SortableColumn): string {
  const col = COLUMNS.find((c) => c.key === column);
  return col?.label ?? column;
}

/**
 * Main case list component.
 * Fetches cases, applies sorting, and renders the table.
 *
 * States handled:
 * - Loading: Shows loading indicator
 * - Error: Shows error message
 * - Empty: Shows empty state message
 * - Data: Renders sorted case table with toolbar
 */
export function CaseList({ onCaseSelect, filter, onClaim }: CaseListProps) {
  const { cases, loading, error } = useCases();
  const [resetHovered, setResetHovered] = useState(false);

  // Transform raw cases to display format
  const displayItems = cases.map(toCaseListItem) as SortableCaseListItem[];

  // Apply status filter (FR-004, FR-005)
  const filteredItems = displayItems.filter((item) => {
    if (filter === 'all') return true;
    return item.claimStatus === filter;
  });

  // Apply sorting (default: arrival time asc, risk score desc)
  const { sortedData, sortConfig, setSortColumn, resetSort } = useSorting(filteredItems);

  // Cast back to CaseListItem for component usage
  const sortedCases = sortedData as CaseListItem[];

  // Check if current sort differs from default
  const isDefaultSort =
    sortConfig.column === DEFAULT_SORT.column &&
    sortConfig.direction === DEFAULT_SORT.direction &&
    sortConfig.secondary?.column === DEFAULT_SORT.secondary?.column &&
    sortConfig.secondary?.direction === DEFAULT_SORT.secondary?.direction;

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error.message} />;
  }

  if (sortedCases.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      {/* Toolbar with case count and reset button */}
      <div style={toolbarStyle}>
        <span style={{ color: '#666', fontSize: '14px' }}>
          {sortedCases.length} active case{sortedCases.length !== 1 ? 's' : ''}
          {filter !== 'all' && ` (${filter})`}
        </span>
        {!isDefaultSort && (
          <button
            onClick={resetSort}
            onMouseEnter={() => setResetHovered(true)}
            onMouseLeave={() => setResetHovered(false)}
            style={{
              ...resetButtonStyle,
              backgroundColor: resetHovered ? '#f5f5f5' : 'transparent',
            }}
            aria-label="Reset sort to default order"
          >
            ↺ Reset Sort
          </button>
        )}
      </div>

      {/* Screen reader announcement for sort changes */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{ position: 'absolute', left: '-9999px' }}
      >
        Sorted by {getColumnLabel(sortConfig.column)},{' '}
        {sortConfig.direction === 'asc' ? 'ascending' : 'descending'}
      </div>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          tableLayout: 'fixed',
        }}
        role="grid"
        aria-label="Active targeting cases"
      >
        <CaseListHeader sortConfig={sortConfig} onSortChange={setSortColumn} />
        <tbody>
          {sortedCases.map((item) => (
            <CaseListRow key={item.id} caseItem={item} onClick={onCaseSelect} onClaim={onClaim} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

const toolbarStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '12px',
  padding: '8px 0',
};

const resetButtonStyle: React.CSSProperties = {
  padding: '6px 12px',
  backgroundColor: 'transparent',
  border: '1px solid #ccc',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '14px',
  color: '#666',
};
