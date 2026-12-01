import { useId } from 'react';

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  company?: string;
  avatarUrl?: string;
};
export type TestimonialsSectionProps = {
  testimonials?: readonly Testimonial[];
  title?: string;
};

const examples: readonly Testimonial[] = [
  { id: 'ana', quote: 'Ahora podemos revisar los pendientes sin buscar en tres herramientas distintas. La reunión del lunes empieza con la información a mano.', name: 'Ana Martín', role: 'Responsable de operaciones', company: 'Estudio Norte' },
  { id: 'diego', quote: 'Lo que más valoro es que cada tarea tiene un responsable claro. Nos resulta más fácil pedir ayuda antes de que se acumule el trabajo.', name: 'Diego Ruiz', role: 'Coordinador de proyectos', company: 'Taller Sur' },
  { id: 'lucia', quote: 'Pudimos organizar el primer proyecto con una estructura sencilla y ajustarla mientras avanzábamos. El equipo la adoptó sin una formación larga.', name: 'Lucía Vega', role: 'Diseñadora independiente' },
];

/** Reemplaza los ejemplos por testimonios publicados con autorización. */
export default function TestimonialsSection({
  testimonials,
  title = 'Así se vive el trabajo con más claridad',
}: TestimonialsSectionProps) {
  const id = useId();
  const entries = testimonials ?? examples;
  return (
    <section className="testimonials-section" aria-labelledby={`${id}-title`}>
      <style>{`
        .testimonials-section,.testimonials-section *{box-sizing:border-box}
        .testimonials-section{padding:64px 24px;background:#f5f3ef;color:#292a26;font:16px/1.65 system-ui,sans-serif}
        .testimonials-section .testimonials-inner{max-width:1120px;margin:auto}
        .testimonials-section header{max-width:650px;margin-bottom:32px}
        .testimonials-section .testimonials-eyebrow{font-size:.8rem;letter-spacing:.09em;text-transform:uppercase;font-weight:750;color:#52613c}
        .testimonials-section h2{font-size:clamp(2rem,4vw,2.8rem);line-height:1.15;letter-spacing:-.04em;margin:12px 0}
        .testimonials-section .testimonials-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:22px;list-style:none;margin:0;padding:0}
        .testimonials-section .testimonials-grid>li{display:flex;min-width:0}
        .testimonials-section figure{background:white;border:1px solid #deded5;border-radius:16px;padding:28px;margin:0;display:flex;flex-direction:column;width:100%}
        .testimonials-section blockquote{margin:0 0 30px;flex:1;font-size:1.08rem;overflow-wrap:anywhere}
        .testimonials-section figcaption{display:flex;align-items:center;gap:14px}
        .testimonials-section .testimonials-avatar{width:46px;height:46px;flex-shrink:0;border-radius:50%;background:#e6ecdb;display:grid;place-items:center;color:#465332;font-weight:750;object-fit:cover}
        .testimonials-section .testimonials-name{display:block;font-weight:700}
        .testimonials-section .testimonials-role{display:block;color:#5c6054;font-size:.85rem}
        .testimonials-section .testimonials-empty{padding:24px;border:1px dashed #9dA58e;border-radius:12px}
        .testimonials-section .testimonials-demo{color:#5c6054;font-size:.85rem}
      `}</style>
      <div className="testimonials-inner">
        <header><p className="testimonials-eyebrow">Experiencias de equipo</p><h2 id={`${id}-title`}>{title}</h2></header>
        {entries.length === 0 ? <p className="testimonials-empty">Todavía no hay testimonios publicados.</p> : (
          <ul className="testimonials-grid">
            {entries.map((entry) => (
              <li key={entry.id}>
                <figure>
                  <blockquote><p>“{entry.quote}”</p></blockquote>
                  <figcaption>
                    {entry.avatarUrl ? (
                      <img className="testimonials-avatar" src={entry.avatarUrl} alt="" width={46} height={46} loading="lazy" />
                    ) : (
                      <span className="testimonials-avatar" aria-hidden="true">{entry.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('')}</span>
                    )}
                    <span><span className="testimonials-name">{entry.name}</span>
                      <span className="testimonials-role">{entry.role}{entry.company ? ` · ${entry.company}` : ''}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
        {testimonials === undefined && <p className="testimonials-demo">Testimonios ficticios para mostrar el diseño del componente.</p>}
      </div>
    </section>
  );
}
