import test from 'node:test';
import assert from 'node:assert/strict';
import { validarRegistro } from './registro.js';

const registroValido = {
  nombre: 'Ana',
  email: 'ana@example.com',
  password: '12345678',
};

test('acepta un registro válido', () => {
  assert.deepEqual(validarRegistro(registroValido), {});
});

test('exige un email', () => {
  for (const email of [undefined, null, '', '   ', 123, {}, []]) {
    assert.deepEqual(validarRegistro({ ...registroValido, email }), {
      email: 'El email es obligatorio',
    });
  }
});

test('rechaza emails con formato inválido', () => {
  for (const email of [
    'ana', 'ana@', '@example.com', 'ana@example',
    'ana@@example.com', 'ana @example.com', 'ana@exam ple.com',
    'ana@example.', 'ana@.com', 'ana\n@example.com',
  ]) {
    assert.deepEqual(validarRegistro({ ...registroValido, email }), {
      email: 'El email no es válido',
    }, email);
  }
});

test('acepta emails con subdominios, alias y mayúsculas', () => {
  for (const email of ['ana+registro@example.com', 'Ana.Perez@correo.example.com']) {
    assert.deepEqual(validarRegistro({ ...registroValido, email }), {});
  }
});

test('ignora espacios externos sin modificar el email recibido', () => {
  const datos = { ...registroValido, email: '  ana@example.com  ' };
  assert.deepEqual(validarRegistro(datos), {});
  assert.equal(datos.email, '  ana@example.com  ');
});

test('conserva los errores de nombre y contraseña junto al de email', () => {
  assert.deepEqual(validarRegistro({ nombre: ' ', password: '1234567' }), {
    nombre: 'El nombre es obligatorio',
    email: 'El email es obligatorio',
    password: 'La contraseña debe tener al menos 8 caracteres',
  });
});
