---
work_package_id: "WP03"
subtasks:
  - "T013"
  - "T014"
  - "T015"
title: "User Story 2 - Case Selection & Navigation"
phase: "Phase 1 - Core Features"
lane: "done"
assignee: ""
agent: "claude-opus-4-5"
shell_pid: "135727"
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

# Work Package Prompt: WP03 – User Story 2 - Case Selection & Navigation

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
spec-kitty implement WP03 --base WP02
```

This creates a worktree based on WP02's completed work.

---

## Objectives & Success Criteria

**Objective**: Enable analysts to select a case from the list to view its details, and navigate back to the list (User Story 2).

**Success Criteria** (from spec):
- [ ] Selecting a case navigates to the detailed case view (FR-005)
- [ ] Detail view shows comprehensive case information
- [ ] Can navigate back to the case list from detail view
- [ ] Deep linking works (direct URL to `/cases/:caseId`)
- [ ] Browser back/forward navigation works naturally
- [ ] 95% of analysts can navigate list → detail on first attempt (SC-003)

**User Story Reference**:
> As a targeting analyst, I need to select a case from the list to view its full details, so I can review all relevant information and take appropriate action.

---

## Context & Constraints

**Reference Documents**:
- Spec: `kitty-specs/001-active-targeting-case-list/spec.md` (User Story 2 acceptance scenarios)
- Plan: `kitty-specs/001-active-targeting-case-list/plan.md` (routing configuration)
- Research: `kitty-specs/001-active-targeting-case-list/research.md` (Navigation Pattern decision)

**Dependencies from WP01**:
- Types: `TargetingCase`
- Services: `caseService.getCaseById(id)`

**Dependencies from WP02**:
- Components: `CaseListPage` (already has navigation handler)
- Routing: Uses `useNavigate` from react-router-dom

**Technical Stack**:
- React Router v6 for navigation
- React 18 with functional components

**Routes to Configure**:
| Route | Component | Description |
|-------|-----------|-------------|
| `/cases` | CaseListPage | Active cases list view |
| `/cases/:caseId` | CaseDetailPage | Individual case detail view |

---

## Subtasks & Detailed Guidance

### Subtask T013 – Create CaseDetail component in `src/components/CaseDetail/CaseDetail.tsx`

**Purpose**: Display comprehensive information about a single targeting case.

**Steps**:
1. Create directory `src/components/CaseDetail/` if needed
2. Create `CaseDetail.tsx`:
   ```typescript
   import React from 'react';
   import { TargetingCase } from '../../types/case';

   interface CaseDetailProps {
     targetingCase: TargetingCase;
   }

   export function CaseDetail({ targetingCase }: CaseDetailProps) {
     const { individual, travel, riskScore, createdAt, updatedAt, id } = targetingCase;

     return (
       <article aria-labelledby="case-title">
         <header style={headerStyle}>
           <h2 id="case-title" style={{ margin: 0, fontSize: '20px' }}>
             {individual.name}
           </h2>
           <RiskBadge score={riskScore} />
         </header>

         <div style={gridStyle}>
           <Section title="Individual Information">
             <DataRow label="Name" value={individual.name} />
             <DataRow
               label="Nationality"
               value={individual.nationality}
               fallback="Unknown"
             />
           </Section>

           <Section title="Travel Information">
             <DataRow
               label="Arrival Date & Time"
               value={formatDateTime(travel.arrivalDateTime)}
             />
             <DataRow
               label="Departure Port"
               value={travel.departurePort?.name}
               fallback="Unknown"
               subtext={travel.departurePort?.code}
             />
             <DataRow
               label="Arrival Port"
               value={travel.arrivalPort?.name}
               fallback="Unknown"
               subtext={travel.arrivalPort?.code}
             />
           </Section>

           <Section title="Case Information">
             <DataRow label="Case ID" value={id} />
             <DataRow label="Risk Score" value={`${riskScore}/100`} />
             <DataRow label="Created" value={formatDateTime(createdAt)} />
             <DataRow label="Last Updated" value={formatDateTime(updatedAt)} />
           </Section>
         </div>
       </article>
     );
   }

   // Helper components
   function Section({ title, children }: { title: string; children: React.ReactNode }) {
     return (
       <section style={sectionStyle}>
         <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px', color: '#333' }}>
           {title}
         </h3>
         <dl style={{ margin: 0 }}>{children}</dl>
       </section>
     );
   }

   function DataRow({
     label,
     value,
     fallback = '—',
     subtext,
   }: {
     label: string;
     value?: string | number | null;
     fallback?: string;
     subtext?: string;
   }) {
     const displayValue = value ?? fallback;
     const isMissing = !value;

     return (
       <div style={{ marginBottom: '8px' }}>
         <dt style={{ fontSize: '12px', color: '#666', marginBottom: '2px' }}>{label}</dt>
         <dd style={{ margin: 0, fontSize: '14px', color: isMissing ? '#999' : '#333' }}>
           {displayValue}
           {subtext && <span style={{ color: '#666', marginLeft: '8px' }}>({subtext})</span>}
         </dd>
       </div>
     );
   }

   function RiskBadge({ score }: { score: number }) {
     const color = score >= 70 ? '#d32f2f' : score >= 40 ? '#f57c00' : '#388e3c';
     return (
       <span
         style={{
           display: 'inline-block',
           padding: '4px 12px',
           borderRadius: '16px',
           backgroundColor: color,
           color: 'white',
           fontWeight: 600,
           fontSize: '14px',
         }}
       >
         Risk: {score}
       </span>
     );
   }

   function formatDateTime(isoString: string): string {
     const date = new Date(isoString);
     return date.toLocaleString('en-US', {
       weekday: 'short',
       month: 'short',
       day: 'numeric',
       year: 'numeric',
       hour: '2-digit',
       minute: '2-digit',
     });
   }

   // Styles
   const headerStyle: React.CSSProperties = {
     display: 'flex',
     justifyContent: 'space-between',
     alignItems: 'center',
     marginBottom: '24px',
     paddingBottom: '16px',
     borderBottom: '1px solid #eee',
   };

   const gridStyle: React.CSSProperties = {
     display: 'grid',
     gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
     gap: '24px',
   };

   const sectionStyle: React.CSSProperties = {
     padding: '16px',
     backgroundColor: '#f9f9f9',
     borderRadius: '8px',
   };
   ```

3. Create barrel export `src/components/CaseDetail/index.ts`:
   ```typescript
   export { CaseDetail } from './CaseDetail';
   ```

**Files**:
- Create: `src/components/CaseDetail/CaseDetail.tsx` (~120 lines)
- Create: `src/components/CaseDetail/index.ts` (~2 lines)

**Parallel?**: Yes - independent component

**Validation**:
- [ ] All case fields displayed (individual, travel, case info)
- [ ] Missing data shown with fallback styling
- [ ] Risk score color-coded
- [ ] Responsive grid layout
- [ ] Semantic HTML with proper headings

---

### Subtask T014 – Create CaseDetailPage in `src/pages/CaseDetailPage.tsx`

**Purpose**: Page wrapper that fetches case by ID from URL and renders CaseDetail with back navigation.

**Steps**:
1. Create `CaseDetailPage.tsx`:
   ```typescript
   import React, { useEffect, useState } from 'react';
   import { useParams, useNavigate, Link } from 'react-router-dom';
   import { CaseDetail } from '../components/CaseDetail';
   import { TargetingCase } from '../types/case';
   import { caseService } from '../services/caseService';

   export function CaseDetailPage() {
     const { caseId } = useParams<{ caseId: string }>();
     const navigate = useNavigate();
     const [targetingCase, setTargetingCase] = useState<TargetingCase | null>(null);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState<string | null>(null);

     useEffect(() => {
       if (!caseId) {
         setError('No case ID provided');
         setLoading(false);
         return;
       }

       const fetchCase = async () => {
         setLoading(true);
         setError(null);
         try {
           const data = await caseService.getCaseById(caseId);
           if (!data) {
             setError('Case not found');
           } else {
             setTargetingCase(data);
           }
         } catch (e) {
           setError(e instanceof Error ? e.message : 'Failed to load case');
         } finally {
           setLoading(false);
         }
       };

       fetchCase();
     }, [caseId]);

     const handleBack = () => {
       navigate('/cases');
     };

     return (
       <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px' }}>
         <nav style={{ marginBottom: '24px' }}>
           <Link
             to="/cases"
             style={{
               display: 'inline-flex',
               alignItems: 'center',
               color: '#1976d2',
               textDecoration: 'none',
               fontSize: '14px',
             }}
           >
             <span aria-hidden="true" style={{ marginRight: '4px' }}>←</span>
             Back to Case List
           </Link>
         </nav>

         <main>
           {loading && <LoadingState />}
           {error && <ErrorState message={error} onBack={handleBack} />}
           {targetingCase && <CaseDetail targetingCase={targetingCase} />}
         </main>
       </div>
     );
   }

   function LoadingState() {
     return (
       <div role="status" aria-live="polite" style={{ textAlign: 'center', padding: '48px' }}>
         <p>Loading case details...</p>
       </div>
     );
   }

   function ErrorState({ message, onBack }: { message: string; onBack: () => void }) {
     return (
       <div role="alert" style={{ textAlign: 'center', padding: '48px' }}>
         <p style={{ color: '#d32f2f', marginBottom: '16px' }}>{message}</p>
         <button
           onClick={onBack}
           style={{
             padding: '8px 16px',
             backgroundColor: '#1976d2',
             color: 'white',
             border: 'none',
             borderRadius: '4px',
             cursor: 'pointer',
           }}
         >
           Return to Case List
         </button>
       </div>
     );
   }
   ```

**Files**:
- Create: `src/pages/CaseDetailPage.tsx` (~90 lines)

**Parallel?**: No - depends on T013 (CaseDetail component)

**Validation**:
- [ ] Fetches case by ID from URL params
- [ ] Shows loading state while fetching
- [ ] Shows error if case not found
- [ ] "Back to Case List" link navigates to `/cases`
- [ ] Deep linking works (direct navigation to URL)
- [ ] Browser back button returns to list

---

### Subtask T015 – Configure React Router in `src/App.tsx` with routes

**Purpose**: Set up React Router with the two routes for the feature.

**Steps**:
1. Install react-router-dom if not present:
   ```bash
   npm install react-router-dom
   ```

2. Create or update `src/App.tsx`:
   ```typescript
   import React from 'react';
   import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
   import { CaseListPage } from './pages/CaseListPage';
   import { CaseDetailPage } from './pages/CaseDetailPage';

   export function App() {
     return (
       <BrowserRouter>
         <Routes>
           <Route path="/cases" element={<CaseListPage />} />
           <Route path="/cases/:caseId" element={<CaseDetailPage />} />
           {/* Redirect root to cases list */}
           <Route path="/" element={<Navigate to="/cases" replace />} />
           {/* 404 fallback */}
           <Route path="*" element={<NotFound />} />
         </Routes>
       </BrowserRouter>
     );
   }

   function NotFound() {
     return (
       <div style={{ textAlign: 'center', padding: '48px' }}>
         <h1>Page Not Found</h1>
         <p>The page you're looking for doesn't exist.</p>
         <a href="/cases" style={{ color: '#1976d2' }}>Go to Case List</a>
       </div>
     );
   }

   export default App;
   ```

3. Ensure `src/main.tsx` (or `src/index.tsx`) renders the App component

**Files**:
- Create/Update: `src/App.tsx` (~35 lines)

**Parallel?**: No - depends on T012 (CaseListPage) and T014 (CaseDetailPage)

**Validation**:
- [ ] `/cases` renders CaseListPage
- [ ] `/cases/:caseId` renders CaseDetailPage with correct ID
- [ ] `/` redirects to `/cases`
- [ ] Unknown routes show 404 page
- [ ] Browser history navigation works

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Case ID not found | Medium - user confusion | Clear error message with return button |
| Deep link to invalid case | Medium - broken bookmark | Error state with navigation back to list |
| Browser back doesn't work | High - navigation frustration | Using React Router's built-in history handling |

---

## Definition of Done Checklist

- [ ] All 3 subtasks completed
- [ ] Clicking case row navigates to detail view
- [ ] Detail view shows all case information
- [ ] "Back to Case List" link works
- [ ] Browser back/forward buttons work
- [ ] Deep linking to `/cases/case-001` works
- [ ] Invalid case ID shows error with return option
- [ ] Route redirect from `/` to `/cases` works

---

## Review Guidance

**Key Checkpoints**:
1. Click a case in the list → verify navigation to `/cases/:caseId`
2. On detail page, verify all case data is displayed
3. Click "Back to Case List" → verify return to `/cases`
4. Use browser back button → verify return to list
5. Navigate directly to `/cases/case-001` → verify case loads
6. Navigate to `/cases/invalid-id` → verify error state

**Acceptance Scenarios to Test** (from spec):
1. Select a case → navigate to detailed case view
2. Detail view loads → see comprehensive information
3. On detail view, want to return → can navigate back to case list

**Files to Review**:
- `src/components/CaseDetail/CaseDetail.tsx` - Data display completeness
- `src/pages/CaseDetailPage.tsx` - Fetch logic and error handling
- `src/App.tsx` - Route configuration

---

## Activity Log

- 2026-01-20T19:28:42Z – system – lane=planned – Prompt generated via /spec-kitty.tasks
- 2026-01-20T19:52:04Z – claude-opus-4-5 – shell_pid=127117 – lane=doing – Started implementation via workflow command
- 2026-01-20T19:57:22Z – claude-opus-4-5 – shell_pid=127117 – lane=for_review – Moved to for_review
- 2026-01-20T20:12:51Z – claude-opus-4-5 – shell_pid=135727 – lane=doing – Started review via workflow command
- 2026-01-20T20:13:32Z – claude-opus-4-5 – shell_pid=135727 – lane=done – Review passed: All 3 subtasks verified. CaseDetail shows comprehensive case info with risk badge and responsive grid. CaseDetailPage fetches by URL param with proper loading/error states and back navigation. App.tsx configures React Router with all required routes. TypeScript compiles. Meets FR-005, SC-003.
