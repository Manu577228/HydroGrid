import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('the mobile command queue moves focus to an unobscured map and report', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/command');
  const toolbar = page.getByRole('banner');
  const map = page.getByRole('region', { name: 'Operating map', exact: true });
  const details = page.getByRole('region', { name: 'Selected incident' });

  await page.getByRole('button', { name: 'Focus on map' }).click();
  await expect(map).toBeFocused();
  await expect.poll(async () => (await map.boundingBox()).y - (await toolbar.boundingBox()).height).toBeGreaterThanOrEqual(0);

  await page.getByRole('button', { name: 'Review selected report' }).click();
  await expect(details).toBeFocused();
  await expect.poll(async () => (await details.boundingBox()).y - (await toolbar.boundingBox()).height).toBeGreaterThanOrEqual(0);
});

test('keyboard dismissal restores theme focus and a failed Copilot prompt can be retried', async ({ page }) => {
  await page.goto('/#/command');
  const theme = page.getByLabel('Theme', { exact: true });
  await theme.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'System', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(theme).toBeFocused();
  await expect(page.getByRole('button', { name: 'System', exact: true })).toBeHidden();

  await page.getByRole('button', { name: 'Go to AI Copilot' }).click();
  const copilot = page.getByRole('region', { name: 'AI Copilot' });
  await expect(copilot.getByRole('button', { name: /^AI Copilot/ })).toBeFocused();

  await page.route('**/api/copilot/chat', (route) => route.fulfill({ status: 503, json: { detail: 'Exercise snapshot temporarily unavailable.' } }), { times: 1 });
  const question = copilot.getByRole('textbox', { name: 'Ask Copilot' });
  await question.fill('Shelter capacity?');
  await copilot.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(copilot.getByRole('alert')).toHaveText('Exercise snapshot temporarily unavailable.');
  await expect(question).toHaveValue('Shelter capacity?');

  await copilot.getByRole('button', { name: 'Retry last question' }).click();
  const conversation = copilot.getByRole('log', { name: 'Copilot conversation' });
  await expect(conversation).toContainText(/available shelter places/i, { timeout: 20_000 });
  await expect(question).toBeEmpty();
  await expect(copilot.getByRole('alert')).toBeHidden();
});

test('a real multi-unit fleet plan requires accessible confirmation before assignment', async ({ page, request }) => {
  await page.goto('/#/command');
  await expect(page.getByRole('button', { name: 'Review selected report' })).toBeVisible();
  const { id, owner } = await page.evaluate(() => JSON.parse(localStorage.getItem('hydrogrid-demo-credentials')));
  const roleHeaders = async (role) => {
    const response = await request.post('/api/auth/demo', {
      headers: { 'X-Demo-Session': id, 'X-Demo-Owner': owner },
      data: { role },
    });
    expect(response.ok()).toBeTruthy();
    const { token } = await response.json();
    return { Authorization: `Bearer ${token}` };
  };
  const [citizen, coordinator] = await Promise.all([roleHeaders('CITIZEN'), roleHeaders('COORDINATOR')]);
  const graphResponse = await request.get('/api/graph', { headers: coordinator });
  expect(graphResponse.ok()).toBeTruthy();
  const { nodes } = await graphResponse.json();
  const { lat, lng } = nodes.find((node) => node.id === 'N08');
  const report = await request.post('/api/incidents', {
    headers: citizen,
    data: { clientId: randomUUID(), summary: 'Fleet confirmation exercise', hazard: 'FLOOD', people: 15, medical: false, vulnerable: true, depthCm: 65, immediateDanger: true, lat, lng },
  });
  expect(report.ok()).toBeTruthy();
  const incident = await report.json();
  const path = `/api/incidents/${incident.id}`;
  const storedAssignments = async () => {
    const response = await request.get(`${path}/unit-assignments`, { headers: coordinator });
    expect(response.ok()).toBeTruthy();
    return response.json();
  };

  await page.goto(`/#/command?incident=${incident.id}`);
  const review = page.getByRole('button', { name: 'Review fleet dispatch' });
  await review.click();
  const confirmation = page.getByRole('dialog', { name: 'Confirm fleet dispatch' });
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: 'Cancel' }).click();
  await expect(review).toBeFocused();
  expect(await storedAssignments()).toEqual([]);

  await review.click();
  const submit = page.waitForResponse((response) => response.url().endsWith(`${path}/multi-unit-dispatch`));
  await confirmation.getByRole('button', { name: 'Confirm fleet dispatch' }).click();
  expect((await submit).status()).toBe(204);
  const assignments = await storedAssignments();
  expect(assignments.length).toBeGreaterThan(1);
  expect(assignments.reduce((sum, row) => sum + row.allocatedPeople, 0)).toBe(15);
});
