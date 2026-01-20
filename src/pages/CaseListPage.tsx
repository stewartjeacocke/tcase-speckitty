/**
 * Page component for the case list view.
 * Wraps CaseList with page layout and handles navigation to case details.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CaseList } from '../components/CaseList';

/**
 * Case list page with header and navigation handling.
 * Uses React Router's useNavigate for case selection navigation.
 */
export function CaseListPage() {
  const navigate = useNavigate();

  const handleCaseSelect = (caseId: string) => {
    navigate(`/cases/${caseId}`);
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
