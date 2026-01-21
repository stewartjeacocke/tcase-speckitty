# Research: Case Claiming and Status Filter

**Feature**: 002-case-claiming-and-status-filter
**Date**: 2026-01-21

## Planning Decisions

### Decision 1: State Persistence

**Decision**: In-memory React state

**Rationale**:
- Consistent with feature 001's approach using React state for case data
- Simplest implementation for prototype/demo
- No backend infrastructure required
- State resets on page refresh (acceptable for demo)

**Alternatives Considered**:
- LocalStorage: Would persist across refreshes but adds complexity without backend validation
- Mock API: Better prep for backend but over-engineering for current scope

### Decision 2: Current User Identity

**Decision**: Hardcoded mock officer

**Rationale**:
- No authentication system exists in the application
- Single mock user ("Officer Smith") sufficient for demonstrating claiming behavior
- Keeps implementation focused on core claiming/filtering functionality

**Alternatives Considered**:
- User selector dropdown: Would enable multi-user testing but adds UI complexity beyond requirements

## Technical Research

### Extending Existing Types

The current `TargetingCase` type has a `status` field of type `CaseStatus = 'active' | 'closed'`. This represents whether the case is open or completed, not claim status.

**Approach**: Add separate claim-related fields rather than overloading the existing `status` field:
- `claimStatus`: 'unclaimed' | 'claimed' | 'resolved'
- `claimedBy`: Officer information (optional, present when claimed)
- `claimedAt`: Timestamp (optional)

This keeps case lifecycle status (`active`/`closed`) separate from workflow status (`unclaimed`/`claimed`/`resolved`).

### Filter State Management

Filter state will be managed in `CaseListPage` component using `useState`:
- Default value: `'unclaimed'`
- Persists only during component lifetime
- Filter options: Unclaimed, Claimed, Resolved, All

### Claim Actions

**List View (Claim)**:
- Add "Claim" button to `CaseListRow` for unclaimed cases
- Button calls handler in parent component to update state
- Hide button for already-claimed cases (FR-008)

**Detail View (Release)**:
- Add "Release" button to `CaseDetail` for cases claimed by current user
- Button only visible when `claimedBy` matches current user
- Returns case to 'unclaimed' status

### Concurrent Claim Handling

For in-memory state, concurrent claims are not a real concern (single browser). However, the UI should:
- Immediately reflect claim state changes
- Show error toast if attempting to claim already-claimed case (race condition check)

## Constitution Compliance

| Requirement | Status | Notes |
|-------------|--------|-------|
| TypeScript 4.9+ with React 18 | Compliant | Using existing stack |
| Jest testing, 80% coverage | Compliant | Will add tests for new components |
| Docker deployment | N/A | No changes to deployment |
