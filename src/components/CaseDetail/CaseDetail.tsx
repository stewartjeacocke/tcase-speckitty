/**
 * Display comprehensive information about a single targeting case.
 * Shows individual info, travel info, and case metadata in a grid layout.
 */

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
