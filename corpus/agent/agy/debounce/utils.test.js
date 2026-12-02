import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { debounce } from './utils.js';

describe('debounce', () => {
  it('throws if fn is not a function', () => {
    assert.throws(() => debounce(null, 50), TypeError);
    assert.throws(() => debounce('not a fn', 50), TypeError);
  });

  it('delays invocation until after ms milliseconds have elapsed', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const calls = [];
    const fn = debounce((value) => calls.push(value), 100);

    fn('a');
    t.mock.timers.tick(99);
    assert.deepEqual(calls, []);

    t.mock.timers.tick(1);
    assert.deepEqual(calls, ['a']);
  });

  it('resets the timer on rapid successive calls and uses the latest arguments', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const calls = [];
    const fn = debounce((...args) => calls.push(args), 100);

    fn(1, 'first');
    t.mock.timers.tick(50);
    fn(2, 'second');
    t.mock.timers.tick(50);
    assert.deepEqual(calls, []);

    fn(3, 'third');
    t.mock.timers.tick(99);
    assert.deepEqual(calls, []);

    t.mock.timers.tick(1);
    assert.deepEqual(calls, [[3, 'third']]);
  });

  it('preserves the `this` context', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let capturedThis;
    const obj = {
      name: 'widget',
      run: debounce(function () {
        capturedThis = this;
      }, 50),
    };

    obj.run();
    t.mock.timers.tick(50);
    assert.equal(capturedThis, obj);
  });

  it('allows multiple separate bursts of calls', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let count = 0;
    const fn = debounce(() => {
      count += 1;
    }, 50);

    fn();
    t.mock.timers.tick(50);
    assert.equal(count, 1);

    fn();
    fn();
    t.mock.timers.tick(50);
    assert.equal(count, 2);
  });

  it('cancels a pending invocation when cancel() is called', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let called = false;
    const fn = debounce(() => {
      called = true;
    }, 50);

    fn();
    t.mock.timers.tick(25);
    fn.cancel();
    t.mock.timers.tick(50);

    assert.equal(called, false);
  });
});
