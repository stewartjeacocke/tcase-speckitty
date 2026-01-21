# Feature Specification: Case Claiming and Status Filter

**Feature Branch**: `002-case-claiming-and-status-filter`
**Created**: 2026-01-21
**Status**: Draft
**Input**: User description: "Enable a targeting officer to claim an active targeting case to work on. Enable targeting officers to filter the active targeting cases to those that are unclaimed. The default status for the filter is to only show unclaimed cases. Show the status of each active targeting case. Case status can be unclaimed, claimed or resolved."

## Overview

This feature extends the Active Targeting Case List to support case ownership and workflow management. Targeting officers can claim cases to indicate they are working on them, filter the list by claim status, and release cases when needed. This enables better workload distribution and prevents multiple officers from unknowingly working on the same case.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Claim a Case from the List (Priority: P1)

As a targeting officer, I need to claim an unclaimed case from the case list so that other officers know I am working on it and won't duplicate my efforts.

**Why this priority**: This is the core action that enables case ownership. Without claiming, the entire feature has no value.

**Independent Test**: Can be tested by displaying a list with unclaimed cases, clicking claim on one, and verifying the case shows as claimed by the current officer.

**Acceptance Scenarios**:

1. **Given** I am viewing the case list with unclaimed cases, **When** I click the claim action on an unclaimed case, **Then** the case status changes to "claimed" and shows my name as the claiming officer.
2. **Given** I am viewing the case list, **When** I attempt to claim a case that is already claimed by another officer, **Then** the claim action is not available for that case.
3. **Given** I have just claimed a case, **When** I view the case list with default filter, **Then** the case I claimed no longer appears (since filter defaults to unclaimed).

---

### User Story 2 - Filter Cases by Status (Priority: P1)

As a targeting officer, I need to filter the case list by claim status so that I can focus on unclaimed cases that need attention or find cases I have claimed.

**Why this priority**: Filtering is essential for officers to manage their workload and find relevant cases. Without it, the list becomes unusable as cases get claimed.

**Independent Test**: Can be tested by loading the case list and verifying the default filter shows only unclaimed cases, then changing the filter to see other statuses.

**Acceptance Scenarios**:

1. **Given** I navigate to the case list, **When** the page loads, **Then** the filter defaults to "Unclaimed" and only unclaimed cases are displayed.
2. **Given** I am viewing the case list with the unclaimed filter, **When** I change the filter to "All", **Then** I see cases of all statuses (unclaimed, claimed, and resolved).
3. **Given** I am viewing the case list, **When** I change the filter to "Claimed", **Then** I see only cases that have been claimed (showing who claimed each).
4. **Given** I am viewing the case list, **When** I change the filter to "Resolved", **Then** I see only cases that have been resolved.

---

### User Story 3 - View Case Status in List (Priority: P2)

As a targeting officer, I need to see the status of each case in the list so that I can quickly understand the state of cases without opening each one.

**Why this priority**: Status visibility supports the filtering feature and helps officers understand the case landscape at a glance.

**Independent Test**: Can be tested by viewing the case list and verifying each row displays its status badge and claiming officer name (if claimed).

**Acceptance Scenarios**:

1. **Given** I am viewing the case list with "All" filter, **When** I look at an unclaimed case, **Then** I see "Unclaimed" status displayed.
2. **Given** I am viewing the case list with "All" filter, **When** I look at a claimed case, **Then** I see "Claimed" status and the name of the officer who claimed it.
3. **Given** I am viewing the case list with "All" filter, **When** I look at a resolved case, **Then** I see "Resolved" status displayed.

---

### User Story 4 - Release a Claimed Case (Priority: P3)

As a targeting officer, I need to release a case I have claimed from the case detail view so that another officer can work on it if I can no longer continue.

**Why this priority**: While important for workflow flexibility, this is a secondary action that happens less frequently than claiming.

**Independent Test**: Can be tested by navigating to a case detail page for a case I claimed, clicking release, and verifying the case returns to unclaimed status.

**Acceptance Scenarios**:

1. **Given** I am viewing the detail page of a case I claimed, **When** I click the release action, **Then** the case status changes to "unclaimed" and is no longer assigned to me.
2. **Given** I am viewing the detail page of a case claimed by another officer, **When** I look for a release action, **Then** no release action is available to me.
3. **Given** I am viewing the detail page of an unclaimed case, **When** I look for a release action, **Then** no release action is available (case is already unclaimed).

---

### Edge Cases

- What happens when an officer tries to claim a case that was just claimed by another officer (race condition)? The system should show an error message and refresh the case status.
- What happens when an officer tries to release a case that was already released? The system should handle gracefully and show current status.
- Can a claimed case be resolved by someone other than the claiming officer? Only the claiming officer can resolve or release a case.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display the claim status (unclaimed, claimed, resolved) for each case in the list view.
- **FR-002**: System MUST allow a targeting officer to claim an unclaimed case from the case list.
- **FR-003**: System MUST record which officer claimed a case and display their name alongside claimed cases.
- **FR-004**: System MUST provide a status filter on the case list with options: Unclaimed, Claimed, Resolved, All.
- **FR-005**: System MUST default the status filter to "Unclaimed" when the case list loads.
- **FR-006**: System MUST allow a targeting officer to release a case they claimed from the case detail page.
- **FR-007**: System MUST NOT allow an officer to release a case claimed by another officer.
- **FR-008**: System MUST NOT display the claim action for cases that are already claimed.
- **FR-009**: System MUST update the case list immediately after a claim or release action.
- **FR-010**: System MUST prevent claiming a case that was claimed by another officer since the list loaded (handle concurrent claims gracefully with an error message).

### Key Entities

- **Case Status**: The claim state of a targeting case. Values: unclaimed (no officer assigned), claimed (officer is working on it), resolved (work completed). Transitions: unclaimed → claimed → resolved, or claimed → unclaimed (release).
- **Case Claim**: The relationship between a case and the officer who claimed it. Includes the officer's identity and timestamp of claim.
- **Targeting Officer**: The user who can claim, release, and work on cases. Each officer has a unique identity displayed when they claim cases.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Officers can claim an unclaimed case with a single click from the list view.
- **SC-002**: The case list loads with the unclaimed filter applied by default, showing only actionable cases.
- **SC-003**: 95% of officers can successfully claim a case and verify it shows their name on first attempt.
- **SC-004**: Officers can change the status filter and see updated results within 1 second.
- **SC-005**: Officers can release a case they claimed from the detail page with a single click.
- **SC-006**: Case status is clearly visible on each row in the list, distinguishable at a glance.

## Assumptions

- The current user's identity (targeting officer) is available to the system for attribution when claiming cases.
- Only the officer who claimed a case can release or resolve it.
- Resolved cases remain visible in the list (with "Resolved" filter) but cannot be claimed or modified.
- The existing case list sorting functionality continues to work with filtered results.
