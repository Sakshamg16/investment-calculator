import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    // Keep test traffic out of the real analytics property.
    await page.route('https://www.googletagmanager.com/gtag/js?*', (route) =>
      route.fulfill({ body: '', contentType: 'application/javascript' })
    );
    await use(page);
    expect(errors, 'Unexpected browser errors').toEqual([]);
  },
});

export { expect };
