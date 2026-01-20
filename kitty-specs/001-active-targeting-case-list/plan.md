# Implementation Plan: Active Targeting Case List

**Branch**: `001-active-targeting-case-list` | **Date**: 2026-01-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/kitty-specs/001-active-targeting-case-list/spec.md`

## Summary

Build a case list view for targeting analysts to view and select active targeting cases. The implementation uses React 18 with TypeScript, custom table components (no UI library), and mock data services designed for easy API integration later.

## Technical Context

**Language/Version**: TypeScript 4.9+ with React 18
**Primary Dependencies**: React 18, React Router (for navigation)
**Storage**: Mock data service (API-ready interfaces for future integration)
**Testing**: Jest with React Testing Library, 80% coverage target
**Target Platform**: Web browser (Docker/Kubernetes deployment)
**Project Type**: Web frontend (UI-first, mock data)
**Performance Goals**: LCP < 2.5s, FID < 100ms, CLS < 0.1 (per constitution); list loads < 2s (per spec SC-004)
**Constraints**: Case selection within 10 seconds (SC-001), no horizontal scroll for case data (SC-002)
**Scale/Scope**: Single feature - list view with sorting and navigation to detail view

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Requirement | Status | Notes |
|-------------|--------|-------|
| TypeScript 4.9+ with React 18 | ✅ PASS | Using as specified |
| Strict TypeScript configuration | ✅ PASS | Will enable strict mode |
| Jest for unit/integration testing | ✅ PASS | Using Jest + RTL |
| 80% line coverage target | ✅ PASS | Coverage target set |
| Tests for all new features | ✅ PASS | Test plan included |
| Core Web Vitals targets | ✅ PASS | LCP/FID/CLS targets noted |
| Docker-only deployment | ✅ PASS | Docker build planned |
| Environment configuration via env vars | ✅ PASS | API URLs via env vars |

**Gate Status**: PASSED - No violations

## Project Structure

### Documentation (this feature)

```
kitty-specs/001-active-targeting-case-list/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (created by /spec-kitty.tasks)
```

### Source Code (repository root)

```
src/
├── components/
│   ├── CaseList/
│   │   ├── CaseList.tsx           # Main list component
│   │   ├── CaseList.test.tsx      # Unit tests
│   │   ├── CaseListRow.tsx        # Individual case row
│   │   ├── CaseListHeader.tsx     # Sortable column headers
│   │   ├── EmptyState.tsx         # No cases message
│   │   └── index.ts               # Barrel export
│   └── CaseDetail/
│       ├── CaseDetail.tsx         # Detail view placeholder
│       ├── CaseDetail.test.tsx    # Unit tests
│       └── index.ts               # Barrel export
├── pages/
│   ├── CaseListPage.tsx           # Page wrapper with routing
│   └── CaseDetailPage.tsx         # Detail page wrapper
├── services/
│   ├── caseService.ts             # API interface (mock implementation)
│   ├── caseService.test.ts        # Service tests
│   └── mockData.ts                # Mock case data
├── types/
│   └── case.ts                    # TypeScript interfaces
└── hooks/
    ├── useCases.ts                # Data fetching hook
    └── useSorting.ts              # Sorting logic hook

tests/
├── integration/
│   └── caseListFlow.test.tsx      # E2E user flow tests
└── unit/
    └── [co-located with source]
```

**Structure Decision**: Web frontend structure with components, pages, services, types, and hooks directories. Tests co-located with source files for unit tests, separate integration test directory for flow tests.

## Engineering Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Data Layer | Mock service with API-ready interfaces | Allows UI development without backend dependency |
| UI Approach | Custom React components, native HTML table | Minimal dependencies, full control, easy to test |
| State Management | React hooks (useState, useEffect) | Simple feature, no need for Redux/Context |
| Routing | React Router | Standard navigation between list and detail views |
| Sorting | Client-side with useSorting hook | Mock data is in-memory; hook can be swapped for server-side later |

## Complexity Tracking

*No constitution violations - table empty*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| - | - | - |
