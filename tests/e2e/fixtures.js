import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  expectedClientErrors: [{ patterns: [] }, { option: true }],
  clientErrors: async ({ page, expectedClientErrors }, use) => {
    const errors = [];
    const pending = [];
    const onPageError = (error) => errors.push(error.message);
    const onConsole = (message) => {
      if (message.type() !== 'error') return;
      if (message.args().length === 0) {
        errors.push(message.text());
        return;
      }
      // Firefox can expose console.error(Error) only as a handle preview.
      // Read its actual message rather than allowlisting an opaque object.
      pending.push(
        (async () => {
          const parts = await Promise.allSettled(
            message.args().map((arg) =>
              arg.evaluate((value) => {
                if (value && typeof value.message === 'string') return value.message;
                return String(value);
              })
            )
          );
          const decoded = parts
            .filter((part) => part.status === 'fulfilled')
            .map((part) => part.value)
            .join(' ');
          errors.push(decoded || message.text());
        })()
      );
    };
    page.on('pageerror', onPageError);
    page.on('console', onConsole);
    try {
      await use(errors);
    } finally {
      await Promise.all(pending);
      page.off('pageerror', onPageError);
      page.off('console', onConsole);
      expect(
        errors.filter(
          (message) => !expectedClientErrors.patterns.some((pattern) => pattern.test(message))
        ),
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
