/**
 * Page component for the case list view.
 * Wraps CaseList with page layout and handles navigation to case details.
 *
 * Note: React Router configuration is done in WP03.
 * This component uses useNavigate which will work once routing is set up.
 */

import React from 'react';
import { CaseList } from '../components/CaseList';

interface CaseListPageProps {
  /** Optional navigation handler (for use before React Router is configured) */
  onNavigate?: (path: string) => void;
}

/**
 * Case list page with header and navigation handling.
 * Uses onNavigate prop for flexibility before React Router setup.
 */
export function CaseListPage({ onNavigate }: CaseListPageProps) {
  const handleCaseSelect = (caseId: string) => {
    const path = `/cases/${caseId}`;
    if (onNavigate) {
      onNavigate(path);
    } else {
      // Fallback: log navigation intent (React Router will handle this in WP03)
      console.log(`Navigate to: ${path}`);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <header style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 600, margin: 0 }}>
          Active Targeting Cases
        </h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          Select a case to view details
        </p>
      </header>

      <main>
        <CaseList onCaseSelect={handleCaseSelect} />
      </main>
    </div>
  );
}
