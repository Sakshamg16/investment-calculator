import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.route(/googletagmanager\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/, (route) =>
      route.fulfill({
        body: '',
        contentType:
          route.request().resourceType() === 'stylesheet' ? 'text/css' : 'application/javascript',
      })
    );
    await use(page);
    expect(errors, 'Unexpected browser errors').toEqual([]);
  },
});

export { expect };
