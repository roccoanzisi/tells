import { useId, useMemo, useState } from 'react';

export type Sale = {
  id: string;
  /** Fecha del negocio en formato YYYY-MM-DD. */
  date: string;
  customer: string;
  /** Importe entero en céntimos de euro, no negativo. */
  amountCents: number;
  status: 'paid' | 'pending' | 'cancelled';
};
export type SalesDashboardProps = {
  sales?: readonly Sale[];
  /** Último día del período, inclusive. Por defecto: hoy o la fecha de la demo. */
  asOf?: string;
};

const sampleSales: readonly Sale[] = [
  { id: 'V-1001', date: '2026-06-03', customer: 'Estudio Norte', amountCents: 95000, status: 'paid' },
  { id: 'V-1002', date: '2026-06-09', customer: 'Taller Sur', amountCents: 34000, status: 'paid' },
  { id: 'V-1003', date: '2026-06-17', customer: 'Casa Olmo', amountCents: 72000, status: 'paid' },
  { id: 'V-1004', date: '2026-06-24', customer: 'Colectivo Río', amountCents: 48000, status: 'paid' },
  { id: 'V-1005', date: '2026-06-26', customer: 'Estudio Norte', amountCents: 62000, status: 'pending' },
  { id: 'V-1006', date: '2026-06-28', customer: 'Librería Central', amountCents: 18000, status: 'cancelled' },
  { id: 'V-1007', date: '2026-06-30', customer: 'Taller Sur', amountCents: 51000, status: 'paid' },
];
const DAY = 86_400_000;
const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const dateFormat = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const money = (cents: number) => currency.format(cents / 100);
const statusNames = { paid: 'Cobrada', pending: 'Pendiente', cancelled: 'Cancelada' } as const;

function dayTimestamp(date: string): number {
  const stamp = Date.parse(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(stamp)
      || new Date(stamp).toISOString().slice(0, 10) !== date) {
    throw new Error(`Fecha inválida: ${date}. Usa YYYY-MM-DD.`);
  }
  return stamp;
}

/** Sin dependencias de gráficos; importes y métricas se derivan de las ventas. */
export default function SalesDashboard({ sales, asOf }: SalesDashboardProps) {
  const id = useId();
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const endDate = asOf ?? (sales === undefined ? '2026-06-30' : new Date().toISOString().slice(0, 10));
  const end = dayTimestamp(endDate);
  const start = end - (days - 1) * DAY;
  const records = sales ?? sampleSales;
  const summary = useMemo(() => {
    const ids = new Set<string>();
    const dated = records.map((sale) => {
      if (ids.has(sale.id)) throw new Error(`Identificador de venta duplicado: ${sale.id}`);
      ids.add(sale.id);
      if (!Number.isSafeInteger(sale.amountCents) || sale.amountCents < 0) {
        throw new Error(`Importe inválido para ${sale.id}: se requieren céntimos enteros no negativos.`);
      }
      return { ...sale, timestamp: dayTimestamp(sale.date) };
    });
    const filtered = dated.filter((sale) => sale.timestamp >= start && sale.timestamp <= end)
      .sort((a, b) => b.timestamp - a.timestamp || a.id.localeCompare(b.id));
    const paid = filtered.filter((sale) => sale.status === 'paid');
    const revenue = paid.reduce((sum, sale) => sum + sale.amountCents, 0);
    const pending = filtered.filter((sale) => sale.status === 'pending').reduce((sum, sale) => sum + sale.amountCents, 0);
    const bucketDays = Math.ceil(days / 7);
    const buckets = Array.from({ length: Math.ceil(days / bucketDays) }, (_, index) => ({
      start: start + index * bucketDays * DAY,
      end: Math.min(end, start + ((index + 1) * bucketDays - 1) * DAY),
      amount: 0,
    }));
    paid.forEach((sale) => { buckets[Math.floor((sale.timestamp - start) / DAY / bucketDays)].amount += sale.amountCents; });
    return { filtered, revenue, pending, average: paid.length ? revenue / paid.length : 0,
      activeOrders: filtered.filter((sale) => sale.status !== 'cancelled').length, buckets };
  }, [records, start, end, days]);
  const chartMax = Math.max(1, ...summary.buckets.map((bucket) => bucket.amount));
  const chartWidth = 700;
  const slot = chartWidth / summary.buckets.length;

  return (
    <section className="sales-dashboard" aria-labelledby={`${id}-title`}>
      <style>{`
        .sales-dashboard,.sales-dashboard *{box-sizing:border-box}
        .sales-dashboard{padding:32px 20px;background:#f4f6fa;color:#1c293d;font:15px/1.6 system-ui,sans-serif}
        .sales-dashboard .sales-inner{max-width:1200px;margin:auto}
        .sales-dashboard .sales-header{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:24px}
        .sales-dashboard h2{font-size:2rem;letter-spacing:-.04em;line-height:1.2;margin:0 0 8px}
        .sales-dashboard .sales-subtitle{margin:0;color:#536279}
        .sales-dashboard .sales-period{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
        .sales-dashboard select{font:inherit;padding:10px 14px;border:1px solid #9eabc0;border-radius:8px;background:white;color:#1c293d}
        .sales-dashboard :focus-visible{outline:3px solid #ac720c;outline-offset:4px}
        .sales-dashboard .sales-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px;margin:0 0 24px}
        .sales-dashboard .sales-metric{background:white;border:1px solid #dce2ed;border-radius:12px;padding:22px}
        .sales-dashboard dt{font-size:.9rem;color:#536279}
        .sales-dashboard dd{font-size:1.8rem;font-weight:750;letter-spacing:-.04em;line-height:1.3;margin:10px 0 0}
        .sales-dashboard .sales-panel{background:white;border:1px solid #dce2ed;border-radius:14px;padding:24px;margin-bottom:24px}
        .sales-dashboard h3{font-size:1.1rem;margin:0 0 8px}
        .sales-dashboard .sales-panel-note{color:#536279;font-size:.85rem;margin:0 0 20px}
        .sales-dashboard figure{margin:0}
        .sales-dashboard svg{display:block;width:100%;height:auto;max-height:300px}
        .sales-dashboard figcaption{display:flex;justify-content:space-between;font-size:.85rem;color:#536279;padding-top:10px}
        .sales-dashboard .sales-table-scroll{overflow-x:auto}
        .sales-dashboard table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}
        .sales-dashboard caption{text-align:left;font-weight:700;font-size:1.1rem;margin-bottom:18px}
        .sales-dashboard th{color:#536279;font-size:.8rem;font-weight:650;background:#f7f9fc}
        .sales-dashboard td,.sales-dashboard th{padding:13px 15px;border-bottom:1px solid #e5eaf2}
        .sales-dashboard .sales-amount{text-align:right;font-variant-numeric:tabular-nums}
        .sales-dashboard .sales-status{border-radius:20px;display:inline-block;padding:3px 10px;font-size:.8rem;font-weight:650}
        .sales-dashboard .sales-status.paid{color:#225d3a;background:#e7f5ec}
        .sales-dashboard .sales-status.pending{color:#775316;background:#fff3d8}
        .sales-dashboard .sales-status.cancelled{color:#596376;background:#edf0f4}
        .sales-dashboard .sales-empty{padding:30px;text-align:center;color:#536279}
        .sales-dashboard .sales-demo{font-size:.85rem;color:#536279}
        @media(max-width:500px){.sales-dashboard .sales-panel{padding:16px}.sales-dashboard dd{font-size:1.5rem}}
      `}</style>
      <div className="sales-inner">
        <header className="sales-header">
          <div><h2 id={`${id}-title`}>Resumen de ventas</h2><p className="sales-subtitle">
            {dateFormat.format(start)} – {dateFormat.format(end)} de {new Date(end).getUTCFullYear()} · EUR
          </p></div>
          <div className="sales-period">
            <label htmlFor={`${id}-period`}>Período</label>
            <select id={`${id}-period`} value={days} onChange={(event) => setDays(Number(event.target.value) as 7 | 30 | 90)}>
              <option value={7}>Últimos 7 días</option><option value={30}>Últimos 30 días</option><option value={90}>Últimos 90 días</option>
            </select>
          </div>
        </header>
        {sales === undefined && <p className="sales-demo">Datos de demostración con cierre el 30 de junio de 2026.</p>}
        <div aria-live="polite" aria-atomic="true">
          <dl className="sales-metrics">
            <div className="sales-metric"><dt>Ventas cobradas</dt><dd>{money(summary.revenue)}</dd></div>
            <div className="sales-metric"><dt>Pedidos sin cancelar</dt><dd>{summary.activeOrders}</dd></div>
            <div className="sales-metric"><dt>Promedio por venta cobrada</dt><dd>{money(summary.average)}</dd></div>
            <div className="sales-metric"><dt>Importe pendiente</dt><dd>{money(summary.pending)}</dd></div>
          </dl>
        </div>
        <div className="sales-panel">
          <h3 id={`${id}-chart-heading`}>Ventas cobradas durante el período</h3>
          <p className="sales-panel-note">Agrupadas por fecha de venta. Se excluyen ventas pendientes y canceladas.</p>
          <figure aria-labelledby={`${id}-chart-heading`}>
            <svg viewBox="0 0 700 240" role="img" aria-labelledby={`${id}-chart-title ${id}-chart-description`}>
              <title id={`${id}-chart-title`}>Importe cobrado por intervalo</title>
              <desc id={`${id}-chart-description`}>{summary.buckets.map((bucket) =>
                `${dateFormat.format(bucket.start)} a ${dateFormat.format(bucket.end)}: ${money(bucket.amount)}`
              ).join('; ')}</desc>
              <line x1="0" y1="220" x2="700" y2="220" stroke="#b5c1d3" />
              {summary.buckets.map((bucket, index) => {
                const height = (bucket.amount / chartMax) * 170;
                return <g key={bucket.start}>
                  <rect x={index * slot + slot * 0.18} y={220 - height} width={slot * 0.64} height={height} rx={4} fill="#3a5baf" />
                  <text x={index * slot + slot / 2} y={Math.max(20, 210 - height)} textAnchor="middle" fontSize="13" fill="#364862">{money(bucket.amount)}</text>
                </g>;
              })}
            </svg>
            <figcaption><span>{dateFormat.format(start)}</span><span>{dateFormat.format(end)}</span></figcaption>
          </figure>
        </div>
        <div className="sales-panel sales-table-scroll" tabIndex={0} role="region" aria-label="Tabla de ventas; desplaza horizontalmente si es necesario">
          <table>
            <caption>Ventas del período ({summary.filtered.length})</caption>
            <thead><tr><th scope="col">Venta</th><th scope="col">Cliente</th><th scope="col">Fecha</th><th scope="col">Estado</th><th scope="col" className="sales-amount">Importe</th></tr></thead>
            <tbody>{summary.filtered.length ? summary.filtered.map((sale) => (
              <tr key={sale.id}><td>{sale.id}</td><td>{sale.customer}</td><td><time dateTime={sale.date}>{dateFormat.format(sale.timestamp)}</time></td>
                <td><span className={`sales-status ${sale.status}`}>{statusNames[sale.status]}</span></td><td className="sales-amount">{money(sale.amountCents)}</td></tr>
            )) : <tr><td colSpan={5} className="sales-empty">No hay ventas en este período.</td></tr>}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
