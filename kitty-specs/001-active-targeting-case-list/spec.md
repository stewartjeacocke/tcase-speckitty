# Feature Specification: Active Targeting Case List

**Feature Branch**: `001-active-targeting-case-list`
**Created**: 2026-01-20
**Status**: Draft
**Input**: User description: "A way for a targeting analyst to view all active targeting cases and select a case to work on."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Active Cases at a Glance (Priority: P1)

As a targeting analyst, I need to see a list of all active targeting cases with key information displayed at a glance, so I can quickly assess my workload and identify which cases need attention.

**Why this priority**: This is the core functionality - without the ability to view cases, analysts cannot perform their primary job function. This delivers immediate value by providing visibility into the active caseload.

**Independent Test**: Can be fully tested by loading the case list view and verifying all active cases appear with the required data fields (name, nationality, risk score, arrival date/time, departure port, arrival port).

**Acceptance Scenarios**:

1. **Given** I am a logged-in targeting analyst, **When** I navigate to the case list view, **Then** I see all active (unclosed) targeting cases displayed in a list format
2. **Given** the case list is displayed, **When** I look at any case row, **Then** I can see the individual's name, nationality, risk score, arrival date and time, departure port, and arrival port
3. **Given** there are active cases in the system, **When** the list loads, **Then** cases are sorted by arrival time (soonest first) with risk score (highest first) as secondary sort
4. **Given** there are no active cases in the system, **When** I view the case list, **Then** I see a clear message indicating no active cases are available

---

### User Story 2 - Select a Case to Work On (Priority: P1)

As a targeting analyst, I need to select a case from the list to view its full details, so I can review all relevant information and take appropriate action.

**Why this priority**: Selection and navigation to detail view is essential for analysts to actually work on cases. Without this, the list is view-only and provides no actionable workflow.

**Independent Test**: Can be fully tested by clicking/selecting a case from the list and verifying navigation to the detailed case view occurs.

**Acceptance Scenarios**:

1. **Given** I am viewing the active case list, **When** I select a case, **Then** I am navigated to the detailed case view for that individual
2. **Given** I select a case, **When** the detail view loads, **Then** I can see more comprehensive information about the targeting case
3. **Given** I am on the detail view, **When** I want to return to the list, **Then** I can navigate back to the case list

---

### User Story 3 - Re-order the Case List (Priority: P2)

As a targeting analyst, I need to re-sort the case list by different columns, so I can prioritize my work based on different criteria depending on operational needs.

**Why this priority**: While the default sort handles most use cases, analysts need flexibility to re-prioritize based on changing operational circumstances (e.g., focus on a specific port, or high-risk cases regardless of arrival time).

**Independent Test**: Can be fully tested by clicking on column headers and verifying the list re-sorts accordingly.

**Acceptance Scenarios**:

1. **Given** I am viewing the case list, **When** I click on a column header, **Then** the list is re-sorted by that column
2. **Given** I have sorted by a column in ascending order, **When** I click the same column header again, **Then** the sort order toggles to descending
3. **Given** I have applied a custom sort, **When** I want to return to the default sort, **Then** I can reset to the default sort order (arrival time, then risk score)

---

### Edge Cases

- What happens when an analyst views the list and a case is closed by another user? The case should be removed from the list on next refresh or update.
- How does the system handle cases with missing data (e.g., unknown departure port)? Display available information with appropriate indication for missing fields.
- What happens when two analysts select the same case simultaneously? Both can view the detail; case assignment/locking is outside the scope of this feature.
- How does the system handle a very large number of active cases? The list should support pagination or virtual scrolling to maintain performance.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display all active (unclosed) targeting cases in a list view
- **FR-002**: System MUST display the following information for each case: individual's name, nationality, risk score, arrival date and time, departure port, and arrival port
- **FR-003**: System MUST sort the case list by arrival time (soonest first) by default, with risk score (highest first) as secondary sort criteria
- **FR-004**: Users MUST be able to re-sort the list by clicking on any column header
- **FR-005**: Users MUST be able to select a case to navigate to its detailed view
- **FR-006**: System MUST clearly indicate when no active cases are available
- **FR-007**: System MUST handle missing data gracefully by displaying available information and indicating missing fields

### Key Entities

- **Targeting Case**: Represents a case for an individual arriving at the border. Key attributes: case status (active/closed), individual name, nationality, risk score, arrival date/time, departure port, arrival port
- **Individual**: The person associated with a targeting case. Identified by name and nationality within case context
- **Port**: A departure or arrival location. Identified by port name/code

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Analysts can identify and select a case to work on within 10 seconds of viewing the list
- **SC-002**: All required case information (name, nationality, risk score, arrival date/time, departure port, arrival port) is visible without scrolling horizontally on standard desktop displays
- **SC-003**: 95% of analysts can successfully navigate from list to case detail on first attempt without assistance
- **SC-004**: List view loads and displays cases within 2 seconds under normal operating conditions
- **SC-005**: Analysts report the default sort order (arrival time, then risk score) matches their workflow needs at least 80% of the time
