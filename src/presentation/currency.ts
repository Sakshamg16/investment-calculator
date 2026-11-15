const currencyNumber = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number | null | undefined) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `$${currencyNumber.format(value)}`
    : '—';
}
