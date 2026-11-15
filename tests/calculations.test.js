import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCI } from '../src/scripts/compoundInterest.ts';
import { convertToTableFormat } from '../src/presentation/compoundInterest.ts';
import {
  calculateMortgageDetails,
  calculatePropertyGrowth,
} from '../src/scripts/propertyCalculations.ts';
import { initialPropertyData } from '../src/data/initialData.ts';

const compoundInputs = {
  initialInvestment: 10000,
  interestRate: 7,
  years: 5,
  interestRateFrequency: 'Yearly',
  compoundFrequency: 'Monthly',
  regularDeposits: 0,
  regularDepositFrequency: 'Monthly',
  annualDepositIncrease: 0,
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
  assert.throws(
    () => calculateCI({ ...compoundInputs, compoundFrequency: 'Unknown' }),
    /Invalid Input/
  );
});

test('table output retains all years and reports annual rather than cumulative interest', () => {
  const result = calculateCI(compoundInputs);
  const [headers, rows] = convertToTableFormat(result);
  assert.equal(headers.length, 6);
  assert.equal(rows.length, 5);
  assert.equal(rows[0][0], 1);
  assert.equal(rows.at(-1)[0], 5);
  assert.equal(
    rows.at(-1)[5],
    '$' +
      result.totalAmount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
  );
});

test('mortgage defaults retain the original repayment and fully amortize', () => {
  const result = calculateMortgageDetails({
    borrowedAmount: 450000,
    interestRate: 6.34,
    loanTerm: 30,
    repaymentFrequency: 'Monthly',
  });
  assert.equal(result.minimumRepayment, 2797.12);
  assert.equal(result.totalInterestPaid, 556963.71);
  assert.equal(result.totalPrincipalPaid, 450000);
  assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
  assert.deepEqual(result.loanTermTaken, { years: 30, months: 0 });
});

for (const frequency of ['Weekly', 'Fortnightly', 'Monthly']) {
  test(`zero-interest ${frequency} mortgage repays principal without NaN`, () => {
    const result = calculateMortgageDetails({
      borrowedAmount: 120000,
      interestRate: 0,
      loanTerm: 10,
      repaymentFrequency: frequency,
    });
    assertFinite(result);
    assert.equal(result.totalInterestPaid, 0);
    assert.equal(result.totalPrincipalPaid, 120000);
    assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
  });
}

test('offset contributions reduce interest and the payoff duration', () => {
  const result = calculateMortgageDetails({
    borrowedAmount: 450000,
    interestRate: 6.34,
    loanTerm: 30,
    repaymentFrequency: 'Monthly',
    repaymentType: 'Principal and Interest',
    customMortgageRepayment: null,
    initialOffset: 50000,
    offsetPayment: 100,
    offsetFrequency: 'Weekly',
  });
  assertFinite(result);
  assert.ok(result.interestSaved > 0);
  assert.ok(result.loanTermTaken.years < 30);
  assert.equal(result.totalPrincipalPaid, 450000);
});

test('interest-only years preserve principal before amortizing', () => {
  const result = calculateMortgageDetails({
    borrowedAmount: 120000,
    interestRate: 5,
    loanTerm: 10,
    repaymentFrequency: 'Monthly',
    repaymentType: '2 year Interest only',
  });
  assert.equal(result.yearlyBreakdown[0].principalPaid, 0);
  assert.equal(result.yearlyBreakdown[1].principalPaid, 0);
  assert.ok(result.yearlyBreakdown[2].principalPaid > 0);
  assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
});

test('invalid mortgage terms and non-finite values are rejected', () => {
  for (const loanTerm of [0, -1, 1.5, 31]) {
    assert.throws(
      () =>
        calculateMortgageDetails({
          borrowedAmount: 100000,
          interestRate: 5,
          loanTerm: loanTerm,
          repaymentFrequency: 'Monthly',
        }),
      /Invalid/
    );
  }
  assert.throws(
    () =>
      calculateMortgageDetails({
        borrowedAmount: 100000,
        interestRate: 5,
        loanTerm: 3,
        repaymentFrequency: 'Monthly',
        repaymentType: '3 year Interest only',
      }),
    /Invalid/
  );
  assert.throws(
    () =>
      calculateMortgageDetails({
        borrowedAmount: Infinity,
        interestRate: 5,
        loanTerm: 10,
        repaymentFrequency: 'Monthly',
      }),
    /Invalid/
  );
});

test('property calculation works without a custom repayment and forwards offset inputs', () => {
  const inputs = initialPropertyData.propertyInputData;
  const withoutOffset = calculatePropertyGrowth(inputs);
  const withOffset = calculatePropertyGrowth({
    ...inputs,
    initialOffset: 50000,
    offsetPayment: 100,
    offsetFrequency: 'Weekly',
  });
  assertFinite(withoutOffset);
  assertFinite(withOffset);
  assert.equal(withoutOffset[0].minimumRepayment, 2797.12);
  assert.equal(withoutOffset[0].appreciatedPropertyPrice, 535000);
  assert.ok(withOffset.at(-1).totalInterestPaid < withoutOffset.at(-1).totalInterestPaid);
  assert.equal(withOffset.at(-1).remainingBalance, 0);
});

test('property projections continue through the selected term after early payoff', () => {
  const result = calculatePropertyGrowth(initialPropertyData.propertyInputData, 100000);
  assertFinite(result);
  assert.equal(result.length, 30);
  assert.ok(result.at(-1).appreciatedPropertyPrice > result[0].appreciatedPropertyPrice);
  assert.equal(result[1].annualPrincipalPaid, 0);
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
      const result = calculateCI({
        ...compoundInputs,
        years: 1,
        interestRate: 0,
        compoundFrequency,
        regularDepositFrequency,
        regularDeposits: 100,
      });
      assert.equal(result.totalAmount, 10000 + count * 100);
      assert.equal(result.yearlyData[0].totalDeposits, count * 100);
    }
  }
});

test('effective monthly rates are not compounded twice', () => {
  const result = calculateCI({
    ...compoundInputs,
    years: 1,
    interestRate: 1,
    interestRateFrequency: 'Monthly',
  });
  assert.equal(result.totalAmount, Math.round(10000 * 1.01 ** 12 * 100) / 100);
});

test('inflation uses the same units for every compound result and annual flow', () => {
  const nominal = calculateCI({ ...compoundInputs, regularDeposits: 100 });
  const real = calculateCI({ ...compoundInputs, regularDeposits: 100, inflation: 'Yes' });
  assert.equal(real.totalAmount, real.yearlyData.at(-1).totalAmount);
  for (const row of real.yearlyData) {
    const factor = 1.03 ** row.year;
    assert.ok(
      Math.abs(row.totalAmount - row.initialInvestment - row.totalDeposits - row.interestAccrued) <=
        0.02
    );
    assert.ok(Math.abs(row.annualDeposits - 1200 / factor) < 0.01);
    assert.ok(
      Math.abs(row.annualInterest - nominal.yearlyData[row.year - 1].annualInterest / factor) < 0.01
    );
  }
});

test('malformed optional inputs cannot escape validation', () => {
  for (const regularDeposits of [NaN, Infinity, '.', '12abc', {}, [], true]) {
    assert.throws(() => calculateCI({ ...compoundInputs, regularDeposits }), /Invalid Input/);
  }
  assert.throws(
    () =>
      calculateMortgageDetails({
        borrowedAmount: 100000,
        interestRate: 5,
        loanTerm: 10,
        repaymentFrequency: 'Monthly',
        repaymentType: 42,
      }),
    /Invalid Input/
  );
});

test('out-of-range projections fail instead of returning Infinity', () => {
  assert.throws(
    () =>
      calculateCI({
        ...compoundInputs,
        years: 100,
        interestRate: 100,
        interestRateFrequency: 'Daily',
      }),
    /supported range/
  );
});

test('mortgage duration is normalized and scheduled payment is not overwritten by the last installment', () => {
  const result = calculateMortgageDetails({
    borrowedAmount: 1000,
    interestRate: 0,
    loanTerm: 1,
    repaymentFrequency: 'Weekly',
    customMortgageRepayment: 20,
  });
  assert.equal(result.periodsUsed, 50);
  assert.deepEqual(result.loanTermTaken, { years: 1, months: 0 });
  const partial = calculateMortgageDetails({
    borrowedAmount: 1000,
    interestRate: 0,
    loanTerm: 1,
    repaymentFrequency: 'Monthly',
    customMortgageRepayment: 300,
  });
  assert.equal(partial.repaymentAmount, 300);
  assert.equal(partial.finalRepayment, 100);
});

test('tiny positive mortgage rates produce finite amortizing schedules', () => {
  const result = calculateMortgageDetails({
    borrowedAmount: 120000,
    interestRate: 1e-12,
    loanTerm: 10,
    repaymentFrequency: 'Monthly',
  });
  assertFinite(result);
  assert.equal(result.minimumRepayment, 1000);
  assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
});

test('property cashflow includes principal while economic costs do not double count it', () => {
  const rows = calculatePropertyGrowth(initialPropertyData.propertyInputData);
  for (const row of rows) {
    assert.ok(
      Math.abs(row.cashflow - (row.annualRentalIncome - row.annualCost - row.annualPrincipalPaid)) <
        0.02
    );
    assert.ok(
      Math.abs(row.equityInProperty - (row.appreciatedPropertyPrice - row.remainingBalance)) < 0.02
    );
  }
});

test('fully funded property has no loan and zero deposits are allowed', () => {
  const inputs = initialPropertyData.propertyInputData;
  const cash = calculatePropertyGrowth({ ...inputs, deposit: inputs.propertyPrice });
  assert.equal(cash[0].minimumRepayment, 0);
  assert.equal(cash.at(-1).totalInterestPaid, 0);
  assertFinite(calculatePropertyGrowth({ ...inputs, deposit: 0 }));
  assert.throws(
    () => calculatePropertyGrowth({ ...inputs, deposit: inputs.propertyPrice + 1 }),
    /Deposit/
  );
});

test('property input normalization ignores inapplicable costs and derives the loan amount', () => {
  const inputs = {
    ...initialPropertyData.propertyInputData,
    borrowedAmount: 1,
    propertyPurchaseReason: 'Owner Occupied',
    rentalIncome: 1000,
    quarterlyStrata: 1000,
  };
  const rows = calculatePropertyGrowth(inputs);
  assert.equal(rows[0].minimumRepayment, 2797.12);
  assert.equal(rows[0].annualRentalIncome, 0);
  assert.equal(rows[0].annualCost, rows[0].annualInterestPaid);
});

test('property inflation maintains the equity identity and cashflow units', () => {
  const rows = calculatePropertyGrowth({
    ...initialPropertyData.propertyInputData,
    inflation: 'Yes',
  });
  for (const row of rows) {
    assert.ok(
      Math.abs(row.equityInProperty - row.appreciatedPropertyPrice + row.remainingBalance) <= 0.02
    );
    assert.ok(
      Math.abs(row.cashflow - row.annualRentalIncome + row.annualCost + row.annualPrincipalPaid) <=
        0.03
    );
  }
});
