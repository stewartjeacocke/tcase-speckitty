---
work_package_id: "WP02"
subtasks:
  - "T007"
  - "T008"
  - "T009"
  - "T010"
  - "T011"
title: "User Stories 2 & 3 - Status Filter and Display"
phase: "Phase 2 - UI Implementation"
lane: "done"
assignee: "claude-sonnet-4-5"
agent: "claude-sonnet-4-5"
shell_pid: "300331"
review_status: "approved"
reviewed_by: "Stewart Jeacocke"
dependencies: ["WP01"]
history:
  - timestamp: "2026-01-21T14:08:22Z"
    lane: "planned"
    agent: "system"
    shell_pid: ""
    action: "Prompt generated via /spec-kitty.tasks"
  - timestamp: "2026-01-21T14:53:17Z"
    lane: "doing"
    agent: "claude-sonnet-4-5"
    shell_pid: "298124"
    action: "Started implementation via workflow command"
  - timestamp: "2026-01-21T14:57:38Z"
    lane: "for_review"
    agent: "claude-sonnet-4-5"
    shell_pid: "298124"
    action: "Ready for review: Status filter and display implementation complete"
  - timestamp: "2026-01-21T14:58:58Z"
    lane: "doing"
    agent: "claude-sonnet-4-5"
    shell_pid: "300331"
    action: "Started review via workflow command"
  - timestamp: "2026-01-21T15:01:40Z"
    lane: "done"
    agent: "claude-sonnet-4-5"
    shell_pid: "300331"
    action: "Review passed: All functional requirements implemented correctly"
---

# Work Package Prompt: WP02 – User Stories 2 & 3 - Status Filter and Display

## ⚠️ IMPORTANT: Review Feedback Status

**Read this first if you are implementing this task!**

- **Has review feedback?**: Check the `review_status` field above. If it says `has_feedback`, scroll to the **Review Feedback** section immediately (right below this notice).
- **You must address all feedback** before your work is complete. Feedback items are your implementation TODO list.
- **Mark as acknowledged**: When you understand the feedback and begin addressing it, update `review_status: acknowledged` in the frontmatter.
- **Report progress**: As you address each feedback item, update the Activity Log explaining what you changed.

---

## Review Feedback

> **Populated by `/spec-kitty.review`** – Reviewers add detailed feedback here when work needs changes. Implementation must address every item listed below before returning for re-review.

*[This section is empty initially. Reviewers will populate it if the work is returned from review. If you see feedback here, treat each item as a must-do before completion.]*

---

## ⚠️ Dependency Rebase Guidance

**This WP depends on**: WP01 (foundation types and data)

When WP01 changes during review:
1. You'll need to rebase your workspace to get latest changes
2. Command: `cd .worktrees/002-case-claiming-and-status-filter-WP02 && git rebase 002-case-claiming-and-status-filter-WP01`
3. Resolve any conflicts (likely in type imports)
4. Continue work on updated foundation

**Check if rebase needed**:
```bash
cd .worktrees/002-case-claiming-and-status-filter-WP02
git log --oneline master..002-case-claiming-and-status-filter-WP01  # Shows commits in WP01
```

**WP03 depends on this WP**:
- If you make changes, notify the WP03 implementer to rebase

---

## Objectives & Success Criteria

**Primary Objective**: Implement status filter dropdown and display claim status/officer in the case list table.

**User Stories Addressed**:
- **User Story 2 (P1)**: Filter Cases by Status - Default to "Unclaimed", filter to Claimed/Resolved/All
- **User Story 3 (P2)**: View Case Status in List - See status badge and claiming officer name

**Success Criteria**:
- [ ] Status filter dropdown renders with 4 options: Unclaimed, Claimed, Resolved, All
- [ ] Filter defaults to "Unclaimed" on page load (FR-005)
- [ ] Changing filter updates case list within 1 second (SC-004)
- [ ] Filter shows only cases matching selected status
- [ ] "All" filter shows all cases regardless of status
- [ ] Case list table includes "Status" column with color-coded badge
- [ ] Case list table includes "Claimed By" column showing officer name or dash
- [ ] Status visible at a glance with visual distinction (SC-006)

---

## Context & Constraints

**Feature**: 002-case-claiming-and-status-filter

**Related Documents**:
- Spec: `kitty-specs/002-case-claiming-and-status-filter/spec.md` (User Stories 2 & 3, FR-001, FR-004, FR-005)
- Plan: `kitty-specs/002-case-claiming-and-status-filter/plan.md` (Component Design section)
- Tasks: `kitty-specs/002-case-claiming-and-status-filter/tasks.md` (WP02 section)

**Key Requirements**:
- FR-001: Display claim status (unclaimed, claimed, resolved) for each case
- FR-003: Display officer name for claimed cases
- FR-004: Filter with options: Unclaimed, Claimed, Resolved, All
- FR-005: Default filter to "Unclaimed"

**Constraints**:
- Must integrate with existing CaseList component from feature 001
- Follow existing component patterns (CaseListHeader, CaseListRow)
- Maintain responsive table layout
- Ensure accessibility (ARIA labels, keyboard navigation)

---

## Subtasks & Detailed Guidance

### Subtask T007 – Create `src/components/CaseList/StatusFilter.tsx` component

**Purpose**: Build a controlled filter dropdown for selecting claim status.

**Steps**:

1. Create new file `src/components/CaseList/StatusFilter.tsx`.

2. Import necessary types:
   ```typescript
   import React from 'react';
   import { StatusFilterValue } from '../../types/caseDisplay';
   ```

3. Define the component props interface:
   ```typescript
   interface StatusFilterProps {
     /** Current filter value */
     value: StatusFilterValue;
     /** Callback when filter value changes */
     onChange: (value: StatusFilterValue) => void;
   }
   ```

4. Implement the component as a controlled `<select>` element:
   ```typescript
   export function StatusFilter({ value, onChange }: StatusFilterProps) {
     const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
       onChange(e.target.value as StatusFilterValue);
     };

     return (
       <div style={containerStyle}>
         <label htmlFor="status-filter" style={labelStyle}>
           Status:
         </label>
         <select
           id="status-filter"
           value={value}
           onChange={handleChange}
           style={selectStyle}
           aria-label="Filter cases by claim status"
         >
           <option value="unclaimed">Unclaimed</option>
           <option value="claimed">Claimed</option>
           <option value="resolved">Resolved</option>
           <option value="all">All</option>
         </select>
       </div>
     );
   }
   ```

5. Add inline styles (matching existing component patterns):
   ```typescript
   const containerStyle: React.CSSProperties = {
     display: 'flex',
     alignItems: 'center',
     gap: '8px',
     marginBottom: '16px',
   };

   const labelStyle: React.CSSProperties = {
     fontSize: '14px',
     fontWeight: 500,
     color: '#333',
   };

   const selectStyle: React.CSSProperties = {
     padding: '6px 12px',
     fontSize: '14px',
     border: '1px solid #ccc',
     borderRadius: '4px',
     backgroundColor: '#fff',
     cursor: 'pointer',
   };
   ```

6. Export the component at the bottom of the file.

**Files**:
- `src/components/CaseList/StatusFilter.tsx` (new file, ~65 lines)

**Parallel?**: Yes - can be developed independently from T008-T011.

**Notes**:
- Use controlled component pattern (value + onChange props)
- Include ARIA label for accessibility
- Options order: Unclaimed (default), Claimed, Resolved, All
- Keep styling consistent with existing components
- Simple select element - no need for complex UI library

**Validation**:
- [ ] Component renders without errors
- [ ] Dropdown shows all 4 options
- [ ] Changing selection triggers onChange callback
- [ ] Accessible via keyboard (tab to select, arrow keys to change)

---

### Subtask T008 – Add filter state management to `src/pages/CaseListPage.tsx`

**Purpose**: Manage filter state and pass it down to child components.

**Steps**:

1. Open `src/pages/CaseListPage.tsx` and review existing structure.

2. Import necessary types and components:
   ```typescript
   import { useState } from 'react';
   import { StatusFilterValue } from '../types/caseDisplay';
   import { StatusFilter } from '../components/CaseList/StatusFilter';
   ```

3. Add filter state in the component body (before the navigate handler):
   ```typescript
   export function CaseListPage() {
     const navigate = useNavigate();

     // FR-005: Default filter to "Unclaimed"
     const [filterValue, setFilterValue] = useState<StatusFilterValue>('unclaimed');

     const handleCaseSelect = (caseId: string) => {
       navigate(`/cases/${caseId}`);
     };

     const handleFilterChange = (value: StatusFilterValue) => {
       setFilterValue(value);
     };

     // ... rest of component
   }
   ```

4. Add StatusFilter component to the JSX, above the CaseList:
   ```typescript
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
         <StatusFilter value={filterValue} onChange={handleFilterChange} />
         <CaseList onCaseSelect={handleCaseSelect} filter={filterValue} />
       </main>
     </div>
   );
   ```

**Files**:
- `src/pages/CaseListPage.tsx` (modify, add ~15 lines)

**Parallel?**: No - depends on T007 for StatusFilter component.

**Notes**:
- Default to 'unclaimed' per FR-005
- Use useState for simple local state
- Pass filter value as prop to CaseList (T009 will handle it)
- StatusFilter appears above CaseList in visual hierarchy

**Validation**:
- [ ] Page renders with filter dropdown visible
- [ ] Filter defaults to "Unclaimed" on page load
- [ ] Changing filter updates filterValue state
- [ ] No TypeScript errors (CaseList will complain about missing filter prop until T009)

---

### Subtask T009 – Update `src/components/CaseList/CaseList.tsx` to accept filter prop and apply filtering

**Purpose**: Filter the case list based on the selected status value.

**Steps**:

1. Open `src/components/CaseList/CaseList.tsx` and review existing code.

2. Import StatusFilterValue type:
   ```typescript
   import { CaseListItem, SortableColumn, StatusFilterValue } from '../../types/caseDisplay';
   ```

3. Add filter prop to the component interface:
   ```typescript
   interface CaseListProps {
     /** Callback when a case is selected */
     onCaseSelect?: (caseId: string) => void;
     /** Filter cases by claim status */
     filter: StatusFilterValue;
   }
   ```

4. Update the component signature to accept the filter prop:
   ```typescript
   export function CaseList({ onCaseSelect, filter }: CaseListProps) {
   ```

5. Add filtering logic after transforming cases but before sorting:
   ```typescript
   // Transform raw cases to display format
   const displayItems = cases.map(toCaseListItem) as SortableCaseListItem[];

   // Apply status filter (FR-004, FR-005)
   const filteredItems = displayItems.filter((item) => {
     if (filter === 'all') return true;
     return item.claimStatus === filter;
   });

   // Apply sorting (default: arrival time asc, risk score desc)
   const { sortedData, sortConfig, setSortColumn, resetSort } = useSorting(filteredItems);
   ```

6. Update the case count display to use filteredItems.length:
   ```typescript
   <span style={{ color: '#666', fontSize: '14px' }}>
     {sortedCases.length} active case{sortedCases.length !== 1 ? 's' : ''}
     {filter !== 'all' && ` (${filter})`}
   </span>
   ```

**Files**:
- `src/components/CaseList/CaseList.tsx` (modify, add ~15 lines)

**Parallel?**: No - depends on T007 (StatusFilterValue type) and T008 (prop passed from page).

**Notes**:
- Filter applies before sorting (filtered data is sorted)
- 'all' shows all cases; other values match claimStatus exactly
- Update case count to show filter context
- Empty state will automatically show for filtered results with no matches

**Validation**:
- [ ] Unclaimed filter shows only unclaimed cases
- [ ] Claimed filter shows only claimed cases
- [ ] Resolved filter shows only resolved cases
- [ ] All filter shows all cases
- [ ] Case count updates correctly
- [ ] Empty state appears when filter has no matches
- [ ] Sorting still works on filtered results

---

### Subtask T010 – Update `src/components/CaseList/CaseListHeader.tsx` to add Status and Claimed By columns

**Purpose**: Add two new columns to the table header for status display.

**Steps**:

1. Open `src/components/CaseList/CaseListHeader.tsx` and review the COLUMNS array.

2. Add two new column definitions to the COLUMNS array (insert before the last column for visual balance):
   ```typescript
   export const COLUMNS: ColumnDef[] = [
     // ... existing columns (Name, Nationality, Risk Score, Arrival Time, etc.) ...

     {
       key: 'claimStatus',
       label: 'Status',
       sortable: false, // Status itself isn't sortable (use filter instead)
       width: '120px',
       ariaLabel: 'Claim status',
     },
     {
       key: 'claimedByName',
       label: 'Claimed By',
       sortable: false, // Officer name not sortable in this version
       width: '140px',
       ariaLabel: 'Officer who claimed the case',
     },

     // ... any remaining columns ...
   ];
   ```

3. Update the header row rendering to include these columns:
   ```typescript
   <thead>
     <tr style={headerRowStyle}>
       {COLUMNS.map((col) => (
         <th
           key={col.key}
           scope="col"
           style={{
             ...headerCellStyle,
             width: col.width,
             cursor: col.sortable ? 'pointer' : 'default',
           }}
           onClick={() => col.sortable && onSortChange(col.key as SortableColumn)}
           aria-sort={getSortDirection(col.key)}
           aria-label={col.ariaLabel}
         >
           {col.label}
           {col.sortable && renderSortIndicator(col.key)}
         </th>
       ))}
     </tr>
   </thead>
   ```

**Files**:
- `src/components/CaseList/CaseListHeader.tsx` (modify, add ~15 lines to COLUMNS array)

**Parallel?**: Yes - can proceed in parallel with T011 (different concerns).

**Notes**:
- Set sortable: false for both columns (not in spec requirements)
- width: '120px' for Status (fits badge), '140px' for Claimed By (fits names)
- Position columns logically (suggest after Risk Score, before Arrival Time)
- Existing header rendering code will automatically pick up new columns

**Validation**:
- [ ] Header renders with two new columns
- [ ] Column widths appropriate for content
- [ ] No sort indicators on these columns
- [ ] Clicking these headers does nothing (not sortable)
- [ ] ARIA labels present for accessibility

---

### Subtask T011 – Update `src/components/CaseList/CaseListRow.tsx` to display status badge and claiming officer

**Purpose**: Render the claim status as a color-coded badge and show the claiming officer's name.

**Steps**:

1. Open `src/components/CaseList/CaseListRow.tsx` and review the existing row rendering.

2. Add a helper function to get status badge style (place at bottom of file):
   ```typescript
   /**
    * Get visual styling for status badge based on claim status.
    * Color-coded for quick scanning: gray=unclaimed, blue=claimed, green=resolved.
    */
   function getStatusBadgeStyle(claimStatus: string): React.CSSProperties {
     const baseStyle: React.CSSProperties = {
       display: 'inline-block',
       padding: '4px 8px',
       borderRadius: '4px',
       fontSize: '12px',
       fontWeight: 500,
       textTransform: 'capitalize',
     };

     switch (claimStatus) {
       case 'unclaimed':
         return { ...baseStyle, backgroundColor: '#e0e0e0', color: '#666' };
       case 'claimed':
         return { ...baseStyle, backgroundColor: '#e3f2fd', color: '#1976d2' };
       case 'resolved':
         return { ...baseStyle, backgroundColor: '#e8f5e9', color: '#388e3c' };
       default:
         return { ...baseStyle, backgroundColor: '#f5f5f5', color: '#999' };
     }
   }
   ```

3. Update the row rendering to include the new cells (add after risk score cell):
   ```typescript
   <tr
     style={rowStyle}
     onClick={handleClick}
     onMouseEnter={() => setHovered(true)}
     onMouseLeave={() => setHovered(false)}
     role="row"
   >
     {/* ... existing cells (name, nationality, risk score, etc.) ... */}

     {/* Status badge cell */}
     <td style={cellStyle}>
       <span style={getStatusBadgeStyle(caseItem.claimStatus)}>
         {caseItem.claimStatus}
       </span>
     </td>

     {/* Claimed by officer cell */}
     <td style={cellStyle}>
       {caseItem.claimedByName || '—'}
     </td>

     {/* ... remaining cells ... */}
   </tr>
   ```

4. Import ClaimStatus type if needed for type safety:
   ```typescript
   import { CaseListItem } from '../../types/caseDisplay';
   ```

**Files**:
- `src/components/CaseList/CaseListRow.tsx` (modify, add ~35 lines including badge function)

**Parallel?**: Yes - can proceed in parallel with T010 (different component).

**Notes**:
- Badge uses inline-block for proper padding/spacing
- Color scheme: gray (unclaimed), blue (claimed), green (resolved) - SC-006
- Show dash (—) when claimedByName is empty (unclaimed cases)
- Text-transform: capitalize makes "unclaimed" → "Unclaimed" in display
- Position cells to match column order from T010

**Validation**:
- [ ] Status badge renders for all rows
- [ ] Badge colors distinguish status at a glance
- [ ] Unclaimed cases show gray badge
- [ ] Claimed cases show blue badge with officer name
- [ ] Resolved cases show green badge with officer name
- [ ] Unclaimed cases show dash in Claimed By column
- [ ] Badge text is capitalized and readable

---

## Test Strategy

Tests not explicitly required. Manual testing focus:
- Load page → filter defaults to Unclaimed
- Change filter to Claimed → see only claimed cases
- Change filter to All → see all 18 cases
- Verify status badges color-coded correctly
- Check officer names appear for claimed/resolved cases
- Confirm dash appears for unclaimed cases

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Filter state doesn't reset on navigation | Medium | Use URL params or context if needed (current approach is simple useState) |
| Table columns too narrow for content | Low | Test with various screen sizes; adjust widths in T010 if needed |
| Status badge colors not accessible | Medium | Use sufficient color contrast; verify with accessibility tools |
| Filter changes cause layout shift | Low | Keep filter UI above table; smooth CSS transitions |

---

## Definition of Done Checklist

- [ ] All subtasks T007-T011 completed
- [ ] TypeScript compiles without errors
- [ ] StatusFilter component renders and functions
- [ ] Filter defaults to "Unclaimed" on page load
- [ ] All 4 filter options work correctly
- [ ] Case list table has Status and Claimed By columns
- [ ] Status badges color-coded (gray/blue/green)
- [ ] Officer names display for claimed/resolved cases
- [ ] Dash displays for unclaimed cases
- [ ] Manual test: Filter to Unclaimed → see 12 cases
- [ ] Manual test: Filter to Claimed → see 4 cases
- [ ] Manual test: Filter to Resolved → see 2 cases
- [ ] Manual test: Filter to All → see 18 cases
- [ ] No console errors or warnings

---

## Review Guidance

**Key Acceptance Checkpoints**:
1. **Filter Functionality**: Default to Unclaimed, all options work, updates list correctly
2. **Visual Design**: Status badges distinguishable, table layout clean
3. **Data Accuracy**: Officer names correct for claimed cases, dashes for unclaimed
4. **Accessibility**: ARIA labels, keyboard navigation works
5. **Integration**: Works with existing sorting and case selection

**What to Verify**:
- Run `npm run dev` and navigate to case list
- Verify filter dropdown visible with correct default
- Test all filter options and check case counts
- Inspect status badges for color/text correctness
- Check Claimed By column for all statuses
- Verify table layout responsive and readable

**Acceptance Scenarios from Spec**:
- ✅ User Story 2, Scenario 1: Page loads with Unclaimed filter, only unclaimed cases shown
- ✅ User Story 2, Scenario 2: Change to "All", see all statuses
- ✅ User Story 2, Scenario 3: Change to "Claimed", see only claimed cases
- ✅ User Story 3, Scenario 1: Unclaimed case shows "Unclaimed" status
- ✅ User Story 3, Scenario 2: Claimed case shows "Claimed" + officer name
- ✅ User Story 3, Scenario 3: Resolved case shows "Resolved" status

---

## Activity Log

> **CRITICAL**: Activity log entries MUST be in chronological order (oldest first, newest last).

**Initial entry**:
- 2026-01-21T14:08:22Z – system – lane=planned – Prompt created.

---

### Updating Lane Status

To change this work package's lane, either:

1. **Edit directly**: Change the `lane:` field in frontmatter AND append activity log entry
2. **Use CLI**: `spec-kitty agent tasks move-task WP02 --to <lane> --note "message"`

The CLI command updates both frontmatter and activity log automatically (recommended).

**Valid lanes**: `planned`, `doing`, `for_review`, `done`

### Implementation Command

Since this WP depends on WP01, start with:

```bash
spec-kitty implement WP02 --base WP01
```

This will create a worktree at `.worktrees/002-case-claiming-and-status-filter-WP02/` branched from the WP01 branch.
- 2026-01-21T14:53:17Z – claude-sonnet-4-5 – shell_pid=298124 – lane=doing – Started implementation via workflow command
- 2026-01-21T14:57:38Z – claude-sonnet-4-5 – shell_pid=298124 – lane=for_review – Ready for review: Status filter and display implementation complete. All T007-T011 subtasks implemented with TypeScript compilation successful. StatusFilter component with 4 options, filter state management in page, filtering logic in CaseList, Status/Claimed By columns added to header and rows with color-coded badges.
- 2026-01-21T14:58:58Z – claude-sonnet-4-5 – shell_pid=300331 – lane=doing – Started review via workflow command
- 2026-01-21T15:01:40Z – claude-sonnet-4-5 – shell_pid=300331 – lane=done – Review passed: All functional requirements (FR-001, FR-003, FR-004, FR-005) implemented correctly. StatusFilter component with proper defaults, filtering logic correctly applied before sorting, Status and Claimed By columns added to table with color-coded badges (gray/blue/green), officer names displayed. TypeScript compiles without errors. Code quality excellent with proper accessibility (ARIA labels). User Stories 2 & 3 fully satisfied. No issues found.
