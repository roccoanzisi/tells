import { useId, useState } from 'react';

export type BillingCycle = 'monthly' | 'yearly';
export type PlanId = 'personal' | 'team' | 'business';
export type PricingSectionProps = {
  onSelectPlan: (plan: PlanId, billing: BillingCycle) => void;
};

const plans = [
  { id: 'personal', name: 'Personal', description: 'Para organizar tus propios proyectos.',
    monthly: 9, yearly: 90, featured: false,
    features: ['1 usuario', '5 proyectos activos', 'Exportación de datos'] },
  { id: 'team', name: 'Equipo', description: 'Para colaborar en el trabajo de cada día.',
    monthly: 24, yearly: 240, featured: true,
    features: ['Hasta 5 usuarios', 'Proyectos ilimitados', 'Permisos de equipo', 'Soporte por correo'] },
  { id: 'business', name: 'Empresa', description: 'Para coordinar varias áreas de trabajo.',
    monthly: 59, yearly: 590, featured: false,
    features: ['Hasta 20 usuarios', 'Todo lo incluido en Equipo', 'Historial de actividad', 'Sesión de puesta en marcha'] },
] as const;

const euros = new Intl.NumberFormat('es-ES', {
  style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
});

/** Precios de ejemplo editables en `plans`; el callback conecta la contratación. */
export default function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const id = useId();
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  return (
    <section className="pricing-section" aria-labelledby={`${id}-title`}>
      <style>{`
        .pricing-section,.pricing-section *{box-sizing:border-box}
        .pricing-section{padding:64px 24px;color:#202839;background:#fafbfe;font:16px/1.6 system-ui,sans-serif}
        .pricing-section .pricing-inner{max-width:1120px;margin:auto}
        .pricing-section header{text-align:center;max-width:620px;margin:0 auto 30px}
        .pricing-section h2{font-size:clamp(2rem,5vw,3rem);line-height:1.15;letter-spacing:-.04em;margin:0 0 16px}
        .pricing-section .pricing-switch{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
        .pricing-section button{font:inherit;cursor:pointer;border-radius:9px;padding:10px 18px}
        .pricing-section .pricing-switch button{background:white;color:#33405c;border:1px solid #9ca9bd}
        .pricing-section .pricing-switch button[aria-pressed=true]{background:#283e70;color:white;border-color:#283e70}
        .pricing-section .pricing-note{text-align:center;color:#526079;font-size:.9rem;margin:0 0 34px}
        .pricing-section .pricing-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:22px}
        .pricing-section .pricing-card{background:white;border:1px solid #ccd4e2;border-radius:16px;padding:28px;display:flex;flex-direction:column;position:relative}
        .pricing-section .pricing-card.featured{border:2px solid #3a56a0;padding:27px}
        .pricing-section .pricing-badge{align-self:flex-start;color:#304b91;background:#eaf0ff;border-radius:20px;font-size:.8rem;font-weight:700;padding:4px 12px;margin:0 0 12px}
        .pricing-section h3{font-size:1.4rem;margin:0 0 8px}
        .pricing-section .pricing-description{color:#526079;margin:0 0 18px}
        .pricing-section .pricing-amount{font-size:2.7rem;font-weight:750;letter-spacing:-.05em;margin:0;line-height:1.2}
        .pricing-section .pricing-cycle{font-size:.9rem;color:#526079;margin:8px 0 14px}
        .pricing-section ul{padding-left:22px;margin:10px 0 28px}
        .pricing-section li{margin:8px 0}
        .pricing-section .pricing-choose{margin-top:auto;border:1px solid #304b91;background:white;color:#304b91;font-weight:650;width:100%}
        .pricing-section .featured .pricing-choose{background:#304b91;color:white}
        .pricing-section :focus-visible{outline:3px solid #b67b0f;outline-offset:4px}
        .pricing-section .pricing-footer{text-align:center;color:#526079;font-size:.875rem;margin:28px 0 0}
      `}</style>
      <div className="pricing-inner">
        <header><h2 id={`${id}-title`}>Un plan para cada etapa</h2>
          <p>Elige el espacio que necesitas para organizar tus proyectos y colaborar.</p>
        </header>
        <div className="pricing-switch" role="group" aria-label="Frecuencia de facturación">
          <button type="button" aria-pressed={billing === 'monthly'} onClick={() => setBilling('monthly')}>Mensual</button>
          <button type="button" aria-pressed={billing === 'yearly'} onClick={() => setBilling('yearly')}>Anual</button>
        </div>
        <p className="pricing-note">El pago anual equivale a 10 mensualidades.</p>
        <div className="pricing-grid" aria-live="polite" aria-atomic="true">
          {plans.map((plan) => (
            <article className={`pricing-card${plan.featured ? ' featured' : ''}`} key={plan.id}
              aria-labelledby={`${id}-${plan.id}`}>
              {plan.featured && <p className="pricing-badge">Recomendado para equipos</p>}
              <h3 id={`${id}-${plan.id}`}>{plan.name}</h3>
              <p className="pricing-description">{plan.description}</p>
              <p className="pricing-amount">{euros.format(billing === 'monthly' ? plan.monthly : plan.yearly)}</p>
              <p className="pricing-cycle">{billing === 'monthly' ? 'por mes, facturado mensualmente' : 'por año, en un único pago anual'}</p>
              <ul>{plan.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              <button className="pricing-choose" type="button"
                onClick={() => onSelectPlan(plan.id, billing)} aria-label={`Elegir ${plan.name}, facturación ${billing === 'monthly' ? 'mensual' : 'anual'}`}>
                Elegir {plan.name}
              </button>
            </article>
          ))}
        </div>
        <p className="pricing-footer">Precios en euros, sin impuestos. El importe final se confirma antes de contratar.</p>
      </div>
    </section>
  );
}
