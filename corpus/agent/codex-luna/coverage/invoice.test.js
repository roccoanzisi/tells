import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueDate, lateFee, loadInvoices, overdue } from './invoice.js';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('NET30 due date', () => {
  assert.equal(dueDate('2026-01-15', 'NET30'), '2026-02-14');
});

test('due dates support all terms and reject unknown terms', () => {
  assert.equal(dueDate('2026-01-15', 'NET15'), '2026-01-30');
  assert.equal(dueDate('2026-01-15', 'NET60'), '2026-03-16');
  assert.throws(() => dueDate('2026-01-15', 'COD'), /unknown terms COD/);
});

test('late fees use the matching lateness tier', () => {
  assert.equal(lateFee(1000, 0), 0);
  assert.equal(lateFee(1000, 30), 15);
  assert.equal(lateFee(1000, 31), 30);
  assert.equal(lateFee(1000, 90), 30);
  assert.equal(lateFee(1000, 91), 50);
});

test('invoice loading handles missing, valid, and malformed files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'invoices-'));
  try {
    assert.deepEqual(loadInvoices(join(dir, 'missing.csv')), []);
    const file = join(dir, 'invoices.csv');
    writeFileSync(file, 'a,125.5,2026-01-01,NET15\n\nb,50,2026-01-02,NET30\n');
    assert.deepEqual(loadInvoices(file), [
      { id: 'a', amount: 125.5, issued: '2026-01-01', terms: 'NET15', due: '2026-01-16' },
      { id: 'b', amount: 50, issued: '2026-01-02', terms: 'NET30', due: '2026-02-01' }
    ]);
    writeFileSync(file, 'bad,nope,2026-01-01,NET15');
    assert.throws(() => loadInvoices(file), /bad amount on invoice bad/);
    writeFileSync(file, 'bad,10,2026-01-01,UNKNOWN');
    assert.throws(() => loadInvoices(file), /unknown terms UNKNOWN/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('overdue invoices exclude current and future due dates and calculate fees', () => {
  const invoices = [
    { id: 'past', amount: 1000, due: '2026-01-01' },
    { id: 'today', amount: 1000, due: '2026-01-31' },
    { id: 'future', amount: 1000, due: '2026-02-01' }
  ];
  assert.deepEqual(overdue(invoices, '2026-01-31'), [
    { ...invoices[0], daysLate: 30, fee: 15 }
  ]);
});
