import assert from 'node:assert/strict';

export function near(actual, expected, tolerance = 0.011, context = '') {
  assert.ok(Number.isFinite(actual), `${context}: ${actual} is not finite`);
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${context}: expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

export function assertFiniteTree(value) {
  if (typeof value === 'number') assert.ok(Number.isFinite(value), String(value));
  else if (value && typeof value === 'object') Object.values(value).forEach(assertFiniteTree);
}
