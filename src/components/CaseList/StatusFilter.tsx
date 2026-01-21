/**
 * Status filter dropdown component for filtering cases by claim status.
 * Provides options: Unclaimed (default), Claimed, Resolved, All.
 *
 * Maps to FR-004 (filter with four options) and FR-005 (default to Unclaimed).
 */

import React from 'react';
import { StatusFilterValue } from '../../types/caseDisplay';

interface StatusFilterProps {
  /** Current filter value */
  value: StatusFilterValue;
  /** Callback when filter value changes */
  onChange: (value: StatusFilterValue) => void;
}

/**
 * StatusFilter dropdown for filtering cases by claim status.
 * Controlled component that notifies parent of selection changes.
 *
 * @example
 * ```tsx
 * const [filter, setFilter] = useState<StatusFilterValue>('unclaimed');
 * <StatusFilter value={filter} onChange={setFilter} />
 * ```
 */
export function StatusFilter({ value, onChange }: StatusFilterProps) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value as StatusFilterValue);
  };

  return (
    <div style={containerStyle}>
      <label htmlFor="status-filter" style={labelStyle}>
        Status:
      </label>
      <select
        id="status-filter"
        value={value}
        onChange={handleChange}
        style={selectStyle}
        aria-label="Filter cases by claim status"
      >
        <option value="unclaimed">Unclaimed</option>
        <option value="claimed">Claimed</option>
        <option value="resolved">Resolved</option>
        <option value="all">All</option>
      </select>
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '16px',
};

const labelStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 500,
  color: '#333',
};

const selectStyle: React.CSSProperties = {
  padding: '6px 12px',
  fontSize: '14px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  backgroundColor: '#fff',
  cursor: 'pointer',
};
