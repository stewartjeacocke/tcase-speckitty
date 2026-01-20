---
work_package_id: "WP04"
subtasks:
  - "T016"
  - "T017"
  - "T018"
title: "User Story 3 - Sorting Functionality"
phase: "Phase 2 - Enhanced Features"
lane: "done"
assignee: ""
agent: "claude-opus-4-5"
shell_pid: "137679"
review_status: "approved"
reviewed_by: "Stewart Jeacocke"
dependencies: ["WP01", "WP02"]
history:
  - timestamp: "2026-01-20T19:28:42Z"
    lane: "planned"
    agent: "system"
    shell_pid: ""
    action: "Prompt generated via /spec-kitty.tasks"
---

# Work Package Prompt: WP04 – User Story 3 - Sorting Functionality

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
spec-kitty implement WP04 --base WP02
```

This creates a worktree based on WP02's completed work. WP04 can run in parallel with WP03.

---

## Objectives & Success Criteria

**Objective**: Allow analysts to re-sort the case list by clicking column headers, with direction toggle and reset to default functionality (User Story 3 - Priority P2).

**Success Criteria** (from spec):
- [ ] Clicking a column header re-sorts the list by that column (FR-004)
- [ ] Clicking the same column header toggles sort direction (asc ↔ desc)
- [ ] Visual indicator shows current sort column and direction
- [ ] "Reset Sort" returns to default order (arrival time asc, risk score desc)
- [ ] Analysts report default sort order matches workflow needs 80% of time (SC-005)

**User Story Reference**:
> As a targeting analyst, I need to re-sort the case list by different columns, so I can prioritize my work based on different criteria depending on operational needs.

---

## Context & Constraints

**Reference Documents**:
- Spec: `kitty-specs/001-active-targeting-case-list/spec.md` (User Story 3 acceptance scenarios)
- Plan: `kitty-specs/001-active-targeting-case-list/plan.md` (sorting approach)
- Research: `kitty-specs/001-active-targeting-case-list/research.md` (Sortable Table decision)

**Dependencies from WP01**:
- Hooks: `useSorting()` provides `sortedData`, `sortConfig`, `setSortColumn`, `resetSort`
- Types: `SortConfig`, `SortableColumn`

**Dependencies from WP02**:
- Components: `CaseListHeader` (already has optional `onSortChange` prop)
- Components: `CaseList` (already wires up sorting)

**Technical Notes**:
- Sorting logic is already implemented in `useSorting` hook (WP01)
- Header component already accepts `sortConfig` and `onSortChange` props (WP02)
- This WP enhances the UI for better UX: visual indicators, reset button

---

## Subtasks & Detailed Guidance

### Subtask T016 – Enhance column header click sorting in `CaseListHeader.tsx`

**Purpose**: Improve the click interaction and visual feedback for sortable columns.

**Steps**:
1. Open `src/components/CaseList/CaseListHeader.tsx`
2. Enhance the header cell styling for better click affordance:
   ```typescript
   // Update the th element styling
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
     }}
     onClick={() => onSortChange?.(col.key)}
     onKeyDown={(e) => {
       if (e.key === 'Enter' || e.key === ' ') {
         e.preventDefault();
         onSortChange?.(col.key);
       }
     }}
     tabIndex={0}
     role="columnheader"
     aria-sort={getSortDirection(col.key, sortConfig)}
   >
     ...
   </th>
   ```

3. Add hover state feedback (use CSS or inline style):
   ```typescript
   const [hoveredColumn, setHoveredColumn] = useState<SortableColumn | null>(null);

   // In the th element:
   onMouseEnter={() => setHoveredColumn(col.key)}
   onMouseLeave={() => setHoveredColumn(null)}
   style={{
     ...baseStyle,
     backgroundColor: hoveredColumn === col.key ? '#eee' : '#f5f5f5',
   }}
   ```

4. Ensure all columns are keyboard accessible

**Files**:
- Update: `src/components/CaseList/CaseListHeader.tsx`

**Parallel?**: No - base for T017 and T018

**Validation**:
- [ ] All column headers are clickable
- [ ] Hover state provides visual feedback
- [ ] Keyboard navigation works (Tab to focus, Enter/Space to activate)
- [ ] `aria-sort` attribute updates correctly
- [ ] Click triggers `onSortChange` callback

---

### Subtask T017 – Implement sort direction toggle with visual indicator

**Purpose**: Show clear visual indication of sort state and make direction toggle obvious.

**Steps**:
1. Update the sort indicator in `CaseListHeader.tsx`:
   ```typescript
   function SortIndicator({ column, sortConfig }: { column: SortableColumn; sortConfig?: SortConfig }) {
     const isActive = sortConfig?.column === column;
     const direction = sortConfig?.direction;

     if (!isActive) {
       // Show muted indicator to hint column is sortable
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
   ```

2. Use the SortIndicator component in each header cell:
   ```typescript
   <th ...>
     <span style={{ display: 'flex', alignItems: 'center' }}>
       {col.label}
       <SortIndicator column={col.key} sortConfig={sortConfig} />
     </span>
   </th>
   ```

3. Add screen reader announcement for sort changes:
   ```typescript
   // In CaseList.tsx, add an aria-live region
   <div
     role="status"
     aria-live="polite"
     aria-atomic="true"
     style={{ position: 'absolute', left: '-9999px' }}
   >
     {sortConfig && `Sorted by ${sortConfig.column}, ${sortConfig.direction === 'asc' ? 'ascending' : 'descending'}`}
   </div>
   ```

**Files**:
- Update: `src/components/CaseList/CaseListHeader.tsx`
- Update: `src/components/CaseList/CaseList.tsx` (aria-live region)

**Parallel?**: No - builds on T016

**Validation**:
- [ ] Active sort column shows ↑ or ↓ arrow
- [ ] Inactive columns show muted ↕ indicator (sortable hint)
- [ ] Clicking same column toggles between ↑ and ↓
- [ ] Screen reader announces sort changes
- [ ] Visual indicator is clearly visible

---

### Subtask T018 – Add reset to default sort button

**Purpose**: Allow analysts to quickly return to the default sort order when needed.

**Steps**:
1. Create a toolbar above the table in `CaseList.tsx`:
   ```typescript
   export function CaseList({ onCaseSelect }: CaseListProps) {
     const { cases, loading, error } = useCases();
     const displayItems: CaseListItem[] = cases.map(toCaseListItem);
     const { sortedData, sortConfig, setSortColumn, resetSort } = useSorting(displayItems);

     // Check if current sort differs from default
     const isDefaultSort = sortConfig.column === 'arrivalDateTime' &&
                           sortConfig.direction === 'asc' &&
                           sortConfig.secondary?.column === 'riskScore' &&
                           sortConfig.secondary?.direction === 'desc';

     // ... loading/error/empty checks ...

     return (
       <div>
         <div style={toolbarStyle}>
           <span style={{ color: '#666', fontSize: '14px' }}>
             {sortedData.length} active cases
           </span>
           {!isDefaultSort && (
             <button
               onClick={resetSort}
               style={resetButtonStyle}
               aria-label="Reset sort to default order"
             >
               ↺ Reset Sort
             </button>
           )}
         </div>

         {/* Screen reader announcement */}
         <div
           role="status"
           aria-live="polite"
           style={{ position: 'absolute', left: '-9999px' }}
         >
           {sortConfig && `Sorted by ${getColumnLabel(sortConfig.column)}, ${sortConfig.direction === 'asc' ? 'ascending' : 'descending'}`}
         </div>

         <table ...>
           ...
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

   function getColumnLabel(column: SortableColumn): string {
     const labels: Record<SortableColumn, string> = {
       name: 'Name',
       nationality: 'Nationality',
       riskScore: 'Risk Score',
       arrivalDateTime: 'Arrival Time',
       departurePort: 'Departure Port',
       arrivalPort: 'Arrival Port',
     };
     return labels[column];
   }
   ```

2. Button should only appear when sort is not the default
3. Add hover state for the reset button:
   ```typescript
   const [resetHovered, setResetHovered] = useState(false);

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
   ```

**Files**:
- Update: `src/components/CaseList/CaseList.tsx`

**Parallel?**: No - builds on T016 and T017

**Validation**:
- [ ] "Reset Sort" button appears only when sort is not default
- [ ] Clicking reset returns to default sort (arrival time asc, risk desc)
- [ ] Button disappears after reset
- [ ] Case count displayed in toolbar
- [ ] Button has accessible label

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Sort indicator too subtle | Low - users don't notice sort state | Clear ↑/↓ arrows with bold styling |
| Reset button placement confusing | Low - users can't find reset | Positioned in toolbar above table |
| Sort changes not announced to screen readers | Medium - accessibility issue | aria-live region announces changes |

---

## Definition of Done Checklist

- [ ] All 3 subtasks completed
- [ ] Clicking any column header sorts by that column
- [ ] Clicking same column toggles direction
- [ ] Sort indicator (arrow) clearly shows active sort
- [ ] Inactive columns show sortable hint (↕)
- [ ] "Reset Sort" appears when not in default order
- [ ] "Reset Sort" returns to default sort
- [ ] Keyboard navigation works for all controls
- [ ] Screen reader announces sort changes
- [ ] Default sort matches spec (arrival time asc, risk score desc)

---

## Review Guidance

**Key Checkpoints**:
1. Click "Name" column → verify sort by name ascending, shows ↑
2. Click "Name" again → verify sort by name descending, shows ↓
3. Click "Risk Score" → verify sort switches to risk score, shows ↑
4. Click "Reset Sort" → verify returns to default (arrival time ↑, risk score secondary)
5. Use keyboard (Tab + Enter) → verify all sorting functions work
6. Test with screen reader → verify announcements work

**Acceptance Scenarios to Test** (from spec):
1. Click column header → list re-sorts by that column
2. Click same column header again → sort order toggles
3. Custom sort applied, click reset → returns to default sort

**Files to Review**:
- `src/components/CaseList/CaseListHeader.tsx` - Sort indicators, keyboard handling
- `src/components/CaseList/CaseList.tsx` - Reset button, toolbar, aria-live region

---

## Activity Log

- 2026-01-20T19:28:42Z – system – lane=planned – Prompt generated via /spec-kitty.tasks
- 2026-01-20T20:14:23Z – claude-opus-4-5 – shell_pid=136424 – lane=doing – Started implementation via workflow command
- 2026-01-20T20:16:26Z – claude-opus-4-5 – shell_pid=136424 – lane=for_review – Ready for review: Sorting functionality complete. CaseListHeader has hover states, keyboard nav, and SortIndicator (↕ inactive, ↑/↓ active). CaseList has toolbar with case count and conditional Reset Sort button. Screen reader aria-live region for sort announcements.
- 2026-01-20T20:17:01Z – claude-opus-4-5 – shell_pid=137679 – lane=doing – Started review via workflow command
- 2026-01-20T20:17:50Z – claude-opus-4-5 – shell_pid=137679 – lane=done – Review passed: All 3 subtasks verified. CaseListHeader has hover states, keyboard nav (Tab/Enter/Space), SortIndicator with ↕ inactive and ↑/↓ active indicators. CaseList has toolbar with case count, conditional Reset Sort button using DEFAULT_SORT import, and aria-live screen reader announcements. TypeScript compiles. Meets FR-004.
