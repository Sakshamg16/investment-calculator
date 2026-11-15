import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.js';
import { routes } from './helpers/calculators.js';

for (const route of routes) {
  test(`${route.title}: deep links, reload, browser history, title, and favicon`, async ({
    page,
  }) => {
    await page.goto(route.path);
    await expect(page).toHaveTitle(route.title);
    await expect(page.locator('link[rel*="icon"]')).toHaveCount(1);
    await expect(page.locator('link[rel*="icon"]')).toHaveAttribute('href', new RegExp(route.icon));
    const field = page.getByRole('textbox').first();
    const initial = await field.inputValue();
    await field.fill('123');
    await page.reload();
    await expect(field).toHaveValue(initial);
    await page.getByRole('link', { name: 'FAQ', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${route.path}#faq$`));
    await expect.poll(() => page.evaluate(() => globalThis.window.scrollY)).toBeGreaterThan(0);
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await expect(page).toHaveTitle('Investulator');
    await expect.poll(() => page.evaluate(() => globalThis.window.scrollY)).toBe(0);
    await page.goBack();
    await expect(page).toHaveTitle(route.title);
    await expect(
      page.getByRole('heading', { name: route.title, exact: true, level: 1 })
    ).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle('Investulator');
  });

  test(`${route.title}: charts have accessible alternatives and tables can be scrolled with keys`, async ({
    page,
  }) => {
    await page.goto(route.path);
    const charts = page.locator('canvas');
    await expect(charts).toHaveCount(route.chartCount);
    for (const chart of await charts.all()) {
      await expect(chart).toHaveAttribute('role', 'img');
      await expect(chart).toHaveAccessibleName(/.+/);
      await expect(chart).toContainText('yearly breakdown table');
    }
    await expect(page.getByRole('table', { name: route.table })).toBeVisible();
    const region = page.getByRole('region', { name: route.table });
    await region.scrollIntoViewIfNeeded();
    await region.focus();
    await expect(region).toBeFocused();
    const geometry = await region.evaluate((element) => ({
      vertical: element.scrollHeight > element.clientHeight,
      horizontal: element.scrollWidth > element.clientWidth,
    }));
    if (geometry.vertical) {
      await region.press('ArrowDown', { delay: 100 });
      await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    }
    if (geometry.horizontal) {
      await region.press('ArrowRight', { delay: 100 });
      await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    }
    for (const header of await page.getByRole('columnheader').all())
      await expect(header).toHaveAttribute('scope', 'col');
    // Exercise canvas hover callbacks without depending on private Chart.js objects.
    if (!test.info().project.use.isMobile) {
      for (const chart of await charts.all()) {
        await chart.scrollIntoViewIfNeeded();
        const box = await chart.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      }
    }
  });

  test(`${route.title}: supported phone, tablet, and desktop widths contain the page`, async ({
    page,
  }) => {
    await page.goto(route.path);
    for (const width of [360, 390, 480, 768, 1024, 1360, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => page.evaluate(() => globalThis.document.documentElement.scrollWidth), {
          message: `Page overflow at ${width}px`,
        })
        .toBeLessThanOrEqual(width + 1);
      await expect(
        page.getByRole('button', { name: 'Calculate', exact: true }).first()
      ).toBeVisible();
    }
  });
}

for (const [route, file] of [
  [routes[0], 'CIFAQData.json'],
  [routes[1], 'MortgageRepaymentFAQData.json'],
  [routes[2], 'PropertyGrowthFAQData.json'],
]) {
  const questions = JSON.parse(
    readFileSync(new URL(`../../src/data/${file}`, import.meta.url), 'utf8')
  );
  test(`${route.title}: every FAQ opens and closes from the keyboard`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.locator('#faq button')).toHaveCount(questions.length);
    for (const { question, answer } of questions) {
      const button = page.getByRole('button', { name: question, exact: false });
      const content = button.locator('..').locator(':scope > div');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(content).toHaveCount(0);
      await button.focus();
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(content).toHaveText(answer);
      await button.press('Space');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(content).toHaveCount(0);
    }
  });
}

test('terms render every published section and the logo returns home', async ({ page }) => {
  const sections = JSON.parse(
    readFileSync(new URL('../../src/data/TOS.json', import.meta.url), 'utf8')
  );
  await page.goto('/tos');
  await expect(page).toHaveTitle('Terms of Service');
  for (const section of sections) {
    const heading = page.getByRole('heading', { name: section.heading, exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('..').locator('p')).toHaveText(section.text);
  }
  await page.getByRole('link', { name: /Investulator Logo Investulator/ }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('slow lazy route displays a loading status before the calculator becomes usable', async ({
  page,
}) => {
  let release;
  const ready = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(/\/assets\/CompoundInterestDisplay-[^/]+\.js$/, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/compound-interest-calculator', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('status')).toHaveText('Loading calculator…');
  } finally {
    release();
  }
  await expect(
    page.getByRole('heading', { name: 'Compound Interest Calculator', exact: true, level: 1 })
  ).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Calculate', exact: true })).toBeEnabled();
});

test.describe('lazy route network failure', () => {
  test.use({
    expectedClientErrors: {
      patterns: [
        /Failed to (?:fetch dynamically imported module|load resource)|error loading dynamically imported module|Importing a module script failed|Load failed/i,
      ],
    },
  });
  test('shows a recovery action and reload succeeds when the connection returns', async ({
    page,
    clientErrors,
  }) => {
    const chunk = /\/assets\/CompoundInterestDisplay-[^/]+\.js$/;
    await page.route(chunk, (route) => route.abort('failed'));
    await page.goto('/compound-interest-calculator');
    await expect(page.getByRole('alert')).toContainText('This page could not load');
    await expect(page.getByRole('button', { name: 'Reload page' })).toBeEnabled();
    await expect.poll(() => clientErrors.length).toBeGreaterThan(0);
    await page.unroute(chunk);
    await page.getByRole('button', { name: 'Reload page' }).click();
    await expect(
      page.getByRole('heading', { name: 'Compound Interest Calculator', exact: true, level: 1 })
    ).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(clientErrors.length).toBeGreaterThan(0);
  });
});

for (const path of ['/', '/tos']) {
  test(`${path}: layout fits phone, tablet, and desktop widths`, async ({ page }) => {
    await page.goto(path);
    for (const width of [360, 390, 480, 768, 1024, 1360, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => page.evaluate(() => globalThis.document.documentElement.scrollWidth), {
          message: `Page overflow at ${width}px`,
        })
        .toBeLessThanOrEqual(width + 1);
    }
  });
}

test.describe('browser error reporting', () => {
  test.use({
    expectedClientErrors: { patterns: [/^expected Error instance$/, /^expected plain object$/] },
  });
  test('records error object messages instead of opaque handle previews', async ({
    page,
    clientErrors,
  }) => {
    await page.goto('/');
    await page.evaluate(() => {
      globalThis.console.error(new Error('expected Error instance'));
      globalThis.console.error({ message: 'expected plain object' });
    });
    await expect
      .poll(() => [...clientErrors].sort())
      .toEqual(['expected Error instance', 'expected plain object']);
  });
});
