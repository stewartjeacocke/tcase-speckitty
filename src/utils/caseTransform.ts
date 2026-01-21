/**
 * Utility functions for transforming case data between formats.
 */

import { TargetingCase } from '../types/case';
import { CaseListItem } from '../types/caseDisplay';

/**
 * Format an ISO date string for display.
 * Output format: "Jan 21, 02:30 PM"
 *
 * @param isoString - ISO 8601 date string
 * @returns Formatted date string for display
 */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Transform a TargetingCase to a CaseListItem for table display.
 * Handles missing optional fields with appropriate placeholders.
 *
 * @param targetingCase - The full case object from the service
 * @returns Flattened case item for table display
 */
export function toCaseListItem(targetingCase: TargetingCase): CaseListItem {
  return {
    id: targetingCase.id,
    name: targetingCase.individual.name,
    nationality: targetingCase.individual.nationality ?? 'Unknown',
    riskScore: targetingCase.riskScore,
    arrivalDateTime: formatDateTime(targetingCase.travel.arrivalDateTime),
    departurePort: targetingCase.travel.departurePort?.name ?? '—',
    arrivalPort: targetingCase.travel.arrivalPort?.name ?? '—',
    claimStatus: targetingCase.claimStatus,
    claimedByName: targetingCase.claim?.officer.name ?? '',
    canClaim: targetingCase.claimStatus === 'unclaimed',
  };
}
