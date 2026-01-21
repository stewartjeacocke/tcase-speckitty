/**
 * Mock data for development and testing.
 * Includes edge cases: missing nationalities, missing ports, identical arrival times.
 *
 * Requirements:
 * - 15-20 cases
 * - At least 3 cases with missing nationality
 * - At least 3 cases with missing departurePort
 * - At least 2 cases with missing arrivalPort
 * - At least 2 cases with multiple missing fields
 * - At least 2 cases with identical arrivalDateTime (for secondary sort testing)
 * - Risk scores ranging 10-95
 * - Arrival times spread over next 48 hours
 */

import { TargetingCase, Officer } from '../types/case';

/**
 * Mock current user for the prototype.
 * In a real application, this would come from authentication context.
 */
export const currentOfficer: Officer = {
  id: 'officer-001',
  name: 'Officer Smith',
};

/**
 * Mock additional officers for demonstrating claimed cases
 */
const otherOfficers: Officer[] = [
  { id: 'officer-002', name: 'Officer Jones' },
  { id: 'officer-003', name: 'Officer Martinez' },
];

// Base timestamp for generating relative times
const now = new Date();

function hoursFromNow(hours: number): string {
  const date = new Date(now.getTime() + hours * 60 * 60 * 1000);
  return date.toISOString();
}

export const mockCases: TargetingCase[] = [
  // Case 1: Complete data, high risk, unclaimed
  {
    id: 'case-001',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'John Smith', nationality: 'USA' },
    travel: {
      arrivalDateTime: hoursFromNow(2),
      departurePort: { code: 'LAX', name: 'Los Angeles International' },
      arrivalPort: { code: 'JFK', name: 'New York JFK' },
    },
    riskScore: 85,
    createdAt: hoursFromNow(-24),
    updatedAt: hoursFromNow(-1),
  },
  // Case 2: Complete data, medium risk, claimed by current user
  {
    id: 'case-002',
    status: 'active',
    claimStatus: 'claimed',
    claim: {
      officer: currentOfficer,
      claimedAt: hoursFromNow(-2),
    },
    individual: { name: 'Maria Garcia', nationality: 'Mexico' },
    travel: {
      arrivalDateTime: hoursFromNow(4),
      departurePort: { code: 'CDG', name: 'Paris Charles de Gaulle' },
      arrivalPort: { code: 'ORD', name: 'Chicago O\'Hare' },
    },
    riskScore: 45,
    createdAt: hoursFromNow(-48),
    updatedAt: hoursFromNow(-12),
  },
  // Case 3: Missing nationality, claimed by another officer
  {
    id: 'case-003',
    status: 'active',
    claimStatus: 'claimed',
    claim: {
      officer: otherOfficers[0],
      claimedAt: hoursFromNow(-4),
    },
    individual: { name: 'Ahmed Hassan' },
    travel: {
      arrivalDateTime: hoursFromNow(6),
      departurePort: { code: 'DXB', name: 'Dubai International' },
      arrivalPort: { code: 'LHR', name: 'London Heathrow' },
    },
    riskScore: 72,
    createdAt: hoursFromNow(-36),
    updatedAt: hoursFromNow(-6),
  },
  // Case 4: Missing departure port, resolved
  {
    id: 'case-004',
    status: 'active',
    claimStatus: 'resolved',
    claim: {
      officer: currentOfficer,
      claimedAt: hoursFromNow(-8),
    },
    individual: { name: 'Yuki Tanaka', nationality: 'Japan' },
    travel: {
      arrivalDateTime: hoursFromNow(8),
      arrivalPort: { code: 'SFO', name: 'San Francisco International' },
    },
    riskScore: 32,
    createdAt: hoursFromNow(-20),
    updatedAt: hoursFromNow(-4),
  },
  // Case 5: Missing arrival port, claimed by another officer
  {
    id: 'case-005',
    status: 'active',
    claimStatus: 'claimed',
    claim: {
      officer: otherOfficers[1],
      claimedAt: hoursFromNow(-3),
    },
    individual: { name: 'Hans Mueller', nationality: 'Germany' },
    travel: {
      arrivalDateTime: hoursFromNow(10),
      departurePort: { code: 'FRA', name: 'Frankfurt Airport' },
    },
    riskScore: 58,
    createdAt: hoursFromNow(-15),
    updatedAt: hoursFromNow(-2),
  },
  // Case 6: Missing nationality and departure port (multiple missing), resolved
  {
    id: 'case-006',
    status: 'active',
    claimStatus: 'resolved',
    claim: {
      officer: otherOfficers[0],
      claimedAt: hoursFromNow(-10),
    },
    individual: { name: 'Unknown Individual A' },
    travel: {
      arrivalDateTime: hoursFromNow(12),
      arrivalPort: { code: 'MIA', name: 'Miami International' },
    },
    riskScore: 91,
    createdAt: hoursFromNow(-10),
    updatedAt: hoursFromNow(-1),
  },
  // Case 7: Identical arrival time as Case 8 (for secondary sort test), different risk, claimed by current user
  {
    id: 'case-007',
    status: 'active',
    claimStatus: 'claimed',
    claim: {
      officer: currentOfficer,
      claimedAt: hoursFromNow(-1),
    },
    individual: { name: 'Li Wei', nationality: 'China' },
    travel: {
      arrivalDateTime: hoursFromNow(14),
      departurePort: { code: 'PEK', name: 'Beijing Capital' },
      arrivalPort: { code: 'LAX', name: 'Los Angeles International' },
    },
    riskScore: 65,
    createdAt: hoursFromNow(-8),
    updatedAt: hoursFromNow(-3),
  },
  // Case 8: Identical arrival time as Case 7 (for secondary sort test), higher risk, unclaimed
  {
    id: 'case-008',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Raj Patel', nationality: 'India' },
    travel: {
      arrivalDateTime: hoursFromNow(14), // Same as case-007
      departurePort: { code: 'DEL', name: 'Delhi Indira Gandhi' },
      arrivalPort: { code: 'JFK', name: 'New York JFK' },
    },
    riskScore: 78,
    createdAt: hoursFromNow(-7),
    updatedAt: hoursFromNow(-2),
  },
  // Case 9: Low risk, complete data, unclaimed
  {
    id: 'case-009',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Emma Wilson', nationality: 'UK' },
    travel: {
      arrivalDateTime: hoursFromNow(16),
      departurePort: { code: 'LHR', name: 'London Heathrow' },
      arrivalPort: { code: 'BOS', name: 'Boston Logan' },
    },
    riskScore: 15,
    createdAt: hoursFromNow(-6),
    updatedAt: hoursFromNow(-1),
  },
  // Case 10: Missing nationality, unclaimed
  {
    id: 'case-010',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Carlos Rodriguez' },
    travel: {
      arrivalDateTime: hoursFromNow(18),
      departurePort: { code: 'GRU', name: 'Sao Paulo Guarulhos' },
      arrivalPort: { code: 'ATL', name: 'Atlanta Hartsfield-Jackson' },
    },
    riskScore: 52,
    createdAt: hoursFromNow(-5),
    updatedAt: hoursFromNow(-1),
  },
  // Case 11: Missing departure port, unclaimed
  {
    id: 'case-011',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Sophie Dubois', nationality: 'France' },
    travel: {
      arrivalDateTime: hoursFromNow(20),
      arrivalPort: { code: 'SEA', name: 'Seattle-Tacoma' },
    },
    riskScore: 38,
    createdAt: hoursFromNow(-4),
    updatedAt: hoursFromNow(-1),
  },
  // Case 12: Missing arrival port, unclaimed
  {
    id: 'case-012',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Kim Soo-Jin', nationality: 'South Korea' },
    travel: {
      arrivalDateTime: hoursFromNow(22),
      departurePort: { code: 'ICN', name: 'Seoul Incheon' },
    },
    riskScore: 67,
    createdAt: hoursFromNow(-3),
    updatedAt: hoursFromNow(-0.5),
  },
  // Case 13: Missing nationality and arrival port (multiple missing), unclaimed
  {
    id: 'case-013',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Unknown Individual B' },
    travel: {
      arrivalDateTime: hoursFromNow(24),
      departurePort: { code: 'SIN', name: 'Singapore Changi' },
    },
    riskScore: 88,
    createdAt: hoursFromNow(-2),
    updatedAt: hoursFromNow(-0.5),
  },
  // Case 14: High risk, complete data, unclaimed
  {
    id: 'case-014',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Ivan Petrov', nationality: 'Russia' },
    travel: {
      arrivalDateTime: hoursFromNow(26),
      departurePort: { code: 'SVO', name: 'Moscow Sheremetyevo' },
      arrivalPort: { code: 'IAD', name: 'Washington Dulles' },
    },
    riskScore: 95,
    createdAt: hoursFromNow(-1),
    updatedAt: hoursFromNow(-0.25),
  },
  // Case 15: Low risk, missing departure port, unclaimed
  {
    id: 'case-015',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Ana Oliveira', nationality: 'Brazil' },
    travel: {
      arrivalDateTime: hoursFromNow(28),
      arrivalPort: { code: 'DEN', name: 'Denver International' },
    },
    riskScore: 10,
    createdAt: hoursFromNow(-0.5),
    updatedAt: hoursFromNow(-0.1),
  },
  // Case 16: Missing nationality, unclaimed
  {
    id: 'case-016',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Mohammed Al-Rashid' },
    travel: {
      arrivalDateTime: hoursFromNow(32),
      departurePort: { code: 'CAI', name: 'Cairo International' },
      arrivalPort: { code: 'EWR', name: 'Newark Liberty' },
    },
    riskScore: 73,
    createdAt: hoursFromNow(-0.25),
    updatedAt: hoursFromNow(-0.1),
  },
  // Case 17: Complete data, medium risk, unclaimed
  {
    id: 'case-017',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'Lisa Chen', nationality: 'Taiwan' },
    travel: {
      arrivalDateTime: hoursFromNow(36),
      departurePort: { code: 'TPE', name: 'Taipei Taoyuan' },
      arrivalPort: { code: 'SFO', name: 'San Francisco International' },
    },
    riskScore: 41,
    createdAt: hoursFromNow(-0.1),
    updatedAt: hoursFromNow(-0.05),
  },
  // Case 18: Complete data, soonest arrival, unclaimed
  {
    id: 'case-018',
    status: 'active',
    claimStatus: 'unclaimed',
    individual: { name: 'James O\'Brien', nationality: 'Ireland' },
    travel: {
      arrivalDateTime: hoursFromNow(0.5), // Arriving soon!
      departurePort: { code: 'DUB', name: 'Dublin Airport' },
      arrivalPort: { code: 'JFK', name: 'New York JFK' },
    },
    riskScore: 28,
    createdAt: hoursFromNow(-2),
    updatedAt: hoursFromNow(-0.5),
  },
];
