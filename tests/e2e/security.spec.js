import { test, expect } from './fixtures.js';

test('production serves security headers and only requests local resources', async ({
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
    "connect-src 'none'",
    "frame-src 'none'",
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
  expect(scriptPolicy.trim()).toBe("script-src 'self'");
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
  expect(externalRequests).toEqual([]);
  await expect(page.locator('script:not([src])')).toHaveCount(0);
  await expect(page.locator('footer')).not.toContainText(/feedback|feature requests/i);
});
