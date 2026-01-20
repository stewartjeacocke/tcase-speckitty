# Quickstart: Active Targeting Case List

**Feature**: 001-active-targeting-case-list
**Date**: 2026-01-20

## Prerequisites

- Node.js 18+ and npm
- Git

## Quick Setup

```bash
# Clone and navigate to feature branch
git checkout 001-active-targeting-case-list

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Project Structure

```
src/
├── components/
│   ├── CaseList/          # Case list table component
│   └── CaseDetail/        # Case detail view component
├── pages/                 # Route page components
├── services/              # Data services (mock implementation)
├── types/                 # TypeScript interfaces
├── hooks/                 # Custom React hooks
└── utils/                 # Utility functions
```

## Key Files

| File | Purpose |
|------|---------|
| `src/types/case.ts` | Core TypeScript interfaces |
| `src/services/caseService.ts` | Case data service (mock) |
| `src/components/CaseList/CaseList.tsx` | Main list component |
| `src/hooks/useSorting.ts` | Sorting logic hook |

## Routes

| Path | View |
|------|------|
| `/cases` | Active targeting case list |
| `/cases/:caseId` | Individual case detail |

## Development Workflow

### Adding Mock Data

Edit `src/services/mockData.ts`:

```typescript
export const mockCases: TargetingCase[] = [
  {
    id: 'case-001',
    status: 'active',
    individual: { name: 'John Smith', nationality: 'USA' },
    travel: {
      arrivalDateTime: '2026-01-21T14:30:00Z',
      departurePort: { code: 'LAX', name: 'Los Angeles' },
      arrivalPort: { code: 'JFK', name: 'New York JFK' },
    },
    riskScore: 75,
    createdAt: '2026-01-20T10:00:00Z',
    updatedAt: '2026-01-20T10:00:00Z',
  },
  // Add more cases...
];
```

### Testing Components

```bash
# Run all tests
npm test

# Run specific test file
npm test -- CaseList.test.tsx

# Watch mode
npm test -- --watch
```

### Type Checking

```bash
# Run TypeScript compiler
npx tsc --noEmit
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | (none) | API base URL (for future integration) |

## Build & Deploy

```bash
# Production build
npm run build

# Docker build
docker build -t case-list-app .

# Run container
docker run -p 3000:80 case-list-app
```

## Swapping to Real API

When the backend is ready:

1. Create `src/services/apiCaseService.ts` implementing `CaseService` interface
2. Update import in consuming components:
   ```typescript
   // Before
   import { caseService } from './services/caseService';
   // After
   import { caseService } from './services/apiCaseService';
   ```
3. Set `VITE_API_BASE_URL` environment variable

## Useful Commands

```bash
npm run dev          # Start dev server
npm test             # Run tests
npm run test:coverage # Tests with coverage report
npm run build        # Production build
npm run lint         # Run ESLint
npm run format       # Run Prettier
```
