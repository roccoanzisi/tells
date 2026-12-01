import React, { useState } from "react";

interface Plan {
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

const PLANS: Plan[] = [
  {
    name: "Básico",
    description: "Para profesionales independientes que recién empiezan.",
    monthlyPrice: 15,
    yearlyPrice: 12,
    features: ["Hasta 3 proyectos activos", "5 GB de almacenamiento", "Exportación a PDF", "Soporte por correo"],
    cta: "Comenzar gratis",
  },
  {
    name: "Profesional",
    description: "Ideal para equipos en crecimiento que necesitan automatización.",
    monthlyPrice: 39,
    yearlyPrice: 31,
    features: [
      "Proyectos ilimitados",
      "100 GB de almacenamiento",
      "Integraciones con Slack y GitHub",
      "Reportes avanzados y API",
      "Soporte prioritario 24/7",
    ],
    highlighted: true,
    cta: "Probar 14 días gratis",
  },
  {
    name: "Empresas",
    description: "Control total, seguridad avanzada y acompañamiento dedicado.",
    monthlyPrice: 99,
    yearlyPrice: 79,
    features: [
      "Todo lo del plan Profesional",
      "SSO / SAML y auditoría",
      "Almacenamiento ilimitado",
      "SLA garantizado del 99.9%",
      "Gerente de cuenta dedicado",
    ],
    cta: "Hablar con ventas",
  },
];

export const PricingSection: React.FC = () => {
  const [annual, setAnnual] = useState(true);

  return (
    <section className="py-20 px-6 bg-white text-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Planes simples, sin costos ocultos
          </h2>
          <p className="text-slate-600 mb-8">
            Elegí el plan que mejor se adapte a tu equipo. Podés cambiar o cancelar en cualquier momento.
          </p>

          <div className="inline-flex items-center gap-3 bg-slate-100 p-1.5 rounded-full">
            <button
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                !annual ? "bg-white shadow text-slate-900" : "text-slate-600"
              }`}
            >
              Mensual
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                annual ? "bg-white shadow text-slate-900" : "text-slate-600"
              }`}
            >
              Anual <span className="text-emerald-600 font-semibold">(-20%)</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {PLANS.map((plan) => {
            const price = annual ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 flex flex-col justify-between border ${
                  plan.highlighted
                    ? "border-indigo-600 ring-2 ring-indigo-600/20 bg-indigo-50/20"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-600 text-white">
                        Más popular
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-6">{plan.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-extrabold">${price}</span>
                    <span className="text-slate-500 text-sm"> / mes por usuario</span>
                  </div>
                  <ul className="space-y-3 text-sm text-slate-700 mb-8">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  className={`w-full py-3 rounded-xl font-semibold text-sm transition ${
                    plan.highlighted
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
