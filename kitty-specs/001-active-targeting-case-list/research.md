# Research: Active Targeting Case List

**Feature**: 001-active-targeting-case-list
**Date**: 2026-01-20
**Status**: Complete

## Research Summary

This document captures technical decisions and rationale for the Active Targeting Case List feature. Given the UI-first approach with mock data, research focused on React patterns and component architecture.

---

## Decision 1: Data Layer Architecture

**Decision**: Mock data service with typed interfaces

**Rationale**:
- Allows frontend development to proceed without backend dependency
- TypeScript interfaces define the contract for future API integration
- Mock service implements the same interface as the future real service
- Easy swap: change import from `mockCaseService` to `apiCaseService`

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Direct API calls | Backend not available yet |
| GraphQL mock | Over-engineering for this scope |
| JSON file import | Less flexible than service pattern |

**Implementation Pattern**:
```typescript
// Interface (types/case.ts)
interface CaseService {
  getActiveCases(): Promise<TargetingCase[]>;
  getCaseById(id: string): Promise<TargetingCase | null>;
}

// Mock implementation (services/caseService.ts)
export const caseService: CaseService = {
  getActiveCases: async () => mockCases,
  getCaseById: async (id) => mockCases.find(c => c.id === id) ?? null,
};
```

---

## Decision 2: Sortable Table Implementation

**Decision**: Custom React table with native HTML elements

**Rationale**:
- Full control over accessibility (ARIA attributes)
- No library lock-in or bundle size increase
- Matches "vanilla React" requirement from planning
- Sorting state managed via custom hook for reusability

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| TanStack Table | Adds dependency, complexity for simple use case |
| MUI DataGrid | Large bundle, design system lock-in |
| AG Grid | Commercial license, overkill for this feature |

**Implementation Pattern**:
```typescript
// useSorting hook
function useSorting<T>(data: T[], defaultSort: SortConfig) {
  const [sortConfig, setSortConfig] = useState(defaultSort);

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      // Multi-level sort: primary + secondary
    });
  }, [data, sortConfig]);

  return { sortedData, sortConfig, setSortConfig };
}
```

---

## Decision 3: Navigation Pattern

**Decision**: React Router with URL-based case selection

**Rationale**:
- Standard React pattern for SPA navigation
- Deep linking support (share case URLs)
- Browser back/forward works naturally
- Matches spec requirement for list ↔ detail navigation

**Routes**:
| Route | Component | Description |
|-------|-----------|-------------|
| `/cases` | CaseListPage | Active cases list view |
| `/cases/:caseId` | CaseDetailPage | Individual case detail view |

---

## Decision 4: Empty State and Error Handling

**Decision**: Dedicated EmptyState component with clear messaging

**Rationale**:
- Spec FR-006 requires clear indication when no active cases
- Component reusable for other list views
- Accessible with proper ARIA labels

**States to Handle**:
| State | Display |
|-------|---------|
| Loading | Skeleton or spinner |
| Empty (no cases) | "No active cases available" message |
| Data present | Case list table |
| Error | Error message with retry option |

---

## Decision 5: Missing Data Display

**Decision**: Display available data with visual indicator for missing fields

**Rationale**:
- Spec FR-007 requires graceful handling of missing data
- Use consistent "—" or "Unknown" placeholder
- Optional: subtle visual styling (e.g., muted text color)

**Example**:
| Name | Nationality | Departure Port |
|------|-------------|----------------|
| John Smith | USA | — |
| Jane Doe | Unknown | LAX |

---

## Outstanding Items

None - all clarifications resolved during planning phase.
