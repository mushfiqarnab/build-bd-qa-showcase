import { test, expect } from '@playwright/test';
import { APP_ENTRY_PATH } from './endpoints.js';

test.describe('Fault Injection & Graceful Degradation (Network Interception)', () => {
  test('survives simulated upstream API 503 outage without uncaught JS crashes', async ({ page }, testInfo) => {
    const pageErrors = [];
    const intercepted = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/**', async (route) => {
      intercepted.push(`${route.request().method()} ${route.request().url()}`);
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'SERVICE_UNAVAILABLE' }),
      });
    });

    const response = await page.goto(APP_ENTRY_PATH, { waitUntil: 'load' });
    expect(response).not.toBeNull();
    expect(response.status()).toBeLessThan(400);
    await expect(page.locator('body')).toContainText(/\S+/);

    testInfo.annotations.push({ type: 'intercepted-api-calls', description: String(intercepted.length) });
    expect(pageErrors).toEqual([]);
  });

  test('remains interactive when upstream API requests abort', async ({ page }, testInfo) => {
    const pageErrors = [];
    const intercepted = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/**', async (route) => {
      intercepted.push(`${route.request().method()} ${route.request().url()}`);
      await route.abort('failed');
    });

    const response = await page.goto(APP_ENTRY_PATH, { waitUntil: 'load' });
    expect(response).not.toBeNull();
    expect(response.status()).toBeLessThan(400);
    await expect(page.locator('body')).toContainText(/\S+/);

    testInfo.annotations.push({ type: 'aborted-api-calls', description: String(intercepted.length) });
    expect(await page.locator('a, button, input').count()).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
  });
});
