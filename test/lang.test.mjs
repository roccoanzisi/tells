import test from 'node:test';
import assert from 'node:assert/strict';
import { detectLang } from '../lib/lang.mjs';
test('stopword ratios distinguish English, Spanish, Portuguese and other', () => {
  assert.equal(detectLang('This is the queue that we use for all of the requests in our system.'), 'en');
  assert.equal(detectLang('Esta es la cola que usamos para todas las solicitudes de los usuarios en el sistema.'), 'es');
  assert.equal(detectLang('Esta é a fila que usamos para todas as solicitações dos nossos usuários no sistema.'), 'pt');
  assert.equal(detectLang('eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn'), 'other');
});
test('short texts inherit the supplied fallback', () => {
  assert.equal(detectLang('Hi'), 'en');
  assert.equal(detectLang('Hola', 'es'), 'es');
  assert.equal(detectLang('', 'pt'), 'pt');
});
