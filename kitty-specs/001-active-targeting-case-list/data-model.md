# Data Model: Active Targeting Case List

**Feature**: 001-active-targeting-case-list
**Date**: 2026-01-20
**Status**: Complete

## Entity Overview

```
┌─────────────────────┐
│   TargetingCase     │
├─────────────────────┤
│ id: string          │
│ status: CaseStatus  │
│ individual: {...}   │
│ travel: {...}       │
│ riskScore: number   │
│ createdAt: Date     │
│ updatedAt: Date     │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐     ┌─────────────────────┐
│    Individual       │     │    TravelInfo       │
├─────────────────────┤     ├─────────────────────┤
│ name: string        │     │ arrivalDateTime     │
│ nationality?: string│     │ departurePort?: Port│
└─────────────────────┘     │ arrivalPort?: Port  │
                            └─────────────────────┘
                                      │
                                      ▼
                            ┌─────────────────────┐
                            │       Port          │
                            ├─────────────────────┤
                            │ code: string        │
                            │ name: string        │
                            └─────────────────────┘
```

## TypeScript Interfaces

### Core Types

```typescript
// types/case.ts

/**
 * Case status - determines if case appears in active list
 */
export type CaseStatus = 'active' | 'closed';

/**
 * Port information for departure/arrival locations
 */
export interface Port {
  /** IATA or internal port code (e.g., "LAX", "JFK") */
  code: string;
  /** Human-readable port name (e.g., "Los Angeles International") */
  name: string;
}

/**
 * Individual associated with a targeting case
 */
export interface Individual {
  /** Full name of the individual */
  name: string;
  /** Nationality (ISO country code or name), may be unknown */
  nationality?: string;
}

/**
 * Travel information for a targeting case
 */
export interface TravelInfo {
  /** Scheduled arrival date and time (ISO 8601) */
  arrivalDateTime: string;
  /** Departure port, may be unknown */
  departurePort?: Port;
  /** Arrival port, may be unknown */
  arrivalPort?: Port;
}

/**
 * A targeting case for an individual arriving at the border
 *
 * Maps to spec Key Entities: Targeting Case
 */
export interface TargetingCase {
  /** Unique identifier for the case */
  id: string;
  /** Current case status */
  status: CaseStatus;
  /** The individual associated with this case */
  individual: Individual;
  /** Travel information */
  travel: TravelInfo;
  /** Risk score (0-100, higher = more risk) */
  riskScore: number;
  /** Case creation timestamp */
  createdAt: string;
  /** Last update timestamp */
  updatedAt: string;
}
```

### Display Types

```typescript
// types/caseDisplay.ts

/**
 * Flattened case data for table display
 * Derived from TargetingCase for easier rendering
 */
export interface CaseListItem {
  id: string;
  name: string;
  nationality: string;        // "Unknown" if missing
  riskScore: number;
  arrivalDateTime: string;    // Formatted for display
  departurePort: string;      // Port name or "—" if missing
  arrivalPort: string;        // Port name or "—" if missing
}

/**
 * Sort configuration for the case list
 */
export interface SortConfig {
  /** Column to sort by */
  column: SortableColumn;
  /** Sort direction */
  direction: 'asc' | 'desc';
  /** Secondary sort (optional) */
  secondary?: {
    column: SortableColumn;
    direction: 'asc' | 'desc';
  };
}

/**
 * Columns that support sorting
 */
export type SortableColumn =
  | 'name'
  | 'nationality'
  | 'riskScore'
  | 'arrivalDateTime'
  | 'departurePort'
  | 'arrivalPort';
```

### Service Types

```typescript
// types/caseService.ts

/**
 * Case service interface - implemented by mock and future API service
 */
export interface CaseService {
  /**
   * Fetch all active (unclosed) targeting cases
   * @returns Promise resolving to array of active cases
   */
  getActiveCases(): Promise<TargetingCase[]>;

  /**
   * Fetch a single case by ID
   * @param id - Case identifier
   * @returns Promise resolving to case or null if not found
   */
  getCaseById(id: string): Promise<TargetingCase | null>;
}
```

## Field Specifications

| Field | Type | Required | Validation | Notes |
|-------|------|----------|------------|-------|
| `id` | string | Yes | Non-empty UUID | Primary identifier |
| `status` | enum | Yes | 'active' \| 'closed' | Only 'active' shown in list |
| `individual.name` | string | Yes | Non-empty | Display name |
| `individual.nationality` | string | No | ISO country code | Show "Unknown" if missing |
| `riskScore` | number | Yes | 0-100, integer | Higher = more risk |
| `travel.arrivalDateTime` | string | Yes | ISO 8601 | Primary sort column |
| `travel.departurePort` | Port | No | Valid port object | Show "—" if missing |
| `travel.arrivalPort` | Port | No | Valid port object | Show "—" if missing |

## Default Sort Order

Per spec FR-003:
1. **Primary**: `arrivalDateTime` ascending (soonest first)
2. **Secondary**: `riskScore` descending (highest first)

```typescript
const DEFAULT_SORT: SortConfig = {
  column: 'arrivalDateTime',
  direction: 'asc',
  secondary: {
    column: 'riskScore',
    direction: 'desc',
  },
};
```

## Transformation Functions

```typescript
// utils/caseTransform.ts

/**
 * Transform TargetingCase to CaseListItem for display
 */
export function toCaseListItem(case: TargetingCase): CaseListItem {
  return {
    id: case.id,
    name: case.individual.name,
    nationality: case.individual.nationality ?? 'Unknown',
    riskScore: case.riskScore,
    arrivalDateTime: formatDateTime(case.travel.arrivalDateTime),
    departurePort: case.travel.departurePort?.name ?? '—',
    arrivalPort: case.travel.arrivalPort?.name ?? '—',
  };
}

/**
 * Format ISO date string for display
 */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
```

## Mock Data Requirements

For development, mock data should include:
- 10-20 active cases
- Mix of complete and partial data (missing ports, nationalities)
- Variety of risk scores (10-95 range)
- Arrival times spread over next 48 hours
- At least 2 cases with identical arrival times (to test secondary sort)
