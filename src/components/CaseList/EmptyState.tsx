/**
 * Empty state component for when no active cases are available.
 * Displays a clear, accessible message per FR-006.
 */

import React from 'react';

interface EmptyStateProps {
  /** Custom message to display (defaults to standard empty state message) */
  message?: string;
}

/**
 * Displays an accessible empty state message when no cases are available.
 * Uses role="status" and aria-live="polite" for screen reader announcement.
 */
export function EmptyState({ message = 'No active cases available' }: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        textAlign: 'center',
        padding: '48px 24px',
        color: '#666',
        backgroundColor: '#f9f9f9',
        borderRadius: '8px',
        margin: '24px 0',
      }}
    >
      <p style={{ fontSize: '18px', margin: 0 }}>{message}</p>
    </div>
  );
}
