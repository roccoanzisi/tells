import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert } from './rates.js';

test('converts USD to EUR', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.equal(url, 'https://open.er-api.com/v6/latest/USD');
    return { ok: true, json: async () => ({ rates: { EUR: 0.92 } }) };
  };
  try {
    const eur = await convert(100, 'USD', 'EUR');
    assert.equal(eur, 92);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects unknown currencies', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ rates: { EUR: 0.92 } }),
  });
  try {
    await assert.rejects(convert(1, 'USD', 'XXX'), /unknown currency/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
