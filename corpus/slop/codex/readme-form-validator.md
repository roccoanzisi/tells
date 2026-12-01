# Form Validator

Biblioteca de validación de formularios para JavaScript y TypeScript. Define reglas por campo, valida los valores y devuelve errores estructurados sin depender del DOM ni de un framework.

## Instalación

Requiere Node.js 20 o posterior para desarrollar y ejecutar los ejemplos del repositorio.

```bash
npm install
npm run build
```

En una aplicación que tenga este repositorio descargado como directorio hermano:

```bash
npm install ../form-validator
```

Los ejemplos usan el nombre de paquete `form-validator` definido en `package.json`.

## Primer formulario

```ts
import { createValidator, required, email, minLength } from 'form-validator';

const validate = createValidator({
  name: [required('Escribe tu nombre')],
  email: [required('Escribe tu correo'), email('Correo inválido')],
  password: [required('Escribe una contraseña'), minLength(12)],
});

const result = validate({
  name: 'Ana',
  email: 'ana@example.com',
  password: 'una-frase-larga',
});

if (result.valid) {
  console.log('Formulario válido');
} else {
  console.log(result.errors);
}
```

La biblioteca valida; no transforma ni envía los valores. Conserva los valores originales para que la aplicación decida cómo normalizarlos y guardarlos.

## API

`createValidator(schema)` recibe un objeto cuyas claves son nombres de campos y cuyos valores son listas de reglas. Devuelve una función de validación síncrona.

Cada regla tiene la firma `(value: unknown, values: Record<string, unknown>) => string | null`: devuelve un mensaje si encuentra un error y `null` si la comprobación pasa.

El resultado tiene esta forma:

```ts
type ValidationResult = {
  valid: boolean;
  errors: Record<string, string[]>;
};
```

Solo aparecen en `errors` los campos con errores. Las reglas se ejecutan en orden y se recopilan todos los mensajes. Los campos que no figuran en el esquema se ignoran.

| Regla | Comportamiento |
| --- | --- |
| `required(message?)` | Rechaza `null`, `undefined` y cadenas vacías o con solo espacios. Acepta `0` y `false`. |
| `email(message?)` | Comprueba una estructura básica de correo; no verifica que exista el buzón. |
| `minLength(length, message?)` | Exige al menos esa cantidad de puntos de código Unicode en una cadena. |

`email` y `minLength` aceptan valores ausentes o cadenas vacías para permitir campos opcionales. Combínalas con `required` cuando corresponda. Rechazan otros tipos de valores. `minLength` exige una longitud entera no negativa al configurar la regla.

## Reglas personalizadas

```ts
const validate = createValidator({
  passwordConfirmation: [
    (value, values) => value === values.password
      ? null
      : 'Las contraseñas no coinciden',
  ],
});
```

Las reglas deben ser funciones puras. Las excepciones de una regla se propagan; no se convierten en errores de usuario. Las comprobaciones asíncronas, como consultar la disponibilidad de un nombre, se realizan fuera de este validador.

## Integración con una interfaz

Valida al enviar el formulario y, si resulta útil, al salir de un campo. Asocia cada mensaje con su control mediante `aria-describedby` y marca los controles incorrectos con `aria-invalid`. La aplicación decide cuándo mostrar los errores.

Repite en el servidor las validaciones que protegen tus datos. La validación del navegador puede omitirse.

## Desarrollo

```bash
npm test
npm run build
```

Para proponer una regla, incluye casos válidos, inválidos, ausentes y de tipos inesperados. Explica en el cambio si la regla valida, normaliza o transforma: la API pública de esta biblioteca se limita a validar.
