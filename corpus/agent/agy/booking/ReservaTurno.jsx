import React, { useMemo, useState } from "react";

const SERVICIOS_DEFAULT = [
  {
    id: "corte",
    nombre: "Corte y styling",
    duracionMin: 30,
    precio: 14000,
    descripcion: "Asesoramiento de imagen, lavado y terminación.",
  },
  {
    id: "corte-barba",
    nombre: "Corte + Barba",
    duracionMin: 45,
    precio: 19500,
    descripcion: "Corte completo con perfilado y toalla tibia.",
  },
  {
    id: "coloracion",
    nombre: "Coloración completa",
    duracionMin: 90,
    precio: 42000,
    descripcion: "Tinte global o retoque de raíces con protección.",
  },
  {
    id: "brushing",
    nombre: "Lavado y brushing",
    duracionMin: 40,
    precio: 16000,
    descripcion: "Lavado nutritivo y peinado con volumen o lacio.",
  },
  {
    id: "nutricion",
    nombre: "Tratamiento capilar",
    duracionMin: 45,
    precio: 24000,
    descripcion: "Hidratación profunda para restaurar brillo y suavidad.",
  },
];

const PROFESIONALES_DEFAULT = [
  {
    id: "lucia",
    nombre: "Lucía Fernández",
    especialidad: "Colorista y estilista",
    iniciales: "LF",
    serviciosIds: ["corte", "coloracion", "brushing", "nutricion"],
    diasLibres: [0], // Domingo
  },
  {
    id: "mateo",
    nombre: "Mateo Gómez",
    especialidad: "Cortes y barbería",
    iniciales: "MG",
    serviciosIds: ["corte", "corte-barba", "brushing"],
    diasLibres: [0, 1], // Domingo y lunes
  },
  {
    id: "camila",
    nombre: "Camila Ríos",
    especialidad: "Peinados y tratamientos",
    iniciales: "CR",
    serviciosIds: ["corte", "coloracion", "brushing", "nutricion"],
    diasLibres: [0], // Domingo
  },
];

const HORARIOS_DEFAULT = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
];

const PASOS = [
  { id: 1, label: "Servicio" },
  { id: 2, label: "Profesional" },
  { id: 3, label: "Día y hora" },
  { id: 4, label: "Confirmar" },
];

const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function formatearFechaISO(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function formatearFechaLarga(fechaISO) {
  if (!fechaISO) return "";
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(fecha);
}

function formatearPrecio(monto, moneda = "$") {
  return `${moneda}${Number(monto).toLocaleString("es-AR")}`;
}

function generarProximosDias(cantidad = 14) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  return Array.from({ length: cantidad }, (_, indice) => {
    const fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() + indice);
    const diaSemana = fecha.getDay();
    return {
      iso: formatearFechaISO(fecha),
      diaSemana,
      diaNombre: indice === 0 ? "Hoy" : indice === 1 ? "Mañana" : DIAS_CORTOS[diaSemana],
      diaNumero: fecha.getDate(),
      mesNombre: MESES_CORTOS[fecha.getMonth()],
      esDomingo: diaSemana === 0,
    };
  });
}

function horaAMinutos(hora) {
  const [hh, mm] = hora.split(":").map(Number);
  return hh * 60 + mm;
}

function esHorarioPasadoHoy(fechaISO, hora) {
  const hoy = new Date();
  if (fechaISO !== formatearFechaISO(hoy)) return false;
  const minutosActuales = hoy.getHours() * 60 + hoy.getMinutes();
  return horaAMinutos(hora) <= minutosActuales + 15;
}

function generarCodigoReserva() {
  return `PEL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export default function ReservaTurno({
  servicios = SERVICIOS_DEFAULT,
  profesionales = PROFESIONALES_DEFAULT,
  horariosDisponibles = HORARIOS_DEFAULT,
  turnosOcupados = [],
  diasAMostrar = 14,
  moneda = "$",
  onConfirmar,
}) {
  const [pasoActual, setPasoActual] = useState(1);
  const [servicioId, setServicioId] = useState(null);
  const [profesionalId, setProfesionalId] = useState(null);
  const [fechaISO, setFechaISO] = useState(null);
  const [horaSeleccionada, setHoraSeleccionada] = useState(null);
  const [datosCliente, setDatosCliente] = useState({
    nombre: "",
    telefono: "",
    notas: "",
  });
  const [errores, setErrores] = useState({});
  const [reservaConfirmada, setReservaConfirmada] = useState(null);

  const servicio = useMemo(
    () => servicios.find((s) => s.id === servicioId) || null,
    [servicios, servicioId]
  );

  const profesionalesFiltrados = useMemo(() => {
    if (!servicio) return profesionales;
    return profesionales.filter(
      (p) => !p.serviciosIds || p.serviciosIds.includes(servicio.id)
    );
  }, [profesionales, servicio]);

  const profesional = useMemo(
    () => profesionales.find((p) => p.id === profesionalId) || null,
    [profesionales, profesionalId]
  );

  const dias = useMemo(() => generarProximosDias(diasAMostrar), [diasAMostrar]);

  const diaDisponibleParaProfesional = (dia) => {
    if (dia.esDomingo) return false;
    if (!profesional?.diasLibres) return true;
    return !profesional.diasLibres.includes(dia.diaSemana);
  };

  const horariosConEstado = useMemo(() => {
    if (!fechaISO || !profesional) return [];
    const ocupados = new Set(
      turnosOcupados
        .filter(
          (t) => t.fecha === fechaISO && t.profesionalId === profesional.id
        )
        .map((t) => t.hora)
    );

    return horariosDisponibles.map((hora) => ({
      hora,
      disponible: !ocupados.has(hora) && !esHorarioPasadoHoy(fechaISO, hora),
      turno: horaAMinutos(hora) < 13 * 60 ? "Mañana" : "Tarde",
    }));
  }, [fechaISO, profesional, horariosDisponibles, turnosOcupados]);

  const horariosManana = horariosConEstado.filter((h) => h.turno === "Mañana");
  const horariosTarde = horariosConEstado.filter((h) => h.turno === "Tarde");
  const hayHorariosDisponibles = horariosConEstado.some((h) => h.disponible);

  const seleccionarServicio = (id) => {
    setServicioId(id);
    const profValido = profesionales.some(
      (p) =>
        p.id === profesionalId &&
        (!p.serviciosIds || p.serviciosIds.includes(id))
    );
    if (!profValido) {
      setProfesionalId(null);
      setFechaISO(null);
      setHoraSeleccionada(null);
    }
    setErrores({});
  };

  const seleccionarProfesional = (id) => {
    setProfesionalId(id);
    const profNuevo = profesionales.find((p) => p.id === id);
    if (fechaISO) {
      const diaActual = dias.find((d) => d.iso === fechaISO);
      const libre =
        diaActual &&
        profNuevo?.diasLibres?.includes(diaActual.diaSemana);
      if (libre) {
        setFechaISO(null);
      }
    }
    setHoraSeleccionada(null);
    setErrores({});
  };

  const seleccionarDia = (iso) => {
    setFechaISO(iso);
    setHoraSeleccionada(null);
    setErrores({});
  };

  const puedeIrAPaso = (paso) => {
    if (paso === 1) return true;
    if (paso === 2) return Boolean(servicio);
    if (paso === 3) return Boolean(servicio && profesional);
    if (paso === 4)
      return Boolean(servicio && profesional && fechaISO && horaSeleccionada);
    return false;
  };

  const avanzar = () => {
    if (pasoActual === 1 && !servicio) {
      setErrores({ paso: "Elegí un servicio para continuar." });
      return;
    }
    if (pasoActual === 2 && !profesional) {
      setErrores({ paso: "Elegí un profesional para continuar." });
      return;
    }
    if (pasoActual === 3 && (!fechaISO || !horaSeleccionada)) {
      setErrores({ paso: "Seleccioná un día y un horario disponible." });
      return;
    }
    setErrores({});
    setPasoActual((p) => Math.min(4, p + 1));
  };

  const retroceder = () => {
    setErrores({});
    setPasoActual((p) => Math.max(1, p - 1));
  };

  const manejarConfirmacion = (e) => {
    e.preventDefault();
    const nuevosErrores = {};

    if (!datosCliente.nombre.trim()) {
      nuevosErrores.nombre = "Ingresá tu nombre y apellido.";
    }
    const telefonoLimpio = datosCliente.telefono.replace(/\D/g, "");
    if (telefonoLimpio.length < 8) {
      nuevosErrores.telefono = "Ingresá un teléfono válido (al menos 8 dígitos).";
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    const reserva = {
      codigo: generarCodigoReserva(),
      servicio,
      profesional,
      fecha: fechaISO,
      hora: horaSeleccionada,
      cliente: {
        nombre: datosCliente.nombre.trim(),
        telefono: datosCliente.telefono.trim(),
        notas: datosCliente.notas.trim(),
      },
      creadaEn: new Date().toISOString(),
    };

    setErrores({});
    setReservaConfirmada(reserva);
    onConfirmar?.(reserva);
  };

  const reiniciarReserva = () => {
    setPasoActual(1);
    setServicioId(null);
    setProfesionalId(null);
    setFechaISO(null);
    setHoraSeleccionada(null);
    setDatosCliente({ nombre: "", telefono: "", notas: "" });
    setErrores({});
    setReservaConfirmada(null);
  };

  if (reservaConfirmada) {
    return (
      <section className="rt-container" aria-live="polite">
        <EstilosReserva />
        <div className="rt-card rt-confirmacion">
          <div className="rt-badge-exito" aria-hidden="true">
            ✓
          </div>
          <h2 className="rt-titulo">¡Turno confirmado!</h2>
          <p className="rt-subtitulo">
            Tu reserva quedó registrada con el código{" "}
            <strong>{reservaConfirmada.codigo}</strong>.
          </p>

          <dl className="rt-resumen-lista">
            <div>
              <dt>Servicio</dt>
              <dd>
                {reservaConfirmada.servicio.nombre} (
                {reservaConfirmada.servicio.duracionMin} min)
              </dd>
            </div>
            <div>
              <dt>Profesional</dt>
              <dd>{reservaConfirmada.profesional.nombre}</dd>
            </div>
            <div>
              <dt>Día</dt>
              <dd className="rt-capitalizar">
                {formatearFechaLarga(reservaConfirmada.fecha)}
              </dd>
            </div>
            <div>
              <dt>Horario</dt>
              <dd>{reservaConfirmada.hora} hs</dd>
            </div>
            <div>
              <dt>Cliente</dt>
              <dd>
                {reservaConfirmada.cliente.nombre} ·{" "}
                {reservaConfirmada.cliente.telefono}
              </dd>
            </div>
            <div>
              <dt>Total estimado</dt>
              <dd className="rt-precio-destacado">
                {formatearPrecio(reservaConfirmada.servicio.precio, moneda)}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            className="rt-btn rt-btn-primario"
            onClick={reiniciarReserva}
          >
            Reservar otro turno
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rt-container" aria-label="Reserva de turno en peluquería">
      <EstilosReserva />

      <header className="rt-header">
        <div>
          <span className="rt-eyebrow">Peluquería</span>
          <h1 className="rt-titulo">Reservá tu turno</h1>
        </div>
      </header>

      <nav className="rt-stepper" aria-label="Pasos de la reserva">
        {PASOS.map((paso) => {
          const activo = paso.id === pasoActual;
          const completado = paso.id < pasoActual;
          const accesible = puedeIrAPaso(paso.id);

          return (
            <button
              key={paso.id}
              type="button"
              disabled={!accesible}
              onClick={() => {
                setErrores({});
                setPasoActual(paso.id);
              }}
              className={`rt-step ${activo ? "is-activo" : ""} ${
                completado ? "is-completado" : ""
              }`}
              aria-current={activo ? "step" : undefined}
            >
              <span className="rt-step-num">
                {completado ? "✓" : paso.id}
              </span>
              <span className="rt-step-label">{paso.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="rt-layout">
        <div className="rt-card rt-panel-principal">
          {pasoActual === 1 && (
            <div>
              <h2 className="rt-paso-titulo">1. Elegí el servicio</h2>
              <div className="rt-grid-servicios" role="radiogroup" aria-label="Servicios">
                {servicios.map((item) => {
                  const seleccionado = item.id === servicioId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={seleccionado}
                      onClick={() => seleccionarServicio(item.id)}
                      className={`rt-opcion-card ${
                        seleccionado ? "is-seleccionado" : ""
                      }`}
                    >
                      <div className="rt-opcion-top">
                        <strong>{item.nombre}</strong>
                        <span className="rt-precio">
                          {formatearPrecio(item.precio, moneda)}
                        </span>
                      </div>
                      {item.descripcion && (
                        <p className="rt-opcion-desc">{item.descripcion}</p>
                      )}
                      <span className="rt-duracion">{item.duracionMin} min</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {pasoActual === 2 && (
            <div>
              <h2 className="rt-paso-titulo">2. Elegí tu profesional</h2>
              <div
                className="rt-grid-profesionales"
                role="radiogroup"
                aria-label="Profesionales"
              >
                {profesionalesFiltrados.map((prof) => {
                  const seleccionado = prof.id === profesionalId;
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      role="radio"
                      aria-checked={seleccionado}
                      onClick={() => seleccionarProfesional(prof.id)}
                      className={`rt-opcion-card rt-prof-card ${
                        seleccionado ? "is-seleccionado" : ""
                      }`}
                    >
                      <span className="rt-avatar" aria-hidden="true">
                        {prof.iniciales}
                      </span>
                      <div>
                        <strong>{prof.nombre}</strong>
                        <p className="rt-opcion-desc">{prof.especialidad}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {pasoActual === 3 && (
            <div>
              <h2 className="rt-paso-titulo">3. Elegí día y horario</h2>

              <div className="rt-bloque">
                <h3 className="rt-subbloque-titulo">Día</h3>
                <div className="rt-grid-dias" role="radiogroup" aria-label="Días disponibles">
                  {dias.map((dia) => {
                    const habilitado = diaDisponibleParaProfesional(dia);
                    const seleccionado = dia.iso === fechaISO;
                    return (
                      <button
                        key={dia.iso}
                        type="button"
                        role="radio"
                        aria-checked={seleccionado}
                        disabled={!habilitado}
                        onClick={() => seleccionarDia(dia.iso)}
                        className={`rt-dia-btn ${
                          seleccionado ? "is-seleccionado" : ""
                        }`}
                      >
                        <span className="rt-dia-nombre">{dia.diaNombre}</span>
                        <strong className="rt-dia-num">{dia.diaNumero}</strong>
                        <span className="rt-dia-mes">{dia.mesNombre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rt-bloque">
                <h3 className="rt-subbloque-titulo">Horario</h3>
                {!fechaISO ? (
                  <p className="rt-hint">
                    Seleccioná un día para ver los horarios disponibles.
                  </p>
                ) : !hayHorariosDisponibles ? (
                  <p className="rt-hint">
                    No quedan horarios disponibles para este día. Probá con otra fecha.
                  </p>
                ) : (
                  <div className="rt-franjas">
                    {[
                      { titulo: "Mañana", items: horariosManana },
                      { titulo: "Tarde", items: horariosTarde },
                    ].map(
                      (franja) =>
                        franja.items.length > 0 && (
                          <div key={franja.titulo} className="rt-franja">
                            <span className="rt-franja-label">
                              {franja.titulo}
                            </span>
                            <div
                              className="rt-grid-horas"
                              role="radiogroup"
                              aria-label={`Horarios de la ${franja.titulo.toLowerCase()}`}
                            >
                              {franja.items.map(({ hora, disponible }) => {
                                const seleccionado = hora === horaSeleccionada;
                                return (
                                  <button
                                    key={hora}
                                    type="button"
                                    role="radio"
                                    aria-checked={seleccionado}
                                    disabled={!disponible}
                                    onClick={() => {
                                      setHoraSeleccionada(hora);
                                      setErrores({});
                                    }}
                                    className={`rt-hora-btn ${
                                      seleccionado ? "is-seleccionado" : ""
                                    }`}
                                  >
                                    {hora}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {pasoActual === 4 && (
            <form id="form-confirmar-turno" onSubmit={manejarConfirmacion} noValidate>
              <h2 className="rt-paso-titulo">4. Tus datos y confirmación</h2>
              <div className="rt-form-grid">
                <div className="rt-campo">
                  <label htmlFor="rt-nombre">Nombre y apellido *</label>
                  <input
                    id="rt-nombre"
                    type="text"
                    value={datosCliente.nombre}
                    onChange={(e) =>
                      setDatosCliente((prev) => ({
                        ...prev,
                        nombre: e.target.value,
                      }))
                    }
                    placeholder="Ej. Sofía Martínez"
                    autoComplete="name"
                    aria-invalid={Boolean(errores.nombre)}
                  />
                  {errores.nombre && (
                    <span className="rt-error">{errores.nombre}</span>
                  )}
                </div>

                <div className="rt-campo">
                  <label htmlFor="rt-telefono">Teléfono / WhatsApp *</label>
                  <input
                    id="rt-telefono"
                    type="tel"
                    value={datosCliente.telefono}
                    onChange={(e) =>
                      setDatosCliente((prev) => ({
                        ...prev,
                        telefono: e.target.value,
                      }))
                    }
                    placeholder="Ej. 11 5555-1234"
                    autoComplete="tel"
                    aria-invalid={Boolean(errores.telefono)}
                  />
                  {errores.telefono && (
                    <span className="rt-error">{errores.telefono}</span>
                  )}
                </div>

                <div className="rt-campo">
                  <label htmlFor="rt-notas">Notas opcionales</label>
                  <textarea
                    id="rt-notas"
                    rows={3}
                    value={datosCliente.notas}
                    onChange={(e) =>
                      setDatosCliente((prev) => ({
                        ...prev,
                        notas: e.target.value,
                      }))
                    }
                    placeholder="Preferencias de estilo, alergias o comentarios..."
                  />
                </div>
              </div>
            </form>
          )}

          {errores.paso && (
            <p className="rt-error rt-error-paso" role="alert">
              {errores.paso}
            </p>
          )}

          <footer className="rt-acciones">
            <button
              type="button"
              className="rt-btn rt-btn-secundario"
              onClick={retroceder}
              disabled={pasoActual === 1}
            >
              Anterior
            </button>

            {pasoActual < 4 ? (
              <button
                type="button"
                className="rt-btn rt-btn-primario"
                onClick={avanzar}
              >
                Continuar
              </button>
            ) : (
              <button
                type="submit"
                form="form-confirmar-turno"
                className="rt-btn rt-btn-primario"
              >
                Confirmar turno
              </button>
            )}
          </footer>
        </div>

        <aside className="rt-card rt-resumen" aria-label="Resumen del turno">
          <h3 className="rt-resumen-titulo">Tu reserva</h3>
          <dl className="rt-resumen-lista">
            <div>
              <dt>Servicio</dt>
              <dd>{servicio ? servicio.nombre : "Sin elegir"}</dd>
            </div>
            <div>
              <dt>Profesional</dt>
              <dd>{profesional ? profesional.nombre : "Sin elegir"}</dd>
            </div>
            <div>
              <dt>Día</dt>
              <dd className="rt-capitalizar">
                {fechaISO ? formatearFechaLarga(fechaISO) : "Sin elegir"}
              </dd>
            </div>
            <div>
              <dt>Horario</dt>
              <dd>{horaSeleccionada ? `${horaSeleccionada} hs` : "Sin elegir"}</dd>
            </div>
            <div>
              <dt>Duración</dt>
              <dd>{servicio ? `${servicio.duracionMin} min` : "—"}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd className="rt-precio-destacado">
                {servicio ? formatearPrecio(servicio.precio, moneda) : "—"}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

function EstilosReserva() {
  return (
    <style>{`
      .rt-container {
        --rt-bg: #faf8f5;
        --rt-card: #ffffff;
        --rt-borde: #e6dfd5;
        --rt-texto: #241f1c;
        --rt-muted: #6f665f;
        --rt-acento: #8c4a32;
        --rt-acento-hover: #733b27;
        --rt-acento-suave: #f7ede8;
        --rt-exito: #256f46;
        --rt-error: #b42318;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: var(--rt-texto);
        max-width: 960px;
        margin: 0 auto;
        padding: 24px 16px;
        box-sizing: border-box;
      }
      .rt-container *, .rt-container *::before, .rt-container *::after {
        box-sizing: border-box;
      }
      .rt-header {
        margin-bottom: 20px;
      }
      .rt-eyebrow {
        display: inline-block;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--rt-acento);
        margin-bottom: 4px;
      }
      .rt-titulo {
        margin: 0;
        font-size: 28px;
        line-height: 1.2;
      }
      .rt-subtitulo {
        color: var(--rt-muted);
        margin: 8px 0 20px;
      }
      .rt-stepper {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-bottom: 20px;
      }
      .rt-step {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        border: 1px solid var(--rt-borde);
        border-radius: 10px;
        background: var(--rt-card);
        color: var(--rt-muted);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
        text-align: left;
      }
      .rt-step:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .rt-step.is-activo {
        border-color: var(--rt-acento);
        color: var(--rt-texto);
        font-weight: 600;
        background: var(--rt-acento-suave);
      }
      .rt-step.is-completado {
        color: var(--rt-texto);
      }
      .rt-step-num {
        width: 24px;
        height: 24px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 700;
        background: var(--rt-borde);
        color: var(--rt-texto);
        flex-shrink: 0;
      }
      .rt-step.is-activo .rt-step-num,
      .rt-step.is-completado .rt-step-num {
        background: var(--rt-acento);
        color: #fff;
      }
      .rt-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 280px;
        gap: 20px;
        align-items: start;
      }
      .rt-card {
        background: var(--rt-card);
        border: 1px solid var(--rt-borde);
        border-radius: 14px;
        padding: 20px;
      }
      .rt-paso-titulo {
        margin: 0 0 16px;
        font-size: 19px;
      }
      .rt-grid-servicios,
      .rt-grid-profesionales {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 12px;
      }
      .rt-opcion-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 14px;
        border: 1.5px solid var(--rt-borde);
        border-radius: 12px;
        background: var(--rt-card);
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
        transition: border-color 0.15s, background-color 0.15s;
      }
      .rt-opcion-card:hover {
        border-color: var(--rt-acento);
      }
      .rt-opcion-card.is-seleccionado {
        border-color: var(--rt-acento);
        background: var(--rt-acento-suave);
      }
      .rt-opcion-top {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 8px;
      }
      .rt-precio {
        font-weight: 700;
        color: var(--rt-acento);
        white-space: nowrap;
      }
      .rt-opcion-desc {
        margin: 0;
        font-size: 13px;
        color: var(--rt-muted);
        line-height: 1.4;
      }
      .rt-duracion {
        font-size: 12px;
        font-weight: 600;
        color: var(--rt-muted);
        margin-top: auto;
      }
      .rt-prof-card {
        flex-direction: row;
        align-items: center;
        gap: 12px;
      }
      .rt-avatar {
        width: 42px;
        height: 42px;
        border-radius: 999px;
        background: var(--rt-acento);
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        flex-shrink: 0;
      }
      .rt-bloque + .rt-bloque {
        margin-top: 20px;
      }
      .rt-subbloque-titulo {
        margin: 0 0 10px;
        font-size: 14px;
        color: var(--rt-muted);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .rt-grid-dias {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(74px, 1fr));
        gap: 8px;
      }
      .rt-dia-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 10px 6px;
        border: 1.5px solid var(--rt-borde);
        border-radius: 10px;
        background: var(--rt-card);
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .rt-dia-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        text-decoration: line-through;
      }
      .rt-dia-btn.is-seleccionado {
        border-color: var(--rt-acento);
        background: var(--rt-acento-suave);
        color: var(--rt-acento);
      }
      .rt-dia-nombre,
      .rt-dia-mes {
        font-size: 12px;
        color: var(--rt-muted);
      }
      .rt-dia-num {
        font-size: 18px;
        line-height: 1.3;
      }
      .rt-franjas {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .rt-franja-label {
        display: block;
        font-size: 13px;
        font-weight: 600;
        margin-bottom: 8px;
        color: var(--rt-muted);
      }
      .rt-grid-horas {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
        gap: 8px;
      }
      .rt-hora-btn {
        padding: 9px 8px;
        border: 1.5px solid var(--rt-borde);
        border-radius: 8px;
        background: var(--rt-card);
        color: inherit;
        font: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }
      .rt-hora-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
        text-decoration: line-through;
      }
      .rt-hora-btn.is-seleccionado {
        border-color: var(--rt-acento);
        background: var(--rt-acento);
        color: #fff;
        font-weight: 700;
      }
      .rt-form-grid {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .rt-campo {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .rt-campo label {
        font-size: 14px;
        font-weight: 600;
      }
      .rt-campo input,
      .rt-campo textarea {
        padding: 10px 12px;
        border: 1.5px solid var(--rt-borde);
        border-radius: 8px;
        font: inherit;
        color: inherit;
        background: #fff;
      }
      .rt-campo input:focus,
      .rt-campo textarea:focus,
      .rt-container button:focus-visible {
        outline: 2px solid var(--rt-acento);
        outline-offset: 2px;
      }
      .rt-hint {
        color: var(--rt-muted);
        font-size: 14px;
        margin: 0;
      }
      .rt-error {
        color: var(--rt-error);
        font-size: 13px;
      }
      .rt-error-paso {
        margin: 14px 0 0;
        font-weight: 500;
      }
      .rt-acciones {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin-top: 22px;
        padding-top: 16px;
        border-top: 1px solid var(--rt-borde);
      }
      .rt-btn {
        padding: 10px 18px;
        border-radius: 10px;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        border: 1.5px solid transparent;
      }
      .rt-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .rt-btn-primario {
        background: var(--rt-acento);
        color: #fff;
      }
      .rt-btn-primario:hover:not(:disabled) {
        background: var(--rt-acento-hover);
      }
      .rt-btn-secundario {
        background: transparent;
        border-color: var(--rt-borde);
        color: var(--rt-texto);
      }
      .rt-resumen-titulo {
        margin: 0 0 14px;
        font-size: 16px;
      }
      .rt-resumen-lista {
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .rt-resumen-lista > div {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        font-size: 14px;
        padding-bottom: 8px;
        border-bottom: 1px dashed var(--rt-borde);
      }
      .rt-resumen-lista > div:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }
      .rt-resumen-lista dt {
        color: var(--rt-muted);
      }
      .rt-resumen-lista dd {
        margin: 0;
        font-weight: 600;
        text-align: right;
      }
      .rt-capitalizar::first-letter {
        text-transform: uppercase;
      }
      .rt-precio-destacado {
        color: var(--rt-acento);
        font-size: 16px;
      }
      .rt-confirmacion {
        max-width: 520px;
        margin: 0 auto;
        text-align: center;
      }
      .rt-confirmacion .rt-resumen-lista {
        text-align: left;
        margin-bottom: 22px;
      }
      .rt-badge-exito {
        width: 52px;
        height: 52px;
        margin: 0 auto 12px;
        border-radius: 999px;
        background: #e7f6ee;
        color: var(--rt-exito);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        font-weight: 700;
      }
      @media (max-width: 760px) {
        .rt-stepper {
          grid-template-columns: repeat(2, 1fr);
        }
        .rt-layout {
          grid-template-columns: 1fr;
        }
      }
    `}</style>
  );
}
