import { useState } from 'react';

export function useSavedBaseline<Inputs, Result>(
  calculator: 'compound' | 'mortgage' | 'property',
  restore: (raw: unknown) => Result
) {
  const key = `investulator:baseline:v1:${calculator}`;
  const [baseline, setBaseline] = useState<Result | null>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? null : restore(JSON.parse(saved));
    } catch {
      // Invalid saved data or unavailable storage should never prevent calculation.
      return null;
    }
  });
  const [message, setMessage] = useState('');

  function save(inputs: Inputs, result: Result) {
    try {
      localStorage.setItem(key, JSON.stringify(inputs));
      setBaseline(result);
      setMessage('Baseline saved on this browser.');
    } catch {
      setMessage('Could not save the baseline. Check your browser storage settings.');
    }
  }

  function remove() {
    try {
      localStorage.removeItem(key);
      setBaseline(null);
      setMessage('Saved baseline deleted.');
    } catch {
      setMessage('Could not delete the saved baseline. Check your browser storage settings.');
    }
  }

  return { baseline, message, save, remove };
}
