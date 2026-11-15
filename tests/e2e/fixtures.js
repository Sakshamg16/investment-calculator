import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  expectedClientErrors: [[], { option: true }],
  clientErrors: async ({ page, expectedClientErrors }, use) => {
    const errors = [];
    const onPageError = (error) => errors.push(error.message);
    const onConsole = (message) => {
      if (message.type() === 'error') errors.push(message.text());
    };
    page.on('pageerror', onPageError);
    page.on('console', onConsole);
    try {
      await use(errors);
    } finally {
      page.off('pageerror', onPageError);
      page.off('console', onConsole);
      expect(
        errors.filter((message) => !expectedClientErrors.some((pattern) => pattern.test(message))),
        'Unexpected browser errors'
      ).toEqual([]);
    }
  },
  isolateExternalServices: [
    async ({ page, clientErrors }, use) => {
      // Depending on clientErrors installs the error guard for every browser test.
      void clientErrors;
      await page.route(
        /googletagmanager\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/,
        (route) =>
          route.fulfill({
            body: '',
            contentType:
              route.request().resourceType() === 'stylesheet'
                ? 'text/css'
                : 'application/javascript',
          })
      );
      await use();
    },
    { auto: true },
  ],
});

export { expect };
