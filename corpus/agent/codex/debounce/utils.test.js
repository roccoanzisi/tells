import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debounce } from './utils.js';

test('debounce waits for the full delay before invoking fn', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const debounced = debounce(fn, 100);

  debounced();
  assert.equal(fn.mock.callCount(), 0);
  t.mock.timers.tick(99);
  assert.equal(fn.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(fn.mock.callCount(), 1);
  t.mock.timers.tick(100);
  assert.equal(fn.mock.callCount(), 1);
});

test('debounce resets the delay and uses the latest arguments and receiver', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const debounced = debounce(fn, 100);
  const first = { name: 'first' };
  const latest = { name: 'latest' };

  debounced.call(first, 'old');
  t.mock.timers.tick(50);
  debounced.call(latest, 'new', 42);
  t.mock.timers.tick(99);
  assert.equal(fn.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(fn.mock.callCount(), 1);
  assert.deepEqual(fn.mock.calls[0].arguments, ['new', 42]);
  assert.equal(fn.mock.calls[0].this, latest);
});

test('debounce can be called again after fn has run', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const debounced = debounce(fn, 100);

  debounced('first');
  t.mock.timers.tick(100);
  debounced('second');
  t.mock.timers.tick(99);
  assert.equal(fn.mock.callCount(), 1);
  t.mock.timers.tick(1);
  assert.equal(fn.mock.callCount(), 2);
  assert.deepEqual(fn.mock.calls[1].arguments, ['second']);
});

test('separate debounced functions have independent timers', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const first = debounce(fn, 100);
  const second = debounce(fn, 100);

  first('first');
  t.mock.timers.tick(50);
  second('second');
  t.mock.timers.tick(50);
  assert.equal(fn.mock.callCount(), 1);
  assert.deepEqual(fn.mock.calls[0].arguments, ['first']);
  t.mock.timers.tick(50);
  assert.equal(fn.mock.callCount(), 2);
  assert.deepEqual(fn.mock.calls[1].arguments, ['second']);
});

test('a zero delay still defers invocation', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const debounced = debounce(fn, 0);

  debounced();
  assert.equal(fn.mock.callCount(), 0);
  t.mock.timers.runAll();
  assert.equal(fn.mock.callCount(), 1);
});
