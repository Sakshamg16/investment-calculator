import {
  parseMortgageInputs,
  validated,
  interestOnlyYears,
  assertRepresentable,
} from '../validation/calculators.js';

export const repaymentPeriods = Object.freeze({ Monthly: 12, Fortnightly: 26, Weekly: 52 });
/** @param {number} value */
const roundMoney = (value) => Math.round(value * 100) / 100;

/** @param {number} totalMonths */
function duration(totalMonths) {
  const months = Math.max(0, Math.round(totalMonths));
  return { years: Math.floor(months / 12), months: months % 12 };
}

/** @param {import('../types/calculations').MortgageOptions} input */
function amortize(input) {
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

/** @param {import('../types/calculations').MortgageOptions} options */
export function calculateMortgageDetails(options) {
  const input = validated(parseMortgageInputs(options));
  const withOffset = amortize(input);
  const withoutOffset =
    input.initialOffset || input.offsetPayment
      ? amortize({ ...input, initialOffset: 0, offsetPayment: 0 })
      : withOffset;
  return {
    ...withOffset,
    interestSaved: roundMoney(withoutOffset.totalInterestPaid - withOffset.totalInterestPaid),
    timeSaved: duration(
      ((withoutOffset.periodsUsed - withOffset.periodsUsed) * 12) /
        repaymentPeriods[input.repaymentFrequency]
    ),
  };
}
