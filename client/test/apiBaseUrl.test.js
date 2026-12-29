import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApiBaseUrl } from '../src/lib/apiBaseUrl.js';

test('Vercel builds use the same-origin API even when the legacy VITE variable is set', () => {
  assert.equal(
    resolveApiBaseUrl({ isVercelBuild: true, configuredBaseUrl: 'https://legacy-api.example/api' }),
    '/api',
  );
});

test('non-Vercel builds preserve an explicitly configured API base URL', () => {
  assert.equal(
    resolveApiBaseUrl({ isVercelBuild: false, configuredBaseUrl: 'https://dev-api.example/api' }),
    'https://dev-api.example/api',
  );
});

test('non-Vercel builds fall back to the local API when no override is configured', () => {
  assert.equal(resolveApiBaseUrl({ isVercelBuild: false }), 'http://localhost:5000/api');
});
