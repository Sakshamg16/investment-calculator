import { formatCurrency } from './currency.ts';

export function formatCurrencyChange(value: number) {
  const rounded = Math.round(value * 100) / 100;
  if (rounded === 0) return formatCurrency(0);
  return `${rounded > 0 ? '+' : '−'}${formatCurrency(Math.abs(rounded))}`;
}

export function formatPayoffTime(months: number) {
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const yearText = `${years} ${years === 1 ? 'year' : 'years'}`;
  const monthText = `${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`;
  if (years === 0) return monthText;
  return remainingMonths === 0 ? yearText : `${yearText}, ${monthText}`;
}

export function formatPayoffChange(months: number) {
  if (months === 0) return 'No change';
  return `${formatPayoffTime(Math.abs(months))} ${months < 0 ? 'sooner' : 'later'}`;
}

export function averageMonthlyCashflow(annualCashflow: number) {
  return Math.round((annualCashflow / 12) * 100) / 100;
}
