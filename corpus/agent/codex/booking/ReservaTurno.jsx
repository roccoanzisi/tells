import { useState } from 'react';
import './ReservaTurno.css';

const servicios = [
  { id: 'corte', nombre: 'Corte de pelo', detalle: 'Un cambio que se siente bien.', minutos: 45, precio: 18000, icono: '✂' },
  { id: 'color', nombre: 'Coloración', detalle: 'Tu color, con nueva vida.', minutos: 120, precio: 42000, icono: '◐' },
  { id: 'peinado', nombre: 'Peinado', detalle: 'Para ese momento especial.', minutos: 60, precio: 24000, icono: '✧' },
];
const profesionales = [
  { id: 'cualquiera', nombre: 'Sin preferencia', detalle: 'Primer profesional disponible', iniciales: '↗' },
  { id: 'sofia', nombre: 'Sofía', detalle: 'Corte · Color · Peinado', iniciales: 'SO' },
  { id: 'mateo', nombre: 'Mateo', detalle: 'Corte · Color · Peinado', iniciales: 'MA' },
];
const horarios = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const moneda = (valor) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(valor);
const fechaLocal = (fecha) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
const fechaLarga = (valor) => valor ? new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${valor}T12:00:00`)) : 'Elegí un día';

/** Reserva de demostración: la disponibilidad y la confirmación son locales. */
export default function ReservaTurno() {
  const [servicioId, setServicioId] = useState('corte');
  const [profesionalId, setProfesionalId] = useState('cualquiera');
  const [dia, setDia] = useState('');
  const [horario, setHorario] = useState('');
  const [error, setError] = useState('');
  const [reserva, setReserva] = useState(null);
  const servicio = servicios.find((item) => item.id === servicioId);
  const profesional = profesionales.find((item) => item.id === profesionalId);
  const hoy = fechaLocal(new Date());
  const horarioPasado = (hora) => dia && new Date(`${dia}T${hora}:00`) <= new Date();

  function confirmar(event) {
    event.preventDefault();
    if (!dia || !horario) {
      setError('Elegí un día y un horario para continuar.');
      return;
    }
    if (dia < fechaLocal(new Date()) || horarioPasado(horario)) {
      setHorario('');
      setError('Ese horario ya pasó. Elegí uno nuevo.');
      return;
    }
    setError('');
    setReserva({ servicio, profesional, dia, horario });
  }

  return (
    <main className="reserva-turno">
      <header className="rt-header">
        <a className="rt-marca" href="#reserva">luma<span>ESTUDIO DE PELO</span></a>
        <span className="rt-header-note">Un momento para vos <span aria-hidden="true">✳</span></span>
      </header>

      <div className="rt-contenido" id="reserva">
        <div className="rt-intro">
          <span className="rt-eyebrow">TU PRÓXIMO BUEN DÍA EMPIEZA ACÁ</span>
          <h1>Hacé lugar para<br /><em>tu próximo look.</em></h1>
          <p>Elegí cómo querés renovarte. Nosotros nos ocupamos del resto.</p>
        </div>

        {reserva ? (
          <section className="rt-exito" aria-labelledby="rt-exito-titulo" role="status">
            <span className="rt-exito-icono" aria-hidden="true">✓</span>
            <span className="rt-eyebrow">TODO LISTO</span>
            <h2 id="rt-exito-titulo">Tu momento está reservado.</h2>
            <p>{reserva.servicio.nombre} · {reserva.profesional.nombre}</p>
            <p className="rt-fecha-exito">{fechaLarga(reserva.dia)} a las {reserva.horario}</p>
            <p>Total: <strong>{moneda(reserva.servicio.precio)}</strong></p>
            <p className="rt-demo">Confirmación de demostración. No se envió una reserva a la peluquería.</p>
            <button className="rt-boton" type="button" onClick={() => { setReserva(null); setDia(''); setHorario(''); }}>Reservar otro turno <span aria-hidden="true">↗</span></button>
          </section>
        ) : (
          <form className="rt-layout" onSubmit={confirmar}>
            <div className="rt-pasos">
              <fieldset>
                <legend><span className="rt-numero">01</span> ¿Qué te gustaría hacer?</legend>
                <div className="rt-servicios">
                  {servicios.map((item) => (
                    <label className="rt-opcion" key={item.id}>
                      <input type="radio" name="servicio" value={item.id} checked={servicioId === item.id} onChange={() => { setServicioId(item.id); setHorario(''); }} />
                      <span className="rt-servicio-card">
                        <span className="rt-opcion-top"><span className="rt-icono" aria-hidden="true">{item.icono}</span><span className="rt-radio" aria-hidden="true" /></span>
                        <strong>{item.nombre}</strong>
                        <span className="rt-detalle">{item.detalle}</span>
                        <span className="rt-precio">{moneda(item.precio)} <span>· {item.minutos} min</span></span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend><span className="rt-numero">02</span> Elegí tus manos de confianza</legend>
                <div className="rt-profesionales">
                  {profesionales.map((item) => (
                    <label className="rt-opcion" key={item.id}>
                      <input type="radio" name="profesional" value={item.id} checked={profesionalId === item.id} onChange={() => { setProfesionalId(item.id); setHorario(''); }} />
                      <span className="rt-profesional-card"><span className="rt-avatar" aria-hidden="true">{item.iniciales}</span><span><strong>{item.nombre}</strong><span className="rt-detalle">{item.detalle}</span></span><span className="rt-radio" aria-hidden="true" /></span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend><span className="rt-numero">03</span> Encontrá tu momento</legend>
                <label className="rt-label" htmlFor="rt-dia">Día de tu visita</label>
                <input className="rt-fecha" type="date" id="rt-dia" min={hoy} value={dia} aria-describedby="rt-disponibilidad" onChange={(event) => { setDia(event.target.value); setHorario(''); setError(''); }} />
                <p className="rt-label rt-horarios-label">Horarios</p>
                <div className="rt-horarios" role="group" aria-label="Elegí un horario">
                  {horarios.map((hora) => (
                    <button type="button" key={hora} aria-pressed={horario === hora} disabled={!dia || horarioPasado(hora)} onClick={() => { setHorario(hora); setError(''); }}>{hora}</button>
                  ))}
                </div>
                <p className="rt-ayuda" id="rt-disponibilidad">{!dia ? 'Elegí un día para ver los horarios.' : 'Horarios de ejemplo sujetos a disponibilidad real.'}</p>
              </fieldset>
            </div>

            <aside className="rt-resumen" aria-labelledby="rt-resumen-titulo">
              <span className="rt-eyebrow">UN RATITO SOLO PARA VOS</span>
              <h2 id="rt-resumen-titulo">Tu reserva</h2>
              <div className="rt-resumen-servicio"><span className="rt-icono" aria-hidden="true">{servicio.icono}</span><span><strong>{servicio.nombre}</strong><span className="rt-detalle">{servicio.minutos} minutos de renovación</span></span></div>
              <dl>
                <div><dt>Profesional</dt><dd>{profesional.nombre}</dd></div>
                <div><dt>Día</dt><dd>{fechaLarga(dia)}</dd></div>
                <div><dt>Horario</dt><dd>{horario ? `${horario} h` : 'Elegí un horario'}</dd></div>
                <div className="rt-total"><dt>Total estimado</dt><dd>{moneda(servicio.precio)}</dd></div>
              </dl>
              {error && <p className="rt-error" role="alert">{error}</p>}
              <button className="rt-boton" type="submit">Confirmar turno <span aria-hidden="true">↗</span></button>
              <p className="rt-sin-pago">Sin pago anticipado. Pagás en el salón.</p>
              <div className="rt-nota"><span aria-hidden="true">✧</span><p>El mejor look empieza con un momento para vos.</p></div>
              <p className="rt-demo">Demo · Esta reserva no se envía al salón.</p>
            </aside>
          </form>
        )}
        <footer className="rt-footer"><span>Hecho para que te sientas bien.</span><span>LUMA ESTUDIO <span aria-hidden="true">✳</span></span></footer>
      </div>
    </main>
  );
}
