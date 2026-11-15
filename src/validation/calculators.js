/** @typedef {Record<string, string>} FieldErrors */
/** @template T @typedef {{ data: T, errors: FieldErrors, valid: boolean }} Validation */

export const MAX_INPUT_AMOUNT = 1e12;
export const MAX_RESULT_AMOUNT = Number.MAX_SAFE_INTEGER / 100;
/** @type {import('../types/calculations').Frequency[]} */
export const frequencies = ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly'];
/** @type {import('../types/calculations').RepaymentFrequency[]} */
export const repaymentFrequencies = ['Weekly', 'Fortnightly', 'Monthly'];
/** @type {import('../types/calculations').RepaymentType[]} */
export const repaymentTypes = [
  '1 year Interest only',
  '2 year Interest only',
  '3 year Interest only',
  'Principal and Interest',
];

export class InputError extends Error {
  /** @param {FieldErrors} errors */
  constructor(errors) {
    super('Invalid Input: ' + Object.values(errors).join('; '));
    this.name = 'InputError';
    this.errors = errors;
  }
}

/** @param {unknown} value @param {boolean} optional */
function numberValue(value, optional) {
  if (value === '' || value === undefined || value === null) return optional ? 0 : NaN;
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || !/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())) return NaN;
  return Number(value);
}

/** @param {Record<string, unknown>} raw @param {FieldErrors} errors @param {string} field
 * @param {{ optional?: boolean, min?: number, max?: number, whole?: boolean }} options */
function readNumber(
  raw,
  errors,
  field,
  { optional = false, min = 0, max = MAX_INPUT_AMOUNT, whole = false } = {}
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

/** @template {string} T @param {unknown} value @param {T[]} choices
 * @param {FieldErrors} errors @param {string} field @param {T} fallback @returns {T} */
function choice(value, choices, errors, field, fallback) {
  if (value === undefined) return fallback;
  const selected = /** @type {T} */ (value);
  if (!choices.includes(selected)) {
    errors[field] = 'Select a supported option';
    return fallback;
  }
  return selected;
}

/** @param {string} repaymentType */
export function interestOnlyYears(repaymentType) {
  return Number(repaymentType.match(/^(\d+) year Interest only$/)?.[1] ?? 0);
}

/** @param {object} input @returns {Validation<import('../types/calculations').CompoundInputs>} */
export function parseCompoundInputs(input) {
  const raw = /** @type {Record<string, unknown>} */ (
    input && typeof input === 'object' ? input : {}
  );
  /** @type {FieldErrors} */
  const errors = {};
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

/** @param {object} input @param {boolean} allowDebtFree
 * @returns {Validation<import('../types/calculations').MortgageOptions>} */
export function parseMortgageInputs(input, allowDebtFree = false) {
  const raw = /** @type {Record<string, unknown>} */ (
    input && typeof input === 'object' ? input : {}
  );
  /** @type {FieldErrors} */
  const errors = {};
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
  if (data.loanTerm <= interestOnlyYears(data.repaymentType))
    errors.loanTerm = 'Loan term must exceed the interest-only period';
  return { data, errors, valid: Object.keys(errors).length === 0 };
}

/** @param {object} input @returns {Validation<import('../types/calculations').PropertyInputs>} */
export function parsePropertyInputs(input) {
  const raw = /** @type {Record<string, unknown>} */ (
    input && typeof input === 'object' ? input : {}
  );
  /** @type {FieldErrors} */
  const errors = {};
  const propertyPrice = readNumber(raw, errors, 'propertyPrice', { min: 0.01 });
  const deposit = readNumber(raw, errors, 'deposit');
  if (deposit > propertyPrice) errors.deposit = 'Deposit cannot exceed the property price';
  const mortgage = parseMortgageInputs({ ...raw, borrowedAmount: propertyPrice - deposit }, true);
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
    for (const field of /** @type {const} */ ([
      'rentalIncome',
      'rentPaid',
      'landTax',
      'propertyManagerFees',
    ])) {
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

/** @template T @param {Validation<T>} validation @returns {T} */
export function validated(validation) {
  if (!validation.valid) throw new InputError(validation.errors);
  return validation.data;
}

/** @param {number} value */
export function assertRepresentable(value) {
  if (!Number.isFinite(value) || Math.abs(value) > MAX_RESULT_AMOUNT) {
    throw new InputError({
      _form: 'This projection exceeds the supported range. Reduce the amount, rate, or term.',
    });
  }
}
