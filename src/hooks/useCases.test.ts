/**
 * Unit tests for useCases hook
 * Tests claim and release handlers with optimistic updates
 */

import { renderHook, waitFor, act } from '@testing-library/react';
import { useCases } from './useCases';
import { caseService } from '../services/caseService';
import { TargetingCase } from '../types/case';

// Mock the caseService
jest.mock('../services/caseService');
const mockCaseService = caseService as jest.Mocked<typeof caseService>;

describe('useCases', () => {
  const mockCases: TargetingCase[] = [
    {
      id: 'case-001',
      status: 'active',
      individual: { name: 'John Doe' },
      travel: {
        arrivalDateTime: '2026-01-22T10:00:00Z',
      },
      riskScore: 75,
      createdAt: '2026-01-20T08:00:00Z',
      updatedAt: '2026-01-20T08:00:00Z',
      claimStatus: 'unclaimed',
    },
    {
      id: 'case-002',
      status: 'active',
      individual: { name: 'Jane Smith' },
      travel: {
        arrivalDateTime: '2026-01-22T12:00:00Z',
      },
      riskScore: 85,
      createdAt: '2026-01-20T09:00:00Z',
      updatedAt: '2026-01-20T09:00:00Z',
      claimStatus: 'claimed',
      claim: {
        officer: { id: 'officer-001', name: 'Officer Smith' },
        claimedAt: '2026-01-21T10:00:00Z',
      },
    },
    {
      id: 'case-003',
      status: 'active',
      individual: { name: 'Bob Johnson' },
      travel: {
        arrivalDateTime: '2026-01-22T14:00:00Z',
      },
      riskScore: 60,
      createdAt: '2026-01-20T10:00:00Z',
      updatedAt: '2026-01-20T10:00:00Z',
      claimStatus: 'unclaimed',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset all mocks to default successful behavior
    mockCaseService.getActiveCases.mockResolvedValue(mockCases);
    mockCaseService.claimCase.mockImplementation(async () => {
      throw new Error('Not mocked for this test');
    });
    mockCaseService.releaseCase.mockImplementation(async () => {
      throw new Error('Not mocked for this test');
    });
  });

  describe('initial data fetch', () => {
    test('fetches cases on mount', async () => {
      const { result } = renderHook(() => useCases());

      // Initially loading
      expect(result.current.loading).toBe(true);
      expect(result.current.cases).toEqual([]);

      // Wait for data to load
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.cases).toHaveLength(3);
      expect(result.current.cases).toEqual(mockCases);
      expect(result.current.error).toBeNull();
      expect(mockCaseService.getActiveCases).toHaveBeenCalledTimes(1);
    });

    test('handles fetch error', async () => {
      const fetchError = new Error('Network error');
      mockCaseService.getActiveCases.mockRejectedValue(fetchError);

      const { result } = renderHook(() => useCases());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.cases).toEqual([]);
      expect(result.current.error).toEqual(fetchError);
    });
  });

  describe('handleClaimCase', () => {
    test('successfully claims case and updates state optimistically', async () => {
      const updatedCase: TargetingCase = {
        ...mockCases[0],
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T19:00:00Z',
        },
      };

      mockCaseService.claimCase.mockResolvedValue(updatedCase);

      const { result } = renderHook(() => useCases());

      // Wait for initial load
      await waitFor(() => !result.current.loading);

      // Claim the case
      await act(async () => {
        await result.current.handleClaimCase('case-001');
      });

      // Verify service was called
      expect(mockCaseService.claimCase).toHaveBeenCalledWith('case-001');

      // Verify state was updated optimistically
      const claimedCase = result.current.cases.find(c => c.id === 'case-001');
      expect(claimedCase?.claimStatus).toBe('claimed');
      expect(claimedCase?.claim?.officer.id).toBe('officer-001');
    });

    test('resets isClaimOperationInProgress after claim completes', async () => {
      const updatedCase: TargetingCase = {
        ...mockCases[0],
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T19:00:00Z',
        },
      };

      mockCaseService.claimCase.mockResolvedValue(updatedCase);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      // Initially not in progress
      expect(result.current.isClaimOperationInProgress).toBe(false);

      // Claim the case
      await act(async () => {
        await result.current.handleClaimCase('case-001');
      });

      // After operation completes, should be false again
      expect(result.current.isClaimOperationInProgress).toBe(false);
    });

    test('handles claim error and rethrows', async () => {
      const claimError = new Error('Case already claimed');
      mockCaseService.claimCase.mockRejectedValue(claimError);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      // Attempt to claim (will throw)
      try {
        await act(async () => {
          await result.current.handleClaimCase('case-001');
        });
        fail('Should have thrown error');
      } catch (error) {
        // Error should be caught
        expect(error).toEqual(claimError);
      }

      // Verify operation is complete
      expect(result.current.isClaimOperationInProgress).toBe(false);
    });

    test('does not update state when claim fails', async () => {
      const firstError = new Error('First error');
      mockCaseService.claimCase.mockRejectedValue(firstError);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      const initialCases = result.current.cases;

      // Attempt claim that will fail
      try {
        await act(async () => {
          await result.current.handleClaimCase('case-001');
        });
        fail('Should have thrown error');
      } catch (error) {
        // Error caught
      }

      // Cases should remain unchanged
      expect(result.current.cases).toEqual(initialCases);
    });
  });

  describe('handleReleaseCase', () => {
    test('successfully releases case and updates state optimistically', async () => {
      const updatedCase: TargetingCase = {
        ...mockCases[1],
        claimStatus: 'unclaimed',
        claim: undefined,
      };

      mockCaseService.releaseCase.mockResolvedValue(updatedCase);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      // Release the case
      await act(async () => {
        await result.current.handleReleaseCase('case-002');
      });

      // Verify service was called
      expect(mockCaseService.releaseCase).toHaveBeenCalledWith('case-002');

      // Verify state was updated optimistically
      const releasedCase = result.current.cases.find(c => c.id === 'case-002');
      expect(releasedCase?.claimStatus).toBe('unclaimed');
      expect(releasedCase?.claim).toBeUndefined();
    });

    test('resets isClaimOperationInProgress after release completes', async () => {
      const updatedCase: TargetingCase = {
        ...mockCases[1],
        claimStatus: 'unclaimed',
        claim: undefined,
      };

      mockCaseService.releaseCase.mockResolvedValue(updatedCase);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      // Initially not in progress
      expect(result.current.isClaimOperationInProgress).toBe(false);

      // Release the case
      await act(async () => {
        await result.current.handleReleaseCase('case-002');
      });

      // After operation completes, should be false again
      expect(result.current.isClaimOperationInProgress).toBe(false);
    });

    test('handles release error and rethrows', async () => {
      const releaseError = new Error('Not claimed by current officer');
      mockCaseService.releaseCase.mockRejectedValue(releaseError);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      // Attempt to release (will throw)
      try {
        await act(async () => {
          await result.current.handleReleaseCase('case-002');
        });
        fail('Should have thrown error');
      } catch (error) {
        // Error should be caught
        expect(error).toEqual(releaseError);
      }

      // Verify operation is complete
      expect(result.current.isClaimOperationInProgress).toBe(false);
    });
  });

  describe('refetch', () => {
    test('refetch reloads cases', async () => {
      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      expect(mockCaseService.getActiveCases).toHaveBeenCalledTimes(1);

      // Trigger refetch
      await act(async () => {
        result.current.refetch();
      });

      await waitFor(() => !result.current.loading);

      expect(mockCaseService.getActiveCases).toHaveBeenCalledTimes(2);
    });

    test('refetch clears previous error', async () => {
      // First fetch fails
      const fetchError = new Error('Network error');
      mockCaseService.getActiveCases.mockRejectedValueOnce(fetchError);

      const { result } = renderHook(() => useCases());
      await waitFor(() => !result.current.loading);

      expect(result.current.error).toEqual(fetchError);

      // Second fetch succeeds
      mockCaseService.getActiveCases.mockResolvedValue(mockCases);

      await act(async () => {
        result.current.refetch();
      });

      await waitFor(() => !result.current.loading);

      expect(result.current.error).toBeNull();
      expect(result.current.cases).toEqual(mockCases);
    });
  });
});
