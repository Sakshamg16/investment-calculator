import type { Validation } from '../validation/calculators.ts';

type FormValues<T> = { [K in keyof T]: T[K] | string };

import { useState } from 'react';

/** Shared controlled form state; the same parser is used by the calculation API. */
export function useCalculatorForm<T extends object>(
  defaults: FormValues<NoInfer<T>>,
  parse: (raw: unknown) => Validation<T>
) {
  const [values, setValues] = useState<FormValues<T>>(defaults);
  const [calculationError, setCalculationError] = useState('');
  const validation = parse(values);
  const setField = <K extends keyof T>(name: K, value: FormValues<T>[K]) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setCalculationError('');
  };
  const calculate = <R>(fn: (data: T) => R): R | null => {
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
