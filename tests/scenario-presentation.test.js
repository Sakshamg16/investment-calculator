import assert from 'node:assert/strict';
import test from 'node:test';
import {
  averageMonthlyCashflow,
  formatCurrencyChange,
  formatPayoffTime,
  formatPayoffChange,
} from '../src/presentation/scenarios.ts';

test('monthly cashflow and comparison deltas use displayed cent precision', () => {
  assert.equal(averageMonthlyCashflow(-100), -8.33);
  assert.equal(averageMonthlyCashflow(100), 8.33);
  assert.equal(formatCurrencyChange(16.66), '+$16.66');
  assert.equal(formatCurrencyChange(-16.66), '−$16.66');
  assert.equal(formatCurrencyChange(-0.001), '$0.00');
});

test('mortgage comparison describes month-rounded payoff durations and changes', () => {
  assert.equal(formatPayoffTime(1), '1 month');
  assert.equal(formatPayoffTime(12), '1 year');
  assert.equal(formatPayoffTime(25), '2 years, 1 month');
  assert.equal(formatPayoffChange(-14), '1 year, 2 months sooner');
  assert.equal(formatPayoffChange(3), '3 months later');
  assert.equal(formatPayoffChange(0), 'No change');
});
