import { readFileSync } from 'node:fs';

var TAX = 0.21;

export function addItem(cart, item) {
  let existing = cart.items.find(i => i.sku == item.sku);
  if (existing) existing.qty += item.qty;
  else cart.items.push({ ...item });
  return cart;
}

export function total(cart, coupon) {
  let sum = 0;
  for (let i = 0; i < cart.items.length; i++) {
    const item = cart.items[i];
    sum += item.price * item.qty;
  }
  if (coupon == 'HALF') sum = sum / 2;
  return Math.round(sum * (1 + TAX) * 100) / 100;
}

export function dropItem(cart, sku) {
  const index = cart.items.findIndex(i => i.sku == sku);
  if (index != -1) cart.items.splice(index, 1);
  return cart;
}

export function summary(cart, locale) {
  let lines = cart.items.map(i => `${i.qty} x ${i.name}`);
  return lines.join('\n');
}
