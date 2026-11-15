import { test, expect } from '@playwright/test';

// Keep smoke tests independent of analytics, font availability and network access.
test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/, (route) =>
    route.fulfill({
      body: '',
      contentType:
        route.request().resourceType() === 'stylesheet' ? 'text/css' : 'application/javascript',
    })
  );
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('console', (message) => {
    if (message.type() === 'error') throw new Error(message.text());
  });
});

test('home links open all calculators and terms', async ({ page }) => {
  for (const [name, path] of [
    ['Compound Interest', '/compound-interest-calculator'],
    ['Property Growth', '/property-growth-calculator'],
    ['Mortgage Repayment', '/mortgage-repayment-calculator'],
  ]) {
    await page.goto('/');
    await page
      .getByRole('link')
      .filter({ has: page.getByRole('heading', { name: new RegExp(name) }) })
      .click();
    await expect(page).toHaveURL(new RegExp(path));
    await expect(
      page.getByRole('heading', { name: new RegExp(`${name} Calculator`), level: 1 })
    ).toBeVisible();
    await expect(page.locator('canvas').first()).toBeVisible();
    await expect(page.locator('table tbody tr').first()).toBeAttached();
  }
  await page.getByRole('link', { name: 'Terms of Service' }).click();
  await expect(page.getByRole('heading', { name: 'Terms of Service', level: 1 })).toBeVisible();
});

test('compound calculator recalculates, validates and downloads CSV', async ({ page }) => {
  await page.goto('/compound-interest-calculator');
  await page.getByLabel('Initial Investment:', { exact: true }).fill('10000');
  await page.getByLabel(/^Years:/).fill('5');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.locator('table tbody tr')).toHaveCount(5);
  await expect(page.locator('table tbody tr').last()).toContainText('$14,176.25');
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('compound_interest_breakdown.csv');
  const stream = await download.createReadStream();
  let csv = '';
  for await (const chunk of stream) csv += chunk.toString();
  expect(csv).toContain('Year,Deposits,Accrued Interest');
  expect(csv).toContain('"$14,176.25"');
  await page.getByLabel(/^Years:/).fill('2.5');
  await expect(page.getByRole('button', { name: 'Calculate', exact: true })).toBeDisabled();
  await page.getByLabel(/^Years:/).fill('5');
  await page.getByLabel('Interest Rate:', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.locator('table tbody tr').last()).toContainText('$10,000');
  const faq = page.locator('#faq button').first();
  await faq.click();
  await expect(faq).toHaveAttribute('aria-expanded', 'true');
});

test('mortgage offsets and repayment slider recalculate immediately', async ({ page }) => {
  await page.goto('/mortgage-repayment-calculator');
  await page.getByLabel(/^Offset Balance:/).fill('50000');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.locator('table tbody tr')).not.toHaveCount(30);
  const before = await page.locator('table tbody tr').first().innerText();
  await page.getByRole('slider').fill('6000.12');
  await expect(page.locator('table tbody tr').first()).not.toHaveText(before);
  await expect(page.getByRole('slider')).toHaveValue('6000.12');
  await page.getByLabel('Repayment Frequency:', { exact: true }).selectOption('Weekly');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.getByRole('slider')).toHaveAttribute('aria-label', /^Weekly/);
  await expect(page.locator('body')).not.toContainText('NaN');
  await page.getByLabel(/^Loan Term:/).fill('0');
  await expect(page.getByRole('button', { name: 'Calculate', exact: true })).toBeDisabled();
});

test('property advanced inputs, short terms and sliders stay synchronized', async ({ page }) => {
  await page.goto('/property-growth-calculator');
  const before = await page.locator('table tbody tr').first().innerText();
  const repayment = page.getByRole('slider', { name: /Mortgage Repayment/ });
  await repayment.fill('6000.12');
  await expect(page.locator('table tbody tr').first()).not.toHaveText(before);
  await expect(repayment).toHaveValue('6000.12');
  await page.getByText('Advanced Details (Optional)', { exact: false }).click();
  await page.getByLabel('Initial Offset Account Balance:', { exact: true }).fill('50000');
  await page.getByRole('button', { name: 'Calculate', exact: true }).last().click();
  await expect(page.locator('body')).not.toContainText('NaN');
  await page.getByLabel(/^Loan Term:/).fill('2');
  await page.getByRole('button', { name: 'Calculate', exact: true }).first().click();
  const timeframe = page.getByRole('slider', { name: 'Investment Timeframe (Years)' });
  await expect(timeframe).toHaveValue('2');
  await expect(page.locator('table tbody tr')).toHaveCount(2);
  await page.getByLabel('Property Purchase Reason:').selectOption('Owner Occupied');
  await expect(page.getByLabel(/^Weekly Rental Income:/)).toBeDisabled();
});

test('optional malformed amounts are blocked and zero amounts stay valid', async ({ page }) => {
  await page.goto('/compound-interest-calculator');
  const deposit = page.getByLabel(/^Regular Deposits:/);
  await deposit.fill('.');
  await expect(deposit).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('button', { name: 'Calculate', exact: true })).toBeDisabled();
  await deposit.fill('0');
  await page.getByLabel('Initial Investment:', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.locator('table tbody tr').last()).toContainText('$0');
  await expect(page.locator('body')).not.toContainText('NaN');
});

test('property validation handles cash purchases and invalid advanced amounts', async ({
  page,
}) => {
  await page.goto('/property-growth-calculator');
  await page.getByLabel('Deposit:', { exact: true }).fill('500001');
  await expect(page.getByRole('button', { name: 'Calculate', exact: true }).first()).toBeDisabled();
  await page.getByLabel('Deposit:', { exact: true }).fill('500000');
  await page.getByRole('button', { name: 'Calculate', exact: true }).first().click();
  await expect(page.getByRole('slider', { name: /Mortgage Repayment/ })).toBeDisabled();
  await expect(page.locator('table tbody tr')).toHaveCount(30);
  await page.getByText('Advanced Details (Optional)', { exact: false }).click();
  await page.getByLabel('Initial Offset Account Balance:', { exact: true }).fill('.');
  await expect(page.getByRole('button', { name: 'Calculate', exact: true }).last()).toBeDisabled();
});

test('numeric entry keeps decimal digits and permits keyboard editing', async ({ page }) => {
  await page.goto('/compound-interest-calculator');
  const rate = page.getByLabel('Interest Rate:', { exact: true });
  await rate.fill('0');
  await rate.press('End');
  await rate.pressSequentially('.05');
  await expect(rate).toHaveValue('0.05');
  await rate.press('ArrowLeft');
  await rate.press('ArrowLeft');
  await rate.press('ArrowLeft');
  await rate.press('Delete');
  await expect(rate).toHaveValue('005');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.locator('body')).not.toContainText('NaN');
});

test('advanced controls support keyboard toggling and hide collapsed inputs', async ({ page }) => {
  await page.goto('/property-growth-calculator');
  const toggle = page.getByRole('button', { name: /Advanced Details/ });
  await toggle.focus();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('textbox', { name: 'Stamp Duty:' })).toBeVisible();
  await toggle.press('Space');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('textbox', { name: 'Stamp Duty:' })).toHaveCount(0);
});

test('home defers calculators and unknown routes recover to home', async ({ page }) => {
  const chunks = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') chunks.push(request.url());
  });
  await page.goto('/');
  expect(
    chunks.some((url) =>
      /CompoundInterestDisplay|PropertyMain|MortgageRepaymentMain|CalcStackedChart/.test(url)
    )
  ).toBe(false);
  await page.goto('/unknown-calculator');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Investulator', level: 1 })).toBeVisible();
});
