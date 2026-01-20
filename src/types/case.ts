/**
 * Core domain types for the Targeting Case List feature.
 * These interfaces define the data structures returned by the case service.
 *
 * Reference: kitty-specs/001-active-targeting-case-list/data-model.md
 */

/**
 * Case status - determines if case appears in active list
 */
export type CaseStatus = 'active' | 'closed';

/**
 * Port information for departure/arrival locations
 */
export interface Port {
  /** IATA or internal port code (e.g., "LAX", "JFK") */
  code: string;
  /** Human-readable port name (e.g., "Los Angeles International") */
  name: string;
}

/**
 * Individual associated with a targeting case
 */
export interface Individual {
  /** Full name of the individual */
  name: string;
  /** Nationality (ISO country code or name), may be unknown */
  nationality?: string;
}

/**
 * Travel information for a targeting case
 */
export interface TravelInfo {
  /** Scheduled arrival date and time (ISO 8601) */
  arrivalDateTime: string;
  /** Departure port, may be unknown */
  departurePort?: Port;
  /** Arrival port, may be unknown */
  arrivalPort?: Port;
}

/**
 * A targeting case for an individual arriving at the border
 *
 * Maps to spec Key Entities: Targeting Case
 */
export interface TargetingCase {
  /** Unique identifier for the case */
  id: string;
  /** Current case status */
  status: CaseStatus;
  /** The individual associated with this case */
  individual: Individual;
  /** Travel information */
  travel: TravelInfo;
  /** Risk score (0-100, higher = more risk) */
  riskScore: number;
  /** Case creation timestamp (ISO 8601) */
  createdAt: string;
  /** Last update timestamp (ISO 8601) */
  updatedAt: string;
}
