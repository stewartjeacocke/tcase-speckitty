/**
 * Unit tests for caseService
 * Tests claim and release operations with various state scenarios
 */

import { caseService } from './caseService';
import { mockCases, currentOfficer } from './mockData';
import { TargetingCase } from '../types/case';

describe('caseService', () => {
  let initialMockCases: TargetingCase[];
  let unclaimedCase: TargetingCase;
  let claimedByCurrentUser: TargetingCase;
  let claimedByOther: TargetingCase;

  beforeEach(async () => {
    // Get fresh cases and identify test fixtures
    const allCases = await caseService.getActiveCases();
    initialMockCases = [...allCases];

    unclaimedCase = allCases.find(c => c.claimStatus === 'unclaimed')!;
    claimedByCurrentUser = allCases.find(
      c => c.claimStatus === 'claimed' && c.claim?.officer.id === currentOfficer.id
    )!;
    claimedByOther = allCases.find(
      c => c.claimStatus === 'claimed' && c.claim?.officer.id !== currentOfficer.id
    )!;

    // Verify test fixtures exist
    expect(unclaimedCase).toBeDefined();
    expect(claimedByCurrentUser).toBeDefined();
    expect(claimedByOther).toBeDefined();
  });

  describe('claimCase', () => {
    test('successfully claims unclaimed case', async () => {
      const result = await caseService.claimCase(unclaimedCase.id);

      expect(result).not.toBeNull();
      expect(result.claimStatus).toBe('claimed');
      expect(result.claim?.officer.id).toBe(currentOfficer.id);
      expect(result.claim?.claimedAt).toBeDefined();
      expect(new Date(result.claim!.claimedAt).getTime()).toBeLessThanOrEqual(Date.now());
    });

    test('throws error when case already claimed (FR-010)', async () => {
      await expect(caseService.claimCase(claimedByCurrentUser.id))
        .rejects
        .toThrow(/already claimed/i);
    });

    test('throws error when case not found', async () => {
      await expect(caseService.claimCase('invalid-case-id'))
        .rejects
        .toThrow(/not found/i);
    });

    test('updates case state persistently', async () => {
      const caseId = unclaimedCase.id;

      // Claim the case
      await caseService.claimCase(caseId);

      // Verify state persists in subsequent fetch
      const fetchedCase = await caseService.getCaseById(caseId);
      expect(fetchedCase?.claimStatus).toBe('claimed');
      expect(fetchedCase?.claim?.officer.id).toBe(currentOfficer.id);
    });
  });

  describe('releaseCase', () => {
    test('successfully releases own claimed case', async () => {
      const result = await caseService.releaseCase(claimedByCurrentUser.id);

      expect(result).not.toBeNull();
      expect(result.claimStatus).toBe('unclaimed');
      expect(result.claim).toBeUndefined();
    });

    test('throws error when case claimed by another officer (FR-007)', async () => {
      await expect(caseService.releaseCase(claimedByOther.id))
        .rejects
        .toThrow(/not claimed by current officer/i);
    });

    test('throws error when case is unclaimed', async () => {
      await expect(caseService.releaseCase(unclaimedCase.id))
        .rejects
        .toThrow(/not claimed/i);
    });

    test('throws error when case not found', async () => {
      await expect(caseService.releaseCase('invalid-case-id'))
        .rejects
        .toThrow(/not found/i);
    });

    test('updates case state persistently', async () => {
      const caseId = claimedByCurrentUser.id;

      // Release the case
      await caseService.releaseCase(caseId);

      // Verify state persists in subsequent fetch
      const fetchedCase = await caseService.getCaseById(caseId);
      expect(fetchedCase?.claimStatus).toBe('unclaimed');
      expect(fetchedCase?.claim).toBeUndefined();
    });
  });

  describe('state management', () => {
    test('claim and release cycle restores unclaimed state', async () => {
      const caseId = unclaimedCase.id;

      // Start unclaimed
      let currentCase = await caseService.getCaseById(caseId);
      expect(currentCase?.claimStatus).toBe('unclaimed');

      // Claim it
      await caseService.claimCase(caseId);
      currentCase = await caseService.getCaseById(caseId);
      expect(currentCase?.claimStatus).toBe('claimed');

      // Release it
      await caseService.releaseCase(caseId);
      currentCase = await caseService.getCaseById(caseId);
      expect(currentCase?.claimStatus).toBe('unclaimed');
    });

    test('updates updatedAt timestamp on claim', async () => {
      const caseId = unclaimedCase.id;
      const originalUpdatedAt = unclaimedCase.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      const result = await caseService.claimCase(caseId);
      expect(result.updatedAt).not.toBe(originalUpdatedAt);
      expect(new Date(result.updatedAt).getTime()).toBeGreaterThan(
        new Date(originalUpdatedAt).getTime()
      );
    });

    test('updates updatedAt timestamp on release', async () => {
      const caseId = claimedByCurrentUser.id;
      const originalUpdatedAt = claimedByCurrentUser.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      const result = await caseService.releaseCase(caseId);
      expect(result.updatedAt).not.toBe(originalUpdatedAt);
      expect(new Date(result.updatedAt).getTime()).toBeGreaterThan(
        new Date(originalUpdatedAt).getTime()
      );
    });
  });
});
