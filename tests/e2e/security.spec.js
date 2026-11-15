import { test, expect } from './fixtures.js';

test('production serves security headers and preserves analytics while keeping fonts local', async ({
  page,
  request,
  baseURL,
}) => {
  const response = await request.get('/');
  expect(response.ok()).toBe(true);
  const headers = response.headers();
  const policy = headers['content-security-policy'];
  for (const directive of [
    "script-src 'self'",
    'connect-src https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ]) {
    expect(policy).toContain(directive);
  }
  const scriptPolicy = policy
    .split(';')
    .find((directive) => directive.trim().startsWith('script-src '));
  expect(scriptPolicy).toMatch(/'sha256-[^']+'/);
  expect(scriptPolicy).not.toMatch(/unsafe-inline|unsafe-eval/);
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('no-referrer');
  const deploymentHeaders = await request.get('/_headers');
  expect(await deploymentHeaders.text()).toContain(`Content-Security-Policy: ${policy}`);

  const externalRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== new URL(baseURL).origin)
      externalRequests.push(request.url());
  });
  await page.goto('/property-growth-calculator');
  await expect(page.locator('table tbody tr')).toHaveCount(30);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /script-src 'self'/
  );
  expect(externalRequests).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-2XT7K14J44']);
  const analyticsConfigured = await page.evaluate(() =>
    window.dataLayer.some((entry) => entry[0] === 'config' && entry[1] === 'G-2XT7K14J44')
  );
  expect(analyticsConfigured).toBe(true);
  await expect(page.locator('footer')).not.toContainText(/feedback|feature requests/i);
});
