const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

/**
 * Valida si un email tiene un formato válido.
 * @param {string} email
 * @returns {boolean}
 */
export function esEmailValido(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254 || !EMAIL_REGEX.test(trimmed)) return false;

  const [localPart, domain] = trimmed.split('@');
  if (localPart.length > 64 || localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return false;
  }

  const tld = domain.split('.').pop();
  return tld.length >= 2 && !/^\d+$/.test(tld);
}

/**
 * Valida los datos del formulario de registro.
 * @param {object} datos
 * @returns {Record<string, string>}
 */
export function validarRegistro(datos) {
  const errores = {};
  const { nombre, email, password } = datos ?? {};

  if (typeof nombre !== 'string' || nombre.trim() === '') {
    errores.nombre = 'El nombre es obligatorio';
  }
  if (typeof email !== 'string' || email.trim() === '') {
    errores.email = 'El email es obligatorio';
  } else if (!esEmailValido(email)) {
    errores.email = 'El email no tiene un formato válido';
  }
  if (typeof password !== 'string' || password.length < 8) {
    errores.password = 'La contraseña debe tener al menos 8 caracteres';
  }

  return errores;
}
