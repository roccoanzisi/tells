import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, fetchRates } from './rates.js';

function mockFetchRates(rates, status = 200) {
  return async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ rates }),
  });
}

test('converts USD to EUR', async (t) => {
  const fetchMock = t.mock.method(
    globalThis,
    'fetch',
    mockFetchRates({ USD: 1, EUR: 0.92 }),
  );

  const eur = await convert(100, 'USD', 'EUR');

  assert.equal(eur, 92);
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    'https://open.er-api.com/v6/latest/USD',
  );
});

test('rejects unknown currencies', async (t) => {
  t.mock.method(globalThis, 'fetch', mockFetchRates({ USD: 1, EUR: 0.92 }));

  await assert.rejects(convert(1, 'USD', 'XXX'), /unknown currency/);
});

test('throws when rates request fails', async (t) => {
  t.mock.method(globalThis, 'fetch', mockFetchRates({}, 503));

  await assert.rejects(fetchRates('USD'), /rates request failed: 503/);
});
