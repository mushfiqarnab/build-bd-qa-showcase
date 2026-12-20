export const REQUEST_TIMEOUT_MS = 60_000;
export const APP_ENTRY_PATH = process.env.APP_ENTRY_PATH || '/app/';

export const PROTECTED_GET_ENDPOINTS = process.env.PROTECTED_ENDPOINTS
  ? process.env.PROTECTED_ENDPOINTS.split(',').map((s) => s.trim()).filter(Boolean)
  : ['/api/auth/me', '/api/finance/withdrawals', '/api/admin/analytics'];

export const POST_JSON_ENDPOINT = process.env.POST_JSON_ENDPOINT || '/api/auth/login';
