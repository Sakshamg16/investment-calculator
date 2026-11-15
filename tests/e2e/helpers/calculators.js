import { expect } from '../fixtures.js';

export const routes = [
  {
    path: '/compound-interest-calculator',
    title: 'Compound Interest Calculator',
    icon: 'moneyGrowth',
    chartCount: 1,
    table: 'Yearly Investment Breakdown',
  },
  {
    path: '/mortgage-repayment-calculator',
    title: 'Mortgage Repayment Calculator',
    icon: 'homeLoan',
    chartCount: 1,
    table: 'Yearly Repayment Breakdown',
  },
  {
    path: '/property-growth-calculator',
    title: 'Property Growth Calculator',
    icon: 'homeGrowth|home-growth',
    chartCount: 3,
    table: 'Yearly Property Breakdown',
  },
];

export async function fillFields(page, fields) {
  for (const [label, value] of fields)
    await page.getByLabel(label, { exact: typeof label === 'string' }).fill(String(value));
}

export function calculateButton(page) {
  // Playwright's role query includes inert descendants; only the active form action is clickable.
  return page
    .getByRole('button', { name: 'Calculate', exact: true })
    .and(page.locator('button:not([inert] *)'));
}

export async function expectCells(row, values) {
  await expect(row.getByRole('cell')).toHaveText(values);
}

export function stat(page, label) {
  return page.getByText(label, { exact: true }).locator('..').getByRole('heading');
}

export async function downloadCsv(page, filename) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const download = await event;
  expect(download.suggestedFilename()).toBe(filename);
  expect(await download.failure()).toBeNull();
  const stream = await download.createReadStream();
  let text = '';
  for await (const chunk of stream) text += chunk.toString();
  return text;
}
