const currencyNumber = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** @param {number | null | undefined} value */
export function formatCurrency(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `$${currencyNumber.format(value)}`
    : '—';
}
