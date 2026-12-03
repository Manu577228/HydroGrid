/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║              ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗              ║
 *  ║              ████╗ ████║██╔══██╗████╗  ██║██║   ██║              ║
 *  ║              ██╔████╔██║███████║██╔██╗ ██║██║   ██║              ║
 *  ║              ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║              ║
 *  ║              ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝              ║
 *  ║              ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝               ║
 *  ║                                                                  ║
 *  ║                            HYDRO GRID                            ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR     : Manu Bharadwaj                                     ║
 *  ║  GITHUB     : https://github.com/Manu577228                      ║
 *  ║  YOUTUBE    : https://www.youtube.com/@code-with-Bharadwaj       ║
 *  ║  PORTFOLIO  : https://manu-bharadwaj-portfolio.vercel.app/       ║
 *  ║  DEPLOYMENT : https://hydrogrid-response.vercel.app/             ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const origin = process.env.HYDROGRID_BASE_URL ?? 'http://127.0.0.1:8080';
const screenshots = process.env.HYDROGRID_SCREENSHOTS_DIR;
const widths = [1920, 1440, 1024, 768, 390, 360, 320];
const core = ['', 'dashboard', 'command', 'incidents', 'sos', 'responder', 'shelters', 'simulation'];
const extra = ['analytics', 'units', 'live', 'operations', 'login', 'register'];
const expandedWidths = new Set([320, 390, 768, 1440]);
const viewports = widths.flatMap((width) => ['dark', 'light'].map((theme) => ({
  width, theme, routes: expandedWidths.has(width) ? [...core, ...extra] : core,
})));
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.HYDROGRID_CHROME_PATH });
const results = [];

async function scan({ width, theme, routes }) {
  const context = await browser.newContext({
    viewport: { width, height: width >= 1024 ? 1000 : 850 },
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const route of routes) {
      errors.length = 0;
      await page.goto(new URL('/#/' + route, origin).href);
      await page.getByRole('heading', { level: 1 }).waitFor();
      await page.locator('html[data-theme="' + theme + '"]').waitFor({ state: 'attached' });
      if (route === 'dashboard') await page.getByRole('heading', { name: 'Severity distribution' }).waitFor();
      if (route === 'command') {
        await page.getByRole('button', { name: 'Review selected report' }).waitFor();
        const fleet = page.getByRole('region', { name: 'Global fleet advisory' });
        await fleet.getByRole('button', { name: 'Calculate fleet plan' }).click();
        await fleet.getByText('Reports covered', { exact: true }).waitFor();
      }
      if (route === 'shelters') await page.getByRole('heading', { name: 'Shelter map' }).waitFor();
      if (route === 'simulation' && expandedWidths.has(width)) {
        await page.getByRole('button', { name: 'Run simulation' }).click();
        await page.getByRole('region', { name: 'Dispatch strategy comparison' }).waitFor();
      }
      if (!(await page.evaluate(() => typeof window.axe === 'object'))) {
        await page.addScriptTag({ path: axePath });
      }
      const report = await page.evaluate(async () => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        axe: (await window.axe.run({
          runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
        })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
      }));
      const result = { width, theme, route: route || 'overview', errors: [...errors], ...report };
      results.push(result);
      console.log(JSON.stringify(result));
      if (screenshots && expandedWidths.has(width) && route !== 'live' && route !== 'operations') {
        await page.screenshot({
          path: join(screenshots, `${result.route}-${width}-${theme}.png`),
          fullPage: true,
          animations: 'disabled',
        });
      }
    }
  } finally {
    await context.close();
  }
}

try {
  for (let offset = 0; offset < viewports.length; offset += 4) {
    await Promise.all(viewports.slice(offset, offset + 4).map(scan));
  }
  const issues = results.filter(({ errors, overflow, axe }) => errors.length || overflow || axe.length);
  console.log(JSON.stringify({ scans: results.length, issues: issues.length }));
  assert.equal(results.length, viewports.reduce((count, { routes }) => count + routes.length, 0));
  assert.equal(issues.length, 0);
} finally {
  await browser.close();
}
