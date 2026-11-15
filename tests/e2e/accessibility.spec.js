import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const route of [
  '/',
  '/compound-interest-calculator',
  '/property-growth-calculator',
  '/mortgage-repayment-calculator',
]) {
  test(`essential accessibility: ${route}`, async ({ page }) => {
    await page.route(/googletagmanager\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/, (route) =>
      route.fulfill({
        body: '',
        contentType:
          route.request().resourceType() === 'stylesheet' ? 'text/css' : 'application/javascript',
      })
    );
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag21a']).analyze();
    expect(results.violations).toEqual([]);
  });
}
