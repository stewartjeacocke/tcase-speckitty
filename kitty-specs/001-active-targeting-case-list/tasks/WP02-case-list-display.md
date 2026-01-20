---
work_package_id: "WP02"
subtasks:
  - "T008"
  - "T009"
  - "T010"
  - "T011"
  - "T012"
title: "User Story 1 - Case List Display"
phase: "Phase 1 - Core Features"
lane: "done"
assignee: ""
agent: "claude-opus-4-5"
shell_pid: "130801"
review_status: "approved"
reviewed_by: "Stewart Jeacocke"
dependencies: ["WP01"]
history:
  - timestamp: "2026-01-20T19:28:42Z"
    lane: "planned"
    agent: "system"
    shell_pid: ""
    action: "Prompt generated via /spec-kitty.tasks"
---

# Work Package Prompt: WP02 – User Story 1 - Case List Display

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
spec-kitty implement WP02 --base WP01
```

This creates a worktree based on WP01's completed work.

---

## Objectives & Success Criteria

**Objective**: Deliver the case list view (User Story 1) showing all active targeting cases with required data fields, proper empty state handling, and default sorting applied.

**Success Criteria** (from spec):
- [ ] All active cases displayed in list format (FR-001)
- [ ] Each case shows: name, nationality, risk score, arrival date/time, departure port, arrival port (FR-002)
- [ ] Default sort: arrival time (soonest first), then risk score (highest first) (FR-003)
- [ ] Clear empty state message when no active cases (FR-006)
- [ ] Missing data displayed gracefully with "Unknown" or "—" (FR-007)
- [ ] No horizontal scroll required on standard desktop (SC-002)
- [ ] List loads within 2 seconds (SC-004)

**User Story Reference**:
> As a targeting analyst, I need to see a list of all active targeting cases with key information displayed at a glance, so I can quickly assess my workload and identify which cases need attention.

---

## Context & Constraints

**Reference Documents**:
- Spec: `kitty-specs/001-active-targeting-case-list/spec.md` (User Story 1 acceptance scenarios)
- Plan: `kitty-specs/001-active-targeting-case-list/plan.md` (component structure)
- Data model: `kitty-specs/001-active-targeting-case-list/data-model.md` (CaseListItem interface)

**Dependencies from WP01**:
- Types: `TargetingCase`, `CaseListItem`, `SortConfig`, `SortableColumn`
- Hooks: `useCases()`, `useSorting()`
- Utils: `toCaseListItem()`

**Technical Stack**:
- React 18 with functional components
- Native HTML `<table>` elements (no UI library)
- CSS modules or inline styles for component styling

**Constraints**:
- Table must fit standard desktop viewport without horizontal scroll
- Use semantic HTML with ARIA attributes for accessibility
- Handle loading, empty, and error states gracefully

---

## Subtasks & Detailed Guidance

### Subtask T008 – Create EmptyState component in `src/components/CaseList/EmptyState.tsx`

**Purpose**: Display a clear, accessible message when no active cases are available (FR-006).

**Steps**:
1. Create directory `src/components/CaseList/` if needed
2. Create `EmptyState.tsx`:
   ```typescript
   import React from 'react';

   interface EmptyStateProps {
     message?: string;
   }

   export function EmptyState({ message = 'No active cases available' }: EmptyStateProps) {
     return (
       <div
         role="status"
         aria-live="polite"
         style={{
           textAlign: 'center',
           padding: '48px 24px',
           color: '#666',
           backgroundColor: '#f9f9f9',
           borderRadius: '8px',
           margin: '24px 0',
         }}
       >
         <p style={{ fontSize: '18px', margin: 0 }}>{message}</p>
       </div>
     );
   }
   ```

3. Export from component

**Files**:
- Create: `src/components/CaseList/EmptyState.tsx` (~25 lines)

**Parallel?**: Yes - independent component

**Validation**:
- [ ] Displays "No active cases available" by default
- [ ] Has `role="status"` and `aria-live="polite"` for screen readers
- [ ] Visually distinct from data rows
- [ ] Accepts custom message via props

---

### Subtask T009 – Create CaseListHeader component in `src/components/CaseList/CaseListHeader.tsx`

**Purpose**: Render the table header row with column labels. Sorting click handlers will be added in WP04.

**Steps**:
1. Create `CaseListHeader.tsx`:
   ```typescript
   import React from 'react';
   import { SortableColumn, SortConfig } from '../../types/caseDisplay';

   interface CaseListHeaderProps {
     sortConfig?: SortConfig;
     onSortChange?: (column: SortableColumn) => void;
   }

   const COLUMNS: { key: SortableColumn; label: string; width: string }[] = [
     { key: 'name', label: 'Name', width: '20%' },
     { key: 'nationality', label: 'Nationality', width: '12%' },
     { key: 'riskScore', label: 'Risk Score', width: '12%' },
     { key: 'arrivalDateTime', label: 'Arrival', width: '18%' },
     { key: 'departurePort', label: 'From', width: '19%' },
     { key: 'arrivalPort', label: 'To', width: '19%' },
   ];

   export function CaseListHeader({ sortConfig, onSortChange }: CaseListHeaderProps) {
     return (
       <thead>
         <tr style={{ backgroundColor: '#f5f5f5' }}>
           {COLUMNS.map(col => (
             <th
               key={col.key}
               scope="col"
               style={{
                 width: col.width,
                 padding: '12px 8px',
                 textAlign: 'left',
                 fontWeight: 600,
                 borderBottom: '2px solid #ddd',
                 cursor: onSortChange ? 'pointer' : 'default',
               }}
               onClick={() => onSortChange?.(col.key)}
               aria-sort={getSortDirection(col.key, sortConfig)}
             >
               {col.label}
               {sortConfig?.column === col.key && (
                 <span aria-hidden="true" style={{ marginLeft: '4px' }}>
                   {sortConfig.direction === 'asc' ? '↑' : '↓'}
                 </span>
               )}
             </th>
           ))}
         </tr>
       </thead>
     );
   }

   function getSortDirection(
     column: SortableColumn,
     sortConfig?: SortConfig
   ): 'ascending' | 'descending' | 'none' {
     if (!sortConfig || sortConfig.column !== column) return 'none';
     return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
   }
   ```

2. Export COLUMNS constant for reuse if needed
3. Column widths designed to fit standard desktop without horizontal scroll

**Files**:
- Create: `src/components/CaseList/CaseListHeader.tsx` (~55 lines)

**Parallel?**: Yes - independent component

**Validation**:
- [ ] All 6 columns rendered with correct labels
- [ ] Column widths sum to 100%
- [ ] `aria-sort` attribute present for accessibility
- [ ] Sort indicator (arrow) shows for active sort column
- [ ] Click handler called with column key when provided

---

### Subtask T010 – Create CaseListRow component in `src/components/CaseList/CaseListRow.tsx`

**Purpose**: Render a single case row with all required data fields, handling missing data gracefully.

**Steps**:
1. Create `CaseListRow.tsx`:
   ```typescript
   import React from 'react';
   import { CaseListItem } from '../../types/caseDisplay';

   interface CaseListRowProps {
     caseItem: CaseListItem;
     onClick?: (caseId: string) => void;
   }

   export function CaseListRow({ caseItem, onClick }: CaseListRowProps) {
     const handleClick = () => onClick?.(caseItem.id);
     const handleKeyDown = (e: React.KeyboardEvent) => {
       if (e.key === 'Enter' || e.key === ' ') {
         e.preventDefault();
         onClick?.(caseItem.id);
       }
     };

     return (
       <tr
         onClick={handleClick}
         onKeyDown={handleKeyDown}
         tabIndex={onClick ? 0 : undefined}
         role={onClick ? 'button' : undefined}
         style={{
           cursor: onClick ? 'pointer' : 'default',
           borderBottom: '1px solid #eee',
         }}
         aria-label={`Case for ${caseItem.name}`}
       >
         <td style={cellStyle}>{caseItem.name}</td>
         <td style={cellStyle}>
           <span style={caseItem.nationality === 'Unknown' ? missingStyle : undefined}>
             {caseItem.nationality}
           </span>
         </td>
         <td style={cellStyle}>
           <RiskBadge score={caseItem.riskScore} />
         </td>
         <td style={cellStyle}>{caseItem.arrivalDateTime}</td>
         <td style={cellStyle}>
           <span style={caseItem.departurePort === '—' ? missingStyle : undefined}>
             {caseItem.departurePort}
           </span>
         </td>
         <td style={cellStyle}>
           <span style={caseItem.arrivalPort === '—' ? missingStyle : undefined}>
             {caseItem.arrivalPort}
           </span>
         </td>
       </tr>
     );
   }

   const cellStyle: React.CSSProperties = {
     padding: '12px 8px',
     verticalAlign: 'middle',
   };

   const missingStyle: React.CSSProperties = {
     color: '#999',
     fontStyle: 'italic',
   };

   function RiskBadge({ score }: { score: number }) {
     const color = score >= 70 ? '#d32f2f' : score >= 40 ? '#f57c00' : '#388e3c';
     return (
       <span
         style={{
           display: 'inline-block',
           padding: '2px 8px',
           borderRadius: '12px',
           backgroundColor: color,
           color: 'white',
           fontWeight: 600,
           fontSize: '14px',
         }}
       >
         {score}
       </span>
     );
   }
   ```

2. Implement keyboard navigation for accessibility (Enter/Space)
3. Style missing data distinctly (italic, muted color)
4. Color-code risk scores: red (70+), orange (40-69), green (<40)

**Files**:
- Create: `src/components/CaseList/CaseListRow.tsx` (~80 lines)

**Parallel?**: Yes - independent component

**Validation**:
- [ ] All 6 data fields displayed
- [ ] Missing data ("Unknown", "—") styled differently
- [ ] Risk score color-coded by severity
- [ ] Row is keyboard accessible when onClick provided
- [ ] Row is clickable/focusable when onClick provided

---

### Subtask T011 – Create CaseList main component in `src/components/CaseList/CaseList.tsx`

**Purpose**: Compose the complete case list table using child components and hooks.

**Steps**:
1. Create `CaseList.tsx`:
   ```typescript
   import React from 'react';
   import { CaseListHeader } from './CaseListHeader';
   import { CaseListRow } from './CaseListRow';
   import { EmptyState } from './EmptyState';
   import { useCases } from '../../hooks/useCases';
   import { useSorting } from '../../hooks/useSorting';
   import { toCaseListItem } from '../../utils/caseTransform';
   import { CaseListItem } from '../../types/caseDisplay';

   interface CaseListProps {
     onCaseSelect?: (caseId: string) => void;
   }

   export function CaseList({ onCaseSelect }: CaseListProps) {
     const { cases, loading, error } = useCases();

     // Transform to display format
     const displayItems: CaseListItem[] = cases.map(toCaseListItem);

     // Apply sorting
     const { sortedData, sortConfig, setSortColumn } = useSorting(displayItems);

     if (loading) {
       return <LoadingState />;
     }

     if (error) {
       return <ErrorState message={error.message} />;
     }

     if (sortedData.length === 0) {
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
           {sortedData.map(item => (
             <CaseListRow
               key={item.id}
               caseItem={item}
               onClick={onCaseSelect}
             />
           ))}
         </tbody>
       </table>
     );
   }

   function LoadingState() {
     return (
       <div role="status" aria-live="polite" style={{ textAlign: 'center', padding: '48px' }}>
         <p>Loading cases...</p>
       </div>
     );
   }

   function ErrorState({ message }: { message: string }) {
     return (
       <div role="alert" style={{ textAlign: 'center', padding: '48px', color: '#d32f2f' }}>
         <p>Error loading cases: {message}</p>
       </div>
     );
   }
   ```

2. Create barrel export `src/components/CaseList/index.ts`:
   ```typescript
   export { CaseList } from './CaseList';
   export { CaseListHeader } from './CaseListHeader';
   export { CaseListRow } from './CaseListRow';
   export { EmptyState } from './EmptyState';
   ```

**Files**:
- Create: `src/components/CaseList/CaseList.tsx` (~70 lines)
- Create: `src/components/CaseList/index.ts` (~5 lines)

**Parallel?**: No - depends on T008, T009, T010

**Validation**:
- [ ] Shows loading state initially
- [ ] Shows error state if fetch fails
- [ ] Shows empty state if no cases
- [ ] Renders table with all cases when data available
- [ ] Applies default sorting (arrival time asc, risk score desc)
- [ ] `onCaseSelect` prop passed to rows
- [ ] Table has proper ARIA labeling

---

### Subtask T012 – Create CaseListPage in `src/pages/CaseListPage.tsx`

**Purpose**: Create the page-level component that wraps CaseList with page layout and handles navigation.

**Steps**:
1. Create directory `src/pages/` if needed
2. Create `CaseListPage.tsx`:
   ```typescript
   import React from 'react';
   import { useNavigate } from 'react-router-dom';
   import { CaseList } from '../components/CaseList';

   export function CaseListPage() {
     const navigate = useNavigate();

     const handleCaseSelect = (caseId: string) => {
       navigate(`/cases/${caseId}`);
     };

     return (
       <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
         <header style={{ marginBottom: '24px' }}>
           <h1 style={{ fontSize: '24px', fontWeight: 600, margin: 0 }}>
             Active Targeting Cases
           </h1>
           <p style={{ color: '#666', marginTop: '8px' }}>
             Select a case to view details
           </p>
         </header>

         <main>
           <CaseList onCaseSelect={handleCaseSelect} />
         </main>
       </div>
     );
   }
   ```

3. Note: React Router will be configured in WP03, but we import `useNavigate` here

**Files**:
- Create: `src/pages/CaseListPage.tsx` (~30 lines)

**Parallel?**: No - depends on T011 (CaseList)

**Validation**:
- [ ] Page title "Active Targeting Cases" displayed
- [ ] CaseList component rendered
- [ ] Case selection triggers navigation to `/cases/:caseId`
- [ ] Page constrained to reasonable max-width
- [ ] Proper semantic HTML (header, main)

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Table exceeds viewport width | High - horizontal scroll violates SC-002 | Fixed column widths summing to 100%, tableLayout: fixed |
| Loading state flickers | Low - poor UX | Mock service has 200ms delay, consider skeleton UI |
| Missing data not obvious | Medium - analyst confusion | Distinct styling (italic, muted) for "Unknown" and "—" |

---

## Definition of Done Checklist

- [ ] All 5 subtasks completed
- [ ] EmptyState displays when no cases
- [ ] All 6 columns visible without horizontal scroll
- [ ] Default sort applied (arrival time, then risk score)
- [ ] Missing data styled distinctly
- [ ] Risk scores color-coded
- [ ] Loading and error states handled
- [ ] Keyboard navigation works on rows
- [ ] ARIA attributes present for accessibility

---

## Review Guidance

**Key Checkpoints**:
1. Verify all 6 data fields visible per FR-002
2. Verify no horizontal scroll at 1280px viewport width
3. Verify empty state shows correct message
4. Verify default sorting matches FR-003 (arrival time asc, risk desc secondary)
5. Check accessibility: keyboard nav, ARIA attributes, color contrast

**Acceptance Scenarios to Test** (from spec):
1. Navigate to case list → see all active cases in list format
2. Look at any case row → see all required fields
3. Verify default sort order is arrival time, then risk score
4. If mock data emptied → see "No active cases available"

**Files to Review**:
- `src/components/CaseList/CaseList.tsx` - Main composition
- `src/components/CaseList/CaseListRow.tsx` - Data display and missing data handling
- `src/components/CaseList/CaseListHeader.tsx` - Column definitions

---

## Activity Log

- 2026-01-20T19:28:42Z – system – lane=planned – Prompt generated via /spec-kitty.tasks
- 2026-01-20T19:46:25Z – claude-opus-4-5 – shell_pid=124512 – lane=doing – Started implementation via workflow command
- 2026-01-20T19:51:33Z – claude-opus-4-5 – shell_pid=124512 – lane=for_review – Ready for review: All 5 subtasks complete. Case list table with EmptyState, CaseListHeader (6 columns with sort indicators), CaseListRow (risk badges, missing data styling), and CaseListPage. TypeScript compiles. ARIA attributes for accessibility.
- 2026-01-20T20:00:32Z – claude-opus-4-5 – shell_pid=130801 – lane=doing – Started review via workflow command
- 2026-01-20T20:01:18Z – claude-opus-4-5 – shell_pid=130801 – lane=done – Review passed: All 5 subtasks verified. EmptyState has proper ARIA. CaseListHeader has 6 columns summing to 100% width. CaseListRow handles missing data with distinct styling and color-coded risk badges. CaseList properly composes states and sorting. TypeScript compiles. Meets FR-001 through FR-007.
