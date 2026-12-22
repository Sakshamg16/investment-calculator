import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCurrency } from '../src/presentation/currency.ts';
import { serializeCsv } from '../src/presentation/csv.ts';
import {
  convertToTableFormat,
  convertToStackedChartFormat,
} from '../src/presentation/compoundInterest.ts';
import {
  convertToMortgageTable,
  convertToPropertyTable,
  convertToIOData,
  convertToPIData,
  convertToCashflowData,
} from '../src/presentation/property.ts';

const propertyRow = Object.freeze({
  year: 2,
  annualInterestPaid: 1,
  annualCost: 2,
  annualPrincipalPaid: 3,
  annualRentalIncome: 4,
  cashflow: -5,
  minimumRepayment: 6,
  remainingBalance: 7,
  appreciatedPropertyPrice: 8,
  totalInterestPaid: 9,
  totalPrincipalPaid: 10,
  totalCost: 11,
  equityInProperty: 12,
  netProfit: -13,
});
const scenario = Object.freeze({
  propertyInputData: Object.freeze({ repaymentFrequency: 'Weekly' }),
  propertyGrowthData: Object.freeze([propertyRow]),
});
const mortgage = Object.freeze({
  yearlyBreakdown: Object.freeze([
    Object.freeze({
      year: 2,
      interestPaid: 1,
      principalPaid: 3,
      totalInterestPaid: 9,
      totalPrincipalPaid: 10,
      remainingBalance: 7,
    }),
  ]),
});

test('property table keeps each value under its correct column and repayment units', () => {
  const [headers, rows] = convertToPropertyTable(scenario);
  assert.deepEqual(headers, [
    'Year',
    'Annual Interest Paid',
    'Annual Cost',
    'Annual Principal Paid',
    'Annual Rental Income',
    'Cashflow',
    'Minimum Weekly Mortgage Repayment',
    'Remaining Balance',
    'Appreciated Property Price',
    'Total Interest Paid',
    'Total Principal Paid',
    'Total Cost',
    'Equity in Property',
    'Net Profit',
  ]);
  assert.deepEqual(rows, [
    [
      2,
      '$1.00',
      '$2.00',
      '$3.00',
      '$4.00',
      '$-5.00',
      '$6.00',
      '$7.00',
      '$8.00',
      '$9.00',
      '$10.00',
      '$11.00',
      '$12.00',
      '$-13.00',
    ],
  ]);
});

test('mortgage table distinguishes annual and cumulative payments', () => {
  assert.deepEqual(convertToMortgageTable(mortgage), [
    [
      'Year',
      'Annual Interest Paid',
      'Annual Principal Paid',
      'Total Interest Paid',
      'Total Principal Paid',
      'Remaining Balance',
    ],
    [[2, '$1.00', '$3.00', '$9.00', '$10.00', '$7.00']],
  ]);
});

test('property and mortgage chart series preserve signed numeric data and order', () => {
  assert.deepEqual(convertToIOData(scenario), [[-13], [12], [11]]);
  assert.deepEqual(convertToCashflowData(scenario), [[-5], [4], [2]]);
  const expected = [
    ['Year 2'],
    [
      { label: 'Principal Paid', data: [10] },
      { label: 'Interest Paid', data: [9] },
    ],
  ];
  assert.deepEqual(convertToPIData(scenario), expected);
  assert.deepEqual(convertToPIData(mortgage), expected);
});

test('compound presentation preserves annual, cumulative, and contributed principal semantics', () => {
  const data = Object.freeze({
    totalAmount: 1234.56,
    yearlyData: Object.freeze([
      Object.freeze({
        year: 2,
        initialInvestment: 100,
        annualDeposits: 20,
        annualInterest: 14.56,
        totalDeposits: 1000,
        interestAccrued: 134.56,
        totalAmount: 1234.56,
      }),
    ]),
  });
  assert.deepEqual(convertToTableFormat(data), [
    [
      'Year',
      'Deposits',
      'Accrued Interest',
      'Total Contributions (including initial investment)',
      'Total Accrued Interest',
      'Investment Value',
    ],
    [[2, '$20.00', '$14.56', '$1,100.00', '$134.56', '$1,234.56']],
  ]);
  assert.deepEqual(convertToStackedChartFormat(data), [
    ['Year 2'],
    [
      { label: 'Initial Investment', data: [100] },
      { label: 'Deposits', data: [1000] },
      { label: 'Interest Accrued', data: [134.56] },
    ],
  ]);
});

test('empty results keep column definitions and empty chart datasets', () => {
  const property = { ...scenario, propertyGrowthData: [] };
  const mortgage = { yearlyBreakdown: [] },
    compound = { yearlyData: [] };
  for (const [convert, input] of [
    [convertToPropertyTable, property],
    [convertToMortgageTable, mortgage],
    [convertToTableFormat, compound],
  ]) {
    const [headers, rows] = convert(input);
    assert.ok(headers.length > 0);
    assert.deepEqual(rows, []);
  }
  assert.deepEqual(convertToIOData(property), [[], [], []]);
  assert.deepEqual(convertToCashflowData(property), [[], [], []]);
  for (const [convert, input] of [
    [convertToPIData, property],
    [convertToPIData, mortgage],
    [convertToStackedChartFormat, compound],
  ]) {
    const [labels, datasets] = convert(input);
    assert.deepEqual(labels, []);
    assert.ok(datasets.every((series) => series.data.length === 0));
  }
});

test('currency never exposes invalid data or more than two decimal places', () => {
  for (const value of [NaN, Infinity, -Infinity, null, undefined, '10', {}, true])
    assert.equal(formatCurrency(value), '—');
  for (const [value, expected] of [
    [0.005, '$0.01'],
    [1234567890.5, '$1,234,567,890.50'],
    [-1234.567, '$-1,234.57'],
  ])
    assert.equal(formatCurrency(value), expected);
});

test('CSV handles empty/null cells, Unicode, carriage returns, and quoted headers', () => {
  assert.equal(
    serializeCsv(
      ['"quote"', 'café', 'third'],
      [
        [null, undefined, ''],
        ['a\rb', '日本語', 'x\r\ny'],
      ]
    ),
    '"""quote""",café,third\r\n,,\r\n"a\rb",日本語,"x\r\ny"'
  );
  assert.equal(serializeCsv([], []), '');
  assert.equal(serializeCsv(['one'], []), 'one');
});

for (const prefix of ['=', '+', '-', '@', ' =', '\t+', '\r-', '\n@']) {
  test(`CSV neutralizes formula prefix ${JSON.stringify(prefix)} in both headers and values`, () => {
    const input = `${prefix}SUM(1)`;
    const safe = `'${input}`;
    const expected = /[\r\n]/.test(safe) ? `"${safe}"` : safe;
    assert.equal(serializeCsv([input], [[input]]), `${expected}\r\n${expected}`);
  });
}
