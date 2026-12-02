export async function fetchRates(base = 'USD') {
  const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
  if (!res.ok) throw new Error(`rates request failed: ${res.status}`);
  const body = await res.json();
  return body.rates;
}

export async function convert(amount, from, to) {
  const rates = await fetchRates(from);
  if (!(to in rates)) throw new Error(`unknown currency ${to}`);
  return Math.round(amount * rates[to] * 100) / 100;
}
