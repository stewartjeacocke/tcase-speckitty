---
work_package_id: "WP01"
subtasks:
  - "T001"
  - "T002"
  - "T003"
  - "T004"
  - "T005"
  - "T006"
  - "T007"
title: "Foundation - Types, Services & Hooks"
phase: "Phase 0 - Foundation"
lane: "done"
assignee: ""
agent: "claude-opus-4-5"
shell_pid: "123325"
review_status: "approved"
reviewed_by: "Stewart Jeacocke"
dependencies: []
history:
  - timestamp: "2026-01-20T19:28:42Z"
    lane: "planned"
    agent: "system"
    shell_pid: ""
    action: "Prompt generated via /spec-kitty.tasks"
---

# Work Package Prompt: WP01 – Foundation - Types, Services & Hooks

## ⚠️ IMPORTANT: Review Feedback Status

**Read this first if you are implementing this task!**

- **Has review feedback?**: Check the `review_status` field above. If it says `has_feedback`, scroll to the **Review Feedback** section immediately.
- **You must address all feedback** before your work is complete.
- **Mark as acknowledged**: When you understand the feedback, update `review_status: acknowledged` in the frontmatter.

---

## Review Feedback

*[This section is empty initially. Reviewers will populate it if work is returned from review.]*

---

## Implementation Command

```bash
spec-kitty implement WP01
```

No dependencies - this is the starting work package.

---

## Objectives & Success Criteria

**Objective**: Establish the TypeScript type system, mock data service, and reusable React hooks that all UI components will depend on.

**Success Criteria**:
- [ ] All TypeScript interfaces compile with strict mode enabled
- [ ] Mock service returns 15+ cases with variety (missing fields, different risk scores, varied arrival times)
- [ ] `useCases` hook successfully fetches and returns case data
- [ ] `useSorting` hook correctly sorts data by any column with primary/secondary sort support
- [ ] Utility functions transform raw case data to display format correctly

---

## Context & Constraints

**Reference Documents**:
- Data model: `kitty-specs/001-active-targeting-case-list/data-model.md` (TypeScript interfaces defined here)
- Plan: `kitty-specs/001-active-targeting-case-list/plan.md` (project structure)
- Research: `kitty-specs/001-active-targeting-case-list/research.md` (architecture decisions)

**Technical Stack**:
- TypeScript 4.9+ with strict mode
- React 18
- No external state management (React hooks only)

**Constraints**:
- Interfaces MUST match data-model.md exactly
- Mock data MUST include edge cases: missing nationality, missing ports, identical arrival times
- Service interface MUST be swappable for future API integration

---

## Subtasks & Detailed Guidance

### Subtask T001 – Create TypeScript interfaces in `src/types/case.ts`

**Purpose**: Define the core domain types that all components and services will use.

**Steps**:
1. Create directory `src/types/` if it doesn't exist
2. Create `src/types/case.ts` with the following interfaces (copy from data-model.md):
   - `CaseStatus` type: `'active' | 'closed'`
   - `Port` interface: `{ code: string; name: string }`
   - `Individual` interface: `{ name: string; nationality?: string }`
   - `TravelInfo` interface: `{ arrivalDateTime: string; departurePort?: Port; arrivalPort?: Port }`
   - `TargetingCase` interface: full case with id, status, individual, travel, riskScore, createdAt, updatedAt

3. Add JSDoc comments for each interface explaining purpose
4. Export all types

**Files**:
- Create: `src/types/case.ts` (~60 lines)

**Parallel?**: No - other subtasks depend on this

**Validation**:
- [ ] `npx tsc --noEmit` passes with strict mode
- [ ] All fields match data-model.md exactly

---

### Subtask T002 – Create display types in `src/types/caseDisplay.ts`

**Purpose**: Define flattened types used for table display and sorting configuration.

**Steps**:
1. Create `src/types/caseDisplay.ts`
2. Define `CaseListItem` interface (flattened for table display):
   ```typescript
   export interface CaseListItem {
     id: string;
     name: string;
     nationality: string;        // "Unknown" if missing
     riskScore: number;
     arrivalDateTime: string;    // Formatted for display
     departurePort: string;      // Port name or "—" if missing
     arrivalPort: string;        // Port name or "—" if missing
   }
   ```

3. Define `SortableColumn` type:
   ```typescript
   export type SortableColumn =
     | 'name'
     | 'nationality'
     | 'riskScore'
     | 'arrivalDateTime'
     | 'departurePort'
     | 'arrivalPort';
   ```

4. Define `SortConfig` interface:
   ```typescript
   export interface SortConfig {
     column: SortableColumn;
     direction: 'asc' | 'desc';
     secondary?: {
       column: SortableColumn;
       direction: 'asc' | 'desc';
     };
   }
   ```

5. Export all types

**Files**:
- Create: `src/types/caseDisplay.ts` (~40 lines)

**Parallel?**: Yes - only depends on T001 interfaces conceptually

**Validation**:
- [ ] Types compile without errors
- [ ] SortConfig supports multi-level sorting

---

### Subtask T003 – Create utility functions in `src/utils/caseTransform.ts`

**Purpose**: Provide transformation functions to convert raw case data to display format.

**Steps**:
1. Create directory `src/utils/` if needed
2. Create `src/utils/caseTransform.ts`
3. Implement `formatDateTime(isoString: string): string`:
   ```typescript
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

4. Implement `toCaseListItem(targetingCase: TargetingCase): CaseListItem`:
   - Map `individual.name` to `name`
   - Map `individual.nationality` to `nationality` (default: "Unknown")
   - Map `riskScore` directly
   - Format `travel.arrivalDateTime` using `formatDateTime`
   - Map `travel.departurePort?.name` to `departurePort` (default: "—")
   - Map `travel.arrivalPort?.name` to `arrivalPort` (default: "—")

5. Export both functions

**Files**:
- Create: `src/utils/caseTransform.ts` (~35 lines)

**Parallel?**: Yes - can proceed once T001 types exist

**Validation**:
- [ ] `formatDateTime` produces readable dates like "Jan 21, 02:30 PM"
- [ ] `toCaseListItem` handles missing optional fields correctly
- [ ] "Unknown" and "—" placeholders appear for missing data

---

### Subtask T004 – Create mock data in `src/services/mockData.ts`

**Purpose**: Provide realistic test data covering all edge cases for development.

**Steps**:
1. Create directory `src/services/` if needed
2. Create `src/services/mockData.ts`
3. Define 15-20 mock `TargetingCase` objects with:
   - Mix of complete and partial data:
     - At least 3 cases with missing `nationality`
     - At least 3 cases with missing `departurePort`
     - At least 2 cases with missing `arrivalPort`
     - At least 2 cases with multiple missing fields
   - Risk scores ranging from 10 to 95
   - Arrival times spread over next 48 hours from "now"
   - At least 2 cases with identical `arrivalDateTime` (to test secondary sort)
   - Use realistic port codes: JFK, LAX, ORD, LHR, CDG, NRT, DXB, SIN
   - Use realistic names and nationalities

4. Export as `mockCases: TargetingCase[]`

**Example case structure**:
```typescript
{
  id: 'case-001',
  status: 'active',
  individual: { name: 'John Smith', nationality: 'USA' },
  travel: {
    arrivalDateTime: '2026-01-21T14:30:00Z',
    departurePort: { code: 'LAX', name: 'Los Angeles International' },
    arrivalPort: { code: 'JFK', name: 'New York JFK' },
  },
  riskScore: 75,
  createdAt: '2026-01-20T10:00:00Z',
  updatedAt: '2026-01-20T10:00:00Z',
}
```

**Files**:
- Create: `src/services/mockData.ts` (~150 lines)

**Parallel?**: Yes - only needs T001 types

**Validation**:
- [ ] At least 15 cases defined
- [ ] Missing data edge cases covered
- [ ] Identical arrival times present for sort testing
- [ ] All cases have `status: 'active'`

---

### Subtask T005 – Implement case service in `src/services/caseService.ts`

**Purpose**: Create the service layer that abstracts data fetching, enabling easy swap to real API later.

**Steps**:
1. Create `src/services/caseService.ts`
2. Define the `CaseService` interface:
   ```typescript
   export interface CaseService {
     getActiveCases(): Promise<TargetingCase[]>;
     getCaseById(id: string): Promise<TargetingCase | null>;
   }
   ```

3. Implement mock service:
   ```typescript
   import { mockCases } from './mockData';

   export const caseService: CaseService = {
     getActiveCases: async () => {
       // Simulate network delay
       await new Promise(resolve => setTimeout(resolve, 200));
       return mockCases.filter(c => c.status === 'active');
     },
     getCaseById: async (id: string) => {
       await new Promise(resolve => setTimeout(resolve, 100));
       return mockCases.find(c => c.id === id) ?? null;
     },
   };
   ```

4. Export both the interface and implementation

**Files**:
- Create: `src/services/caseService.ts` (~30 lines)

**Parallel?**: No - depends on T001 (types) and T004 (mock data)

**Validation**:
- [ ] `getActiveCases()` returns Promise resolving to array
- [ ] `getCaseById(id)` returns matching case or null
- [ ] Only 'active' cases returned from `getActiveCases`
- [ ] Simulated delay mimics real API behavior

---

### Subtask T006 – Create `useCases` hook in `src/hooks/useCases.ts`

**Purpose**: Provide a React hook for components to fetch and consume case data with loading/error states.

**Steps**:
1. Create directory `src/hooks/` if needed
2. Create `src/hooks/useCases.ts`
3. Implement the hook:
   ```typescript
   import { useState, useEffect } from 'react';
   import { TargetingCase } from '../types/case';
   import { caseService } from '../services/caseService';

   interface UseCasesResult {
     cases: TargetingCase[];
     loading: boolean;
     error: Error | null;
     refetch: () => void;
   }

   export function useCases(): UseCasesResult {
     const [cases, setCases] = useState<TargetingCase[]>([]);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState<Error | null>(null);

     const fetchCases = async () => {
       setLoading(true);
       setError(null);
       try {
         const data = await caseService.getActiveCases();
         setCases(data);
       } catch (e) {
         setError(e instanceof Error ? e : new Error('Failed to fetch cases'));
       } finally {
         setLoading(false);
       }
     };

     useEffect(() => {
       fetchCases();
     }, []);

     return { cases, loading, error, refetch: fetchCases };
   }
   ```

4. Export the hook

**Files**:
- Create: `src/hooks/useCases.ts` (~40 lines)

**Parallel?**: No - depends on T005 (case service)

**Validation**:
- [ ] Returns loading=true initially, then loading=false after fetch
- [ ] Returns cases array after successful fetch
- [ ] Returns error if service throws
- [ ] `refetch` function triggers new fetch

---

### Subtask T007 – Create `useSorting` hook in `src/hooks/useSorting.ts`

**Purpose**: Provide a generic, reusable hook for sorting data with multi-level sort support.

**Steps**:
1. Create `src/hooks/useSorting.ts`
2. Implement the generic sorting hook:
   ```typescript
   import { useState, useMemo } from 'react';
   import { SortConfig, SortableColumn } from '../types/caseDisplay';

   const DEFAULT_SORT: SortConfig = {
     column: 'arrivalDateTime',
     direction: 'asc',
     secondary: {
       column: 'riskScore',
       direction: 'desc',
     },
   };

   interface UseSortingResult<T> {
     sortedData: T[];
     sortConfig: SortConfig;
     setSortColumn: (column: SortableColumn) => void;
     resetSort: () => void;
   }

   export function useSorting<T extends Record<string, any>>(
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

         // Secondary sort if primary is equal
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
       setSortConfig(prev => {
         if (prev.column === column) {
           // Toggle direction
           return {
             ...prev,
             direction: prev.direction === 'asc' ? 'desc' : 'asc',
             secondary: undefined, // Clear secondary when toggling
           };
         }
         // New column, default to ascending
         return { column, direction: 'asc' };
       });
     };

     const resetSort = () => setSortConfig(DEFAULT_SORT);

     return { sortedData, sortConfig, setSortColumn, resetSort };
   }

   function compareValues(a: any, b: any, direction: 'asc' | 'desc'): number {
     if (a === b) return 0;
     if (a == null) return 1;  // nulls last
     if (b == null) return -1;

     const comparison = a < b ? -1 : 1;
     return direction === 'asc' ? comparison : -comparison;
   }
   ```

3. Export the hook and DEFAULT_SORT constant

**Files**:
- Create: `src/hooks/useSorting.ts` (~70 lines)

**Parallel?**: Yes - only needs T002 types

**Validation**:
- [ ] Default sort: arrival time asc, then risk score desc
- [ ] Clicking same column toggles direction
- [ ] Clicking new column sorts ascending
- [ ] `resetSort` returns to default sort
- [ ] Null values sorted to end
- [ ] useMemo prevents unnecessary re-sorts

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Type definitions drift from data-model.md | High - inconsistent data handling | Copy types exactly from data-model.md, add reference comments |
| Mock data insufficient for edge cases | Medium - bugs discovered late | Follow mock data requirements explicitly (15+ cases, missing fields) |
| Sorting performance on large lists | Low - mock data is small | useMemo already implemented; pagination can be added later |

---

## Definition of Done Checklist

- [ ] All 7 subtasks completed
- [ ] TypeScript compiles with `--strict` flag
- [ ] All files created in correct locations per plan.md
- [ ] Mock data includes 15+ cases with edge case coverage
- [ ] Hooks can be imported and used in a test component
- [ ] No console errors or warnings

---

## Review Guidance

**Key Checkpoints**:
1. Verify types match data-model.md exactly
2. Verify mock data covers: missing nationality, missing ports, identical arrival times
3. Verify useSorting handles multi-level sort correctly
4. Verify useCases handles loading/error states
5. Check for TypeScript strict mode compliance

**Files to Review**:
- `src/types/case.ts` - Core interfaces
- `src/types/caseDisplay.ts` - Display types
- `src/services/mockData.ts` - Edge case coverage
- `src/hooks/useSorting.ts` - Sort logic correctness

---

## Activity Log

- 2026-01-20T19:28:42Z – system – lane=planned – Prompt generated via /spec-kitty.tasks
- 2026-01-20T19:35:54Z – claude-opus-4-5 – shell_pid=119940 – lane=doing – Started implementation via workflow command
- 2026-01-20T19:42:14Z – claude-opus-4-5 – shell_pid=119940 – lane=for_review – Ready for review: All 7 subtasks complete. TypeScript compiles with strict mode. 18 mock cases with edge case coverage (missing fields, identical arrival times). Services and hooks implemented with proper typing.
- 2026-01-20T19:43:45Z – claude-opus-4-5 – shell_pid=123325 – lane=doing – Started review via workflow command
- 2026-01-20T19:45:46Z – claude-opus-4-5 – shell_pid=123325 – lane=done – Review passed: All 7 subtasks verified. Types match data-model.md exactly. 18 mock cases with proper edge case coverage (5 missing nationality, 4 missing departure port, 3 missing arrival port, 2 identical arrival times). TypeScript compiles with strict mode. Hooks properly implemented with loading/error states and memoized sorting.
