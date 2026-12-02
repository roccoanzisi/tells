import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert } from './rates.js';

test('converts USD to EUR', async () => {
  const eur = await convert(100, 'USD', 'EUR');
  assert.ok(eur > 50 && eur < 150);
});

test('rejects unknown currencies', async () => {
  await assert.rejects(convert(1, 'USD', 'XXX'), /unknown currency/);
});
