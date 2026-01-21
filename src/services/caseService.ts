/**
 * Case service for fetching targeting case data.
 * Currently uses mock data, but interface is designed for easy API swap.
 */

import { TargetingCase } from '../types/case';
import { mockCases, currentOfficer } from './mockData';

/**
 * Service interface for case data operations.
 * Implement this interface for real API integration.
 */
export interface CaseService {
  /**
   * Fetch all active (unclosed) targeting cases.
   * @returns Promise resolving to array of active cases
   */
  getActiveCases(): Promise<TargetingCase[]>;

  /**
   * Fetch a single case by ID.
   * @param id - Case identifier
   * @returns Promise resolving to case or null if not found
   */
  getCaseById(id: string): Promise<TargetingCase | null>;

  /**
   * Claim a case for the current officer.
   * @param caseId - ID of the case to claim
   * @returns Promise resolving to updated case
   * @throws Error if case is already claimed or not found
   */
  claimCase(caseId: string): Promise<TargetingCase>;

  /**
   * Release a claimed case back to unclaimed status.
   * @param caseId - ID of the case to release
   * @returns Promise resolving to updated case
   * @throws Error if case is not claimed by current officer or not found
   */
  releaseCase(caseId: string): Promise<TargetingCase>;
}

/**
 * Mock implementation of the case service.
 * Simulates network delay to mimic real API behavior.
 */
export const caseService: CaseService = {
  getActiveCases: async (): Promise<TargetingCase[]> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 200));
    return mockCases.filter((c) => c.status === 'active');
  },

  getCaseById: async (id: string): Promise<TargetingCase | null> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 100));
    return mockCases.find((c) => c.id === id) ?? null;
  },

  claimCase: async (caseId: string): Promise<TargetingCase> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 150));

    const caseIndex = mockCases.findIndex((c) => c.id === caseId);
    if (caseIndex === -1) {
      throw new Error(`Case ${caseId} not found`);
    }

    const targetCase = mockCases[caseIndex];
    if (targetCase.claimStatus !== 'unclaimed') {
      throw new Error(`Case ${caseId} is already claimed or resolved`);
    }

    // Update case with claim
    const updatedCase: TargetingCase = {
      ...targetCase,
      claimStatus: 'claimed',
      claim: {
        officer: currentOfficer,
        claimedAt: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    };

    // Update in-memory mock data
    mockCases[caseIndex] = updatedCase;
    return updatedCase;
  },

  releaseCase: async (caseId: string): Promise<TargetingCase> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 150));

    const caseIndex = mockCases.findIndex((c) => c.id === caseId);
    if (caseIndex === -1) {
      throw new Error(`Case ${caseId} not found`);
    }

    const targetCase = mockCases[caseIndex];
    if (targetCase.claimStatus !== 'claimed') {
      throw new Error(`Case ${caseId} is not claimed`);
    }

    if (targetCase.claim?.officer.id !== currentOfficer.id) {
      throw new Error(`Case ${caseId} is not claimed by current officer`);
    }

    // Update case to unclaimed
    const updatedCase: TargetingCase = {
      ...targetCase,
      claimStatus: 'unclaimed',
      claim: undefined,
      updatedAt: new Date().toISOString(),
    };

    // Update in-memory mock data
    mockCases[caseIndex] = updatedCase;
    return updatedCase;
  },
};
