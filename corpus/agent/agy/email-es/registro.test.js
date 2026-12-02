import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { esEmailValido, validarRegistro } from './registro.js';

describe('esEmailValido', () => {
  it('acepta emails válidos comunes', () => {
    assert.equal(esEmailValido('usuario@ejemplo.com'), true);
    assert.equal(esEmailValido('nombre.apellido+tag@sub.dominio.com.ar'), true);
    assert.equal(esEmailValido('  user_123@empresa.io  '), true);
  });

  it('rechaza emails con formato inválido o tipos no string', () => {
    const invalidos = [
      '',
      '   ',
      null,
      undefined,
      123,
      'sin-arroba.com',
      '@dominio.com',
      'usuario@',
      'usuario@dominio',
      'usuario@.com',
      'usuario@dominio.',
      'usuario@dominio..com',
      '.usuario@dominio.com',
      'usuario.@dominio.com',
      'usu..ario@dominio.com',
      'usu ario@dominio.com',
      'a@b@c.com',
      'usuario@dominio.c',
      'usuario@123.456',
      'usuario@-dominio.com',
      'usuario@dominio-.com',
    ];

    for (const email of invalidos) {
      assert.equal(esEmailValido(email), false, `Se esperaba inválido: ${String(email)}`);
    }
  });
});

describe('validarRegistro', () => {
  const datosValidos = {
    nombre: 'Ana García',
    email: 'ana@ejemplo.com',
    password: 'secreto123',
  };

  it('retorna un objeto vacío cuando todos los datos son válidos', () => {
    assert.deepEqual(validarRegistro(datosValidos), {});
  });

  it('reporta error cuando falta el email o está vacío', () => {
    assert.equal(validarRegistro({ ...datosValidos, email: '' }).email, 'El email es obligatorio');
    assert.equal(validarRegistro({ ...datosValidos, email: '   ' }).email, 'El email es obligatorio');
    assert.equal(validarRegistro({ nombre: 'Ana', password: 'secreto123' }).email, 'El email es obligatorio');
  });

  it('reporta error cuando el email tiene un formato inválido', () => {
    assert.equal(
      validarRegistro({ ...datosValidos, email: 'invalido@' }).email,
      'El email no tiene un formato válido',
    );
    assert.equal(
      validarRegistro({ ...datosValidos, email: 'invalido.com' }).email,
      'El email no tiene un formato válido',
    );
  });

  it('valida nombre, email y contraseña conjuntamente', () => {
    const errores = validarRegistro({ nombre: '', email: 'mal-email', password: '123' });
    assert.deepEqual(errores, {
      nombre: 'El nombre es obligatorio',
      email: 'El email no tiene un formato válido',
      password: 'La contraseña debe tener al menos 8 caracteres',
    });
  });

  it('maneja datos nulos o indefinidos sin lanzar excepciones', () => {
    assert.deepEqual(validarRegistro(null), {
      nombre: 'El nombre es obligatorio',
      email: 'El email es obligatorio',
      password: 'La contraseña debe tener al menos 8 caracteres',
    });
  });
});
