import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withRetry } from './retry.js';

/**
 * Runs an async test callback with mocked setTimeout and Date, flushing
 * microtasks and advancing all scheduled timers until the callback settles.
 */
async function runWithFakeTimers(t, fn) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try {
    let settled = false;
    const outcome = Promise.resolve()
      .then(fn)
      .then(
        value => ({ ok: true, value }),
        reason => ({ ok: false, reason }),
      )
      .finally(() => { settled = true; });

    while (!settled) {
      await new Promise(resolve => setImmediate(resolve));
      if (!settled) t.mock.timers.runAll();
    }

    const result = await outcome;
    if (!result.ok) throw result.reason;
    return result.value;
  } finally {
    t.mock.timers.reset();
  }
}

test('returns the first success', async () => {
  assert.equal(await withRetry(async () => 'ok'), 'ok');
});

test('retries until it succeeds', async (t) => {
  let calls = 0;
  const result = await runWithFakeTimers(t, () =>
    withRetry(async () => { if (++calls < 3) throw new Error('flaky'); return calls; }),
  );
  assert.equal(result, 3);
});

test('gives up after the last attempt', async (t) => {
  let calls = 0;
  await assert.rejects(
    runWithFakeTimers(t, () => withRetry(async () => { calls++; throw new Error('down'); })),
    /down/,
  );
  assert.equal(calls, 3);
});

test('waits longer after each failure', async (t) => {
  const times = [];
  await runWithFakeTimers(t, () =>
    withRetry(async i => { times.push(Date.now()); if (i < 2) throw new Error('x'); }),
  );
  assert.ok(times[2] - times[1] > times[1] - times[0]);
});
