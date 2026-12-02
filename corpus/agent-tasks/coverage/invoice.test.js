import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueDate } from './invoice.js';

test('NET30 due date', () => {
  assert.equal(dueDate('2026-01-15', 'NET30'), '2026-02-14');
});
