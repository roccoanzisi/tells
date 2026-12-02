import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert } from './rates.js';

test('converts USD to EUR and rounds to cents', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, 'https://open.er-api.com/v6/latest/USD');
    return { ok: true, json: async () => ({ rates: { USD: 1, EUR: 0.91234 } }) };
  });

  const eur = await convert(100, 'USD', 'EUR');
  assert.equal(eur, 91.23);
});

test('rejects unknown currencies', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ rates: { USD: 1, EUR: 0.91 } }),
  }));

  await assert.rejects(convert(1, 'USD', 'XXX'), /unknown currency/);
});

test('uses the source currency as the rate base', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, 'https://open.er-api.com/v6/latest/EUR');
    return { ok: true, json: async () => ({ rates: { EUR: 1, USD: 1.1 } }) };
  });

  assert.equal(await convert(10, 'EUR', 'USD'), 11);
});

test('rejects unsuccessful rate requests', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));

  await assert.rejects(convert(1, 'USD', 'EUR'), /rates request failed: 503/);
});
