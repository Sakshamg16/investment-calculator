import { formatCurrency } from './currency.js';
/** @typedef {ReturnType<typeof import('../scripts/compoundInterest.js').calculateCI>} CompoundResult */

/** @param {CompoundResult} result */
export function convertToTableFormat(result) {
  const headers = [
    'Year',
    'Deposits',
    'Accrued Interest',
    'Total Deposits',
    'Total Accrued Interest',
    'Investment Value',
  ];
  const rows = result.yearlyData.map((row) => [
    row.year,
    formatCurrency(row.annualDeposits),
    formatCurrency(row.annualInterest),
    formatCurrency(row.initialInvestment + row.totalDeposits),
    formatCurrency(row.interestAccrued),
    formatCurrency(row.totalAmount),
  ]);
  return [headers, rows];
}

/** @param {CompoundResult} result */
export function convertToStackedChartFormat(result) {
  const rows = result.yearlyData;
  return [
    rows.map((row) => `Year ${row.year}`),
    [
      { label: 'Initial Investment', data: rows.map((row) => row.initialInvestment) },
      { label: 'Deposits', data: rows.map((row) => row.totalDeposits) },
      { label: 'Interest Accrued', data: rows.map((row) => row.interestAccrued) },
    ],
  ];
}
