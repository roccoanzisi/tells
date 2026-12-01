import React, { useState } from "react";

interface SaleRecord {
  id: string;
  customer: string;
  plan: string;
  amount: number;
  status: "Pagado" | "Pendiente" | "Fallido";
  date: string;
}

const MOCK_SALES: SaleRecord[] = [
  { id: "INV-1042", customer: "Estudio Norte", plan: "Growth", amount: 79, status: "Pagado", date: "2026-11-28" },
  { id: "INV-1041", customer: "Tienda Verde", plan: "Starter", amount: 29, status: "Pagado", date: "2026-11-28" },
  { id: "INV-1040", customer: "Logística Sur", plan: "Enterprise", amount: 249, status: "Pendiente", date: "2026-11-27" },
  { id: "INV-1039", customer: "Café Central", plan: "Starter", amount: 29, status: "Fallido", date: "2026-11-26" },
  { id: "INV-1038", customer: "Grupo Delta", plan: "Growth", amount: 79, status: "Pagado", date: "2026-11-25" },
];

const KPI_CARDS = [
  { label: "Ingresos mensuales (MRR)", value: "$18.420", change: "+12.4%", positive: true },
  { label: "Clientes activos", value: "312", change: "+18 este mes", positive: true },
  { label: "Ticket promedio", value: "$59,04", change: "+2.1%", positive: true },
  { label: "Tasa de churn", value: "1.8%", change: "-0.4%", positive: true },
];

export const SalesDashboard: React.FC = () => {
  const [filter, setFilter] = useState<"Todos" | SaleRecord["status"]>("Todos");

  const filteredSales =
    filter === "Todos" ? MOCK_SALES : MOCK_SALES.filter((sale) => sale.status === filter);

  const badgeStyle = (status: SaleRecord["status"]) => {
    switch (status) {
      case "Pagado":
        return "bg-emerald-100 text-emerald-700";
      case "Pendiente":
        return "bg-amber-100 text-amber-700";
      case "Fallido":
        return "bg-rose-100 text-rose-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 text-slate-900">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard de Ventas</h1>
            <p className="text-sm text-slate-500">Resumen de facturación y suscripciones recientes</p>
          </div>
          <div className="flex gap-2">
            {(["Todos", "Pagado", "Pendiente", "Fallido"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  filter === status
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KPI_CARDS.map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{kpi.label}</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-bold">{kpi.value}</span>
                <span className={`text-xs font-semibold ${kpi.positive ? "text-emerald-600" : "text-rose-600"}`}>
                  {kpi.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-semibold">Transacciones recientes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Factura</th>
                  <th className="px-6 py-3 font-medium">Cliente</th>
                  <th className="px-6 py-3 font-medium">Plan</th>
                  <th className="px-6 py-3 font-medium">Fecha</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-xs">{sale.id}</td>
                    <td className="px-6 py-4 font-medium">{sale.customer}</td>
                    <td className="px-6 py-4 text-slate-600">{sale.plan}</td>
                    <td className="px-6 py-4 text-slate-500">{sale.date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeStyle(sale.status)}`}>
                        {sale.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">${sale.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesDashboard;
