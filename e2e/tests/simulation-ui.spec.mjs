import { expect, test } from '@playwright/test';

test('analytics restores the latest simulation after a direct offline visit', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/#/simulation');
  const seed = page.getByRole('spinbutton', { name: 'Scenario seed' });
  await seed.fill('42');
  await page.getByRole('button', { name: 'Run simulation' }).click();
  const comparison = page.getByRole('region', { name: 'Dispatch strategy comparison' });
  const table = comparison.getByRole('table', { name: 'Dispatch outcomes for simulation seed 42' });
  await expect(table.getByRole('columnheader', { name: 'HydroGrid 3.0', exact: true })).toBeVisible();

  await page.evaluate(() => localStorage.setItem('hydrogrid-no-network', 'true'));
  await page.goto('/#/analytics');
  await page.reload();
  await expect(table).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Showing data available on this device' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect.poll(() => table.evaluate((element) => element.parentElement.scrollWidth <= element.parentElement.clientWidth)).toBe(true);

  const download = page.waitForEvent('download');
  await comparison.getByRole('button', { name: 'Export JSON' }).click();
  expect((await download).suggestedFilename()).toBe('hydrogrid-seed-42.json');

  await page.getByRole('link', { name: 'Simulation lab', exact: true }).click();
  await expect(seed).toHaveValue('42');
  await expect(page.getByRole('button', { name: 'Run simulation' })).toBeDisabled();
  await expect(page.getByText('The scenario map loads when connected.')).toBeVisible();
});
