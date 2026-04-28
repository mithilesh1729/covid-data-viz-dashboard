/**
 * useCovidData — Custom hook for async data fetching with loading / error states.
 */
import { useState, useEffect, useCallback } from 'react';

/**
 * @param {Function} fetchFn  - Async function that returns data
 * @param {Array}    deps     - Dependencies to trigger re-fetch
 * @returns {{ data, loading, error, refetch }}
 */
export default function useCovidData(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      console.error('[useCovidData]', err);
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}
