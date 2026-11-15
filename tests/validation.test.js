import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseCompoundInputs,
  parseMortgageInputs,
  parsePropertyInputs,
  validated,
  InputError,
  assertRepresentable,
  MAX_INPUT_AMOUNT,
  MAX_RESULT_AMOUNT,
} from '../src/validation/calculators.js';
import { compoundDefaults, mortgageDefaults, propertyDefaults } from '../src/data/defaults.js';

const specifications = [
  {
    name: 'compound',
    parse: parseCompoundInputs,
    defaults: compoundDefaults,
    required: { initialInvestment: [0, MAX_INPUT_AMOUNT], interestRate: [0, 100], years: [1, 100] },
    optional: { regularDeposits: MAX_INPUT_AMOUNT, annualDepositIncrease: 100 },
    integers: ['years'],
    choices: {
      interestRateFrequency: ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly'],
      compoundFrequency: ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly'],
      regularDepositFrequency: ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly'],
      inflation: ['Yes', 'No'],
    },
  },
  {
    name: 'mortgage',
    parse: parseMortgageInputs,
    defaults: mortgageDefaults,
    required: {
      borrowedAmount: [0.01, MAX_INPUT_AMOUNT],
      interestRate: [0, 100],
      loanTerm: [1, 30],
    },
    optional: { initialOffset: MAX_INPUT_AMOUNT, offsetPayment: MAX_INPUT_AMOUNT },
    integers: ['loanTerm'],
    choices: {
      repaymentFrequency: ['Weekly', 'Fortnightly', 'Monthly'],
      offsetFrequency: ['Weekly', 'Fortnightly', 'Monthly'],
      repaymentType: [
        'Principal and Interest',
        '1 year Interest only',
        '2 year Interest only',
        '3 year Interest only',
      ],
    },
  },
  {
    name: 'property',
    parse: parsePropertyInputs,
    defaults: { ...propertyDefaults, propertyType: 'Apartment/Unit', deposit: 0 },
    required: {
      propertyPrice: [0.01, MAX_INPUT_AMOUNT],
      deposit: [0, 500000],
      interestRate: [0, 100],
      loanTerm: [1, 30],
      propertyAppreciation: [-100, 100],
    },
    optional: Object.fromEntries(
      [
        'rentalIncome',
        'rentPaid',
        'stampDuty',
        'lmi',
        'solicitorFees',
        'landTax',
        'quarterlyRates',
        'quarterlyStrata',
        'propertyMaintenanceFees',
        'propertyManagerFees',
        'homeInsurance',
        'initialOffset',
        'offsetPayment',
      ].map((field) => [field, MAX_INPUT_AMOUNT])
    ),
    integers: ['loanTerm'],
    choices: {
      repaymentFrequency: ['Weekly', 'Fortnightly', 'Monthly'],
      offsetFrequency: ['Weekly', 'Fortnightly', 'Monthly'],
      repaymentType: [
        'Principal and Interest',
        '1 year Interest only',
        '2 year Interest only',
        '3 year Interest only',
      ],
      propertyPurchaseReason: ['Investment', 'Owner Occupied'],
      propertyType: ['House', 'Townhouse', 'Apartment/Unit'],
      inflation: ['Yes', 'No'],
    },
  },
];

for (const { name, parse, defaults, required, optional, integers, choices } of specifications) {
  test(`${name}: rejects malformed payloads without leaking runtime exceptions`, () => {
    for (const raw of [null, undefined, false, 42, 'text', [], {}]) {
      const result = parse(raw);
      assert.equal(result.valid, false);
      assert.ok(Object.keys(result.errors).length > 0);
      assert.throws(() => validated(result), InputError);
    }
  });
  for (const [field, [min, max]] of Object.entries(required)) {
    test(`${name}.${field}: required value, inclusive bounds, and strict numeric syntax`, () => {
      for (const value of [
        '',
        null,
        undefined,
        ' ',
        '.',
        '12abc',
        '1,000',
        '1e3',
        '0x10',
        true,
        [],
        {},
        NaN,
        Infinity,
        -Infinity,
        min - 0.01,
        max + 0.01,
      ]) {
        const result = parse({ ...defaults, [field]: value });
        assert.equal(result.valid, false, `${field} accepted ${String(value)}`);
        assert.ok(result.errors[field], `${field} missing error for ${String(value)}`);
      }
      for (const value of [min, max, String(min), ` ${max} `]) {
        const result = parse({ ...defaults, [field]: value });
        assert.equal(result.valid, true, `${field}: ${JSON.stringify(result.errors)}`);
        assert.equal(result.data[field], Number(value));
      }
    });
  }
  for (const [field, max] of Object.entries(optional)) {
    test(`${name}.${field}: blank is zero; malformed optional values are rejected`, () => {
      for (const value of ['', null, undefined, 0, '0', '0.00', '.0']) {
        const result = parse({ ...defaults, [field]: value });
        assert.equal(result.valid, true);
        assert.equal(result.data[field], 0);
      }
      for (const value of [' ', '.', '12abc', NaN, Infinity, true, {}, [], -0.01, max + 0.01]) {
        const result = parse({ ...defaults, [field]: value });
        assert.equal(result.valid, false);
        assert.ok(result.errors[field]);
      }
      assert.equal(parse({ ...defaults, [field]: max }).valid, true);
      assert.equal(parse({ ...defaults, [field]: ' 0.25 ' }).data[field], 0.25);
    });
  }
  for (const field of integers) {
    test(`${name}.${field}: fractional terms never silently truncate`, () => {
      for (const value of [1.1, '2.5', 29.99])
        assert.ok(parse({ ...defaults, [field]: value }).errors[field]);
    });
  }
  for (const [field, options] of Object.entries(choices)) {
    test(`${name}.${field}: every supported choice and unsupported type`, () => {
      for (const value of options) {
        const result = parse({ ...defaults, [field]: value });
        assert.equal(result.valid, true);
        assert.equal(result.data[field], value);
      }
      for (const value of ['', 'unknown', null, true, 1, [], {}]) {
        const result = parse({ ...defaults, [field]: value });
        assert.equal(result.valid, false);
        assert.ok(result.errors[field]);
      }
      assert.equal(parse({ ...defaults, [field]: undefined }).valid, true);
    });
  }
  test(`${name}: reports multiple errors and preserves caller input`, () => {
    const input = Object.freeze({ ...defaults, interestRate: -1, loanTerm: 0, years: 0 });
    const result = parse(input);
    assert.ok(Object.keys(result.errors).length >= 2);
    assert.throws(
      () => validated(result),
      (error) =>
        error instanceof InputError && error.errors === result.errors && error.name === 'InputError'
    );
    assert.equal(input.interestRate, -1);
    const valid = parse(Object.freeze({ ...defaults }));
    assert.equal(validated(valid), valid.data);
  });
}

test('mortgage: custom repayment is validated separately from optional empty amounts', () => {
  for (const value of [null, undefined])
    assert.equal(
      parseMortgageInputs({ ...mortgageDefaults, customMortgageRepayment: value }).data
        .customMortgageRepayment,
      null
    );
  for (const value of ['', -1, NaN, Infinity, 'bad', MAX_INPUT_AMOUNT + 1])
    assert.ok(
      parseMortgageInputs({ ...mortgageDefaults, customMortgageRepayment: value }).errors
        .customMortgageRepayment
    );
  for (const value of [0, 2500, '2500.25'])
    assert.equal(
      parseMortgageInputs({ ...mortgageDefaults, customMortgageRepayment: value }).valid,
      true
    );
  assert.equal(parseMortgageInputs({ ...mortgageDefaults, borrowedAmount: 0 }).valid, false);
  assert.equal(parseMortgageInputs({ ...mortgageDefaults, borrowedAmount: 0 }, true).valid, true);
});

for (const years of [1, 2, 3]) {
  test(`mortgage: ${years} interest-only years require a longer total term`, () => {
    for (const parse of [parseMortgageInputs, parsePropertyInputs]) {
      assert.ok(
        parse({
          ...propertyDefaults,
          repaymentType: `${years} year Interest only`,
          loanTerm: years,
        }).errors.loanTerm
      );
      assert.equal(
        parse({
          ...propertyDefaults,
          repaymentType: `${years} year Interest only`,
          loanTerm: years + 1,
        }).valid,
        true
      );
    }
  });
}

test('property: derived debt, deposit constraint, and irrelevant fields', () => {
  assert.ok(parsePropertyInputs({ ...propertyDefaults, deposit: 500001 }).errors.deposit);
  assert.equal(
    parsePropertyInputs({ ...propertyDefaults, borrowedAmount: 123 }).data.borrowedAmount,
    450000
  );
  const ignored = {
    rentalIncome: '.',
    rentPaid: -2,
    landTax: Infinity,
    propertyManagerFees: null,
    quarterlyStrata: 'invalid',
  };
  const result = parsePropertyInputs({
    ...propertyDefaults,
    ...ignored,
    propertyPurchaseReason: 'Owner Occupied',
  });
  assert.equal(result.valid, true);
  for (const field of Object.keys(ignored)) assert.equal(result.data[field], 0);
  assert.equal(
    parsePropertyInputs({ ...propertyDefaults, ...ignored, propertyType: 'Townhouse' }).valid,
    false
  );
});

test('result range accepts its boundaries and rejects non-finite or unsafe money', () => {
  for (const value of [0, -1, MAX_RESULT_AMOUNT, -MAX_RESULT_AMOUNT])
    assert.doesNotThrow(() => assertRepresentable(value));
  for (const value of [NaN, Infinity, -Infinity, MAX_RESULT_AMOUNT + 1, -MAX_RESULT_AMOUNT - 1])
    assert.throws(
      () => assertRepresentable(value),
      (error) => error instanceof InputError && !!error.errors._form
    );
});
