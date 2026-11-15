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
