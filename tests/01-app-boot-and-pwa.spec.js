import { test, expect } from '@playwright/test';
import { APP_ENTRY_PATH, REQUEST_TIMEOUT_MS } from './endpoints.js';

test.describe('Build BD Marketplace — Boot, Runtime Hygiene & PWA Contract', () => {
  test('loads /app/ cleanly with zero uncaught exceptions or 5xx responses', async ({ page }) => {
    const pageErrors = [];
    const serverErrors = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 500) serverErrors.push(`${res.status()} ${res.url()}`);
    });

    const response = await page.goto(APP_ENTRY_PATH, { waitUntil: 'load' });
    expect(response).not.toBeNull();
    expect(response.status()).toBeLessThan(400);

    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('body')).toContainText(/\S+/);

    expect(serverErrors, `Unexpected 5xx: ${serverErrors.join(', ')}`).toEqual([]);
    expect(pageErrors, `Uncaught errors: ${pageErrors.join(', ')}`).toEqual([]);
  });

  test('exposes a valid PWA web manifest when linked', async ({ page, request }) => {
    await page.goto(APP_ENTRY_PATH, { waitUntil: 'load' });

    const manifestLink = page.locator('link[rel="manifest"]');
    test.skip((await manifestLink.count()) === 0, 'No <link rel="manifest"> tag on entry HTML');

    const href = await manifestLink.first().getAttribute('href');
    expect(href).toBeTruthy();

    const res = await request.get(new URL(href, page.url()).toString(), {
      timeout: REQUEST_TIMEOUT_MS,
    });
    expect(res.status()).toBe(200);

    const manifest = await res.json();
    expect(manifest.name || manifest.short_name).toBeTruthy();
  });

  test('renders mobile viewport without horizontal layout overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto(APP_ENTRY_PATH, { waitUntil: 'load' });
    expect(response).not.toBeNull();
    expect(response.status()).toBeLessThan(400);
    await expect(page.locator('body')).toContainText(/\S+/);

    const overflowPx = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflowPx).toBeLessThanOrEqual(2);
  });
});
