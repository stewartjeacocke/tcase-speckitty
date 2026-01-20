/**
 * React hook for fetching and managing case data.
 * Provides loading, error, and refetch capabilities.
 */

import { useState, useEffect, useCallback } from 'react';
import { TargetingCase } from '../types/case';
import { caseService } from '../services/caseService';

/**
 * Result type for the useCases hook
 */
export interface UseCasesResult {
  /** Array of active targeting cases */
  cases: TargetingCase[];
  /** Whether data is currently being fetched */
  loading: boolean;
  /** Error that occurred during fetch, or null */
  error: Error | null;
  /** Function to trigger a refetch of case data */
  refetch: () => void;
}

/**
 * Hook for fetching active targeting cases.
 * Automatically fetches on mount and provides refetch capability.
 *
 * @returns Object containing cases, loading state, error, and refetch function
 *
 * @example
 * ```tsx
 * function CaseList() {
 *   const { cases, loading, error, refetch } = useCases();
 *
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <ul>
 *       {cases.map(c => <li key={c.id}>{c.individual.name}</li>)}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useCases(): UseCasesResult {
  const [cases, setCases] = useState<TargetingCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await caseService.getActiveCases();
      setCases(data);
    } catch (e) {
      setError(e instanceof Error ? e : new Error('Failed to fetch cases'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  return { cases, loading, error, refetch: fetchCases };
}
