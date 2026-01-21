/**
 * Page component for the case list view.
 * Wraps CaseList with page layout and handles navigation to case details.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CaseList } from '../components/CaseList';
import { StatusFilter } from '../components/CaseList/StatusFilter';
import { StatusFilterValue } from '../types/caseDisplay';
import { useCases } from '../hooks/useCases';

/**
 * Case list page with header and navigation handling.
 * Uses React Router's useNavigate for case selection navigation.
 */
export function CaseListPage() {
  const navigate = useNavigate();

  // FR-005: Default filter to "Unclaimed"
  const [filterValue, setFilterValue] = useState<StatusFilterValue>('unclaimed');

  // Get claim handler from useCases hook
  const { handleClaimCase } = useCases();

  const handleCaseSelect = (caseId: string) => {
    navigate(`/cases/${caseId}`);
  };

  const handleFilterChange = (value: StatusFilterValue) => {
    setFilterValue(value);
  };

  const handleClaim = async (caseId: string) => {
    try {
      await handleClaimCase(caseId);
      // UI will automatically refresh via useCases hook (FR-009)
    } catch (e) {
      // FR-010: Handle concurrent claim or other errors
      alert('Failed to claim case. It may have been claimed by another officer.');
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
        <StatusFilter value={filterValue} onChange={handleFilterChange} />
        <CaseList onCaseSelect={handleCaseSelect} filter={filterValue} onClaim={handleClaim} />
      </main>
    </div>
  );
}
