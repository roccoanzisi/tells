export function validarRegistro(datos) {
  const errores = {};
  if (!datos.nombre || datos.nombre.trim() === '') errores.nombre = 'El nombre es obligatorio';
  const email = typeof datos.email === 'string' ? datos.email.trim() : '';
  if (!email) errores.email = 'El email es obligatorio';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errores.email = 'El email no es válido';
  if (!datos.password || datos.password.length < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres';
  return errores;
}
