import { useState, useEffect } from 'react';
import { CaseRecord } from '../types';

export function useCases() {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCases = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/cases');
      const data = await res.json();
      setCases(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  return { cases, isLoading, refetch: fetchCases };
}
