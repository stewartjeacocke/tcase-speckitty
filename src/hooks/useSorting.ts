/**
 * React hook for sorting data with multi-level sort support.
 * Provides memoized sorting to prevent unnecessary re-calculations.
 */

import { useState, useMemo } from 'react';
import { SortConfig, SortableColumn } from '../types/caseDisplay';

/**
 * Default sort configuration: arrival time ascending, risk score descending.
 * Per spec FR-003: "sort by arrival time (soonest first) with risk score (highest first) as secondary"
 */
export const DEFAULT_SORT: SortConfig = {
  column: 'arrivalDateTime',
  direction: 'asc',
  secondary: {
    column: 'riskScore',
    direction: 'desc',
  },
};

/**
 * Result type for the useSorting hook
 */
export interface UseSortingResult<T> {
  /** Sorted array of data */
  sortedData: T[];
  /** Current sort configuration */
  sortConfig: SortConfig;
  /** Function to change the sort column (toggles direction if same column) */
  setSortColumn: (column: SortableColumn) => void;
  /** Function to reset to default sort */
  resetSort: () => void;
}

/**
 * Compare two values for sorting.
 * Handles null/undefined by placing them at the end.
 *
 * @param a - First value
 * @param b - Second value
 * @param direction - Sort direction
 * @returns Comparison result (-1, 0, or 1)
 */
function compareValues(a: unknown, b: unknown, direction: 'asc' | 'desc'): number {
  // Handle null/undefined - always sort to end
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;

  // Handle equal values
  if (a === b) return 0;

  // Compare values
  let comparison: number;
  if (typeof a === 'number' && typeof b === 'number') {
    comparison = a - b;
  } else {
    // Convert to strings for comparison
    comparison = String(a).localeCompare(String(b));
  }

  return direction === 'asc' ? comparison : -comparison;
}

/**
 * Hook for sorting data with support for multi-level sorting.
 * Uses useMemo to prevent unnecessary re-sorts.
 *
 * @param data - Array of data to sort
 * @param initialSort - Initial sort configuration (defaults to arrival time + risk score)
 * @returns Object containing sorted data, config, and sort control functions
 *
 * @example
 * ```tsx
 * function CaseList({ cases }: { cases: CaseListItem[] }) {
 *   const { sortedData, sortConfig, setSortColumn, resetSort } = useSorting(cases);
 *
 *   return (
 *     <table>
 *       <thead>
 *         <tr>
 *           <th onClick={() => setSortColumn('name')}>Name</th>
 *           <th onClick={() => setSortColumn('riskScore')}>Risk</th>
 *         </tr>
 *       </thead>
 *       <tbody>
 *         {sortedData.map(item => (
 *           <tr key={item.id}>
 *             <td>{item.name}</td>
 *             <td>{item.riskScore}</td>
 *           </tr>
 *         ))}
 *       </tbody>
 *     </table>
 *   );
 * }
 * ```
 */
export function useSorting<T extends Record<string, unknown>>(
  data: T[],
  initialSort: SortConfig = DEFAULT_SORT
): UseSortingResult<T> {
  const [sortConfig, setSortConfig] = useState<SortConfig>(initialSort);

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      // Primary sort
      const primaryResult = compareValues(
        a[sortConfig.column],
        b[sortConfig.column],
        sortConfig.direction
      );

      // Secondary sort if primary values are equal
      if (primaryResult === 0 && sortConfig.secondary) {
        return compareValues(
          a[sortConfig.secondary.column],
          b[sortConfig.secondary.column],
          sortConfig.secondary.direction
        );
      }

      return primaryResult;
    });
  }, [data, sortConfig]);

  const setSortColumn = (column: SortableColumn) => {
    setSortConfig((prev) => {
      if (prev.column === column) {
        // Toggle direction for same column
        return {
          column,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
          // Clear secondary sort when toggling
          secondary: undefined,
        };
      }
      // New column, default to ascending, no secondary
      return { column, direction: 'asc' };
    });
  };

  const resetSort = () => setSortConfig(DEFAULT_SORT);

  return { sortedData, sortConfig, setSortColumn, resetSort };
}
