---
work_package_id: "WP03"
subtasks:
  - "T012"
  - "T013"
  - "T014"
  - "T015"
title: "User Stories 1 & 4 - Claim and Release Actions"
phase: "Phase 2 - UI Implementation"
lane: "done"
assignee: "claude-sonnet-4-5"
agent: "claude-sonnet-4-5"
shell_pid: "311159"
review_status: "approved"
reviewed_by: "Stewart Jeacocke"
dependencies: ["WP01", "WP02"]
history:
  - timestamp: "2026-01-21T14:08:22Z"
    lane: "planned"
    agent: "system"
    shell_pid: ""
    action: "Prompt generated via /spec-kitty.tasks"
  - timestamp: "2026-01-21T15:06:08Z"
    lane: "doing"
    agent: "claude-sonnet-4-5"
    shell_pid: "303170"
    action: "Started implementation via workflow command"
  - timestamp: "2026-01-21T15:13:56Z"
    lane: "for_review"
    agent: "claude-sonnet-4-5"
    shell_pid: "303170"
    action: "Ready for review: Claim and release actions implementation complete"
  - timestamp: "2026-01-21T15:28:37Z"
    lane: "doing"
    agent: "claude-sonnet-4-5"
    shell_pid: "311159"
    action: "Started review via workflow command"
  - timestamp: "2026-01-21T15:31:06Z"
    lane: "done"
    agent: "claude-sonnet-4-5"
    shell_pid: "311159"
    action: "Review passed: All claim and release functionality correctly implemented"
---

# Work Package Prompt: WP03 – User Stories 1 & 4 - Claim and Release Actions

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

**This WP depends on**: WP01 (foundation) and WP02 (UI structure)

When WP01 or WP02 changes during review:
1. You'll need to rebase your workspace to get latest changes
2. Command (assuming WP02 is the direct base):
   ```bash
   cd .worktrees/002-case-claiming-and-status-filter-WP03
   git rebase 002-case-claiming-and-status-filter-WP02
   ```
3. Resolve any conflicts
4. Continue work on updated foundation

**Check if rebase needed**:
```bash
cd .worktrees/002-case-claiming-and-status-filter-WP03
git log --oneline master..002-case-claiming-and-status-filter-WP02  # Shows commits in base
```

**No WPs depend on this one** - this is the final implementation work package.

---

## Objectives & Success Criteria

**Primary Objective**: Enable officers to claim cases from the list view and release cases from the detail view.

**User Stories Addressed**:
- **User Story 1 (P1)**: Claim a Case from List - Click claim on unclaimed case, status changes to claimed
- **User Story 4 (P3)**: Release a Claimed Case - From detail page, release own claimed case

**Success Criteria**:
- [ ] Claim button visible only on unclaimed cases in list view (SC-001, FR-008)
- [ ] Clicking claim button changes case to claimed status with current officer
- [ ] Claimed case no longer appears in default (Unclaimed) filter view
- [ ] Release button visible only on detail page for cases claimed by current user (SC-005, FR-006, FR-007)
- [ ] Clicking release button returns case to unclaimed status
- [ ] UI updates immediately after claim/release actions (FR-009)
- [ ] Error handling for concurrent claims or invalid operations (FR-010)

---

## Context & Constraints

**Feature**: 002-case-claiming-and-status-filter

**Related Documents**:
- Spec: `kitty-specs/002-case-claiming-and-status-filter/spec.md` (User Stories 1 & 4, FR-002, FR-006-010)
- Plan: `kitty-specs/002-case-claiming-and-status-filter/plan.md` (Component Design section)
- Tasks: `kitty-specs/002-case-claiming-and-status-filter/tasks.md` (WP03 section)

**Key Requirements**:
- FR-002: Allow claiming unclaimed cases from list
- FR-006: Allow releasing claimed cases from detail page
- FR-007: Cannot release case claimed by another officer
- FR-008: Do not show claim action for already-claimed cases
- FR-009: Update UI immediately after claim/release
- FR-010: Handle concurrent claims gracefully with error message

**Constraints**:
- Claim action only in list view, release action only in detail view
- Must use claimCase/releaseCase handlers from useCases hook (from WP01)
- Integration with existing CaseListRow and CaseDetail components
- No authentication system - current user is hardcoded mock officer

---

## Subtasks & Detailed Guidance

### Subtask T012 – Add claim button to `src/components/CaseList/CaseListRow.tsx`

**Purpose**: Add an action button in the table row for claiming unclaimed cases.

**Steps**:

1. Open `src/components/CaseList/CaseListRow.tsx` and review existing structure.

2. Update the component props interface to accept a claim handler:
   ```typescript
   interface CaseListRowProps {
     caseItem: CaseListItem;
     onClick?: (id: string) => void;
     /** Handler for claiming a case */
     onClaim?: (id: string) => void;
   }
   ```

3. Update the component signature:
   ```typescript
   export function CaseListRow({ caseItem, onClick, onClaim }: CaseListRowProps) {
   ```

4. Add a click handler for the claim button that stops event propagation:
   ```typescript
   const handleClaimClick = (e: React.MouseEvent) => {
     e.stopPropagation(); // Prevent row click (navigation) when clicking button
     if (onClaim) {
       onClaim(caseItem.id);
     }
   };
   ```

5. Add an Actions column cell with the claim button (add before or after the Claimed By column):
   ```typescript
   <tr
     style={rowStyle}
     onClick={handleClick}
     onMouseEnter={() => setHovered(true)}
     onMouseLeave={() => setHovered(false)}
     role="row"
   >
     {/* ... existing cells ... */}

     {/* Actions cell - only show claim button for unclaimed cases (FR-008) */}
     <td style={{ ...cellStyle, textAlign: 'center' }}>
       {caseItem.canClaim && (
         <button
           onClick={handleClaimClick}
           style={claimButtonStyle}
           aria-label={`Claim case for ${caseItem.name}`}
         >
           Claim
         </button>
       )}
     </td>
   </tr>
   ```

6. Add button styling (at bottom of file):
   ```typescript
   const claimButtonStyle: React.CSSProperties = {
     padding: '4px 12px',
     fontSize: '13px',
     fontWeight: 500,
     color: '#1976d2',
     backgroundColor: '#fff',
     border: '1px solid #1976d2',
     borderRadius: '4px',
     cursor: 'pointer',
     transition: 'background-color 0.2s',
   };
   ```

7. Update CaseListHeader to include Actions column:
   - In `src/components/CaseList/CaseListHeader.tsx`, add to COLUMNS:
   ```typescript
   {
     key: 'actions',
     label: 'Actions',
     sortable: false,
     width: '100px',
     ariaLabel: 'Actions for this case',
   },
   ```

**Files**:
- `src/components/CaseList/CaseListRow.tsx` (modify, add ~25 lines)
- `src/components/CaseList/CaseListHeader.tsx` (modify, add ~7 lines for Actions column)

**Parallel?**: Yes - can proceed in parallel with T014/T015 (detail view release).

**Notes**:
- Use `e.stopPropagation()` to prevent row click when clicking button
- Button only renders when `caseItem.canClaim` is true (computed in WP01)
- canClaim is true only for unclaimed cases (FR-008)
- Button styling consistent with existing UI patterns
- ARIA label includes case name for screen readers

**Validation**:
- [ ] Claim button visible only on unclaimed cases
- [ ] Clicking claim button doesn't trigger row navigation
- [ ] Button has accessible label
- [ ] No button shown for claimed or resolved cases

---

### Subtask T013 – Wire claim handler from CaseListRow through CaseList to page

**Purpose**: Connect the claim button to the actual claim operation from useCases hook.

**Steps**:

1. Open `src/components/CaseList/CaseList.tsx`.

2. Update the component props interface to accept a claim handler:
   ```typescript
   interface CaseListProps {
     onCaseSelect?: (caseId: string) => void;
     filter: StatusFilterValue;
     /** Handler for claiming a case */
     onClaim?: (id: string) => void;
   }
   ```

3. Update the component signature:
   ```typescript
   export function CaseList({ onCaseSelect, filter, onClaim }: CaseListProps) {
   ```

4. Pass onClaim prop down to CaseListRow:
   ```typescript
   <tbody>
     {sortedCases.map((item) => (
       <CaseListRow
         key={item.id}
         caseItem={item}
         onClick={onCaseSelect}
         onClaim={onClaim}
       />
     ))}
   </tbody>
   ```

5. Open `src/pages/CaseListPage.tsx`.

6. Get the claimCase handler from useCases hook:
   ```typescript
   import { useCases } from '../hooks/useCases';

   export function CaseListPage() {
     const navigate = useNavigate();
     const [filterValue, setFilterValue] = useState<StatusFilterValue>('unclaimed');

     // Get cases and claim handler
     const { claimCase } = useCases();

     const handleCaseSelect = (caseId: string) => {
       navigate(`/cases/${caseId}`);
     };

     const handleFilterChange = (value: StatusFilterValue) => {
       setFilterValue(value);
     };

     const handleClaim = async (caseId: string) => {
       const success = await claimCase(caseId);
       if (!success) {
         // FR-010: Handle concurrent claim or other errors
         alert('Failed to claim case. It may have been claimed by another officer.');
       }
       // UI will automatically refresh via useCases hook refetch (FR-009)
     };

     // ... rest of component
   }
   ```

7. Pass handleClaim to CaseList component:
   ```typescript
   <CaseList
     onCaseSelect={handleCaseSelect}
     filter={filterValue}
     onClaim={handleClaim}
   />
   ```

**Files**:
- `src/components/CaseList/CaseList.tsx` (modify, add ~5 lines)
- `src/pages/CaseListPage.tsx` (modify, add ~15 lines)

**Parallel?**: No - depends on T012 for button existence.

**Notes**:
- claimCase returns Promise<boolean> from WP01
- Show alert on failure (concurrent claim or other error) - FR-010
- UI refresh happens automatically via useCases refetch - FR-009
- After claiming, case disappears from Unclaimed filter (default)
- Simple alert is sufficient for prototype; could be toast notification in production

**Validation**:
- [ ] Clicking claim button calls handleClaim
- [ ] Successful claim updates UI immediately
- [ ] Claimed case no longer visible in Unclaimed filter
- [ ] Claimed case visible in Claimed filter
- [ ] Failed claim shows error message
- [ ] No console errors during claim operation

---

### Subtask T014 – Add release button to `src/components/CaseDetail/CaseDetail.tsx`

**Purpose**: Add a release button to the case detail view for cases claimed by the current user.

**Steps**:

1. Open `src/components/CaseDetail/CaseDetail.tsx` and review existing structure.

2. Import necessary types and data:
   ```typescript
   import { TargetingCase } from '../../types/case';
   import { currentOfficer } from '../../services/mockData';
   ```

3. Update component props to accept release handler:
   ```typescript
   interface CaseDetailProps {
     targetingCase: TargetingCase;
     /** Handler for releasing a claimed case */
     onRelease?: (id: string) => void;
   }
   ```

4. Update component signature:
   ```typescript
   export function CaseDetail({ targetingCase, onRelease }: CaseDetailProps) {
   ```

5. Add helper to check if current user can release:
   ```typescript
   // Check if current user can release this case (FR-006, FR-007)
   const canRelease =
     targetingCase.claimStatus === 'claimed' &&
     targetingCase.claim?.officer.id === currentOfficer.id;
   ```

6. Add release button to the JSX (suggest placing near the top after case header):
   ```typescript
   <div style={containerStyle}>
     <div style={headerStyle}>
       <h2 style={nameStyle}>{targetingCase.individual.name}</h2>

       {/* Show claim status */}
       <div style={statusContainerStyle}>
         <span style={statusLabelStyle}>Status:</span>
         <span style={getStatusBadgeStyle(targetingCase.claimStatus)}>
           {targetingCase.claimStatus}
         </span>
         {targetingCase.claim && (
           <span style={officerTextStyle}>
             by {targetingCase.claim.officer.name}
           </span>
         )}
       </div>

       {/* Release button - only for cases claimed by current user */}
       {canRelease && onRelease && (
         <button
           onClick={() => onRelease(targetingCase.id)}
           style={releaseButtonStyle}
           aria-label="Release this case"
         >
           Release Case
         </button>
       )}
     </div>

     {/* ... existing case details (travel info, risk score, etc.) ... */}
   </div>
   ```

7. Add styling (at bottom of file):
   ```typescript
   const statusContainerStyle: React.CSSProperties = {
     display: 'flex',
     alignItems: 'center',
     gap: '8px',
     marginTop: '12px',
   };

   const statusLabelStyle: React.CSSProperties = {
     fontSize: '14px',
     fontWeight: 500,
     color: '#666',
   };

   const officerTextStyle: React.CSSProperties = {
     fontSize: '14px',
     color: '#666',
     fontStyle: 'italic',
   };

   const releaseButtonStyle: React.CSSProperties = {
     marginTop: '16px',
     padding: '8px 16px',
     fontSize: '14px',
     fontWeight: 500,
     color: '#fff',
     backgroundColor: '#d32f2f',
     border: 'none',
     borderRadius: '4px',
     cursor: 'pointer',
     transition: 'background-color 0.2s',
   };

   // Reuse getStatusBadgeStyle from CaseListRow or duplicate here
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

**Files**:
- `src/components/CaseDetail/CaseDetail.tsx` (modify, add ~80 lines including status display and button)

**Parallel?**: Yes - can proceed in parallel with T012/T013 (list view claim).

**Notes**:
- canRelease checks both claimStatus and officer ID (FR-007)
- Button only renders when canRelease is true
- Red button color indicates destructive action (releasing case)
- Show status badge for context (user sees "Claimed by Officer Smith")
- Release button appears below status display
- Status display helpful even when button not shown (for resolved or other officer's cases)

**Validation**:
- [ ] Release button visible only for cases claimed by current user
- [ ] No release button for unclaimed cases
- [ ] No release button for cases claimed by other officers
- [ ] No release button for resolved cases
- [ ] Status badge shows correct color/text
- [ ] Officer name displays for claimed/resolved cases

---

### Subtask T015 – Update `src/pages/CaseDetailPage.tsx` to wire release handler

**Purpose**: Connect the release button to the actual release operation from useCases hook.

**Steps**:

1. Open `src/pages/CaseDetailPage.tsx` and review existing structure.

2. Import useCases hook and get releaseCase handler:
   ```typescript
   import { useCases } from '../hooks/useCases';
   import { useNavigate } from 'react-router-dom';

   export function CaseDetailPage() {
     const { id } = useParams();
     const navigate = useNavigate();
     const { releaseCase } = useCases();

     // ... existing case fetch logic ...
   }
   ```

3. Add handleRelease function:
   ```typescript
   const handleRelease = async (caseId: string) => {
     const success = await releaseCase(caseId);
     if (success) {
       // Success - navigate back to list
       // Case will now appear in Unclaimed filter
       navigate('/cases');
     } else {
       // FR-010: Handle error (case may have been released already)
       alert('Failed to release case. It may have already been released.');
     }
   };
   ```

4. Pass handleRelease to CaseDetail component:
   ```typescript
   return (
     <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
       <button
         onClick={() => navigate('/cases')}
         style={backButtonStyle}
       >
         ← Back to List
       </button>

       {loading && <LoadingState />}
       {error && <ErrorState message={error.message} />}
       {!loading && !error && caseData && (
         <CaseDetail targetingCase={caseData} onRelease={handleRelease} />
       )}
       {!loading && !error && !caseData && <NotFoundState />}
     </div>
   );
   ```

5. Add back button styling if not already present:
   ```typescript
   const backButtonStyle: React.CSSProperties = {
     marginBottom: '24px',
     padding: '8px 16px',
     fontSize: '14px',
     color: '#1976d2',
     backgroundColor: '#fff',
     border: '1px solid #1976d2',
     borderRadius: '4px',
     cursor: 'pointer',
   };
   ```

**Files**:
- `src/pages/CaseDetailPage.tsx` (modify, add ~20 lines)

**Parallel?**: No - depends on T014 for button existence.

**Notes**:
- releaseCase returns Promise<boolean> from WP01
- Navigate back to list on success (user sees case in Unclaimed filter)
- Show alert on failure (case already released or other error)
- UI refresh happens automatically via useCases refetch
- Back button provides context for navigation flow

**Validation**:
- [ ] Clicking release button calls handleRelease
- [ ] Successful release navigates back to list page
- [ ] Released case appears in Unclaimed filter
- [ ] Failed release shows error message and stays on detail page
- [ ] No console errors during release operation
- [ ] Back button always works regardless of release action

---

## Test Strategy

Tests not explicitly required. Manual testing focus:

**Claim Flow (User Story 1)**:
1. Load case list (defaults to Unclaimed filter)
2. Click claim button on any unclaimed case
3. Verify case disappears from list (now claimed)
4. Change filter to Claimed
5. Verify case appears with current user as claiming officer
6. Attempt to claim already-claimed case → verify error handling

**Release Flow (User Story 4)**:
1. Change filter to Claimed
2. Click on case claimed by current user
3. Verify release button visible on detail page
4. Click release button
5. Verify navigation back to list
6. Verify case appears in Unclaimed filter

**Edge Cases**:
- Navigate to case claimed by another officer → no release button
- Navigate to unclaimed case → no release button
- Navigate to resolved case → no release button

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Concurrent claims in single-user prototype | Low | Alert message is sufficient; full backend would use locks/transactions |
| Navigation confusion after claim/release | Medium | Use clear filter defaults; consider success toast messages |
| Event propagation issues with claim button | High | Use stopPropagation() in T012 to prevent row click |
| User doesn't realize case moved to different filter | Medium | Consider brief success message or highlight filter change |

---

## Definition of Done Checklist

- [ ] All subtasks T012-T015 completed
- [ ] TypeScript compiles without errors
- [ ] Claim button visible only on unclaimed cases in list
- [ ] Clicking claim button claims case successfully
- [ ] Claimed case disappears from Unclaimed filter
- [ ] Claimed case appears in Claimed filter with officer name
- [ ] Release button visible only for cases claimed by current user
- [ ] Clicking release button releases case successfully
- [ ] Released case returns to Unclaimed status
- [ ] Navigation works correctly after claim/release
- [ ] Error handling works for failed claims/releases
- [ ] Manual test: Complete claim flow end-to-end
- [ ] Manual test: Complete release flow end-to-end
- [ ] Manual test: Verify FR-008 (no claim button on claimed cases)
- [ ] Manual test: Verify FR-007 (no release for other officer's cases)
- [ ] No console errors during claim/release operations

---

## Review Guidance

**Key Acceptance Checkpoints**:
1. **Claim Action**: Button placement, visibility rules, successful claim flow
2. **Release Action**: Button placement, visibility rules, successful release flow
3. **Error Handling**: Failed operations show user-friendly messages
4. **Navigation Flow**: Sensible navigation after actions (back to list, filter updates)
5. **Integration**: Works with filter from WP02, uses handlers from WP01

**What to Verify**:
- Run `npm run dev` and navigate to case list
- Test claiming unclaimed case → verify status change
- Verify claimed case shows in Claimed filter
- Navigate to detail page of claimed case (current user)
- Test releasing case → verify return to unclaimed
- Try claiming already-claimed case → verify error
- Try releasing another officer's case → verify no button shown

**Acceptance Scenarios from Spec**:
- ✅ User Story 1, Scenario 1: Claim unclaimed case → status changes, shows my name
- ✅ User Story 1, Scenario 2: Attempt claim on claimed case → action not available
- ✅ User Story 1, Scenario 3: After claiming, case disappears from default filter
- ✅ User Story 4, Scenario 1: Release my case → status changes to unclaimed
- ✅ User Story 4, Scenario 2: No release action for another officer's case
- ✅ User Story 4, Scenario 3: No release action for unclaimed case

---

## Activity Log

> **CRITICAL**: Activity log entries MUST be in chronological order (oldest first, newest last).

**Initial entry**:
- 2026-01-21T14:08:22Z – system – lane=planned – Prompt created.

---

### Updating Lane Status

To change this work package's lane, either:

1. **Edit directly**: Change the `lane:` field in frontmatter AND append activity log entry
2. **Use CLI**: `spec-kitty agent tasks move-task WP03 --to <lane> --note "message"`

The CLI command updates both frontmatter and activity log automatically (recommended).

**Valid lanes**: `planned`, `doing`, `for_review`, `done`

### Implementation Command

Since this WP depends on both WP01 and WP02, start with:

```bash
spec-kitty implement WP03 --base WP02
```

This will create a worktree at `.worktrees/002-case-claiming-and-status-filter-WP03/` branched from the WP02 branch (which already includes WP01 changes).
- 2026-01-21T15:06:08Z – claude-sonnet-4-5 – shell_pid=303170 – lane=doing – Started implementation via workflow command
- 2026-01-21T15:13:56Z – claude-sonnet-4-5 – shell_pid=303170 – lane=for_review – Ready for review: Claim and release actions implementation complete. All T012-T015 subtasks implemented with TypeScript compilation successful. Claim button added to list view with Actions column, release button added to detail view with status display, both wired to useCases hook handlers with error handling. UI updates immediately after operations. All functional requirements FR-002, FR-006-010 implemented.
- 2026-01-21T15:28:37Z – claude-sonnet-4-5 – shell_pid=311159 – lane=doing – Started review via workflow command
- 2026-01-21T15:31:06Z – claude-sonnet-4-5 – shell_pid=311159 – lane=done – Review passed: All claim and release functionality (T012-T015) correctly implemented. Claim button visible only for unclaimed cases with proper stopPropagation. Release button visible only for current user's claimed cases with canRelease check. Both wired to useCases hook handlers. Error handling with alerts for concurrent operations. UI updates immediately via optimistic updates. TypeScript compiles without errors. All functional requirements FR-002, FR-006-010 implemented. User Stories 1 & 4 fully satisfied. Code quality excellent. No issues found.
