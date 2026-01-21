# Implementation Plan: Case Claiming and Status Filter

**Branch**: `002-case-claiming-and-status-filter` | **Date**: 2026-01-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/kitty-specs/002-case-claiming-and-status-filter/spec.md`

## Summary

Extend the Active Targeting Case List with case claiming and workflow management. Officers can claim unclaimed cases from the list view, release claimed cases from the detail view, and filter the list by claim status. Uses in-memory React state for claim data with a hardcoded mock officer identity.

## Technical Context

**Language/Version**: TypeScript 5.x with React 18
**Primary Dependencies**: React 18, React Router DOM 7.x, Vite 6.x
**Storage**: In-memory React state (no persistence)
**Testing**: Jest (per constitution, 80% coverage target)
**Target Platform**: Web browser (desktop)
**Project Type**: Single frontend web application
**Performance Goals**: Responsive UI, filter/claim actions < 100ms
**Constraints**: No backend, single mock user identity
**Scale/Scope**: 18 mock cases, single user prototype

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Requirement | Status | Notes |
|-------------|--------|-------|
| TypeScript 4.9+ with React 18 | PASS | Using TypeScript 5.x, React 18 |
| Jest testing, 80% coverage | PASS (WP04) | Dedicated testing work package (WP04) with 7 subtasks covering unit, component, and integration tests |
| Docker deployment | N/A | No deployment changes in this feature |
| Strict TypeScript | PASS | Existing tsconfig has strict mode |

**Pre-Phase 0 Gate**: PASS - No violations requiring justification.

## Project Structure

### Documentation (this feature)

```
kitty-specs/002-case-claiming-and-status-filter/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0: Planning decisions
├── data-model.md        # Phase 1: Type definitions
├── checklists/
│   └── requirements.md  # Quality checklist
└── tasks.md             # Phase 2 output (NOT created by /spec-kitty.plan)
```

### Source Code (repository root)

```
src/
├── types/
│   ├── case.ts              # Extended with ClaimStatus, CaseClaim, Officer
│   └── caseDisplay.ts       # Extended with claim display fields
├── services/
│   ├── mockData.ts          # Updated with claim status data
│   └── caseService.ts       # Add claim/release functions
├── components/
│   ├── CaseList/
│   │   ├── CaseList.tsx         # Add filter prop
│   │   ├── CaseListHeader.tsx   # Add status column
│   │   ├── CaseListRow.tsx      # Add status badge, claim button
│   │   └── StatusFilter.tsx     # NEW: Filter dropdown
│   └── CaseDetail/
│       └── CaseDetail.tsx       # Add release button
├── hooks/
│   └── useCases.ts          # Add claim/release handlers
├── pages/
│   ├── CaseListPage.tsx     # Add filter state management
│   └── CaseDetailPage.tsx   # Wire release action
└── utils/
    └── caseTransform.ts     # Update transformation for claim fields
```

**Structure Decision**: Extends existing single frontend structure from feature 001. No new directories required except `StatusFilter.tsx` component.

## Component Design

### StatusFilter Component (New)

```
┌─────────────────────────────────────┐
│ Status: [Unclaimed ▼]               │
└─────────────────────────────────────┘
         │
         ├── Unclaimed (default)
         ├── Claimed
         ├── Resolved
         └── All
```

- Controlled component receiving `value` and `onChange` props
- Renders as `<select>` or button group
- Placed above case list table

### CaseListRow Updates

```
┌──────┬────────┬─────┬─────────┬──────────────────┬─────────┐
│ Name │ ... │ Status │ Claimed By │ Actions        │
├──────┼────────┼─────┼─────────┼──────────────────┼─────────┤
│ John │ ... │ Unclaimed │ —         │ [Claim]        │
│ Jane │ ... │ Claimed   │ Officer S │ —              │
└──────┴────────┴─────┴─────────┴──────────────────┴─────────┘
```

- Status badge with visual distinction (color/icon)
- "Claimed By" column shows officer name or dash
- Claim button visible only for unclaimed cases

### CaseDetail Updates

```
┌─────────────────────────────────────┐
│ Case: John Smith                    │
│ Status: Claimed by Officer Smith    │
│                                     │
│ [Release Case]  ← Only for cases    │
│                   claimed by        │
│                   current user      │
└─────────────────────────────────────┘
```

- Release button only visible when current user claimed the case
- Calls release handler to set status back to 'unclaimed'

## State Management

```
CaseListPage
├── filterValue: StatusFilterValue (default: 'unclaimed')
├── cases: TargetingCase[] (from useCases hook)
└── filteredCases: derived from cases + filterValue

useCases hook
├── cases: TargetingCase[]
├── claimCase(caseId: string): void
└── releaseCase(caseId: string): void
```

Filter logic:
- `'all'`: Show all cases
- `'unclaimed'`: Show cases where `claimStatus === 'unclaimed'`
- `'claimed'`: Show cases where `claimStatus === 'claimed'`
- `'resolved'`: Show cases where `claimStatus === 'resolved'`

## Implementation Notes

1. **Current User**: Hardcoded as `{ id: 'officer-001', name: 'Officer Smith' }` in mock data
2. **Claim Action**: Updates case in state, sets `claimStatus: 'claimed'` and adds `claim` object
3. **Release Action**: Available only on detail page, resets `claimStatus: 'unclaimed'` and removes `claim`
4. **Filter Default**: Must default to 'unclaimed' on page load (FR-005)
5. **Immediate Update**: UI must reflect claim/release changes immediately (FR-009)

## Complexity Tracking

*No constitution violations requiring justification.*

| Aspect | Complexity | Rationale |
|--------|------------|-----------|
| New component (StatusFilter) | Low | Simple controlled select |
| Type extensions | Low | Additive changes only |
| State management | Low | Extends existing pattern |
| Testing | Medium | Need to cover claim/release flows |
