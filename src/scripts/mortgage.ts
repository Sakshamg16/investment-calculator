import type { MortgageOptions } from '../types/calculations.ts';
import {
  parseMortgageInputs,
  validated,
  interestOnlyYears,
  assertRepresentable,
} from '../validation/calculators.ts';

export const repaymentPeriods = Object.freeze({ Monthly: 12, Fortnightly: 26, Weekly: 52 });
const roundMoney = (value: number) => Math.round(value * 100) / 100;

function duration(totalMonths: number) {
  const months = Math.max(0, Math.round(totalMonths));
  return { years: Math.floor(months / 12), months: months % 12 };
}

function amortize(input: MortgageOptions) {
  const {
    borrowedAmount,
    interestRate,
    loanTerm,
    repaymentFrequency,
    repaymentType = 'Principal and Interest',
    customMortgageRepayment = null,
    initialOffset = 0,
    offsetPayment = 0,
    offsetFrequency = 'Monthly',
  } = input;
  const periodsPerYear = repaymentPeriods[repaymentFrequency];
  const rate = interestRate / 100 / periodsPerYear;
  const interestOnlyPeriods = interestOnlyYears(repaymentType) * periodsPerYear;
  const repaymentPeriodsLeft = loanTerm * periodsPerYear - interestOnlyPeriods;
  // expm1/log1p avoid cancellation for very small positive interest rates.
  const minimum =
    rate === 0
      ? borrowedAmount / repaymentPeriodsLeft
      : (borrowedAmount * rate) / -Math.expm1(-repaymentPeriodsLeft * Math.log1p(rate));
  const scheduledRepayment = Math.max(customMortgageRepayment ?? 0, minimum);
  assertRepresentable(scheduledRepayment);
  let balance = borrowedAmount;
  let offset = initialOffset;
  let totalInterestPaid = 0;
  let totalPrincipalPaid = 0;
  let periodsUsed = 0;
  let finalRepayment = 0;
  const yearlyBreakdown = [];
  const offsetPerPeriod = (offsetPayment * repaymentPeriods[offsetFrequency]) / periodsPerYear;

  for (let year = 1; year <= loanTerm && balance > 0; year++) {
    let annualInterest = 0;
    let annualPrincipal = 0;
    for (let period = 1; period <= periodsPerYear && balance > 0; period++) {
      periodsUsed++;
      offset += offsetPerPeriod;
      const interest = Math.max(0, balance - offset) * rate;
      const principal =
        periodsUsed <= interestOnlyPeriods ? 0 : Math.min(balance, scheduledRepayment - interest);
      annualInterest += interest;
      annualPrincipal += principal;
      balance -= principal;
      // Clear floating point dust, without dropping an actual outstanding cent.
      if (balance < 1e-7) balance = 0;
      finalRepayment = principal + interest;
    }
    totalInterestPaid += annualInterest;
    totalPrincipalPaid += annualPrincipal;
    assertRepresentable(totalInterestPaid + totalPrincipalPaid);
    yearlyBreakdown.push({
      year,
      principalPaid: roundMoney(annualPrincipal),
      interestPaid: roundMoney(annualInterest),
      totalPaid: roundMoney(annualPrincipal + annualInterest),
      remainingBalance: roundMoney(balance),
      totalInterestPaid: roundMoney(totalInterestPaid),
      totalPrincipalPaid: roundMoney(totalPrincipalPaid),
      remainingYears: loanTerm - year,
    });
  }
  return {
    minimumRepayment: roundMoney(minimum),
    repaymentAmount: roundMoney(scheduledRepayment),
    finalRepayment: roundMoney(finalRepayment),
    totalInterestPaid: roundMoney(totalInterestPaid),
    totalPrincipalPaid: roundMoney(totalPrincipalPaid),
    loanTermTaken: duration((periodsUsed * 12) / periodsPerYear),
    periodsUsed,
    yearlyBreakdown,
  };
}

export function calculateMortgageDetails(options: MortgageOptions) {
  const input = validated(parseMortgageInputs(options));
  const withOffset = amortize(input);
  const withoutOffset =
    input.initialOffset || input.offsetPayment
      ? amortize({ ...input, initialOffset: 0, offsetPayment: 0 })
      : withOffset;
  const atMinimum =
    input.customMortgageRepayment == null
      ? withOffset
      : amortize({ ...input, customMortgageRepayment: null });
  return {
    ...withOffset,
    interestSavedVsMinimum: roundMoney(atMinimum.totalInterestPaid - withOffset.totalInterestPaid),
    interestSaved: roundMoney(withoutOffset.totalInterestPaid - withOffset.totalInterestPaid),
    timeSaved: duration(
      ((withoutOffset.periodsUsed - withOffset.periodsUsed) * 12) /
        repaymentPeriods[input.repaymentFrequency]
    ),
  };
}
