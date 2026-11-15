import { useState } from 'react';

/** Shared controlled form state; the same parser is used by the calculation API. */
export function useCalculatorForm(defaults, parse) {
  const [values, setValues] = useState(defaults);
  const [calculationError, setCalculationError] = useState('');
  const validation = parse(values);
  const setField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setCalculationError('');
  };
  const calculate = (fn) => {
    if (!validation.valid) return null;
    try {
      const result = fn(validation.data);
      setCalculationError('');
      return result;
    } catch (error) {
      setCalculationError(
        error instanceof Error ? error.message : 'Unable to calculate this scenario'
      );
      return null;
    }
  };
  return { values, setField, validation, calculate, calculationError };
}
