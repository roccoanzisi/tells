import fs from 'node:fs';

export function dueDate(issued, terms) {
  const days = { NET15: 15, NET30: 30, NET60: 60 }[terms];
  if (days === undefined) throw new Error(`unknown terms ${terms}`);
  const due = new Date(issued);
  due.setUTCDate(due.getUTCDate() + days);
  return due.toISOString().slice(0, 10);
}

export function lateFee(amount, daysLate) {
  if (daysLate <= 0) return 0;
  if (daysLate <= 30) return Math.round(amount * 0.015 * 100) / 100;
  if (daysLate <= 90) return Math.round(amount * 0.03 * 100) / 100;
  return Math.round(amount * 0.05 * 100) / 100;
}

export function loadInvoices(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return text.split('\n').filter(Boolean).map(line => {
    const [id, amount, issued, terms] = line.split(',');
    if (Number.isNaN(Number(amount))) throw new Error(`bad amount on invoice ${id}`);
    return { id, amount: Number(amount), issued, terms, due: dueDate(issued, terms) };
  });
}

export function overdue(invoices, today) {
  return invoices
    .map(inv => ({ ...inv, daysLate: Math.floor((Date.parse(today) - Date.parse(inv.due)) / 86400000) }))
    .filter(inv => inv.daysLate > 0)
    .map(inv => ({ ...inv, fee: lateFee(inv.amount, inv.daysLate) }));
}
