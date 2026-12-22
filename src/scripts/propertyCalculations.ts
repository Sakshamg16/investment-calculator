import type { PropertyInputs } from '../types/calculations.ts';
import { calculateMortgageSchedule } from './mortgage.ts';
import { parsePropertyInputs, validated, assertRepresentable } from '../validation/calculators.ts';
export { calculateMortgageDetails } from './mortgage.ts';

export function calculatePropertyGrowth(input: PropertyInputs, newRepayment?: number | null) {
  const data = validated(parsePropertyInputs(input));
  const mortgage =
    data.borrowedAmount > 0
      ? calculateMortgageSchedule({
          ...data,
          customMortgageRepayment:
            newRepayment === undefined ? data.customMortgageRepayment : newRepayment,
        })
      : null;
  const acquisitionCosts = data.stampDuty + data.solicitorFees + data.lmi;
  const recurringCosts =
    4 * (data.quarterlyRates + data.quarterlyStrata) +
    52 * data.rentPaid +
    data.propertyMaintenanceFees +
    12 * data.propertyManagerFees +
    data.homeInsurance +
    data.landTax;
  const annualRent = data.rentalIncome * 52;
  let propertyValue = data.propertyPrice;
  let totalPrincipalPaid = 0;
  let totalInterestPaid = 0;
  const yearlyData = [];

  // The selected loan term is also the projection horizon. Ownership continues
  // after early payoff; all rows describe a complete year, including that year.
  for (let year = 1; year <= data.loanTerm; year++) {
    const payment = mortgage?.yearlyBreakdown[year - 1];
    const interest = payment?.interestPaid ?? 0;
    const principal = payment?.principalPaid ?? 0;
    const balance = payment?.remainingBalance ?? 0;
    const annualCost = recurringCosts + interest + (year === 1 ? acquisitionCosts : 0);
    totalPrincipalPaid = payment?.totalPrincipalPaid ?? totalPrincipalPaid;
    totalInterestPaid = payment?.totalInterestPaid ?? totalInterestPaid;
    const totalCost = acquisitionCosts + year * recurringCosts + totalInterestPaid;
    propertyValue *= 1 + data.propertyAppreciation / 100;
    const equity = propertyValue - balance;
    // Principal reduces cash available but buys equity: it is not an expense.
    const cashflow = annualRent - annualCost - principal;
    const profit = propertyValue - data.propertyPrice + year * annualRent - totalCost;
    const factor = data.inflation === 'Yes' ? 1.03 ** year : 1;
    const money = (value: number) => {
      assertRepresentable(value);
      return Math.round((value / factor) * 100) / 100;
    };
    yearlyData.push({
      year,
      annualCost: money(annualCost),
      totalCost: money(totalCost),
      appreciatedPropertyPrice: money(propertyValue),
      minimumRepayment: mortgage?.minimumRepayment ?? 0,
      annualInterestPaid: money(interest),
      annualPrincipalPaid: money(principal),
      equityInProperty: money(equity),
      totalPrincipalPaid: money(totalPrincipalPaid),
      totalInterestPaid: money(totalInterestPaid),
      loanTermTaken: mortgage?.loanTermTaken ?? { years: 0, months: 0 },
      annualRentalIncome: money(annualRent),
      remainingBalance: money(balance),
      deposit: money(data.deposit),
      cashflow: money(cashflow),
      netProfit: money(profit),
    });
  }
  return yearlyData;
}
