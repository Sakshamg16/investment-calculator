import { test, expect } from './fixtures.js';
import {
  fillFields,
  calculateButton,
  expectCells,
  stat,
  downloadCsv,
} from './helpers/calculators.js';

test('compound results, statistics, annual rows, and complete CSV agree with a worked example', async ({
  page,
}) => {
  await page.goto('/compound-interest-calculator');
  await fillFields(page, [
    ['Initial Investment:', 1000],
    ['Interest Rate:', 10],
    [/^Years:/, 2],
    [/^Regular Deposits:/, 100],
    [/^Annual Deposit % Increase:/, 50],
  ]);
  await page.getByLabel('Compound Frequency:').selectOption('Yearly');
  await page
    .getByRole('combobox', { name: /(?:regular deposits|deposit) frequency/i })
    .selectOption('Yearly');
  await calculateButton(page).click();
  await expectCells(page.locator('tbody tr').nth(0), [
    '1',
    '$100.00',
    '$110.00',
    '$1,100.00',
    '$110.00',
    '$1,210.00',
  ]);
  await expectCells(page.locator('tbody tr').nth(1), [
    '2',
    '$150.00',
    '$136.00',
    '$1,250.00',
    '$246.00',
    '$1,496.00',
  ]);
  await expect(stat(page, 'Investment Value:')).toHaveText('$1,496.00');
  await expect(stat(page, 'Accrued Interest:')).toHaveText('$246.00');
  await expect(stat(page, 'Total Deposits:')).toHaveText('$250.00');
  await expect(stat(page, 'Initial Investment:')).toHaveText('$1,000.00');
  expect(await downloadCsv(page, 'compound_interest_breakdown.csv')).toBe(
    'Year,Deposits,Accrued Interest,Total Deposits,Total Accrued Interest,Investment Value\r\n1,$100.00,$110.00,"$1,100.00",$110.00,"$1,210.00"\r\n2,$150.00,$136.00,"$1,250.00",$246.00,"$1,496.00"'
  );
});

test('mortgage zero-rate result and full export reconcile to borrowed principal', async ({
  page,
}) => {
  await page.goto('/mortgage-repayment-calculator');
  await fillFields(page, [
    ['Borrowed Amount:', 1200],
    ['Interest rate on Loan:', 0],
    [/^Loan Term:/, 1],
  ]);
  await calculateButton(page).click();
  await expectCells(page.locator('tbody tr'), [
    '1',
    '$0.00',
    '$1,200.00',
    '$0.00',
    '$1,200.00',
    '$0.00',
  ]);
  await expect(page.getByRole('slider')).toHaveValue('100');
  await expect(stat(page, 'Years left till Loan Paid off:')).toHaveText('1');
  expect(await downloadCsv(page, 'mortgage_repayment_breakdown.csv')).toBe(
    'Year,Annual Interest Paid,Annual Principal Paid,Total Interest Paid,Total Principal Paid,Remaining Balance\r\n1,$0.00,"$1,200.00",$0.00,"$1,200.00",$0.00'
  );
});

test('property cash purchase has matching stats, table, and complete export', async ({ page }) => {
  await page.goto('/property-growth-calculator');
  await fillFields(page, [
    ['Property Price:', 1000],
    ['Deposit:', 1000],
    [/^Loan Term:/, 1],
    ['Annual rate of Property Appreciation:', 0],
    [/^Weekly Rental Income:/, 0],
  ]);
  await calculateButton(page).click();
  await expectCells(page.locator('tbody tr'), [
    '1',
    '$0.00',
    '$0.00',
    '$0.00',
    '$0.00',
    '$0.00',
    '$0.00',
    '$0.00',
    '$1,000.00',
    '$0.00',
    '$0.00',
    '$0.00',
    '$1,000.00',
    '$0.00',
  ]);
  await expect(stat(page, 'Net Profit:')).toHaveText('$0.00');
  await expect(stat(page, 'Equity in Property:')).toHaveText('$1,000.00');
  await expect(page.getByRole('slider')).toHaveCount(2);
  for (const slider of await page.getByRole('slider').all()) await expect(slider).toBeDisabled();
  expect(await downloadCsv(page, 'property_breakdown.csv')).toBe(
    'Year,Annual Interest Paid,Annual Cost,Annual Principal Paid,Annual Rental Income,Cashflow,Minimum Monthly Mortgage Repayment,Remaining Balance,Appreciated Property Price,Total Interest Paid,Total Principal Paid,Total Cost,Equity in Property,Net Profit\r\n1,$0.00,$0.00,$0.00,$0.00,$0.00,$0.00,$0.00,"$1,000.00",$0.00,$0.00,$0.00,"$1,000.00",$0.00'
  );
});

test('overflow leaves the last successful compound result intact and recovers after editing', async ({
  page,
}) => {
  await page.goto('/compound-interest-calculator');
  const before = await page.locator('tbody').textContent();
  await fillFields(page, [
    ['Interest Rate:', 100],
    [/^Years:/, 100],
  ]);
  await page.getByRole('combobox', { name: /interest rate frequency/i }).selectOption('Daily');
  await calculateButton(page).click();
  await expect(page.getByRole('alert')).toContainText('supported range');
  await expect(page.locator('tbody')).toHaveText(before);
  await page.getByLabel('Interest Rate:', { exact: true }).fill('0');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await calculateButton(page).click();
  await expect(page.locator('tbody tr')).toHaveCount(100);
  await expect(stat(page, 'Investment Value:')).toHaveText('$10,000.00');
});

test('mortgage interest-only transition, repayment keyboard control, and frequency reset', async ({
  page,
}) => {
  await page.goto('/mortgage-repayment-calculator');
  await fillFields(page, [
    ['Borrowed Amount:', 1200],
    ['Interest rate on Loan:', 12],
    [/^Loan Term:/, 1],
  ]);
  await page.getByLabel('Repayment Type:').selectOption('1 year Interest only');
  await expect(calculateButton(page)).toBeDisabled();
  await expect(page.getByLabel(/^Loan Term:/)).toHaveAccessibleDescription(
    'Loan term must exceed the interest-only period'
  );
  await page.getByLabel(/^Loan Term:/).fill('2');
  await calculateButton(page).click();
  await expectCells(page.locator('tbody tr').first(), [
    '1',
    '$144.00',
    '$0.00',
    '$144.00',
    '$0.00',
    '$1,200.00',
  ]);
  await expect(page.locator('tbody tr').last().getByRole('cell').last()).toHaveText('$0.00');
  const slider = page.getByRole('slider');
  await slider.focus();
  const minimum = Number(await slider.getAttribute('min'));
  await slider.press('ArrowRight');
  expect(Number(await slider.inputValue())).toBeCloseTo(minimum + 1, 2);
  await slider.fill('600.62');
  await page.getByLabel('Repayment Frequency:', { exact: true }).selectOption('Weekly');
  await calculateButton(page).click();
  await expect(slider).toHaveAttribute('aria-label', /^Weekly/);
  await expect
    .poll(async () => Number(await slider.inputValue()))
    .toBe(Number(await slider.getAttribute('min')));
});

test('property expenses, inflation, and timeframe statistics remain synchronized', async ({
  page,
}) => {
  await page.goto('/property-growth-calculator');
  await fillFields(page, [
    ['Property Price:', 10000],
    ['Deposit:', 10000],
    [/^Loan Term:/, 2],
    ['Annual rate of Property Appreciation:', 10],
    [/^Weekly Rental Income:/, 100],
    [/^Weekly Rent Paid by You:/, 50],
  ]);
  await page.getByLabel('Property Type:').selectOption('Apartment/Unit');
  await page.getByRole('button', { name: /Advanced Details/ }).click();
  await fillFields(page, [
    ['Stamp Duty:', 1000],
    ['Lenders Mortgage Insurance:', 200],
    ['Solicitor Fees:', 300],
    ['Land Tax:', 500],
    ['Quarterly Rates:', 100],
    ['Quarterly Strata:', 200],
    ['Annual Property Maintenance Fees:', 300],
    ['Monthly Property Manager Fees:', 25],
    ['Annual Home Insurance:', 400],
  ]);
  await calculateButton(page).click();
  await expect(stat(page, 'Net Profit:')).toHaveText('$400.00');
  await expect(page.locator('tbody tr').first().getByRole('cell').nth(5)).toHaveText('$-1,600.00');
  const timeframe = page.getByRole('slider', { name: 'Investment Timeframe (Years)' });
  await timeframe.fill('1');
  await expect(stat(page, 'Net Profit:')).toHaveText('$-600.00');
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await page.getByLabel('Inflation (3% p.a.):').selectOption('Yes');
  await calculateButton(page).click();
  await expect(stat(page, 'Net Profit:')).toHaveText('$-582.52');
  await expect(stat(page, 'Equity in Property:')).toHaveText('$10,679.61');
  await expect(page.locator('tbody tr').first().getByRole('cell').nth(2)).toHaveText('$6,601.94');
});

test('property purchase reason and property type clear inapplicable inputs and charts', async ({
  page,
}) => {
  await page.goto('/property-growth-calculator');
  await page.getByLabel('Property Type:').selectOption('Apartment/Unit');
  await page.getByRole('button', { name: /Advanced Details/ }).click();
  await fillFields(page, [
    ['Quarterly Strata:', 1000],
    ['Land Tax:', 1000],
    ['Monthly Property Manager Fees:', 1000],
  ]);
  await page.getByLabel('Property Type:').selectOption('House');
  await expect(page.getByLabel('Quarterly Strata:')).toBeDisabled();
  await expect(page.getByLabel('Quarterly Strata:')).toHaveValue('');
  await page.getByLabel('Property Purchase Reason:').selectOption('Owner Occupied');
  for (const label of [
    /^Weekly Rental Income:/,
    /^Weekly Rent Paid by You:/,
    'Land Tax:',
    'Monthly Property Manager Fees:',
  ]) {
    await expect(page.getByLabel(label, { exact: typeof label === 'string' })).toBeDisabled();
  }
  await calculateButton(page).click();
  await expect(page.getByRole('img', { name: 'Yearly Cashflow' })).toHaveCount(0);
  await expect(page.locator('tbody tr').first().getByRole('cell').nth(4)).toHaveText('$0.00');
  await page.getByLabel('Property Purchase Reason:').selectOption('Investment');
  await expect(page.getByLabel(/^Weekly Rental Income:/)).toBeEnabled();
  await calculateButton(page).click();
  await expect(page.getByRole('img', { name: 'Yearly Cashflow' })).toBeVisible();
});

test('negative appreciation and custom repayment reset work without dropping future property years', async ({
  page,
}) => {
  await page.goto('/property-growth-calculator');
  await fillFields(page, [
    ['Property Price:', 1200],
    ['Deposit:', 200],
    ['Interest Rate on Loan:', 0],
    [/^Loan Term:/, 2],
    ['Annual rate of Property Appreciation:', -10],
    [/^Weekly Rental Income:/, 0],
  ]);
  await calculateButton(page).click();
  const repayment = page.getByRole('slider', { name: /Mortgage Repayment/ });
  await repayment.fill('500.67');
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await expect(page.locator('tbody tr').first().getByRole('cell').nth(7)).toHaveText('$0.00');
  await expect(page.locator('tbody tr').last().getByRole('cell').nth(8)).toHaveText('$972.00');
  await calculateButton(page).click();
  await expect(repayment).toHaveValue('41.67');
  await expect(page.locator('tbody tr').first().getByRole('cell').nth(7)).toHaveText('$500.00');
});

test('formatted input supports grouping, mid-string editing, and rejects unsupported characters', async ({
  page,
}) => {
  await page.goto('/compound-interest-calculator');
  const input = page.getByLabel('Initial Investment:', { exact: true });
  await input.fill('12345.67');
  await expect(input).toHaveValue('12,345.67');
  await input.evaluate((element) => {
    element.focus();
    element.setSelectionRange(3, 3);
  });
  await input.press('9');
  await expect(input).toHaveValue('129,345.67');
  expect(await input.evaluate((element) => element.selectionStart)).toBe(3);
  await input.press('a');
  await expect(input).toHaveValue('129,345.67');
  await input.fill('');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription(/Enter a number/);
  await expect(calculateButton(page)).toBeDisabled();
  await input.fill('0');
  await expect(input).toHaveAttribute('aria-invalid', 'false');
  await expect(calculateButton(page)).toBeEnabled();
});

test('compound responsive input variants preserve entered values and selected frequencies', async ({
  page,
}) => {
  await page.goto('/compound-interest-calculator');
  await fillFields(page, [
    ['Interest Rate:', 1.25],
    [/^Regular Deposits:/, 123.45],
  ]);
  await page.getByRole('combobox', { name: /interest rate frequency/i }).selectOption('Monthly');
  await page
    .getByRole('combobox', { name: /(?:regular deposits|deposit) frequency/i })
    .selectOption('Weekly');
  for (const width of [390, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByLabel('Interest Rate:', { exact: true })).toHaveValue('1.25');
    await expect(page.getByLabel(/^Regular Deposits:/)).toHaveValue('123.45');
    await expect(page.getByRole('combobox', { name: /interest rate frequency/i })).toHaveValue(
      'Monthly'
    );
    await expect(
      page.getByRole('combobox', { name: /(?:regular deposits|deposit) frequency/i })
    ).toHaveValue('Weekly');
  }
});
