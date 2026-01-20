/**
 * Page wrapper that fetches case by ID from URL and renders CaseDetail.
 * Handles loading, error states, and back navigation.
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CaseDetail } from '../components/CaseDetail';
import { TargetingCase } from '../types/case';
import { caseService } from '../services/caseService';

export function CaseDetailPage() {
  const { caseId } = useParams<{ caseId: string }>();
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
        {error && <ErrorState message={error} />}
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

function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" style={{ textAlign: 'center', padding: '48px' }}>
      <p style={{ color: '#d32f2f', marginBottom: '16px' }}>{message}</p>
      <Link
        to="/cases"
        style={{
          display: 'inline-block',
          padding: '8px 16px',
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          textDecoration: 'none',
        }}
      >
        Return to Case List
      </Link>
    </div>
  );
}
