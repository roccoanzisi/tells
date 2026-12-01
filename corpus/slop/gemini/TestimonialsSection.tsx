import React from "react";

interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  initials: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    quote:
      "Pasamos de cerrar el mes en cuatro días con planillas dispersas a tener todo conciliado en menos de dos horas. El equipo de finanzas por fin respira tranquilo.",
    author: "Mariana López",
    role: "Head of Finance",
    company: "NubeCommerce",
    initials: "ML",
  },
  {
    id: "2",
    quote:
      "La integración con nuestra API nos llevó una tarde. La documentación es clara, los webhooks son confiables y el soporte responde con soluciones reales.",
    author: "Tomás Echeverría",
    role: "CTO",
    company: "PulsoPay",
    initials: "TE",
  },
  {
    id: "3",
    quote:
      "Lo que más valoramos es la visibilidad en tiempo real. Ahora sabemos exactamente qué canales convierten mejor sin esperar al reporte semanal.",
    author: "Camila Ferreyra",
    role: "Growth Lead",
    company: "VíaRápida",
    initials: "CF",
  },
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="bg-slate-50 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Testimonios
          </span>
          <h2 className="text-3xl font-bold text-slate-900 mt-2 mb-3">
            Lo que dicen los equipos que ya lo usan
          </h2>
          <p className="text-slate-600 text-sm">
            Más de 1.200 empresas de la región confían en nuestra plataforma todos los días.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <blockquote className="text-slate-700 text-sm leading-relaxed mb-6">
                “{item.quote}”
              </blockquote>
              <figcaption className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center">
                  {item.initials}
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{item.author}</div>
                  <div className="text-xs text-slate-500">
                    {item.role} en {item.company}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
