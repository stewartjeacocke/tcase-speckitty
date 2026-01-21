/**
 * Display comprehensive information about a single targeting case.
 * Shows individual info, travel info, and case metadata in a grid layout.
 */

import React from 'react';
import { TargetingCase } from '../../types/case';
import { currentOfficer } from '../../services/mockData';

interface CaseDetailProps {
  targetingCase: TargetingCase;
  /** Handler for releasing a claimed case */
  onRelease?: (id: string) => void;
}

export function CaseDetail({ targetingCase, onRelease }: CaseDetailProps) {
  const { individual, travel, riskScore, createdAt, updatedAt, id, claimStatus, claim } = targetingCase;

  // Check if current user can release this case (FR-006, FR-007)
  const canRelease =
    claimStatus === 'claimed' &&
    claim?.officer.id === currentOfficer.id;

  return (
    <article aria-labelledby="case-title">
      <header style={headerStyle}>
        <h2 id="case-title" style={{ margin: 0, fontSize: '20px' }}>
          {individual.name}
        </h2>
        <RiskBadge score={riskScore} />
      </header>

      {/* Show claim status */}
      <div style={statusContainerStyle}>
        <span style={statusLabelStyle}>Status:</span>
        <span style={getStatusBadgeStyle(claimStatus)}>
          {claimStatus}
        </span>
        {claim && (
          <span style={officerTextStyle}>
            by {claim.officer.name}
          </span>
        )}
      </div>

      {/* Release button - only for cases claimed by current user */}
      {canRelease && onRelease && (
        <button
          onClick={() => onRelease(id)}
          style={releaseButtonStyle}
          aria-label="Release this case"
        >
          Release Case
        </button>
      )}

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

const statusContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '16px',
};

const statusLabelStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 500,
  color: '#666',
};

const officerTextStyle: React.CSSProperties = {
  fontSize: '14px',
  color: '#666',
  fontStyle: 'italic',
};

const releaseButtonStyle: React.CSSProperties = {
  marginBottom: '24px',
  padding: '8px 16px',
  fontSize: '14px',
  fontWeight: 500,
  color: '#fff',
  backgroundColor: '#d32f2f',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  transition: 'background-color 0.2s',
};

/**
 * Get visual styling for status badge based on claim status.
 * Color-coded for quick scanning: gray=unclaimed, blue=claimed, green=resolved.
 */
function getStatusBadgeStyle(claimStatus: string): React.CSSProperties {
  const baseStyle: React.CSSProperties = {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 500,
    textTransform: 'capitalize',
  };

  switch (claimStatus) {
    case 'unclaimed':
      return { ...baseStyle, backgroundColor: '#e0e0e0', color: '#666' };
    case 'claimed':
      return { ...baseStyle, backgroundColor: '#e3f2fd', color: '#1976d2' };
    case 'resolved':
      return { ...baseStyle, backgroundColor: '#e8f5e9', color: '#388e3c' };
    default:
      return { ...baseStyle, backgroundColor: '#f5f5f5', color: '#999' };
  }
}
