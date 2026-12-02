export function validarRegistro(datos) {
  const errores = {};
  if (!datos.nombre || datos.nombre.trim() === '') errores.nombre = 'El nombre es obligatorio';
  if (!datos.password || datos.password.length < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres';
  return errores;
}
