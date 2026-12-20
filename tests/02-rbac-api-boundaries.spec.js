import { test, expect } from '@playwright/test';
import {
  APP_ENTRY_PATH,
  PROTECTED_GET_ENDPOINTS,
  POST_JSON_ENDPOINT,
  REQUEST_TIMEOUT_MS,
} from './endpoints.js';

const STACK_TRACE_PATTERN = /at\s+\w+\s+\(|node_modules|MongooseError|MongoServerError|TypeError:|SyntaxError:/i;

test.describe('API & RBAC Access-Control Boundaries (Black-Box)', () => {

  for (const endpoint of PROTECTED_GET_ENDPOINTS) {
    test(`rejects unauthenticated access to ${endpoint}`, async ({ request }) => {
      const res = await request.get(endpoint, {
        headers: { Accept: 'application/json' },
        timeout: REQUEST_TIMEOUT_MS,
      });

      expect([401, 403], `${endpoint} returned ${res.status()}`).toContain(res.status());
      expect(await res.text()).not.toMatch(STACK_TRACE_PATTERN);
    });

    test(`rejects forged bearer token on ${endpoint}`, async ({ request }) => {
      const res = await request.get(endpoint, {
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer forged.jwt.signature',
        },
        timeout: REQUEST_TIMEOUT_MS,
      });

      expect([401, 403], `${endpoint} returned ${res.status()}`).toContain(res.status());
      expect(await res.text()).not.toMatch(STACK_TRACE_PATTERN);
    });
  }

  test(`rejects raw malformed JSON on ${POST_JSON_ENDPOINT} without 500 crash`, async ({ request }) => {
    const res = await request.post(POST_JSON_ENDPOINT, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      data: Buffer.from('{"malformed": true,,}', 'utf8'),
      timeout: REQUEST_TIMEOUT_MS,
    });

    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
    expect(await res.text()).not.toMatch(STACK_TRACE_PATTERN);
  });
});
