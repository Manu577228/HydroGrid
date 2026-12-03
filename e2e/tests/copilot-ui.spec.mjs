import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('Copilot references a scoped incident, follows up about reachability, and opens the report', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/command');
  await page.getByRole('button', { name: 'Go to AI Copilot' }).click();
  const copilot = page.getByRole('region', { name: 'AI Copilot' });
  const conversation = copilot.getByRole('log', { name: 'Copilot conversation' });
  await copilot.getByRole('button', { name: 'Which incidents should I prioritize?' }).click();
  await expect(conversation.getByRole('heading', { name: 'Referenced incidents' })).toBeVisible();
  const firstReference = conversation.getByRole('link', { name: /^Incident / }).first();
  const referenceName = await firstReference.innerText();
  const referenceHref = await firstReference.getAttribute('href');
  const incidentId = referenceHref.match(/id=(.+)$/)[1];
  const readOnlyCalls = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().includes('/api/')) readOnlyCalls.push(new URL(request.url()).pathname);
  });

  const allocation = page.waitForResponse((response) => response.url().endsWith('/api/copilot/chat'));
  await conversation.getByRole('button', { name: new RegExp(`^Explain rescue allocation for ${referenceName}$`, 'i') }).click();
  const allocationResponse = await allocation;
  expect(allocationResponse.ok()).toBeTruthy();
  expect(allocationResponse.request().postDataJSON().contextIncidentId).toEqual(incidentId);
  await expect(conversation.getByRole('heading', { name: 'Rescue allocation' })).toBeVisible();
  const activeReference = copilot.getByText('Following', { exact: false }).getByRole('link', { name: referenceName });
  await expect(activeReference).toBeVisible();
  await expect(activeReference).toHaveAttribute('href', referenceHref);

  const form = copilot.getByRole('textbox', { name: 'Ask Copilot' });
  await form.fill('Can we reach it?');
  const followUp = page.waitForResponse((response) => response.url().endsWith('/api/copilot/chat'));
  await copilot.getByRole('button', { name: 'Ask', exact: true }).click();
  const followUpResponse = await followUp;
  expect(followUpResponse.ok()).toBeTruthy();
  expect(followUpResponse.request().postDataJSON().contextIncidentId).toEqual(incidentId);
  expect((await followUpResponse.json()).incidentId).toEqual(incidentId);
  await expect(conversation.getByText('Can we reach it?', { exact: true })).toBeVisible();
  expect(readOnlyCalls).toEqual(['/api/copilot/chat', '/api/copilot/chat']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await activeReference.click();
  await expect(page.getByRole('dialog')).toContainText(referenceName.replace(/^Incident /, ''));
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Close incident details' })).toBeVisible();
});
