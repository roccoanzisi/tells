import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { dueDate, lateFee, loadInvoices, overdue } from './invoice.js';

test('dueDate calculates due dates for valid terms and throws on unknown terms', () => {
  assert.equal(dueDate('2026-01-15', 'NET15'), '2026-01-30');
  assert.equal(dueDate('2026-01-15', 'NET30'), '2026-02-14');
  assert.equal(dueDate('2026-01-15', 'NET60'), '2026-03-16');
  assert.throws(() => dueDate('2026-01-15', 'NET90'), {
    message: 'unknown terms NET90',
  });
});

test('lateFee applies tiered percentages rounded to cents', () => {
  assert.equal(lateFee(100, 0), 0);
  assert.equal(lateFee(100, -5), 0);
  assert.equal(lateFee(100.33, 15), 1.5);
  assert.equal(lateFee(100, 30), 1.5);
  assert.equal(lateFee(100.33, 45), 3.01);
  assert.equal(lateFee(100, 90), 3);
  assert.equal(lateFee(100.33, 91), 5.02);
});

test('loadInvoices parses CSV, returns [] on ENOENT, and throws on invalid amount or other fs errors', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'invoices-test-'));
  try {
    const missingFile = path.join(tmpDir, 'missing.csv');
    assert.deepEqual(loadInvoices(missingFile), []);

    // Reading a directory triggers EISDIR (non-ENOENT error)
    assert.throws(() => loadInvoices(tmpDir));

    const validFile = path.join(tmpDir, 'valid.csv');
    fs.writeFileSync(
      validFile,
      'INV-1,250.5,2026-01-01,NET30\n\nINV-2,100,2026-02-01,NET15\n',
      'utf8',
    );
    assert.deepEqual(loadInvoices(validFile), [
      { id: 'INV-1', amount: 250.5, issued: '2026-01-01', terms: 'NET30', due: '2026-01-31' },
      { id: 'INV-2', amount: 100, issued: '2026-02-01', terms: 'NET15', due: '2026-02-16' },
    ]);

    const badFile = path.join(tmpDir, 'bad.csv');
    fs.writeFileSync(badFile, 'INV-3,notanumber,2026-01-01,NET30\n', 'utf8');
    assert.throws(() => loadInvoices(badFile), {
      message: 'bad amount on invoice INV-3',
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('overdue filters invoices past due date and attaches daysLate and fee', () => {
  const invoices = [
    { id: 'INV-1', amount: 200, due: '2026-01-10' },
    { id: 'INV-2', amount: 100, due: '2026-02-10' },
    { id: 'INV-3', amount: 300, due: '2026-02-15' },
  ];

  assert.deepEqual(overdue(invoices, '2026-02-10'), [
    { id: 'INV-1', amount: 200, due: '2026-01-10', daysLate: 31, fee: 6 },
  ]);
});
