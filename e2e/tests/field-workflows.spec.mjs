import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('mobile incident results open a keyboard-operable drawer without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/incidents');
  const results = page.getByRole('region', { name: 'Incident results' });
  const report = results.getByRole('button', { name: /Families stranded on a rooftop/ });
  await report.focus();
  await page.keyboard.press('Enter');
  const drawer = page.getByRole('dialog');
  await expect(drawer.getByRole('heading', { name: 'Families stranded on a rooftop' })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'View on command map' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(report).toBeFocused();
  expect(await results.evaluate((element) => element.scrollWidth)).toBe(await results.evaluate((element) => element.clientWidth));
});

test('shelter selection, reservation and check-in preserve the same admission capacity', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/shelters');
  const shelter = page.getByRole('button', { name: /North Field Hospital/ });
  await shelter.click();
  await expect(shelter).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/shelter=/);
  await expect(shelter).toContainText('16 of 35 places available');
  await page.getByRole('button', { name: 'Reserve spaces' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('spinbutton', { name: 'Places to reserve' }).fill('2');
  await dialog.getByRole('button', { name: 'Confirm reservation' }).click();
  await expect(shelter).toContainText('14 of 35 places available');
  const reservations = page.getByRole('region', { name: 'Shelter reservations and arrivals' });
  await reservations.getByRole('button', { name: 'Check in' }).click();
  await expect(reservations.getByRole('status')).toHaveText('Arrival recorded.');
  await expect(shelter).toContainText('14 of 35 places available');
});

test('fleet assignments survive a simulated offline reload and send the selected unit update', async ({ page, request }) => {
  await page.goto('/#/sos');
  const offline = page.getByRole('checkbox', { name: 'Simulate offline' });
  await expect(offline).toBeVisible();
  const credentials = await page.evaluate(() => JSON.parse(localStorage.getItem('hydrogrid-demo-credentials')));
  const login = await request.post('/api/auth/demo', {
    headers: { 'X-Demo-Session': credentials.id, 'X-Demo-Owner': credentials.owner },
    data: { role: 'COORDINATOR' },
  });
  expect(login.ok(), await login.text()).toBeTruthy();
  const headers = { Authorization: `Bearer ${(await login.json()).token}` };
  const create = await request.post('/api/incidents', {
    headers,
    data: {
      clientId: randomUUID(), summary: 'Infrastructure assistance exercise', hazard: 'INFRASTRUCTURE', people: 13,
      depthCm: 0, medical: false, vulnerable: false, immediateDanger: false, lat: 12.9806, lng: 77.6092,
    },
  });
  expect(create.ok(), await create.text()).toBeTruthy();
  const { id } = await create.json();
  const endpoint = '/api/incidents/' + id;
  const preview = await request.get(endpoint + '/multi-unit-plan', { headers });
  expect(preview.ok(), await preview.text()).toBeTruthy();
  const plan = await preview.json();
  expect(plan.allocations.length).toBeGreaterThanOrEqual(2);
  const dispatch = await request.post(endpoint + '/multi-unit-dispatch', { headers, data: { unitIds: plan.allocations.map(({ unitId }) => unitId) } });
  expect(dispatch.ok(), await dispatch.text()).toBeTruthy();

  await page.goto('/#/incidents?id=' + id);
  const drawer = page.getByRole('dialog');
  await expect(drawer.getByText('Multiple rescue units')).toBeVisible();
  await drawer.getByRole('link', { name: 'Open mission' }).click();
  const fleet = page.getByRole('region', { name: 'Fleet assignments' });
  const action = fleet.getByRole('button', { name: /Mark en route for/ }).first();
  await expect(action).toBeEnabled();
  const route = page.url();

  await page.goto('/#/sos');
  await offline.check();
  await page.goto(route);
  await page.reload();
  await expect(action).toBeEnabled();
  await action.click();
  await expect(fleet.getByText('Awaiting sync')).toHaveCount(1);
  await page.reload();
  await expect(fleet.getByText('Awaiting sync')).toHaveCount(1);
  await page.goto('/#/sos');
  await offline.uncheck();
  await expect.poll(async () => {
    const response = await request.get(endpoint + '/unit-assignments', { headers });
    expect(response.ok()).toBeTruthy();
    const assignments = await response.json();
    return assignments.filter(({ status }) => status === 'EN_ROUTE').length;
  }).toBe(1);
});
