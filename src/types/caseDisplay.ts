/**
 * Display types for the case list table.
 * These are flattened versions of domain types optimized for UI rendering.
 *
 * Reference: kitty-specs/001-active-targeting-case-list/data-model.md
 */

import { ClaimStatus } from './case';

/**
 * Flattened case data for table display.
 * Derived from TargetingCase for easier rendering.
 */
export interface CaseListItem {
  /** Case ID for row key and navigation */
  id: string;
  /** Individual's full name */
  name: string;
  /** Nationality, "Unknown" if missing */
  nationality: string;
  /** Risk score (0-100) */
  riskScore: number;
  /** Formatted arrival date and time for display */
  arrivalDateTime: string;
  /** Departure port name, "—" if missing */
  departurePort: string;
  /** Arrival port name, "—" if missing */
  arrivalPort: string;
  /** Workflow claim status for display */
  claimStatus: ClaimStatus;
  /** Name of claiming officer, empty string if unclaimed */
  claimedByName: string;
  /** Whether current user can claim this case (true only for unclaimed cases) */
  canClaim: boolean;
}

/**
 * Columns that support sorting in the case list
 */
export type SortableColumn =
  | 'name'
  | 'nationality'
  | 'riskScore'
  | 'arrivalDateTime'
  | 'departurePort'
  | 'arrivalPort';

/**
 * Sort configuration for the case list.
 * Supports primary sort with optional secondary sort for tie-breaking.
 */
export interface SortConfig {
  /** Column to sort by */
  column: SortableColumn;
  /** Sort direction */
  direction: 'asc' | 'desc';
  /** Secondary sort for tie-breaking (optional) */
  secondary?: {
    column: SortableColumn;
    direction: 'asc' | 'desc';
  };
}

/**
 * Filter options for the case list status filter.
 * Maps to FR-004 requirement for filter with four options.
 */
export type StatusFilterValue = 'unclaimed' | 'claimed' | 'resolved' | 'all';
