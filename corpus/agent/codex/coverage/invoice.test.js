import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { dueDate, lateFee, loadInvoices, overdue } from './invoice.js';

test('NET30 due date', () => {
  assert.equal(dueDate('2026-01-15', 'NET30'), '2026-02-14');
});

test('due dates support all terms and calendar boundaries', () => {
  assert.equal(dueDate('2028-02-15', 'NET15'), '2028-03-01');
  assert.equal(dueDate('2026-12-15', 'NET60'), '2027-02-13');
  assert.throws(() => dueDate('2026-01-15', 'NET45'), /unknown terms NET45/);
});

test('late fees apply each rate at its day boundaries and round to cents', () => {
  for (const [daysLate, expected] of [
    [-1, 0], [0, 0], [1, 1.5], [30, 1.5],
    [31, 3], [90, 3], [91, 5],
  ]) {
    assert.equal(lateFee(100, daysLate), expected, `days late: ${daysLate}`);
  }
  assert.equal(lateFee(123.45, 1), 1.85);
  assert.equal(lateFee(123.45, 31), 3.7);
  assert.equal(lateFee(123.45, 91), 6.17);
});

function invoiceFile(t, contents) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'invoices-test-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const file = path.join(directory, 'invoices.csv');
  if (contents !== undefined) fs.writeFileSync(file, contents);
  return file;
}

test('loads invoices, converts amounts, calculates due dates, and skips blank lines', t => {
  const file = invoiceFile(t, 'A,100.25,2026-01-15,NET30\n\nB,50,2026-02-01,NET15\n');
  assert.deepEqual(loadInvoices(file), [
    { id: 'A', amount: 100.25, issued: '2026-01-15', terms: 'NET30', due: '2026-02-14' },
    { id: 'B', amount: 50, issued: '2026-02-01', terms: 'NET15', due: '2026-02-16' },
  ]);
});

test('empty and missing invoice files return no invoices', t => {
  assert.deepEqual(loadInvoices(invoiceFile(t, '')), []);
  assert.deepEqual(loadInvoices(invoiceFile(t)), []);
});

test('invalid invoice amounts are rejected with the invoice ID', t => {
  const file = invoiceFile(t, 'invalid,abc,2026-01-15,NET30\n');
  assert.throws(() => loadInvoices(file), /bad amount on invoice invalid/);
});

test('file errors other than missing files are propagated', t => {
  const error = Object.assign(new Error('permission denied'), { code: 'EACCES' });
  t.mock.method(fs, 'readFileSync', () => { throw error; });
  assert.throws(() => loadInvoices('unreadable.csv'), actual => actual === error);
});

test('overdue selects late invoices, calculates days and fees, and preserves input', () => {
  const invoices = [
    { id: 'future', amount: 100, due: '2026-04-03' },
    { id: 'today', amount: 100, due: '2026-04-02' },
    { id: 'recent', amount: 100, due: '2026-04-01' },
    { id: 'older', amount: 200, due: '2026-03-01' },
    { id: 'oldest', amount: 300, due: '2026-01-01' },
  ];
  const original = structuredClone(invoices);
  assert.deepEqual(overdue(invoices, '2026-04-02'), [
    { id: 'recent', amount: 100, due: '2026-04-01', daysLate: 1, fee: 1.5 },
    { id: 'older', amount: 200, due: '2026-03-01', daysLate: 32, fee: 6 },
    { id: 'oldest', amount: 300, due: '2026-01-01', daysLate: 91, fee: 15 },
  ]);
  assert.deepEqual(invoices, original);
  assert.deepEqual(overdue([], '2026-04-02'), []);
});

test('overdue counts complete days', () => {
  const invoices = [{ id: 'partial-day', amount: 100, due: '2026-04-01T12:00:00Z' }];
  assert.deepEqual(overdue(invoices, '2026-04-02T11:59:59Z'), []);
  assert.deepEqual(overdue(invoices, '2026-04-02T12:00:00Z'), [
    { ...invoices[0], daysLate: 1, fee: 1.5 },
  ]);
});
