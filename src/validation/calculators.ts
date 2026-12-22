import type { CompoundInputs, MortgageOptions, PropertyInputs } from '../types/calculations.ts';
export type FieldErrors = Record<string, string>;
export interface Validation<T> {
  data: T;
  errors: FieldErrors;
  valid: boolean;
}

export const MAX_INPUT_AMOUNT = 1e12;
export const MAX_RESULT_AMOUNT = Number.MAX_SAFE_INTEGER / 100;
export const frequencies = ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly'] as const;
export const repaymentFrequencies = ['Weekly', 'Fortnightly', 'Monthly'] as const;
export const repaymentTypes = [
  '1 year Interest only',
  '2 year Interest only',
  '3 year Interest only',
  'Principal and Interest',
] as const;

export class InputError extends Error {
  readonly errors: FieldErrors;

  constructor(errors: FieldErrors) {
    super('Invalid Input: ' + Object.values(errors).join('; '));
    this.name = 'InputError';
    this.errors = errors;
  }
}

function numberValue(value: unknown, optional: boolean) {
  if (value === '' || value === undefined || value === null) return optional ? 0 : NaN;
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || !/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())) return NaN;
  return Number(value);
}

function readNumber(
  raw: Record<string, unknown>,
  errors: FieldErrors,
  field: string,
  {
    optional = false,
    min = 0,
    max = MAX_INPUT_AMOUNT,
    whole = false,
  }: { optional?: boolean; min?: number; max?: number; whole?: boolean } = {}
) {
  const value = numberValue(raw[field], optional);
  if (
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (whole && !Number.isInteger(value))
  ) {
    errors[field] =
      `Enter ${whole ? 'whole numbers' : 'a number'} from ${min.toLocaleString('en-US')} to ${max.toLocaleString('en-US')}`;
  }
  return value;
}

function choice<const T extends string>(
  value: unknown,
  choices: readonly T[],
  errors: FieldErrors,
  field: string,
  fallback: T
): T {
  if (value === undefined) return fallback;
  const selected = choices.find((option) => option === value);
  if (selected === undefined) {
    errors[field] = 'Select a supported option';
    return fallback;
  }
  return selected;
}

export function interestOnlyYears(repaymentType: string) {
  return Number(repaymentType.match(/^(\d+) year Interest only$/)?.[1] ?? 0);
}

export function parseCompoundInputs(input: unknown): Validation<CompoundInputs> {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};
  const data = {
    initialInvestment: readNumber(raw, errors, 'initialInvestment'),
    interestRate: readNumber(raw, errors, 'interestRate', { max: 100 }),
    years: readNumber(raw, errors, 'years', { min: 1, max: 100, whole: true }),
    regularDeposits: readNumber(raw, errors, 'regularDeposits', { optional: true }),
    annualDepositIncrease: readNumber(raw, errors, 'annualDepositIncrease', {
      optional: true,
      max: 100,
    }),
    interestRateFrequency: choice(
      raw.interestRateFrequency,
      frequencies,
      errors,
      'interestRateFrequency',
      'Yearly'
    ),
    compoundFrequency: choice(
      raw.compoundFrequency,
      frequencies,
      errors,
      'compoundFrequency',
      'Monthly'
    ),
    regularDepositFrequency: choice(
      raw.regularDepositFrequency,
      frequencies,
      errors,
      'regularDepositFrequency',
      'Monthly'
    ),
    inflation: choice(raw.inflation, ['Yes', 'No'], errors, 'inflation', 'No'),
  };
  return { data, errors, valid: Object.keys(errors).length === 0 };
}

export function parseMortgageInputs(
  input: unknown,
  allowDebtFree = false
): Validation<MortgageOptions> {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};
  const data = {
    borrowedAmount: readNumber(raw, errors, 'borrowedAmount', { min: allowDebtFree ? 0 : 0.01 }),
    interestRate: readNumber(raw, errors, 'interestRate', { max: 100 }),
    loanTerm: readNumber(raw, errors, 'loanTerm', { min: 1, max: 30, whole: true }),
    repaymentType: choice(
      raw.repaymentType,
      repaymentTypes,
      errors,
      'repaymentType',
      'Principal and Interest'
    ),
    repaymentFrequency: choice(
      raw.repaymentFrequency,
      repaymentFrequencies,
      errors,
      'repaymentFrequency',
      'Monthly'
    ),
    initialOffset: readNumber(raw, errors, 'initialOffset', { optional: true }),
    offsetPayment: readNumber(raw, errors, 'offsetPayment', { optional: true }),
    offsetFrequency: choice(
      raw.offsetFrequency,
      repaymentFrequencies,
      errors,
      'offsetFrequency',
      'Monthly'
    ),
    customMortgageRepayment:
      raw.customMortgageRepayment == null
        ? null
        : readNumber(raw, errors, 'customMortgageRepayment'),
  };
  if (data.borrowedAmount > 0 && data.loanTerm <= interestOnlyYears(data.repaymentType))
    errors.loanTerm = 'Loan term must exceed the interest-only period';
  return { data, errors, valid: Object.keys(errors).length === 0 };
}

export function parsePropertyInputs(input: unknown): Validation<PropertyInputs> {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};
  const propertyPrice = readNumber(raw, errors, 'propertyPrice', { min: 0.01 });
  const deposit = readNumber(raw, errors, 'deposit');
  if (deposit > propertyPrice) errors.deposit = 'Deposit cannot exceed the property price';
  // Subtract in cents so a one-cent debt cannot drift below the loan minimum.
  const borrowedAmount = (Math.round(propertyPrice * 100) - Math.round(deposit * 100)) / 100;
  const mortgage = parseMortgageInputs({ ...raw, borrowedAmount }, true);
  Object.assign(errors, mortgage.errors);
  const data = {
    ...mortgage.data,
    propertyPrice,
    deposit,
    propertyPurchaseReason: choice(
      raw.propertyPurchaseReason,
      ['Investment', 'Owner Occupied'],
      errors,
      'propertyPurchaseReason',
      'Investment'
    ),
    propertyType: choice(
      raw.propertyType,
      ['House', 'Townhouse', 'Apartment/Unit'],
      errors,
      'propertyType',
      'House'
    ),
    propertyAppreciation: readNumber(raw, errors, 'propertyAppreciation', { min: -100, max: 100 }),
    inflation: choice(raw.inflation, ['Yes', 'No'], errors, 'inflation', 'No'),
    rentalIncome: readNumber(raw, errors, 'rentalIncome', { optional: true }),
    rentPaid: readNumber(raw, errors, 'rentPaid', { optional: true }),
    stampDuty: readNumber(raw, errors, 'stampDuty', { optional: true }),
    lmi: readNumber(raw, errors, 'lmi', { optional: true }),
    solicitorFees: readNumber(raw, errors, 'solicitorFees', { optional: true }),
    landTax: readNumber(raw, errors, 'landTax', { optional: true }),
    quarterlyRates: readNumber(raw, errors, 'quarterlyRates', { optional: true }),
    quarterlyStrata: readNumber(raw, errors, 'quarterlyStrata', { optional: true }),
    propertyMaintenanceFees: readNumber(raw, errors, 'propertyMaintenanceFees', { optional: true }),
    propertyManagerFees: readNumber(raw, errors, 'propertyManagerFees', { optional: true }),
    homeInsurance: readNumber(raw, errors, 'homeInsurance', { optional: true }),
  };
  // Inapplicable fields must not affect results, even for direct API callers.
  if (data.propertyPurchaseReason === 'Owner Occupied') {
    for (const field of ['rentalIncome', 'rentPaid', 'landTax', 'propertyManagerFees'] as const) {
      data[field] = 0;
      delete errors[field];
    }
  }
  if (data.propertyType === 'House') {
    data.quarterlyStrata = 0;
    delete errors.quarterlyStrata;
  }
  return { data, errors, valid: Object.keys(errors).length === 0 };
}

export function validated<T>(validation: Validation<T>): T {
  if (!validation.valid) throw new InputError(validation.errors);
  return validation.data;
}

export function assertRepresentable(value: number) {
  if (!Number.isFinite(value) || Math.abs(value) > MAX_RESULT_AMOUNT) {
    throw new InputError({
      _form: 'This projection exceeds the supported range. Reduce the amount, rate, or term.',
    });
  }
}
