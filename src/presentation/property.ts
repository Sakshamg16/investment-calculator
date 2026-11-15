import type { MortgageResult, PropertyScenario } from '../types/calculations.ts';
import type { TableData, StackedChartData } from '../types/presentation.ts';
import { formatCurrency } from './currency.ts';
export function convertToMortgageTable(result: MortgageResult): TableData {
  return [
    [
      'Year',
      'Annual Interest Paid',
      'Annual Principal Paid',
      'Total Interest Paid',
      'Total Principal Paid',
      'Remaining Balance',
    ],
    result.yearlyBreakdown.map((row) => [
      row.year,
      ...[
        row.interestPaid,
        row.principalPaid,
        row.totalInterestPaid,
        row.totalPrincipalPaid,
        row.remainingBalance,
      ].map(formatCurrency),
    ]),
  ];
}

export function convertToPropertyTable(scenario: PropertyScenario): TableData {
  return [
    [
      'Year',
      'Annual Interest Paid',
      'Annual Cost',
      'Annual Principal Paid',
      'Annual Rental Income',
      'Cashflow',
      `Minimum ${scenario.propertyInputData.repaymentFrequency} Mortgage Repayment`,
      'Remaining Balance',
      'Appreciated Property Price',
      'Total Interest Paid',
      'Total Principal Paid',
      'Total Cost',
      'Equity in Property',
      'Net Profit',
    ],
    scenario.propertyGrowthData.map((row) => [
      row.year,
      ...[
        row.annualInterestPaid,
        row.annualCost,
        row.annualPrincipalPaid,
        row.annualRentalIncome,
        row.cashflow,
        row.minimumRepayment,
        row.remainingBalance,
        row.appreciatedPropertyPrice,
        row.totalInterestPaid,
        row.totalPrincipalPaid,
        row.totalCost,
        row.equityInProperty,
        row.netProfit,
      ].map(formatCurrency),
    ]),
  ];
}

export function convertToIOData(scenario: PropertyScenario) {
  const rows = scenario.propertyGrowthData;
  return [
    rows.map((row) => row.netProfit),
    rows.map((row) => row.equityInProperty),
    rows.map((row) => row.totalCost),
  ];
}

export function convertToPIData(result: PropertyScenario | MortgageResult): StackedChartData {
  const rows = 'propertyGrowthData' in result ? result.propertyGrowthData : result.yearlyBreakdown;
  return [
    rows.map((row) => `Year ${row.year}`),
    [
      { label: 'Principal Paid', data: rows.map((row) => row.totalPrincipalPaid) },
      { label: 'Interest Paid', data: rows.map((row) => row.totalInterestPaid) },
    ],
  ];
}

export function convertToCashflowData(scenario: PropertyScenario) {
  const rows = scenario.propertyGrowthData;
  return [
    rows.map((row) => row.cashflow),
    rows.map((row) => row.annualRentalIncome),
    rows.map((row) => row.annualCost),
  ];
}
