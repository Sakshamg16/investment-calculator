import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCI } from "../src/scripts/compoundInterest.js";
import { convertToTableFormat } from "../src/presentation/compoundInterest.js";
import { calculateMortgageDetails, calculatePropertyGrowth } from "../src/scripts/propertyCalculations.js";
import { initialPropertyData } from '../src/data/initialData.js';

const compoundInputs = {
  initialInvestment: 10000, interestRate: 7, years: 5,
  interestRateFrequency: 'Yearly', compoundFrequency: 'Monthly',
  regularDeposits: 0, regularDepositFrequency: 'Monthly', annualDepositIncrease: 0,
};

function assertFinite(value) {
  if (typeof value === 'number') assert.ok(Number.isFinite(value));
  else if (value && typeof value === 'object') Object.values(value).forEach(assertFinite);
}

test('compound interest matches the standard monthly compound formula', () => {
  const result = calculateCI(compoundInputs);
  const expected = Math.round(10000 * (1 + 0.07 / 12) ** 60 * 100) / 100;
  assert.equal(result.totalAmount, expected);
  assert.equal(result.totalAmount, 14176.25);
  assert.equal(result.yearlyData.length, 5);
});

test('zero interest retains principal and adds regular deposits', () => {
  const result = calculateCI({ ...compoundInputs, interestRate: 0, regularDeposits: 100 });
  assert.equal(result.totalAmount, 16000);
  assert.equal(result.yearlyData.at(-1).interestAccrued, 0);
});

test('compound interest rejects empty, fractional, unbounded terms and unknown frequencies', () => {
  for (const years of [0, -1, 1.5, 101, NaN, Infinity]) {
    assert.throws(() => calculateCI({ ...compoundInputs, years }), /Invalid Input/);
  }
  assert.throws(() => calculateCI({ ...compoundInputs, compoundFrequency: 'Unknown' }), /Invalid Input/);
});

test('table output retains all years and reports annual rather than cumulative interest', () => {
  const result = calculateCI(compoundInputs);
  const [headers, rows] = convertToTableFormat(result);
  assert.equal(headers.length, 6);
  assert.equal(rows.length, 5);
  assert.equal(rows[0][0], 1);
  assert.equal(rows.at(-1)[0], 5);
  assert.equal(rows.at(-1)[5], '$' + result.totalAmount.toLocaleString());
});

test('mortgage defaults retain the original repayment and fully amortize', () => {
  const result = calculateMortgageDetails({ borrowedAmount: 450000, interestRate: 6.34, loanTerm: 30, repaymentFrequency: 'Monthly' });
  assert.equal(result.minimumRepayment, 2797.12);
  assert.equal(result.totalInterestPaid, 556963.71);
  assert.equal(result.totalPrincipalPaid, 450000);
  assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
  assert.deepEqual(result.loanTermTaken, { years: 30, months: 0 });
});

for (const frequency of ['Weekly', 'Fortnightly', 'Monthly']) {
  test(`zero-interest ${frequency} mortgage repays principal without NaN`, () => {
    const result = calculateMortgageDetails({ borrowedAmount: 120000, interestRate: 0, loanTerm: 10, repaymentFrequency: frequency });
    assertFinite(result);
    assert.equal(result.totalInterestPaid, 0);
    assert.equal(result.totalPrincipalPaid, 120000);
    assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
  });
}

test('offset contributions reduce interest and the payoff duration', () => {
  const result = calculateMortgageDetails({ borrowedAmount: 450000, interestRate: 6.34, loanTerm: 30, repaymentFrequency: 'Monthly', repaymentType: 'Principal and Interest', customMortgageRepayment: null, initialOffset: 50000, offsetPayment: 100, offsetFrequency: 'Weekly' });
  assertFinite(result);
  assert.ok(result.interestSaved > 0);
  assert.ok(result.loanTermTaken.years < 30);
  assert.equal(result.totalPrincipalPaid, 450000);
});

test('interest-only years preserve principal before amortizing', () => {
  const result = calculateMortgageDetails({ borrowedAmount: 120000, interestRate: 5, loanTerm: 10, repaymentFrequency: 'Monthly', repaymentType: '2 year Interest only' });
  assert.equal(result.yearlyBreakdown[0].principalPaid, 0);
  assert.equal(result.yearlyBreakdown[1].principalPaid, 0);
  assert.ok(result.yearlyBreakdown[2].principalPaid > 0);
  assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
});

test('invalid mortgage terms and non-finite values are rejected', () => {
  for (const loanTerm of [0, -1, 1.5, 31]) {
    assert.throws(() => calculateMortgageDetails({ borrowedAmount: 100000, interestRate: 5, loanTerm: loanTerm, repaymentFrequency: 'Monthly' }), /Invalid/);
  }
  assert.throws(() => calculateMortgageDetails({ borrowedAmount: 100000, interestRate: 5, loanTerm: 3, repaymentFrequency: 'Monthly', repaymentType: '3 year Interest only' }), /Invalid/);
  assert.throws(() => calculateMortgageDetails({ borrowedAmount: Infinity, interestRate: 5, loanTerm: 10, repaymentFrequency: 'Monthly' }), /Invalid/);
});

test('property calculation works without a custom repayment and forwards offset inputs', () => {
  const inputs = initialPropertyData.propertyInputData;
  const withoutOffset = calculatePropertyGrowth(inputs);
  const withOffset = calculatePropertyGrowth({ ...inputs, initialOffset: 50000, offsetPayment: 100, offsetFrequency: 'Weekly' });
  assertFinite(withoutOffset);
  assertFinite(withOffset);
  assert.equal(withoutOffset[0].minimumRepayment, 2797.12);
  assert.equal(withoutOffset[0].appreciatedPropertyPrice, 535000);
  assert.ok(withOffset.at(-1).totalInterestPaid < withoutOffset.at(-1).totalInterestPaid);
  assert.equal(withOffset.at(-1).remainingBalance, 0);
});

test('property early payoff includes the final partial year without reading beyond the schedule', () => {
  const result = calculatePropertyGrowth(initialPropertyData.propertyInputData, 100000);
  assertFinite(result);
  assert.equal(result.length, 1);
  assert.equal(result[0].remainingBalance, 0);
});

test('unused deposit frequency cannot change interest compounding', () => {
  for (const regularDepositFrequency of ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly']) {
    const result = calculateCI({ ...compoundInputs, regularDepositFrequency });
    assert.equal(result.totalAmount, 14176.25, regularDepositFrequency);
  }
});

test('mixed compounding and deposit frequencies always make exactly the scheduled deposits', () => {
  const periods = { Daily: 365, Weekly: 52, Fortnightly: 26, Monthly: 12, Yearly: 1 };
  for (const compoundFrequency of ['Daily', 'Monthly', 'Yearly']) {
    for (const [regularDepositFrequency, count] of Object.entries(periods)) {
      const result = calculateCI({ ...compoundInputs, years: 1, interestRate: 0, compoundFrequency, regularDepositFrequency, regularDeposits: 100 });
      assert.equal(result.totalAmount, 10000 + count * 100);
      assert.equal(result.yearlyData[0].totalDeposits, count * 100);
    }
  }
});
