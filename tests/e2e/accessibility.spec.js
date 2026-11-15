import { test, expect } from './fixtures.js';
import AxeBuilder from '@axe-core/playwright';

for (const route of [
  '/',
  '/compound-interest-calculator',
  '/property-growth-calculator',
  '/mortgage-repayment-calculator',
  '/tos',
]) {
  test(`essential accessibility: ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag21a']).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('property advanced inputs and validation errors preserve accessible names and relationships', async ({
  page,
}) => {
  await page.goto('/property-growth-calculator');
  const toggle = page.getByRole('button', { name: /Advanced Details/ });
  await toggle.click();
  const panel = page.locator(`[id="${await toggle.getAttribute('aria-controls')}"]`);
  await expect(panel).toHaveAttribute('aria-hidden', 'false');
  await page.getByLabel('Stamp Duty:', { exact: true }).fill('.');
  await expect(page.getByLabel('Stamp Duty:', { exact: true })).toHaveAccessibleDescription(
    /Enter a number/
  );
  const ids = await page
    .locator('[id]')
    .evaluateAll((elements) => elements.map((element) => element.id));
  expect(new Set(ids).size).toBe(ids.length);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag21a']).analyze();
  expect(results.violations).toEqual([]);
  await toggle.click();
  await expect(panel).toHaveAttribute('inert', '');
  await toggle.focus();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!globalThis.document.activeElement.closest('[inert]'))).toBe(
    false
  );
});
