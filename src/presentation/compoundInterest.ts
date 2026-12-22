import type { CompoundResult } from '../types/calculations.ts';
import type { TableData, StackedChartData } from '../types/presentation.ts';
import { formatCurrency } from './currency.ts';
export function convertToTableFormat(result: CompoundResult): TableData {
  const headers = [
    'Year',
    'Deposits',
    'Accrued Interest',
    'Total Contributions (including initial investment)',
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

export function convertToStackedChartFormat(result: CompoundResult): StackedChartData {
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
