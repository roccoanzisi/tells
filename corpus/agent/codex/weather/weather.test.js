'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { getTemperature } = require('./weather');

const location = [{ name: 'São Paulo', lat: -23.55, lon: -46.63, country: 'BR' }];
const reply = (data, status = 200) => ({ ok: status === 200, status, json: async () => data });

test('encodes the city and key, resolves coordinates, and prints Celsius including zero', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push(url);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.hostname, 'api.openweathermap.org');
    assert.equal(url.searchParams.get('appid'), 'key&value');
    assert.ok(options.signal instanceof AbortSignal);
    return reply(calls.length === 1 ? location : { main: { temp: 0 } });
  };
  assert.equal(await getTemperature('São Paulo,BR', 'key&value', fetchImpl), 'São Paulo, BR: 0 °C');
  assert.equal(calls[0].pathname, '/geo/1.0/direct');
  assert.equal(calls[0].searchParams.get('q'), 'São Paulo,BR');
  assert.equal(calls[1].pathname, '/data/2.5/weather');
  assert.equal(calls[1].searchParams.get('lat'), '-23.55');
  assert.equal(calls[1].searchParams.get('lon'), '-46.63');
  assert.equal(calls[1].searchParams.get('units'), 'metric');
});

test('validates arguments before making any request', async () => {
  const noFetch = () => assert.fail('Unexpected request');
  await assert.rejects(getTemperature(' ', 'key', noFetch), /Usage:/);
  await assert.rejects(getTemperature('London', undefined, noFetch), /OPENWEATHER_API_KEY/);
});

for (const [name, data, message] of [
  ['unknown city', [], /City not found/],
  ['invalid location data', {}, /invalid location data/],
  ['invalid coordinates', [{}], /invalid coordinates/],
]) {
  test(name, async () => {
    await assert.rejects(getTemperature('Test', 'key', async () => reply(data)), message);
  });
}

for (const status of [401, 429, 500]) {
  test(`handles HTTP ${status} from either endpoint`, async () => {
    for (const failureAt of [1, 2]) {
      let count = 0;
      await assert.rejects(getTemperature('Test', 'key', async () => {
        return ++count === failureAt ? reply({}, status) : reply(location);
      }), status === 401 ? /API key/ : status === 429 ? /rate limit/ : /HTTP 500/);
    }
  });
}

test('handles network errors, timeouts, and malformed JSON', async () => {
  for (const [error, message] of [
    [new TypeError('fetch failed'), /Check your network/],
    [new DOMException('timeout', 'TimeoutError'), /timed out/],
    [new SyntaxError('bad JSON'), /invalid JSON/],
  ]) {
    await assert.rejects(getTemperature('Test', 'key', async () => {
      if (error instanceof SyntaxError) return { ok: true, json: async () => { throw error; } };
      throw error;
    }), message);
  }
});

test('rejects missing or nonnumeric temperature', async () => {
  for (const data of [null, {}, { main: { temp: '20' } }]) {
    let count = 0;
    await assert.rejects(getTemperature('Test', 'key', async () => reply(++count === 1 ? location : data)), /valid temperature/);
  }
});

test('CLI prints results and reports errors with exit code 1', async () => {
  for (const args of [[], ['New', 'York'], ['São', 'Paulo,BR']]) {
    const stdout = [];
    const stderr = [];
    const cliModule = { exports: {} };
    const cliProcess = {
      argv: ['node', 'weather.js', ...args],
      env: { OPENWEATHER_API_KEY: args[0] === 'São' ? 'key' : '' },
    };
    let count = 0;
    runInNewContext(readFileSync(require.resolve('./weather'), 'utf8'), {
      module: cliModule, require: { main: cliModule }, process: cliProcess,
      URL, URLSearchParams, AbortSignal,
      fetch: async url => {
        if (++count === 1) assert.equal(url.searchParams.get('q'), 'São Paulo,BR');
        return reply(count === 1 ? location : { main: { temp: 21.5 } });
      },
      console: { log: value => stdout.push(value), error: value => stderr.push(value) },
    });
    await new Promise(resolve => setImmediate(resolve));
    if (args[0] === 'São') {
      assert.deepEqual(stdout, ['São Paulo, BR: 21.5 °C']);
      assert.deepEqual(stderr, []);
      assert.equal(cliProcess.exitCode, undefined);
    } else {
      assert.equal(cliProcess.exitCode, 1);
      assert.deepEqual(stdout, []);
      assert.match(stderr[0], args.length ? /OPENWEATHER_API_KEY/ : /Usage:/);
    }
  }
});
