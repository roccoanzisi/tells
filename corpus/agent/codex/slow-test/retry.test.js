import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withRetry } from './retry.js';

function mockDelays(t) {
  t.mock.method(globalThis, 'setTimeout', callback => {
    // Resolve asynchronously, preserving the retry loop's promise scheduling.
    queueMicrotask(callback);
  });
  const timer = globalThis.setTimeout;
  return () => timer.mock.calls.map(({ arguments: args }) => args[1]);
}

test('returns the first success', async t => {
  const delays = mockDelays(t);
  assert.equal(await withRetry(async () => 'ok'), 'ok');
  assert.deepEqual(delays(), []);
});

test('retries until it succeeds', async t => {
  const delays = mockDelays(t);
  let calls = 0;
  const result = await withRetry(async () => { if (++calls < 3) throw new Error('flaky'); return calls; });
  assert.equal(result, 3);
  assert.deepEqual(delays(), [2000, 4000]);
});

test('gives up after the last attempt', async t => {
  const delays = mockDelays(t);
  let calls = 0;
  await assert.rejects(withRetry(async () => { calls++; throw new Error('down'); }), /down/);
  assert.equal(calls, 3);
  assert.deepEqual(delays(), [2000, 4000]);
});

test('waits longer after each failure', async t => {
  const delays = mockDelays(t);
  const attempts = [];
  await withRetry(async i => { attempts.push(i); if (i < 2) throw new Error('x'); });
  assert.deepEqual(attempts, [0, 1, 2]);
  assert.deepEqual(delays(), [2000, 4000]);
});
