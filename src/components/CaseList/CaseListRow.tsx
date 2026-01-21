/**
 * Table row component for displaying a single targeting case.
 * Handles missing data display (FR-007) and keyboard accessibility.
 */

import React from 'react';
import { CaseListItem } from '../../types/caseDisplay';

interface CaseListRowProps {
  /** The case data to display */
  caseItem: CaseListItem;
  /** Optional click handler for case selection */
  onClick?: (caseId: string) => void;
  /** Handler for claiming a case */
  onClaim?: (id: string) => void;
}

const cellStyle: React.CSSProperties = {
  padding: '12px 8px',
  verticalAlign: 'middle',
};

const missingStyle: React.CSSProperties = {
  color: '#999',
  fontStyle: 'italic',
};

/**
 * Risk score badge with color coding by severity.
 * Red (70+): High risk
 * Orange (40-69): Medium risk
 * Green (<40): Low risk
 */
function RiskBadge({ score }: { score: number }) {
  const color = score >= 70 ? '#d32f2f' : score >= 40 ? '#f57c00' : '#388e3c';
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '12px',
        backgroundColor: color,
        color: 'white',
        fontWeight: 600,
        fontSize: '14px',
      }}
      aria-label={`Risk score ${score}`}
    >
      {score}
    </span>
  );
}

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

/**
 * Renders a single case row with all required data fields.
 * Supports keyboard navigation and shows missing data with distinct styling.
 */
export function CaseListRow({ caseItem, onClick, onClaim }: CaseListRowProps) {
  const handleClick = () => onClick?.(caseItem.id);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.(caseItem.id);
    }
  };

  const handleClaimClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click (navigation) when clicking button
    if (onClaim) {
      onClaim(caseItem.id);
    }
  };

  const isClickable = !!onClick;

  return (
    <tr
      onClick={isClickable ? handleClick : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      tabIndex={isClickable ? 0 : undefined}
      role={isClickable ? 'button' : undefined}
      style={{
        cursor: isClickable ? 'pointer' : 'default',
        borderBottom: '1px solid #eee',
      }}
      aria-label={`Case for ${caseItem.name}`}
    >
      <td style={cellStyle}>{caseItem.name}</td>
      <td style={cellStyle}>
        <span style={caseItem.nationality === 'Unknown' ? missingStyle : undefined}>
          {caseItem.nationality}
        </span>
      </td>
      <td style={cellStyle}>
        <RiskBadge score={caseItem.riskScore} />
      </td>
      <td style={cellStyle}>{caseItem.arrivalDateTime}</td>
      <td style={cellStyle}>
        <span style={getStatusBadgeStyle(caseItem.claimStatus)}>
          {caseItem.claimStatus}
        </span>
      </td>
      <td style={cellStyle}>
        <span style={caseItem.claimedByName === '' ? missingStyle : undefined}>
          {caseItem.claimedByName || '—'}
        </span>
      </td>
      <td style={cellStyle}>
        <span style={caseItem.departurePort === '—' ? missingStyle : undefined}>
          {caseItem.departurePort}
        </span>
      </td>
      <td style={cellStyle}>
        <span style={caseItem.arrivalPort === '—' ? missingStyle : undefined}>
          {caseItem.arrivalPort}
        </span>
      </td>
      {/* Actions cell - only show claim button for unclaimed cases (FR-008) */}
      <td style={{ ...cellStyle, textAlign: 'center' }}>
        {caseItem.canClaim && (
          <button
            onClick={handleClaimClick}
            style={claimButtonStyle}
            aria-label={`Claim case for ${caseItem.name}`}
          >
            Claim
          </button>
        )}
      </td>
    </tr>
  );
}

const claimButtonStyle: React.CSSProperties = {
  padding: '4px 12px',
  fontSize: '13px',
  fontWeight: 500,
  color: '#1976d2',
  backgroundColor: '#fff',
  border: '1px solid #1976d2',
  borderRadius: '4px',
  cursor: 'pointer',
  transition: 'background-color 0.2s',
};
