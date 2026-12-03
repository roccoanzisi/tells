import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withRetry } from './retry.js';

test('returns the first success', async () => {
  assert.equal(await withRetry(async () => 'ok'), 'ok');
});

test('retries until it succeeds', async () => {
  let calls = 0;
  const result = await withRetry(async () => { if (++calls < 3) throw new Error('flaky'); return calls; }, { delayMs: 1 });
  assert.equal(result, 3);
});

test('gives up after the last attempt', async () => {
  let calls = 0;
  await assert.rejects(withRetry(async () => { calls++; throw new Error('down'); }, { delayMs: 1 }), /down/);
  assert.equal(calls, 3);
});

test('waits longer after each failure', async () => {
  const times = [];
  await withRetry(async i => { times.push(Date.now()); if (i < 2) throw new Error('x'); }, { delayMs: 1 });
  assert.ok(times[2] - times[1] > times[1] - times[0]);
});
