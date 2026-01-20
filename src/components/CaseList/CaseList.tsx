/**
 * Main case list component that composes header, rows, and states.
 * Uses hooks from WP01 for data fetching and sorting.
 */

import React from 'react';
import { CaseListHeader } from './CaseListHeader';
import { CaseListRow } from './CaseListRow';
import { EmptyState } from './EmptyState';
import { useCases } from '../../hooks/useCases';
import { useSorting } from '../../hooks/useSorting';
import { toCaseListItem } from '../../utils/caseTransform';
import { CaseListItem } from '../../types/caseDisplay';

// Type assertion for useSorting compatibility
type SortableCaseListItem = CaseListItem & Record<string, unknown>;

interface CaseListProps {
  /** Callback when a case is selected */
  onCaseSelect?: (caseId: string) => void;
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
 * Main case list component.
 * Fetches cases, applies sorting, and renders the table.
 *
 * States handled:
 * - Loading: Shows loading indicator
 * - Error: Shows error message
 * - Empty: Shows empty state message
 * - Data: Renders sorted case table
 */
export function CaseList({ onCaseSelect }: CaseListProps) {
  const { cases, loading, error } = useCases();

  // Transform raw cases to display format
  const displayItems = cases.map(toCaseListItem) as SortableCaseListItem[];

  // Apply sorting (default: arrival time asc, risk score desc)
  const { sortedData, sortConfig, setSortColumn } = useSorting(displayItems);

  // Cast back to CaseListItem for component usage
  const sortedCases = sortedData as CaseListItem[];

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
          <CaseListRow key={item.id} caseItem={item} onClick={onCaseSelect} />
        ))}
      </tbody>
    </table>
  );
}
