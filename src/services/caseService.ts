/**
 * Case service for fetching targeting case data.
 * Currently uses mock data, but interface is designed for easy API swap.
 */

import { TargetingCase } from '../types/case';
import { mockCases } from './mockData';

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
};
