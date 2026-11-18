import { test, expect } from './fixtures.js';

test('compound baseline saves calculated inputs, aligns years, and can be replaced or deleted', async ({
  page,
}) => {
  await page.goto('/compound-interest-calculator');
  const compare = page.getByRole('region', { name: 'Compare scenarios' });
  await page.getByLabel('Initial Investment:', { exact: true }).fill('20000');
  await compare.getByRole('button', { name: 'Save baseline' }).click();
  const value = compare.getByRole('row', { name: /Investment value/ });
  await expect(value.getByRole('cell').nth(0)).toHaveText('$14,176.25');

  await page.getByLabel(/^Years:/).fill('6');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(compare).toContainText('Both scenarios at the end of year 5');
  await expect(value.getByRole('cell').nth(2)).toHaveText('+$14,176.26');

  await compare.getByRole('button', { name: 'Replace baseline' }).click();
  await page.reload();
  await expect(value.getByRole('cell').nth(0)).toHaveText('$28,352.51');
  await compare.getByRole('button', { name: 'Delete baseline' }).click();
  await page.reload();
  await expect(compare.getByRole('button', { name: 'Save baseline' })).toBeVisible();
});

test('mortgage comparison saves the applied repayment and shows savings and payoff changes', async ({
  page,
}) => {
  await page.goto('/mortgage-repayment-calculator');
  const compare = page.getByRole('region', { name: 'Compare scenarios' });
  const slider = page.getByRole('slider');
  await slider.fill('6000.12');
  await compare.getByRole('button', { name: 'Save baseline' }).click();
  const interest = compare.getByRole('row', { name: /Total interest/ });
  const savedInterest = await interest.getByRole('cell').nth(0).innerText();
  await expect(
    page.getByText('Interest saved vs minimum repayments').locator('..')
  ).not.toContainText('$0.00');

  await page.reload();
  await expect(interest.getByRole('cell').nth(0)).toHaveText(savedInterest);
  await expect(interest.getByRole('cell').nth(2)).toHaveText(/^\+\$/);
  await expect(compare.getByRole('row', { name: /Time to pay off/ })).toContainText('later');
});

test('property compares monthly cashflow at the same year and dollar basis', async ({ page }) => {
  await page.goto('/property-growth-calculator');
  const compare = page.getByRole('region', { name: 'Compare scenarios' });
  await compare.getByRole('button', { name: 'Save baseline' }).click();
  await page.getByLabel(/^Weekly Rental Income:/).fill('350');
  await page.getByRole('button', { name: 'Calculate', exact: true }).first().click();
  await expect(compare).toContainText('Both scenarios at year 10');
  const cashflow = compare.getByRole('row', { name: /Monthly cashflow/ });
  await expect(cashflow.getByRole('cell').nth(2)).toHaveText('−$866.66');
  await expect(page.getByText(/Average monthly shortfall/)).toBeVisible();

  await page.getByLabel(/^Inflation/).selectOption('Yes');
  await page.getByRole('button', { name: 'Calculate', exact: true }).first().click();
  await expect(compare).toContainText('different dollar bases');
  await expect(compare.getByRole('table')).toHaveCount(0);
});
