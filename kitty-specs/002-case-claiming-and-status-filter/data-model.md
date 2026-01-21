# Data Model: Case Claiming and Status Filter

**Feature**: 002-case-claiming-and-status-filter
**Date**: 2026-01-21

## Type Extensions

### ClaimStatus (New)

```typescript
/**
 * Workflow status for case claiming.
 * Separate from CaseStatus (active/closed) which tracks case lifecycle.
 */
export type ClaimStatus = 'unclaimed' | 'claimed' | 'resolved';
```

**State Transitions**:
```
unclaimed → claimed   (officer claims case)
claimed → unclaimed   (officer releases case)
claimed → resolved    (officer resolves case)
```

### Officer (New)

```typescript
/**
 * Targeting officer who can claim and work on cases.
 */
export interface Officer {
  /** Unique identifier for the officer */
  id: string;
  /** Display name shown in UI */
  name: string;
}
```

### CaseClaim (New)

```typescript
/**
 * Claim information for a targeting case.
 * Optional - only present when case is claimed or resolved.
 */
export interface CaseClaim {
  /** Officer who claimed the case */
  officer: Officer;
  /** Timestamp when claimed (ISO 8601) */
  claimedAt: string;
}
```

### TargetingCase (Extended)

Add to existing `TargetingCase` interface in `src/types/case.ts`:

```typescript
export interface TargetingCase {
  // ... existing fields ...

  /** Workflow claim status */
  claimStatus: ClaimStatus;
  /** Claim details (present when claimed or resolved) */
  claim?: CaseClaim;
}
```

### CaseListItem (Extended)

Add to existing `CaseListItem` interface in `src/types/caseDisplay.ts`:

```typescript
export interface CaseListItem {
  // ... existing fields ...

  /** Workflow claim status for display */
  claimStatus: ClaimStatus;
  /** Name of claiming officer, empty string if unclaimed */
  claimedByName: string;
  /** Whether current user can claim this case */
  canClaim: boolean;
}
```

### StatusFilterValue (New)

```typescript
/**
 * Filter options for the case list status filter.
 */
export type StatusFilterValue = 'unclaimed' | 'claimed' | 'resolved' | 'all';
```

## Mock Data Updates

Update `src/services/mockData.ts` to include claim status:

```typescript
// Add mock current user
export const currentOfficer: Officer = {
  id: 'officer-001',
  name: 'Officer Smith',
};

// Update mockCases to include claimStatus
// Most cases: claimStatus: 'unclaimed'
// Some cases: claimStatus: 'claimed' with claim object
// Some cases: claimStatus: 'resolved' with claim object
```

**Distribution for testing**:
- 12 cases: `unclaimed`
- 4 cases: `claimed` (2 by current user, 2 by other officers)
- 2 cases: `resolved`

## Entity Relationships

```
┌─────────────────┐
│ TargetingCase   │
├─────────────────┤
│ id              │
│ status          │◄── CaseStatus (active/closed)
│ claimStatus     │◄── ClaimStatus (unclaimed/claimed/resolved)
│ claim?          │───┐
│ individual      │   │
│ travel          │   │
│ riskScore       │   │
└─────────────────┘   │
                      │
┌─────────────────┐   │
│ CaseClaim       │◄──┘
├─────────────────┤
│ officer         │───┐
│ claimedAt       │   │
└─────────────────┘   │
                      │
┌─────────────────┐   │
│ Officer         │◄──┘
├─────────────────┤
│ id              │
│ name            │
└─────────────────┘
```

## Validation Rules

| Field | Rule |
|-------|------|
| `claimStatus` | Required, one of: 'unclaimed', 'claimed', 'resolved' |
| `claim` | Required when claimStatus is 'claimed' or 'resolved'; must be undefined when 'unclaimed' |
| `claim.officer.id` | Required, non-empty string |
| `claim.officer.name` | Required, non-empty string |
| `claim.claimedAt` | Required, valid ISO 8601 timestamp |

## Backwards Compatibility

Existing mock data lacks `claimStatus` and `claim` fields. Update strategy:
1. Add `claimStatus: 'unclaimed'` to all existing mock cases
2. Modify select cases to demonstrate claimed/resolved states
3. No migration needed (in-memory data only)
