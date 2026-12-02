export interface Customer { id: string; name: string; email?: string }
export interface LineItem { sku: string; quantity: number; unitPrice: number }
export interface Order { id: string; customer: Customer; items: LineItem[]; coupon?: { code: string; percentOff: number } }

export function orderTotal(order: Order): number {
  const subtotal = order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discount = order.coupon ? (subtotal * order.coupon.percentOff) / 100 : 0;
  return Math.round((subtotal - discount) * 100) / 100;
}

export function receiptLine(order: Order): string {
  const email = order.customer.email ? ` <${order.customer.email.toLowerCase()}>` : "";
  return `${order.customer.name}${email}: $${orderTotal(order)}`;
}

export function parseOrder(json: string): Order {
  const raw = JSON.parse(json);
  return { id: raw.id, customer: raw.customer, items: raw.items, coupon: raw.coupon };
}

export function biggestOrder(orders: Order[]): Order {
  return orders.sort((a, b) => orderTotal(b) - orderTotal(a))[0];
}

export function skuCounts(orders: Order[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const order of orders) {
    for (const item of order.items) {
      counts.set(item.sku, (counts.get(item.sku) ?? 0) + item.quantity);
    }
  }
  return counts;
}
