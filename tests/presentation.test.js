import assert from 'node:assert/strict';
import test from 'node:test';
import { serializeCsv } from '../src/presentation/csv.js';
import { formatCurrency } from '../src/presentation/currency.js';
import {
  convertToTableFormat,
  convertToStackedChartFormat,
} from '../src/presentation/compoundInterest.js';
import { calculateCI } from '../src/scripts/compoundInterest.js';
import { compoundDefaults } from '../src/data/defaults.js';

test('CSV escapes headers, quotes, commas and newlines without losing columns', () => {
  assert.equal(
    serializeCsv(['A,B', 'C'], [['say "hi"', 'line\nbreak']]),
    '"A,B",C\r\n"say ""hi""","line\nbreak"'
  );
});

test('CSV neutralizes formula text but preserves numeric values', () => {
  assert.equal(serializeCsv(['amount'], [['=1+1'], [-20]]), "amount\r\n'=1+1\r\n-20");
});

test('currency output is deterministic and restricted to cents', () => {
  assert.equal(formatCurrency(12345.6789), '$12,345.68');
  assert.equal(formatCurrency(0), '$0.00');
  assert.equal(formatCurrency(-1.2), '$-1.20');
  assert.equal(formatCurrency(undefined), '—');
});

test('inflation-adjusted tables use annual deposits, not differences between discounted balances', () => {
  const result = calculateCI({ ...compoundDefaults, regularDeposits: 100, inflation: 'Yes' });
  const [, rows] = convertToTableFormat(result);
  assert.equal(rows[1][1], formatCurrency(1200 / 1.03 ** 2));
  const [labels, datasets] = convertToStackedChartFormat(result);
  assert.equal(labels.length, 5);
  assert.ok(
    Math.abs(
      datasets.reduce((sum, dataset) => sum + dataset.data.at(-1), 0) - result.totalAmount
    ) <= 0.02
  );
});
