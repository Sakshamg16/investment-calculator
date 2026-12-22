import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCI } from '../src/scripts/compoundInterest.ts';
import { calculateMortgageDetails } from '../src/scripts/mortgage.ts';
import { calculatePropertyGrowth } from '../src/scripts/propertyCalculations.ts';
import { compoundDefaults, mortgageDefaults, propertyDefaults } from '../src/data/defaults.ts';
import { near, assertFiniteTree } from './helpers/assertions.js';

const frequencies = { Daily: 365, Weekly: 52, Fortnightly: 26, Monthly: 12, Yearly: 1 };
const repayments = { Weekly: 52, Fortnightly: 26, Monthly: 12 };

for (const [quote, quotedPeriods] of Object.entries(frequencies)) {
  for (const [compound, compounds] of Object.entries(frequencies)) {
    test(`compound: ${quote} quote to ${compound} compounding agrees with closed-form growth`, () => {
      const principal = 1234.56;
      const rate = 0.001;
      const perPeriod =
        quote === 'Yearly' ? rate / compounds : (1 + rate) ** (quotedPeriods / compounds) - 1;
      const result = calculateCI({
        ...compoundDefaults,
        initialInvestment: principal,
        interestRate: rate * 100,
        years: 3,
        interestRateFrequency: quote,
        compoundFrequency: compound,
      });
      for (const row of result.yearlyData) {
        const expected = principal * (1 + perPeriod) ** (compounds * row.year);
        near(row.totalAmount, expected);
        near(row.interestAccrued, expected - principal);
        assert.equal(row.totalDeposits, 0);
      }
    });
  }
}

for (const [compoundFrequency, compounds] of Object.entries(frequencies)) {
  for (const [regularDepositFrequency, deposits] of Object.entries(frequencies)) {
    test(`compound: ${regularDepositFrequency} deposits into ${compoundFrequency} interest match separately valued cashflows`, () => {
      const years = 3,
        principal = 987.65,
        deposit = 12.34,
        rate = 0.06 / compounds;
      const result = calculateCI({
        ...compoundDefaults,
        initialInvestment: principal,
        interestRate: 6,
        years,
        regularDeposits: deposit,
        annualDepositIncrease: 10,
        compoundFrequency,
        regularDepositFrequency,
      });
      // Value each deposit independently at the horizon. A deposit on an interest
      // boundary earns that event's interest; no implementation event loop is reused.
      for (const row of result.yearlyData) {
        let expected = principal * (1 + rate) ** (compounds * row.year);
        let contributed = 0;
        for (let year = 1; year <= row.year; year++) {
          const amount = deposit * 1.1 ** (year - 1);
          contributed += amount * deposits;
          for (let event = 1; event <= deposits; event++) {
            const remainingEvents =
              (row.year - year + 1) * compounds - Math.ceil((event * compounds) / deposits) + 1;
            expected += amount * (1 + rate) ** remainingEvents;
          }
        }
        near(row.totalAmount, expected);
        near(row.totalDeposits, contributed);
        near(row.annualDeposits, deposit * deposits * 1.1 ** (row.year - 1));
        near(row.interestAccrued, expected - principal - contributed);
      }
    });
  }
}

test('compound: yearly deposit timing and deposit escalation have a hand-worked answer', () => {
  const result = calculateCI({
    ...compoundDefaults,
    initialInvestment: 1000,
    years: 2,
    interestRate: 10,
    compoundFrequency: 'Yearly',
    regularDepositFrequency: 'Yearly',
    regularDeposits: 100,
    annualDepositIncrease: 50,
  });
  assert.deepEqual(result.yearlyData, [
    {
      year: 1,
      annualDeposits: 100,
      annualInterest: 110,
      totalAmount: 1210,
      initialInvestment: 1000,
      interestAccrued: 110,
      totalDeposits: 100,
    },
    {
      year: 2,
      annualDeposits: 150,
      annualInterest: 136,
      totalAmount: 1496,
      initialInvestment: 1000,
      interestAccrued: 246,
      totalDeposits: 250,
    },
  ]);
});

for (const [repaymentFrequency, count] of Object.entries(repayments)) {
  for (const interestRate of [0, 6.25]) {
    for (const loanTerm of [1, 7, 30]) {
      test(`mortgage: ${repaymentFrequency}, ${interestRate}%, ${loanTerm} years matches annuity and balance identities`, () => {
        const principal = 123456.78,
          rate = interestRate / 100 / count,
          periods = loanTerm * count;
        const payment =
          rate === 0 ? principal / periods : (principal * rate) / (1 - (1 + rate) ** -periods);
        const result = calculateMortgageDetails({
          ...mortgageDefaults,
          borrowedAmount: principal,
          interestRate,
          loanTerm,
          repaymentFrequency,
        });
        near(result.minimumRepayment, payment);
        near(result.totalInterestPaid, payment * periods - principal);
        near(result.totalPrincipalPaid, principal);
        assert.equal(result.yearlyBreakdown.length, loanTerm);
        assert.equal(result.periodsUsed, periods);
        assert.equal(result.interestSaved, 0);
        assert.deepEqual(result.timeSaved, { years: 0, months: 0 });
        let previousBalance = principal,
          previousPrincipal = 0,
          previousInterest = 0;
        for (const row of result.yearlyBreakdown) {
          const n = row.year * count;
          const expectedBalance =
            rate === 0
              ? principal - payment * n
              : principal * (1 + rate) ** n - (payment * ((1 + rate) ** n - 1)) / rate;
          near(row.remainingBalance, expectedBalance);
          near(row.principalPaid, previousBalance - row.remainingBalance, 0.021);
          near(row.totalPaid, row.principalPaid + row.interestPaid, 0.011);
          near(row.totalPrincipalPaid, previousPrincipal + row.principalPaid, 0.011);
          near(row.totalInterestPaid, previousInterest + row.interestPaid, 0.011);
          near(row.totalPrincipalPaid + row.remainingBalance, principal);
          assert.ok(row.remainingBalance >= 0);
          previousBalance = row.remainingBalance;
          previousPrincipal = row.totalPrincipalPaid;
          previousInterest = row.totalInterestPaid;
        }
      });
    }
  }
  for (const interestOnly of [1, 2, 3]) {
    test(`mortgage: ${interestOnly} interest-only years with ${repaymentFrequency} payments transition correctly`, () => {
      const result = calculateMortgageDetails({
        ...mortgageDefaults,
        borrowedAmount: 120000,
        interestRate: 6,
        loanTerm: interestOnly + 2,
        repaymentType: `${interestOnly} year Interest only`,
        repaymentFrequency,
      });
      for (const row of result.yearlyBreakdown.slice(0, interestOnly)) {
        assert.equal(row.principalPaid, 0);
        assert.equal(row.remainingBalance, 120000);
        assert.equal(row.interestPaid, 7200);
      }
      const rate = 0.06 / count;
      near(result.minimumRepayment, (120000 * rate) / (1 - (1 + rate) ** -(2 * count)));
      assert.ok(result.yearlyBreakdown[interestOnly].principalPaid > 0);
      assert.equal(result.yearlyBreakdown.at(-1).remainingBalance, 0);
    });
  }
  for (const [offsetFrequency, offsetCount] of Object.entries(repayments)) {
    test(`mortgage: ${offsetFrequency} offset contributions are equivalent at ${repaymentFrequency} repayments`, () => {
      const options = {
        ...mortgageDefaults,
        repaymentFrequency,
        initialOffset: 2000,
        offsetPayment: 5200 / offsetCount,
        offsetFrequency,
        customMortgageRepayment: 4000,
      };
      const result = calculateMortgageDetails(options);
      const equivalent = calculateMortgageDetails({
        ...options,
        offsetPayment: 5200 / count,
        offsetFrequency: repaymentFrequency,
      });
      assert.deepEqual(result, equivalent);
      const baseline = calculateMortgageDetails({ ...options, initialOffset: 0, offsetPayment: 0 });
      near(result.interestSaved, baseline.totalInterestPaid - result.totalInterestPaid);
      assert.ok(result.periodsUsed <= baseline.periodsUsed);
      assert.ok(result.interestSaved >= 0);
    });
  }
}

test('mortgage: extra repayment savings hold the offset settings fixed', () => {
  const options = { ...mortgageDefaults, initialOffset: 50000, offsetPayment: 200 };
  const minimum = calculateMortgageDetails(options);
  const extra = calculateMortgageDetails({ ...options, customMortgageRepayment: 4500 });
  const withoutOffset = calculateMortgageDetails({
    ...options,
    initialOffset: 0,
    offsetPayment: 0,
    customMortgageRepayment: 4500,
  });

  assert.equal(minimum.interestSavedVsMinimum, 0);
  near(extra.interestSavedVsMinimum, minimum.totalInterestPaid - extra.totalInterestPaid);
  near(extra.interestSaved, withoutOffset.totalInterestPaid - extra.totalInterestPaid);
  assert.ok(extra.interestSavedVsMinimum > 0);
});

test('mortgage: offset deposits precede interest and final payment is capped', () => {
  const result = calculateMortgageDetails({
    ...mortgageDefaults,
    borrowedAmount: 1000,
    interestRate: 12,
    loanTerm: 1,
    customMortgageRepayment: 1000,
    offsetPayment: 100,
  });
  assert.equal(result.periodsUsed, 2);
  assert.equal(result.totalInterestPaid, 9);
  assert.equal(result.totalPrincipalPaid, 1000);
  assert.equal(result.finalRepayment, 9);
  assert.deepEqual(result.loanTermTaken, { years: 0, months: 2 });
});

test('mortgage: fully offset debt retains principal obligations and cannot earn negative interest', () => {
  const result = calculateMortgageDetails({
    ...mortgageDefaults,
    borrowedAmount: 12000,
    initialOffset: 24000,
    offsetPayment: 100,
    loanTerm: 2,
    customMortgageRepayment: 1000,
  });
  assert.equal(result.totalInterestPaid, 0);
  assert.equal(result.totalPrincipalPaid, 12000);
  assert.equal(result.periodsUsed, 12);
  assert.equal(result.finalRepayment, 1000);
});

test('mortgage: subminimum custom payments are clamped; extra payments reduce duration and interest', () => {
  const base = calculateMortgageDetails(mortgageDefaults);
  assert.deepEqual(
    calculateMortgageDetails({ ...mortgageDefaults, customMortgageRepayment: 1 }),
    base
  );
  let previous = base;
  for (const payment of [3000, 4000, 6000, 450000]) {
    const result = calculateMortgageDetails({
      ...mortgageDefaults,
      customMortgageRepayment: payment,
    });
    assert.ok(result.periodsUsed <= previous.periodsUsed);
    assert.ok(result.totalInterestPaid <= previous.totalInterestPaid);
    assert.ok(result.finalRepayment <= result.repaymentAmount + 0.01);
    assert.equal(result.totalPrincipalPaid, 450000);
    previous = result;
  }
});

const cashProperty = {
  ...propertyDefaults,
  propertyPrice: 10000,
  deposit: 10000,
  loanTerm: 2,
  propertyType: 'Apartment/Unit',
  propertyAppreciation: 10,
  rentalIncome: 100,
  rentPaid: 50,
  quarterlyRates: 100,
  quarterlyStrata: 200,
  propertyMaintenanceFees: 300,
  propertyManagerFees: 25,
  homeInsurance: 400,
  landTax: 500,
  stampDuty: 1000,
  lmi: 200,
  solicitorFees: 300,
};

test('property: every expense frequency, acquisition cost, and profit has a hand-worked answer', () => {
  const rows = calculatePropertyGrowth(cashProperty);
  assert.equal(rows[0].annualCost, 6800);
  assert.equal(rows[1].annualCost, 5300);
  assert.equal(rows[1].totalCost, 12100);
  assert.equal(rows[0].annualRentalIncome, 5200);
  assert.equal(rows[0].cashflow, -1600);
  assert.equal(rows[1].cashflow, -100);
  assert.equal(rows[0].netProfit, -600);
  assert.equal(rows[1].netProfit, 400);
  assert.equal(rows[1].appreciatedPropertyPrice, 12100);
  assert.equal(rows[1].equityInProperty, 12100);
  for (const row of rows) {
    assert.equal(row.annualPrincipalPaid, 0);
    assert.equal(row.totalInterestPaid, 0);
    assert.equal(row.minimumRepayment, 0);
    assert.equal(row.remainingBalance, 0);
    assert.deepEqual(row.loanTermTaken, { years: 0, months: 0 });
  }
});

for (const [field, yearlyMultiplier, recurring] of [
  ['stampDuty', 1, false],
  ['lmi', 1, false],
  ['solicitorFees', 1, false],
  ['quarterlyRates', 4, true],
  ['quarterlyStrata', 4, true],
  ['propertyManagerFees', 12, true],
  ['rentalIncome', -52, true],
  ['rentPaid', 52, true],
  ['homeInsurance', 1, true],
  ['landTax', 1, true],
  ['propertyMaintenanceFees', 1, true],
]) {
  test(`property: changing ${field} affects only the corresponding cashflow and profit`, () => {
    const base = calculatePropertyGrowth(cashProperty);
    const changed = calculatePropertyGrowth({ ...cashProperty, [field]: cashProperty[field] + 10 });
    for (let i = 0; i < base.length; i++) {
      const delta = 10 * yearlyMultiplier;
      near(changed[i].netProfit, base[i].netProfit - delta * (recurring ? i + 1 : 1));
      near(changed[i].cashflow, base[i].cashflow - (recurring || i === 0 ? delta : 0));
      assert.equal(changed[i].equityInProperty, base[i].equityInProperty);
    }
  });
}

test('property: negative appreciation including total loss remains finite', () => {
  for (const rate of [-100, -10, 0, 100]) {
    const rows = calculatePropertyGrowth({ ...cashProperty, propertyAppreciation: rate });
    near(rows[1].appreciatedPropertyPrice, 10000 * (1 + rate / 100) ** 2);
    assertFiniteTree(rows);
  }
  assert.throws(
    () =>
      calculatePropertyGrowth({
        ...propertyDefaults,
        propertyPrice: 1e12,
        deposit: 1e12,
        propertyAppreciation: 100,
      }),
    /supported range/
  );
});

test('property: all monetary output fields use the same inflation basis', () => {
  const input = {
    ...cashProperty,
    deposit: 1000,
    loanTerm: 4,
    repaymentType: '1 year Interest only',
    initialOffset: 500,
  };
  const nominal = calculatePropertyGrowth(input),
    real = calculatePropertyGrowth({ ...input, inflation: 'Yes' });
  for (let i = 0; i < real.length; i++) {
    for (const [field, value] of Object.entries(nominal[i])) {
      if (field === 'year' || field === 'minimumRepayment' || field === 'loanTermTaken')
        assert.deepEqual(real[i][field], value);
      else near(real[i][field], value / 1.03 ** (i + 1), 0.02, field);
    }
  }
});

test('engines are deterministic and do not mutate caller-owned defaults', () => {
  for (const [calculate, defaults] of [
    [calculateCI, compoundDefaults],
    [calculateMortgageDetails, mortgageDefaults],
    [calculatePropertyGrowth, propertyDefaults],
  ]) {
    const input = Object.freeze({ ...defaults });
    const before = structuredClone(input);
    const first = calculate(input);
    assert.deepEqual(calculate(input), first);
    assert.deepEqual(input, before);
    assertFiniteTree(first);
  }
});

test('a long high-rate loan still fully amortizes at the contractual minimum', () => {
  const loan = calculateMortgageDetails({
    ...mortgageDefaults,
    borrowedAmount: 500000,
    repaymentFrequency: 'Weekly',
    interestRate: 100,
  });
  const rate = 1 / 52;
  const payment = (500000 * rate) / (1 - (1 + rate) ** -1560);
  assert.equal(loan.periodsUsed, 1560);
  assert.equal(loan.yearlyBreakdown.at(-1).remainingBalance, 0);
  assert.equal(loan.totalPrincipalPaid, 500000);
  near(loan.finalRepayment, payment);
  near(loan.totalInterestPaid, payment * 1560 - 500000);
});

test('property uses the saved payment unless a slider override is supplied', () => {
  const options = { ...propertyDefaults, interestRate: 0, customMortgageRepayment: 20000 };
  assert.equal(calculatePropertyGrowth(options)[0].remainingBalance, 210000);
  assert.equal(calculatePropertyGrowth(options, 30000)[0].remainingBalance, 90000);
  assert.equal(calculatePropertyGrowth(options, null)[0].remainingBalance, 435000);
  assert.throws(() => calculatePropertyGrowth(options, -1), /Invalid Input/);
});

test('property cumulative cost uses total interest before annual rounding', () => {
  for (const row of calculatePropertyGrowth(propertyDefaults)) {
    assert.equal(row.totalCost, row.totalInterestPaid);
  }
});

test('property accepts a one-cent balance and skips interest-only constraints on a cash purchase', () => {
  const purchase = { ...propertyDefaults, propertyPrice: 100000.01, deposit: 100000 };
  assert.equal(calculatePropertyGrowth(purchase).at(-1).totalPrincipalPaid, 0.01);
  const cash = calculatePropertyGrowth({
    ...purchase,
    deposit: purchase.propertyPrice,
    loanTerm: 1,
    repaymentType: '2 year Interest only',
  });
  assert.equal(cash[0].totalInterestPaid, 0);
});
