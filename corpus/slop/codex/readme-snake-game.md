# Snake

Una versión de Snake para el navegador, desarrollada con TypeScript y Canvas. Mueve la serpiente, recoge comida y evita chocar contra las paredes o tu propio cuerpo.

## Ejecutar localmente

Necesitas Node.js 20 o posterior y npm.

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite en la terminal. Para generar y revisar la versión de producción:

```bash
npm run build
npm run preview
```

La salida de producción se guarda en `dist/` y puede servirse desde un alojamiento de archivos estáticos.

## Controles

| Acción | Teclado |
| --- | --- |
| Mover | Flechas o W, A, S, D |
| Iniciar o pausar | Espacio |
| Reiniciar tras perder | Enter |

En pantallas táctiles puedes usar los cuatro botones de dirección. Para jugar con teclado, enfoca primero el área de juego. Las teclas de movimiento solo bloquean el desplazamiento de la página cuando esa área tiene el foco.

## Reglas

La partida empieza al pulsar «Jugar». Cada comida suma diez puntos y aumenta en un segmento la longitud de la serpiente. No puedes invertir directamente el sentido de marcha.

La serpiente avanza una casilla por tick. Solo se acepta un cambio de dirección por tick, para evitar que dos pulsaciones rápidas permitan una inversión accidental. La comida aparece en una casilla libre. Si ocupas todo el tablero, ganas la partida.

Salir de la pestaña pausa el juego. Para continuar, vuelve y pulsa Espacio o el botón «Continuar».

## Configuración

Las constantes de `src/config.ts` controlan el tamaño del tablero y el intervalo de movimiento:

```ts
export const GRID_SIZE = 20;
export const TICK_MS = 120;
```

El tablero es cuadrado. `GRID_SIZE` debe ser un entero de al menos 4 y `TICK_MS` un número positivo. El tamaño visual del Canvas se ajusta a su contenedor sin cambiar la cantidad de casillas.

El récord se guarda en `localStorage` con la clave `snake.highScore`. Si el navegador bloquea ese almacenamiento, la partida funciona y el récord dura únicamente durante la sesión.

## Organización

```text
src/
  config.ts       Configuración del tablero
  engine.ts       Estado, movimiento, comida y colisiones
  renderer.ts     Dibujo sobre Canvas
  main.ts         Controles, interfaz y bucle de juego
```

La lógica del juego se mantiene separada del dibujo para poder comprobarla sin un navegador.

## Pruebas

```bash
npm test
npm run build
```

Las pruebas cubren crecimiento, puntuación, límites, colisiones con el cuerpo, aparición de comida y victoria al completar el tablero. Para revisar la interfaz, comprueba también el uso con teclado, el foco visible y el funcionamiento en una pantalla pequeña.

El Canvas tiene una descripción accesible y la puntuación se muestra como texto. El juego depende de percibir movimiento y posiciones; esa limitación debe considerarse al incorporarlo en una experiencia que requiera acceso equivalente para todos los usuarios.
