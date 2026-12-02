# Movimiento, animaciones y efectos en interfaces

Fecha de consulta: **1 de diciembre de 2026**, fecha de la sesión. Corte de investigación: ese día; no implica cobertura de todo diciembre. Informe en español, con búsqueda web y apertura de fuentes primarias. Las recomendaciones editoriales y los ejemplos propuestos se identifican como tales.

## 0. Hallazgo central y límites de la evidencia

El movimiento de calidad explica **qué objeto cambió, por qué, dónde estaba, adónde fue y qué puede hacer la persona ahora**. Se siente específico porque depende del contenido, el gesto, la geometría, el estado y la frecuencia de uso. El movimiento genérico aplica la misma coreografía a objetos sin relación: todos aparecen desde abajo, todas las tarjetas se agrandan, todas las superficies brillan.

En este informe, **motion slop** es una categoría editorial de movimiento intercambiable, excesivo o mal conectado con la tarea. **No es una técnica validada para determinar autoría por IA.** No encontré en las fuentes consultadas un benchmark que permita inferir esa autoría a partir de estas clases o librerías. Una implementación humana puede acumular todos estos defectos; una implementación asistida por IA puede resolverlos bien. Las regex siguientes detectan candidatos para revisión, no culpabilidad ni calidad por sí solas.

La evaluación debe tener tres capas: código para encontrar mecanismos; navegador para comprobar qué ocurre; juicio sobre si ese movimiento sirve a esa tarea. La ausencia de animaciones también puede ser una decisión excelente. Emil Kowalski relaciona explícitamente la utilidad del movimiento con su propósito y su frecuencia: usa Raycast y la navegación de listas por teclado para explicar por qué repetir una transición termina agregando fricción. [You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations).

### Cómo se verificaron las fuentes

- Se hicieron búsquedas por autor, título y documentación oficial; las referencias importantes se abrieron y se leyeron, no se aceptaron sólo por el snippet.
- Apple HIG se leyó en su [versión Markdown oficial](https://developer.apple.com/design/human-interface-guidelines/motion.md), porque el HTML entregaba una pantalla que requiere JavaScript.
- Las tres páginas de Material 3 se abrieron además con Chromium headless, JavaScript habilitado, y se extrajo su DOM renderizado. Esto permitió comprobar el sistema actual, su tabla de conversión web y la advertencia sobre el sistema anterior.
- Las páginas de documentación CDP entregaban índices con redirecciones; se contrastaron los campos con el [esquema oficial de browser_protocol.json](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json). El dominio Animation y screencast tienen componentes experimentales: hay que registrar la versión de Chromium usada.
- `agy` no pudo realizar el relevamiento delegado: su prueba inicial terminó con HTTP 429, cuota agotada. También informó rutas de persistencia de sólo lectura. La investigación y la verificación se hicieron directamente; no se atribuye ningún hallazgo a una ejecución exitosa de agy.
- Las URL que no ofrecieron contenido verificable y no se recuperaron por otra vía figuran como **[no verificada]** al final. No fundamentan conclusiones.

## 1. Principios que producen buen movimiento

### 1.1 Propósito, causalidad y continuidad

Apple recomienda movimiento intencional, feedback breve y coherente con los gestos, posibilidad de cancelación y moderación en interacciones frecuentes. No publica en esa página una receta universal de 200 o 300 ms. NN/G distingue feedback, cambio de estado, metáforas espaciales y señales sobre cómo interactuar; también explica por qué el movimiento irrelevante compite con la atención. [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md), [NN/G: The Role of Animation and Motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/).

**Aplicación propuesta:** escribir antes de implementar: «cuando ocurre X, el objeto Y se mueve de A a B para que la persona entienda Z». Si Z es sólo «que se vea moderno», falta una razón de producto. Algunas razones concretas:

| Necesidad | Movimiento que la explica | Comprobación observable |
| --- | --- | --- |
| Confirmar una acción | El mismo control cambia de presionado a confirmado | Se ve la respuesta antes de esperar al servidor; no promete éxito antes de conocerlo |
| Mantener identidad | La miniatura se transforma en la vista de detalle desde sus coordenadas | Se reconoce el mismo objeto durante la transición y al volver |
| Mostrar estructura | Un panel aparece desde el borde donde puede guardarse | Entrada, cierre y gesto inverso comparten una lógica espacial |
| Mostrar progreso real | El área completada aumenta con bytes o pasos terminados | El avance se corresponde con datos, no con una espera inventada |
| Explicar una transformación | Un filtro modifica las mismas marcas de un gráfico | Se puede seguir qué datos se conservan y cuáles cambian |

La animación debe empezar cerca de la causa y dejar un estado final legible. Una notificación global para cada pequeño cambio desconecta acción y respuesta. Pasquale D'Silva plantea las interfaces transicionales como el diseño del espacio entre estados: especificar sólo pantallas finales deja sin resolver cómo se conectan. Su ejemplo histórico es **Thinglist**, que no debe confundirse con **Things**, de Cultured Code. [Transitional Interfaces, 2013](https://medium.com/@pasql/transitional-interfaces-926eb80d64e3).

### 1.2 Manipulación directa: durante el gesto manda la persona

En un arrastre, la posición debe responder al desplazamiento actual, no arrancar una animación pregrabada al pasar un umbral. Separar tres fases: **agarre**, **seguimiento**, **resolución al soltar**. Mientras hay contacto, una relación cercana a 1:1 transmite control; al soltar, velocidad, distancia, límites y destino determinan la resolución. En los bordes puede haber resistencia creciente, siempre coherente y reversible.

Rauno analiza el momentum, los umbrales de gestos, la reversibilidad y la diferencia entre reaccionar durante el desplazamiento y esperar a que termine. Apple muestra cómo preservar la continuidad entre gestos y movimiento en sus interfaces fluidas. [Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design), [WWDC18: Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/).

**Criterios propuestos para probarlo:**

1. Agarrar el objeto por distintos puntos: no debe saltar para centrar su origen bajo el dedo.
2. Avanzar al 30%, detenerse y volver al 10% sin soltar: el objeto debe seguir ese recorrido parcial.
3. Soltar dos veces desde el mismo lugar con velocidades distintas: si el modelo usa inercia, el resultado debe reflejarlo.
4. Interrumpir la vuelta con otro agarre: continuar desde el estado visible, sin resetear a un fotograma inicial.
5. Probar `pointercancel`, pérdida de captura y cierre por Escape: siempre debe quedar un estado válido.

En web, usar Pointer Events, `setPointerCapture`, coordenadas locales y un `touch-action` adecuado a la superficie. Para un control horizontal dentro de una página vertical, considerar `pan-y`; reservar `none` para superficies que realmente necesitan gestionar ambos ejes. Conservar alternativas de teclado y controles explícitos. [Pointer Events Level 3, recomendación de junio de 2026](https://www.w3.org/TR/pointerevents3/).

### 1.3 Física: preservar posición y velocidad, sin convertir todo en gelatina

Un modelo de resorte amortiguado puede expresarse como:

```text
m · x'' + c · x' + k · (x − objetivo) = 0
ζ = c / (2 · √(k · m))
```

`m` es masa, `k` rigidez y `c` amortiguación. Para el modelo ideal, `ζ < 1` permite oscilación; `ζ = 1` es amortiguación crítica; `ζ > 1` evita oscilaciones con una respuesta más amortiguada. La posición y la velocidad actuales son condiciones iniciales, no se deberían descartar cada vez que cambia el objetivo. Josh Comeau explica los parámetros y por qué los springs sirven para movimiento orgánico; Apple muestra su uso y su comportamiento al retargetear. [Comeau: introducción a spring physics](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/), [WWDC23: Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/).

**Punto de partida propio, no token de Apple ni de Material:** `mass: 1`, `stiffness: 400`, `damping: 40` dan `ζ = 1` bajo esas unidades. `damping: 30` da `ζ = 0.75`, con algo de sobrepaso. Hay que afinarlo con distancia, velocidad de salida y umbral de reposo; no convertir esos números entre motores sin comprobar sus unidades. En particular, el damping normalizado de Material no equivale al coeficiente `c` de una librería JavaScript.

La documentación actual de Motion diferencia springs físicos con `stiffness`, `damping` y `mass` de springs definidos con `duration` y `bounce`: estos últimos no incorporan la velocidad inicial; `visualDuration` tiene otro comportamiento documentado. Para un gesto, verificar la implementación y la versión, no asumir física continua por ver `type: 'spring'`. [Motion: transitions](https://motion.dev/docs/react-transitions).

Un `cubic-bezier` puede aproximar una trayectoria con sobrepaso, y `linear()` permite muestrear una curva más compleja; ambos siguen teniendo una duración preestablecida en una transición CSS. Comeau muestra que una aproximación temporal de spring puede parecer idéntica en reproducción completa y fallar al invertirla a mitad de camino, porque no conserva la inercia del mismo modo. [Springs and Bounces in Native CSS, actualizado en mayo de 2026](https://www.joshwcomeau.com/animation/linear-timing-function/).

**Regla editorial:** no agregar rebote a texto, importes, validaciones ni selección por teclado sólo porque un preset lo permite. El sobrepaso puede ser apropiado para la posición de una ficha; rara vez lo es para el saldo que la persona debe leer.

### 1.4 Tiempos y curvas concretos, con su procedencia

NN/G propone aproximadamente 100 ms para feedback simple y 200–300 ms para cambios importantes como un modal; presenta un rango más amplio según complejidad y distancia. Rauno sugiere hasta 200 ms para interacciones que deben sentirse inmediatas. Emil usa la comparación de dropdowns de 180 y 400 ms y aconseja, como regla práctica para UI, mantenerse generalmente debajo de 300 ms. Son orientaciones contextuales, no leyes que se contradicen por existir transiciones grandes más largas. [NN/G: duración y características](https://www.nngroup.com/articles/animation-duration/), [Rauno: Web Interface Guidelines](https://interfaces.rauno.me/), [Emil: You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations).

**Escala inicial propuesta para una herramienta de uso frecuente:**

| Acción | Duración inicial | Curva / comportamiento | Condición |
| --- | --- | --- | --- |
| Cambiar selección con flechas, escribir, posicionar caret | 0 ms de tween agregado | Respuesta inmediata | No interpolar cada pulsación |
| Feedback de presión o check | 80–120 ms | Salida rápida; escala de presión pequeña si corresponde | Confirmar el input desde el inicio |
| Hover de color de un control | 100–150 ms | Lineal para color o una salida suave | Sólo en dispositivos con hover |
| Menú o popover ocasional | 140–200 ms de entrada; 100–160 de salida | `cubic-bezier(0,0,0.2,1)` al entrar | Origen cerca del disparador; permitir cierre temprano |
| Panel o modal de tamaño medio | 180–280 ms | Ease-out o spring amortiguado | El panel ya recibe interacción durante la transición |
| Cambio de vista con objeto compartido | 220–350 ms | Curva acorde al recorrido o spring | Ajustar al tamaño y distancia; no animar todo el árbol |
| Arrastre | Sin duración prefijada mientras se sostiene | Gesto → posición | Resolver con velocidad al soltar |
| Secado de tinta propuesto | 300–800 ms locales después de cada tramo | Decaimiento del brillo/contraste | El trazo aparece de inmediato; no bloquea escribir |

Estos rangos son una **propuesta de implementación de este informe**, no resultados de un estudio ni valores oficiales de las marcas mencionadas. El tiempo de aparición de un tooltip es además una decisión distinta de la duración de su animación.

Material 1 documentó estas curvas y duraciones históricas: estándar `cubic-bezier(0.4,0,0.2,1)`, desaceleración `(0,0,0.2,1)`, aceleración `(0.4,0,1,1)` y sharp `(0.4,0,0.6,1)`; entradas móviles de 225 ms, salidas de 195 ms y desktop de 150–200 ms. No atribuir esa tabla al Material actual. [Material 1: Duration & easing](https://m1.material.io/motion/duration-easing.html).

**Actualización relevante para diciembre de 2026:** M3 Expressive introdujo el sistema físico en mayo de 2025. Distingue `spatial` de `effects`, velocidades `fast/default/slow` y esquemas `expressive/standard`; los efectos de color/opacidad no deberían sobrepasar sus valores. La página anterior de easing/duration indica que deja de mantenerse, aunque sigue usándose en transiciones y como alternativa para equipos que no migraron. [M3: cómo funciona](https://m3.material.io/styles/motion/overview/how-it-works), [M3: sistema anterior](https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration).

La tabla oficial **de conversión web** propone, entre otros, estos equivalentes temporales. Son aproximaciones para casos sin gestos o interrupciones, no una simulación física completa. [M3: specs y conversión web](https://m3.material.io/styles/motion/overview/specs).

| Conversión M3 | Curva Bézier | Duración |
| --- | --- | --- |
| Expressive fast spatial | `(0.42,1.67,0.21,0.90)` | 350 ms |
| Expressive default spatial | `(0.38,1.21,0.22,1.00)` | 500 ms |
| Standard fast spatial | `(0.27,1.06,0.18,1.00)` | 350 ms |
| Fast effects, ambos esquemas | `(0.31,0.94,0.34,1.00)` | 150 ms |
| Default effects, ambos esquemas | `(0.34,0.80,0.34,1.00)` | 200 ms |

**Cómo elegir:** ease-out para una entrada que debe responder pronto y asentarse; aceleración al salir si el objeto abandona la escena; ease-in-out para un desplazamiento con inicio y fin dentro de ella. Movimiento lineal puede ser correcto en un indicador de tiempo o rotación continua. No confundir la palabra `ease-out` de CSS con la curva que una guía llama «deceleration»: comparar los puntos reales.

### 1.5 Los doce principios de Disney, adaptados con criterio

La lista proviene de Thomas y Johnston y está publicada en [Principles of Physical Animation](https://frankandollie.com/PhysicalAnimation.html). Las aplicaciones a UI de esta tabla son **adaptaciones propuestas**, no instrucciones originales de Disney para software. Los nombres se traducen y condensan; no se reproduce el desarrollo del libro.

| Principio | Adaptación a UI propuesta | Límite que evita el efecto gratuito |
| --- | --- | --- |
| Compresión y estiramiento | Un control cede apenas bajo presión; una ficha transmite peso | No deformar la tipografía ni comprimir todas las tarjetas |
| Anticipación | Mostrar el hueco de destino antes de soltar un elemento | No agregar un amague que demore una acción rutinaria |
| Puesta en escena | Mover primero el objeto que explica el cambio | No mantener diez focos animados compitiendo |
| Acción continua / pose a pose | Resolver un gesto desde su estado actual; planear estados y trayectorias para transiciones discretas | No son nombres alternativos de JS y CSS ni una equivalencia exacta |
| Continuación y acción superpuesta | La sombra o una pieza secundaria se asienta después de la masa principal | Desfase pequeño y ligado al mismo objeto |
| Entradas y salidas suaves | Regular aceleración y frenado según el recorrido | No imponer ease-in-out a un seguimiento del dedo |
| Arcos | Trayectoria curva cuando la geometría del objeto lo justifica | Una fila de tabla puede desplazarse recto |
| Acción secundaria | El indicador de destino confirma la llegada del objeto | No sumar confeti, badge y toast para una sola acción |
| Timing | Ajustar velocidad a tamaño, distancia y frecuencia | Un token global no reemplaza probar la interacción |
| Exageración | Hacer perceptible una respuesta pequeña cuando hace falta | Reducir amplitud en herramientas de uso frecuente |
| Dibujo sólido | Mantener volumen, perspectiva, pivote y oclusión coherentes | Una hoja que gira no debe atravesar su lomo |
| Atractivo | Dar carácter mediante reglas consistentes del producto | No equivale a agregar adornos ni sonrisas a cualquier objeto |

### 1.6 Stagger: organizar un grupo sin cobrar una espera por cada elemento

**Propuesta:** usar pequeños desfases de 20–40 ms para un grupo que se presenta como unidad y limitar el retraso total agregado a unos 120–160 ms. En diez elementos, reducir el paso o animar sólo un subconjunto representativo: con 50 ms por elemento, el décimo empieza 450 ms tarde. No retrasar por índice la navegación con teclado ni repetir la entrada de toda una lista por insertar una fila.

El orden debe responder a lectura, origen o propagación, no a una cascada automática que ignora jerarquía. Material distingue la personalización contenida para productividad de una coreografía más expresiva para productos lúdicos; eso permite usar stagger con intención sin convertirlo en obligación. [Material 2: Customization](https://m2.material.io/design/motion/customization.html).

### 1.7 Rendimiento: el movimiento también es latencia

Preferir `transform` y `opacity` para traslación, escala y aparición cuando representan bien la acción: pueden evitar layout/paint por frame y ejecutarse en composición. Animar `width`, `height`, `top`, márgenes o grandes filtros puede exigir trabajo adicional. No es una prohibición absoluta: un acordeón puede necesitar redistribuir layout; se mide su costo y se acota. `will-change` permanente en cientos de nodos puede empeorar memoria y composición. [web.dev: High-performance CSS animations](https://web.dev/articles/animations-guide).

**Presupuesto propuesto:** a 60 Hz hay 16.67 ms entre frames; a 120 Hz, 8.33 ms. Ese tiempo incluye más trabajo que la animación. Una media de 60 fps puede ocultar tirones: revisar la distribución de intervalos y los peores frames. Evitar lecturas de geometría intercaladas con escrituras por elemento, trabajo de React por cada punto del gesto y mediciones de layout de todo el árbol.

No generalizar que «CSS siempre corre en GPU» o «Framer Motion siempre corre en main thread»: depende de propiedad, motor y versión. Tampoco `transform` garantiza fluidez con enormes capas, contenido rasterizado costoso o memoria escasa. La guía de Emil aporta el criterio de rendimiento e interrupción, pero sus comparaciones históricas entre motores deben releerse a la luz de las implementaciones actuales. [Great Animations](https://emilkowal.ski/ui/great-animations). Confirmar composición y frames en herramientas del navegador. [Chrome: Rendering performance](https://developer.chrome.com/docs/devtools/rendering/performance).

### 1.8 Accesibilidad y movimiento reducido

La preferencia `prefers-reduced-motion: reduce` pide reducir movimiento, no dejar la interfaz vacía ni borrar el feedback. Val Head muestra un caso en el que grandes giros y desplazamientos se sustituyen por fades mientras se conservan señales pequeñas. [Reduced Motion “In The Wild”](https://valhead.com/2020/05/09/reduced-motion-in-the-wild/).

**Política propuesta:** apagar parallax, zoom amplio, cámara oscilante, partículas decorativas y loops; mostrar el estado final inmediatamente o con un fade breve cuando sea adecuado; mantener mensajes de estado y controles. Escuchar cambios de la preferencia durante la sesión, incluyendo el código JS, canvas y video. No asumir que una media query modifica un motor de animación que escribe estilos en cada frame.

```css
/* Estado base completo: el contenido no depende de que arranque una animación. */
.panel { opacity: 1; transform: none; }
@media (prefers-reduced-motion: no-preference) {
  .panel[data-entering] {
    animation: panel-enter 180ms cubic-bezier(0, 0, 0.2, 1) both;
  }
}
@keyframes panel-enter {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .decorative-loop { animation: none; }
}
```

En Motion, `MotionConfig reducedMotion='user'` deshabilita transform y layout animados, conservando otras propiedades; `useReducedMotion` permite adaptar casos particulares. Eso no cubre automáticamente animaciones CSS independientes, shaders ni videos. [Motion: accessibility](https://motion.dev/docs/react-accessibility). Tailwind ofrece `motion-safe:` y `motion-reduce:`. [Tailwind: transition-property](https://tailwindcss.com/docs/transition-property).

WCAG 2.2 **2.3.3, nivel AAA**, pide poder deshabilitar movimiento disparado por interacción salvo que sea esencial. **2.2.2, nivel A**, establece condiciones para pausar/detener/ocultar movimiento automático de más de cinco segundos en paralelo con otro contenido, y reglas propias para actualizaciones automáticas. No convertir esto en «toda animación requiere botón de pausa» ni asumir que reduced-motion por sí solo satisface todos los casos. [W3C: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [W3C: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

Evitar el parche universal `* { animation-duration: .01ms !important }` como única estrategia: puede alterar código que usa eventos de fin y deja sin resolver contenido oculto, demoras o loops JS. Probar el resultado final completo, el foco, el teclado y los nombres accesibles.

## 2. Catálogo de motion slop detectable en código

**Naturaleza de este catálogo:** hipótesis de revisión propias, basadas en los principios anteriores. Las bibliotecas documentan capacidades; sus autores no afirman que usarlas delate IA. La sospecha aumenta por **repetición entre objetos distintos, falta de causa, costo para la tarea y ausencia de adaptación**, no por el nombre del paquete.

Las expresiones se escriben como regex de JavaScript salvo indicación. Buscar en código de producto, excluir dependencias, código generado, documentación, snapshots y demos. Resolver variantes, wrappers, tokens y estilos calculados antes de contar. Una única entrada en un componente reutilizable puede afectar cien instancias; cien coincidencias en un bundle pueden provenir de un único estilo que nadie usa.

### M01. Fade-in-up en todas las secciones al hacer scroll

- **Detectar:** `data-aos='fade-up'`; `AOS.init`; `.reveal`, `.fade-in-up`; `IntersectionObserver` que agrega `.visible`; `initial={{ opacity: 0, y: 20 }}` junto con `whileInView={{ opacity: 1, y: 0 }}`. Regex candidatas: `/data-aos\s*=/`, `/whileInView\s*=/`, `/opacity\s*:\s*0\b/`, `/\by\s*:\s*(?:16|20|24|30|40)\b/`. Deben coincidir en el mismo nodo/variante, no en cualquier parte del archivo.
- **Por qué se siente genérico:** encabezado, precio, foto y formulario esperan la misma entrada sin relación con su función; el lector llega antes que el contenido. Repetirlo al subir y bajar empeora la espera.
- **Falso positivo:** una historia visual que revela etapas o la primera incorporación de un elemento a una lista.
- **En su lugar:** contenido ya visible; animar sólo el cambio que necesita explicación; si existe un reveal editorial, acotarlo, ejecutarlo una vez y garantizar visibilidad sin JS y con movimiento reducido. `viewport={{ once: true }}` reduce repetición pero no justifica por sí solo la entrada. [AOS oficial](https://github.com/michalsnik/aos), [NN/G: Scroll Fading 101](https://www.nngroup.com/articles/scroll-fading-101/).

### M02. GSAP ScrollTrigger como coreografía universal

- **Detectar:** `gsap.utils.toArray('section')`, `gsap.from`, `ScrollTrigger.batch`, `scrollTrigger`, `stagger`, `y: 40`, `autoAlpha: 0`; regex `/ScrollTrigger|scrollTrigger\s*:/`. Inspeccionar el conjunto de destinos y su configuración normalizada.
- **Por qué delata plantilla:** todas las secciones comparten desplazamiento, easing y umbral, independientemente de contenido, tamaño o intención.
- **Falso positivo:** una explicación controlada por scroll de un mecanismo o una visualización de datos con etapas.
- **En su lugar:** una secuencia ligada a conceptos reales y con alternativa estática; reservar ScrollTrigger para ese objeto. `scrub` no convierte cualquier movimiento en manipulación útil. [GSAP: ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

### M03. Packs de entradas animate.css aplicados indiscriminadamente

- **Detectar:** `/animate__(?:animated|fadeInUp|bounceIn|zoomIn|delay-\ds|infinite)/`, imports de `animate.css`, clases antiguas `animated fadeInUp`.
- **Por qué delata:** presets de gran amplitud y cronología intercambiable sustituyen decisiones sobre origen, continuidad y frecuencia.
- **Falso positivo:** una clase de esa librería usada de forma puntual para un estado o una presentación.
- **En su lugar:** definir un token de movimiento y una transición pequeña específica. **No marcar ausencia de reduced-motion sólo por detectar animate.css:** la biblioteca ya contempla esa preferencia; comprobar overrides y comportamiento efectivo. [Animate.css: documentación](https://animate.style/).

### M04. Hover con escala o elevación en tarjetas que no actúan

- **Detectar:** `/hover:(?:scale-|[-]?translate-y-)/`, `group-hover:scale-105`, `whileHover={{ scale: 1.05 }}`, `:hover { transform: scale(...) }`. Cruzar con rol, `<a>`, `<button>`, listeners, destinos y acciones reales del nodo y sus descendientes.
- **Por qué delata:** promete que la tarjeta es manipulable/clicable y luego no responde; un mismo efecto tapa diferencias entre contenido informativo y controles.
- **Falso positivo:** producto que abre detalle, miniatura que amplía o superficie arrastrable con una respuesta vinculada a esa acción.
- **En su lugar:** mantener quieta la tarjeta informativa; para una tarjeta interactiva, foco visible y feedback acotado al target real. Evitar que el target se aleje del puntero. Si contiene un único botón, no insinuar que todo el contenedor actúa.

### M05. `transition-all` como solución global

- **Detectar:** `/\btransition-all\b/`, `/transition(?:-property)?\s*:\s*all\b/`, selectores `*` con transiciones. Expandir variables y shorthand.
- **Por qué delata:** cualquier cambio futuro de tamaño, posición, color o tema queda interpolado; aparecen movimientos incidentales que nadie diseñó.
- **Falso positivo:** un componente muy acotado cuya lista de propiedades cambiantes se conoce y se prueba.
- **En su lugar:** nombrar `transform`, `opacity`, `background-color`, etc., y darles tiempos apropiados. No penalizar únicamente la cadena: demostrar una transición inesperada o una aplicación excesivamente amplia. [Tailwind: transition-property](https://tailwindcss.com/docs/transition-property).

### M06. Una duración y una curva para absolutamente todo

- **Detectar:** `/\bduration-300\b/`, `/\b300ms\b/`, `/duration\s*:\s*0\.3\b/`, `transition: all .3s ease`, configuraciones globales de Motion; agrupar por rol y comparar diversidad de tiempos/curvas. Buscar `ease` sólo en declaraciones de easing, no como palabra arbitraria.
- **Por qué delata:** un hover pequeño, un modal y una salida tienen el mismo ritmo; la uniformidad ignora distancia, dirección y frecuencia.
- **Falso positivo:** tokens consistentes para varios controles de la misma familia. **300 ms no es incorrecto por sí mismo.**
- **En su lugar:** usar una escala corta con propósito y excepciones justificadas. Corregir la premisa de «defaults»: CSS tiene duración inicial `0s` y curva `ease`, equivalente a `cubic-bezier(0.25,0.1,0.25,1)`; Tailwind documenta 150 ms con `(0.4,0,0.2,1)`; Motion decide el tipo dinámicamente y documenta 0.3 s para tween simple, 0.8 s con varios keyframes. Comprobar CSS compilado y versión. [CSS Transitions](https://www.w3.org/TR/css-transitions-1/), [CSS Easing](https://www.w3.org/TR/css-easing-1/), [Tailwind](https://tailwindcss.com/docs/transition-property), [Motion](https://motion.dev/docs/react-transitions).

### M07. `animate-bounce`, `pulse`, `ping` decorativos

- **Detectar:** `/\banimate-(?:bounce|pulse|ping)\b/`, variantes `motion-safe:animate-*`, keyframes de escalado/fade repetidos sobre iconos, flechas y puntos de estado.
- **Por qué delata:** un CTA saltando o un punto «online» palpitando sin cambio real solicita atención permanente; vuelve equivalentes una emergencia y una decoración.
- **Falso positivo:** skeleton durante una carga real, latido de un dispositivo monitorizado o indicador de acción temporal.
- **En su lugar:** estado estático con texto y color; movimiento finito al cambiar ese estado. Tailwind documenta bounce/ping de 1 s y pulse de 2 s, repetidos: son duraciones de utilidades, no duraciones recomendadas para UI en general. [Tailwind: animation](https://tailwindcss.com/docs/animation).

### M08. Loops infinitos sin trabajo real que representar

- **Detectar:** `/animation-iteration-count\s*:\s*infinite/`, `/\binfinite\b/` dentro de `animation`, `/repeat\s*:\s*(?:Infinity|-1)/`, `requestAnimationFrame` recursivo sin condición, `setInterval` activo fuera de pantalla.
- **Por qué delata:** se mueve aunque nada cambie; continúa consumiendo recursos y atención al leer otra parte.
- **Falso positivo:** spinner mientras hay una operación pendiente, simulación en marcha, reloj o visualización en tiempo real.
- **En su lugar:** terminar al completarse la causa, pausar fuera de viewport y al ocultar la pestaña cuando corresponda; ofrecer control para contenido automático persistente según su caso. Un loader sólo se justifica mientras hay trabajo pendiente.

### M09. Shimmer permanente o sobre contenido ya cargado

- **Detectar:** `/shimmer|skeleton|loading-sheen/i`, keyframes que desplazan `background-position`, pseudo-elemento con gradiente y `translateX`, opacidad pulsante en bloques de datos. Verificar estado `loading` y fin de red.
- **Por qué delata:** simula trabajo interminable o pasa una luz sobre contenido completo sin transmitir nada.
- **Falso positivo:** skeleton de dimensiones estables para una espera real e incierta.
- **En su lugar:** reservar el espacio, usar placeholder quieto en reduced-motion y reemplazarlo por contenido al llegar los datos; no obligar a esperar un mínimo para exhibir el efecto. El nombre `.skeleton` no demuestra que haya brillo ni que haya defecto.

### M10. Gradientes, auroras y blobs animados como ambiente universal

- **Detectar:** `animate-gradient`, `aurora`, `blob`, `background-size: 200% 200%`, keyframes de `background-position`, `filter: blur(...)` con posiciones oscilantes, `hue-rotate`. Regex `/aurora|animate-gradient|hue-rotate|blob/i`, seguida de revisión de su uso.
- **Por qué delata:** aporta una identidad prestada que no nace del objeto o los datos; compite con texto y aumenta pintura o composición.
- **Falso positivo:** herramienta de color, visualización climática o una superficie de marca central cuyo movimiento se diseñó y se controla.
- **En su lugar:** fondo estático; si el color cambia, que indique un estado o una variable. No concluir que Stripe o una biblioteca justifican cualquier gradiente.

### M11. Typewriter o texto que se borra y reescribe solo

- **Detectar:** `Typed.js`, `react-type-animation`, `Typewriter`, `steps(...)` junto con ancho animado y `border-right`; `setInterval` + `slice(0, index)`. Regex `/typewriter|Typed\b|react-type-animation|typing/i`.
- **Por qué delata:** oculta la propuesta mientras la «escribe», genera cambios de ancho y repite una demostración sin información nueva.
- **Falso positivo:** datos realmente transmitidos en streaming, terminal educativo o juego narrativo con control para avanzar.
- **En su lugar:** mostrar el texto completo, estabilizar el área y dar opción de saltar. En streaming, agrupar actualizaciones para tecnologías de asistencia; un titular no necesita vivir en `aria-live` por el efecto.

### M12. Parallax sin relación con una escena o una tarea

- **Detectar:** `useScroll` + `useTransform`, `scrollYProgress`, `background-attachment: fixed`, `data-speed`, ScrollTrigger con `scrub`; regex `/parallax|scrollYProgress|background-attachment\s*:\s*fixed/`.
- **Por qué delata:** profundidad arbitraria entre texto e imágenes; el desplazamiento natural deja de coincidir con la lectura y puede generar malestar.
- **Falso positivo:** una escena ilustrada o mapa cuya profundidad es información, con alternativa estática.
- **En su lugar:** scroll nativo; sólo las capas necesarias para explicar profundidad y con opción reducida. La vinculación al scroll no vuelve esencial a la animación. [W3C: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

### M13. Contadores que suben desde cero en cada visita

- **Detectar:** `CountUp`, `react-countup`, `react-count-to`, `useSpring` sobre un número con inicio cero y trigger de viewport; regex `/CountUp|countup|react-count-to/`; verificar el historial de valores pintados.
- **Por qué delata:** durante varios frames muestra cifras que nunca fueron datos; demora leer precios, saldo o resultados y transforma estadísticas de marketing en ceremonia.
- **Falso positivo:** cronómetro, puntaje que efectivamente aumenta, datos recibidos progresivamente o transición entre dos valores reales para comparar un cambio.
- **En su lugar:** valor final inmediato, cifras tabulares y ancho estable; si cambia un dato real, indicar su delta sin inventar una historia desde cero. En finanzas, no usar overshoot del importe.

### M14. Cursor custom con retardo y estela

- **Detectar:** `cursor: none`, `/cursor\s*:\s*none/`, elemento fijo con `pointer-events: none` que sigue `pointermove`/`mousemove`, `useSpring` o `lerp` en sus coordenadas; `CustomCursor`, `CursorTrail`.
- **Por qué delata:** reemplaza una herramienta de precisión por un objeto con latencia; puede ocultar estados textuales y de redimensionado.
- **Falso positivo:** editor de dibujo que muestra tamaño y dureza del pincel, lupa o zona de juego con controles propios.
- **En su lugar:** cursor nativo y preview funcional sólo dentro de la superficie pertinente; no depender de su decoración para explicar una acción. Probar mouse, teclado, touch y zoom.

### M15. Magnetic buttons que se escapan o persiguen el puntero

- **Detectar:** `/magnetic|magnetStrength/i`, `onMouseMove`/`pointermove` + distancia al centro + `translate` de un botón; GSAP `quickTo` o spring sobre coordenadas de un CTA.
- **Por qué delata:** el objetivo se mueve cuando la persona intenta adquirirlo; añade una firma de portfolio a una acción que requería precisión.
- **Falso positivo:** juego de puntería, demostración interactiva explícita o detalle muy contenido con hitbox fijo y amplio.
- **En su lugar:** target estable y feedback de color/presión; si se desplaza un icono interno, conservar área y semántica del botón. Verificar selección, menús y uso con reducción de movimiento.

### M16. Partículas de fondo y confeti sin evento

- **Detectar:** `tsParticles`, `particles.js`, `react-tsparticles`, `canvas-confetti`, bucle de canvas/WebGL con emisores; regex `/tsparticles|particles\.js|canvas-confetti/i`.
- **Por qué delata:** actividad visual sin fuente; el mismo espacio estrellado serviría para cualquier negocio.
- **Falso positivo:** simulación física, juego, visualización de partículas o celebración rara y explícitamente elegida.
- **En su lugar:** quietud en contenido utilitario; si hay una celebración, un emisor finito nacido del evento y deshabilitado en reduced-motion. Canvas puede animarse sin aparecer en CDP Animation: comprobar los frames.

### M17. Glow animado y bordes luminosos que nunca paran

- **Detectar:** `/glow|beam|shining|border-beam|spotlight/i`, `box-shadow` o `filter: drop-shadow` animados, gradiente cónico giratorio bajo una máscara de borde; `@property --angle` con keyframes.
- **Por qué delata:** todos los controles compiten por ser «el importante»; el brillo no distingue interacción, foco, error ni éxito.
- **Falso positivo:** foco accesible, alerta activa con justificación o herramienta que edita luz.
- **En su lugar:** borde/foco estático legible y señal temporal sólo al cambiar el estado. No eliminar un focus ring porque coincida con la palabra `glow`.

### M18. Intro que retrasa contenido ya disponible

- **Detectar:** `opacity: 0` inicial en el hero o `body`, overlays de preloader, `setTimeout` que revela contenido, `animation-delay`, `delay: 1`, `when: 'beforeChildren'`, loader que termina por reloj y no por recursos; regex `/preloader|introComplete|loadingComplete|animation-delay/` como candidatos.
- **Por qué delata:** cobra una espera sin dependencia real; en una captura temprana parece que no existe contenido, aunque el DOM ya esté listo.
- **Falso positivo:** recursos indispensables de un juego o visualización que realmente no está preparada, con estado y progreso honestos.
- **En su lugar:** HTML útil desde el inicio, shell estable y carga progresiva; limitar la animación a una pieza secundaria. Medir momento de primer contenido legible y momento de primera acción utilizable, además de LCP.

### M19. Ausencia de adaptación a reduced-motion

- **Detectar:** existen movimientos amplios/loops pero no aparecen `prefers-reduced-motion`, `motion-reduce:`, `motion-safe:`, `useReducedMotion`, `reducedMotion`, `gsap.matchMedia` ni una política equivalente. **Es una consulta negativa sobre la cobertura del proyecto**, no una regex local suficiente. Comparar una ejecución normal con otra en `reduce`.
- **Por qué delata falta de oficio:** sólo se diseñó el camino vistoso; preferencias del sistema y otros usuarios no tienen tratamiento.
- **Falso positivo:** no hay movimiento relevante; un proveedor o componente base ya aplica la preferencia; el código explícito está fuera del archivo analizado.
- **En su lugar:** política central más excepciones por componente, detener JS/canvas/video y comprobar que todo sigue visible y operable. Ausencia del literal no demuestra incumplimiento; presencia del literal no demuestra cobertura.

### M20. Stagger de cada letra, tarjeta y sección

- **Detectar:** `staggerChildren`, `delayChildren`, `stagger(...)`, `/delay\s*:\s*(?:i|index)\s*\*/`, `--i` multiplicado en `animation-delay`; texto dividido en muchos spans animados.
- **Por qué delata:** el usuario paga una espera proporcional al contenido; el ritmo es idéntico para todo y puede romper selección, lectura o árbol accesible.
- **Falso positivo:** una agrupación pequeña cuyo orden revela una relación real.
- **En su lugar:** ordenar por jerarquía, limitar el retraso total y conservar texto completo y seleccionable. Usar instantaneidad para actualizaciones repetidas y navegación por teclado.

### M21. Springs con rebote en cada componente

- **Detectar:** `type: 'spring'` global, `bounce` alto, coeficiente de damping bajo frente a rigidez/masa, keyframes `[0, 1.2, 0.9, 1]`, escalas iniciales cercanas a cero.
- **Por qué delata:** menús, precios, formularios y tarjetas se comportan como el mismo juguete elástico; el sobrepaso no expresa sus restricciones.
- **Falso positivo:** juego táctil o un objeto de interacción que necesita energía y continuidad de velocidad.
- **En su lugar:** spring amortiguado para posiciones que lo necesitan, tween simple para color/opacidad y cero tween para datos de lectura inmediata. Verificar el movimiento resultante, no inferirlo de un parámetro aislado.

### M22. Animación de layout que deforma texto o produce saltos

- **Detectar:** `transition: height/width/top/left`, `layout`/`layoutId` sobre grandes árboles, `max-height: 9999px`, zoom de `scale(0)` a `scale(1)`, medición `getBoundingClientRect` dentro de loops con escrituras.
- **Por qué delata:** letras estiradas, radios y bordes incoherentes, imágenes reescaladas o reflow visible distraen de la identidad del objeto.
- **Falso positivo:** acordeón que debe mover el contenido siguiente; FLIP o shared layout cuidadosamente delimitados.
- **En su lugar:** medir geometría cuando cambia el estado, separar capa de contenido y superficie transformada, mantener tamaños finales y comprobar pintura/layout. FLIP es una técnica, no una garantía automática de calidad.

### M23. Scroll hijacking y escenas fijadas que impiden avanzar

- **Detectar:** `preventDefault` en `wheel`/`touchmove`, `overflow: hidden` global, Lenis/LocomotiveScroll junto con secciones `pin`, cientos de `vh` para un paso; regex `/LocomotiveScroll|\bLenis\b|pin\s*:\s*true/` más listeners efectivos.
- **Por qué delata:** la página obliga a atravesar una demostración para llegar a contenido; el desplazamiento y la posición ya no se sienten propios.
- **Falso positivo:** lienzo navegable, mapa, timeline de edición o escena educativa con controles y salida claros. La librería por sí sola no demuestra hijacking.
- **En su lugar:** scroll nativo, navegación directa, secuencias opcionales y modo estático; respetar PageDown, Home/End, anclas, foco y reducción de movimiento.

### M24. Animaciones que se reinician y bloquean input

- **Detectar:** `isAnimating` que deshabilita controles, `pointer-events: none` durante todo un tween, `setTimeout(duration)` para habilitar, `onAnimationComplete` como única salida, `key={state}` que remonta y reproduce la entrada.
- **Por qué delata:** doble click, Escape o cambio de dirección no se aceptan; el objeto vuelve a su origen al retargetear o entra en una cola de animaciones.
- **Falso positivo:** bloqueo de un envío para impedir duplicaciones reales; no debe confundirse la consistencia transaccional con un candado visual.
- **En su lugar:** estado de dominio independiente del estado de animación; cancelar/retargetear desde la posición visible y preservar velocidad cuando corresponda. Resolver error y cancelación sin depender de que se emita un único evento final.

### 2.1 Cómo convertir el catálogo en un detector útil

**Pipeline propuesto para tells, sin implementarlo en este trabajo:**

1. **Búsqueda barata:** localizar librerías, clases y sintaxis; emitir evidencia con archivo, rango y nodo, sin diagnóstico definitivo.
2. **Normalización:** AST de JS/TSX y CSS; resolver `variants`, tokens, shorthand y unidades. No comparar `0.3` segundos con `300` milisegundos como valores distintos. Separar `ease` de `easeOut`, y comprobar el tipo de transición.
3. **Contexto semántico:** clasificar trigger, destino, rol, clicabilidad, estado loading, frecuencia y elemento visible. La semántica HTML no basta para encontrar todas las acciones.
4. **Repetición:** agrupar recetas equivalentes por objetos independientes. Un patrón repetido diez veces en una lista homogénea tiene una explicación distinta de diez secciones heterogéneas.
5. **Ejecución:** reproducir escenarios para saber si hay retraso, loops, movimiento de targets, bloqueos o falta de adaptación. No declarar diez animaciones «simultáneas» porque diez existen en el código.
6. **Severidad por daño observado:** alto si esconde contenido, impide input o provoca movimiento amplio sin alternativa; medio si se repite sin función; informativo si sólo existe una utilidad o paquete.

**Heurísticas iniciales propias, pendientes de calibrar con corpus:** revisar si ≥4 secciones independientes comparten el mismo reveal y cubren ≥50% de las secciones editoriales; si hay ≥3 fuentes decorativas simultáneas durante más de 5 s; o si un target utilitario se desplaza por hover. Son umbrales operativos para priorizar revisión, **no estadísticas sobre IA ni estándares de accesibilidad**.

No sumar M01+M02+M03 como tres defectos si describen la misma entrada; no sumar ausencia de reduced-motion por cada frame; agrupar por causa. Un score de repetición o saliencia nunca debería publicarse como «probabilidad de haber sido generado por IA» sin entrenamiento y validación adecuados.

```bash
# Primera pasada: candidatos, sin juzgar bibliotecas enteras.
rg -n -g '*.{html,css,scss,js,jsx,ts,tsx}' \
  -g '!node_modules/**' -g '!dist/**' -g '!build/**' \
  'data-aos|whileInView|ScrollTrigger|animate__(fadeInUp|bounceIn)|hover:scale-|transition-all|animate-(bounce|pulse|ping)|repeat:.*Infinity|cursor: *none' .
rg -n -g '*.{css,js,jsx,ts,tsx}' -g '!node_modules/**' \
  'prefers-reduced-motion|motion-(safe|reduce):|useReducedMotion|reducedMotion|matchMedia' .
```

La segunda búsqueda sólo informa dónde revisar cobertura. Un resultado vacío requiere inspeccionar configuración, componentes y salida efectiva antes de reportar un problema.

## 3. Verificar movimiento automáticamente y dar evidencia a un juez

### 3.1 Lo que una captura estática no puede demostrar

Una screenshot final no distingue una transición excelente de una entrada que mantuvo todo invisible durante dos segundos. Tampoco demuestra velocidad, continuidad, respuesta a una inversión del gesto ni capacidad de interrupción. Para cada hallazgo guardar **secuencia visual + acciones con timestamps + metadatos de animación + métricas**. Un juez visual debe poder reproducir la secuencia, detenerla y comparar estados intermedios.

En este repositorio, `lib/shot.mjs` inyecta estilos que deshabilitan animaciones/transiciones antes de su screenshot. Es útil para inspección estática, pero **ese camino no sirve como evidencia del movimiento original**. Esta es una observación local del código consultado; no se modificó ese módulo para este informe. El probe de movimiento debe tener una ejecución propia que no congele estilos.

### 3.2 Escenarios reproducibles

**Protocolo propuesto:** fijar versión y flags de Chromium, sistema, viewport, DPR, frecuencia de pantalla cuando exista, estado de datos, fuentes, tema, caché, red y CPU. Registrar si la GPU es real, virtualizada o software. Conservar un run de carga inicial sin esperar a que desaparezca su entrada; hacer otro run de interacciones después de que fuentes y datos estén listos.

| Escenario | Acción | Evidencia necesaria |
| --- | --- | --- |
| Entrada | Empezar a capturar antes de navegar; observar 0–2 s | Primer contenido legible, primera acción utilizable, overlays y elementos que aparecen tarde |
| Scroll | Descender por tramos de 0.6–0.8 viewport; pausar; volver | Repetición de reveals, reapariciones, contenido invisible, scroll natural |
| Hover/foco | Entrar/salir por distintos bordes; navegar con Tab | Cambio de target, respuesta accesible, diferencias entre hover y foco |
| Interrupción | Abrir y cerrar a 50/100/150 ms; volver a abrir | Saltos, bloqueos, reinicio, estado final y foco |
| Gestos | Avanzar, frenar, invertir sin soltar; soltar lento/rápido | Posición bajo el punto de agarre, velocidad, resistencia y snap |
| Repetición | Repetir una acción 10–20 veces, incluyendo teclado | Colas, demoras acumuladas, animaciones que pierden sentido por frecuencia |
| Carga real | Resolver/error/cancelar con latencias controladas | Skeleton que termina, loader honesto, rollback comprensible |
| Movimiento reducido | Repetir en contexto limpio con `reduce` y cambiar preferencia en vivo | Estado completo, desaparición de movimientos problemáticos, JS/canvas/video detenidos |
| Rendimiento | Repetir el mismo recorrido sin captura visual, 3 veces | Costos de layout/paint, long tasks, LoAF, distribución temporal y variabilidad |

No usar `networkidle` como condición universal: un producto con streaming o polling puede no alcanzarla. Elegir un readiness propio para los runs de interacción. Para arrastre táctil, emular touch con `Emulation.setTouchEmulationEnabled`/`Input.dispatchTouchEvent`, registrar `touchStart/touchMove/touchEnd` y probar también `touchCancel`; mouse no equivale a validar touch, presión ni háptica.

### 3.3 Capturar con CDP Screencast

Suscribirse a `Page.screencastFrame`, habilitar Page y arrancar `Page.startScreencast` con `everyNthFrame: 1`. Cada evento incluye imagen comprimida, metadata y un `sessionId` que debe responderse con `Page.screencastFrameAck`. **Ese ID corresponde al frame, no a la sesión de transporte CDP.** Guardar timestamps y offsets de scroll, y hacer ACK sin esperar a un procesamiento de imagen costoso. [CDP: Page](https://chromedevtools.github.io/devtools-protocol/tot/Page/).

No hay un parámetro `fps: 60` en ese método. Pedir cada frame no garantiza recibir 60 imágenes por segundo: se pueden omitir frames, y una pantalla quieta puede generar pocos. **El número de imágenes recibidas o su intervalo no es una medición fiable de frames perdidos del producto.** No desactivar GPU por costumbre si se quiere estudiar composición; documentar cualquier flag especial.

Para playback, usar diferencias entre timestamps de captura. Codificar todas las imágenes como un video de 60 fps cambia la velocidad si el screencast tuvo cadencia variable. Mejor entregar un visor temporal como el de abajo o generar video de timestamps variables conservando las duraciones. Una tira con frames a 0/50/100/150/250/400/800 ms complementa el video y ayuda a inspeccionar una transición breve.

### 3.4 Animation domain y Web Animations: alcances diferentes

Habilitar `Animation.enable` **antes** del trigger; escuchar `animationStarted`, `animationUpdated` y `animationCanceled`. Los eventos pueden exponer tipo, target `backendNodeId`, duración de iteración, delay, easing y keyframes. La duración de un scroll timeline puede representar porcentaje en vez de ms; no clasificarla como un tween temporal. No existe un método CDP `Animation.getAnimations` que liste todo. [CDP: Animation](https://chromedevtools.github.io/devtools-protocol/tot/Animation/), [esquema oficial](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json).

Una tabla de IDs iniciados menos cancelados **no demuestra actividad actual**: una animación puede terminar sin un evento de finalización de ese dominio. Usar muestras de `document.getAnimations()` y su `playState`, `effect.getTiming()`, `getComputedTiming()` y `getKeyframes()`. Una animación en `finished` con `fill` no es un loop activo; `running` tampoco implica visibilidad. El easing del efecto puede ser `linear` mientras los segmentos de keyframes tienen sus propias curvas: guardar ambos niveles. [Web Animations: especificación](https://www.w3.org/TR/web-animations-1/), [MDN: getAnimations](https://developer.mozilla.org/en-US/docs/Web/API/Document/getAnimations), [MDN: getComputedTiming](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEffect/getComputedTiming).

Limitaciones decisivas:

- Springs o tweens que escriben estilos por `requestAnimationFrame`, GSAP en JS, canvas, WebGL, video y ciertas animaciones SVG no quedan necesariamente descritos por ese inventario. Un inventario vacío no demuestra una página quieta.
- Una animación de 80 ms puede existir entera entre muestras de 100 ms; complementar el muestreo con eventos y frames.
- La duración declarada no equivale a tiempo hasta reposo, espera de red, retraso antes de aplicar una clase ni latencia de input.
- `Infinity` se pierde como `null` al serializar con JSON sin tratamiento especial; el ejemplo la convierte a string en los datos de la página. CDP puede omitir `iterations` cuando es infinito; no asumir «una iteración» por ausencia del campo.
- Enumerar iframes y targets de otros procesos si se necesita cobertura completa. El ejemplo muestrea el documento principal, no promete auditar todo un árbol de OOPIFs ni contenido nativo del sistema.

### 3.5 Métricas que complementan la secuencia

**Layout shift y CLS.** Instalar un `PerformanceObserver` temprano para `layout-shift`. Guardar valor, tiempo, nodos afectados y `hadRecentInput`; informar todos los shifts, y calcular CLS excluyendo entradas con input reciente y usando el máximo de ventanas de sesión: menos de 1 s entre shifts y menos de 5 s de extensión. No llamar CLS a la suma de todos los cambios de layout. Como referencia, web.dev usa ≤0.1 para buena estabilidad en condiciones de medición de Core Web Vitals. El valor de un recorrido de laboratorio no equivale al percentil de usuarios reales. [web.dev: CLS](https://web.dev/articles/cls).

**Lo que CLS no ve:** un objeto desplazado con transform puede molestar y mantener CLS=0; una animación de layout iniciada por un click puede quedar fuera del CLS por input reciente. Por eso, registrar shifts excluidos y mirar los frames. CSS `opacity: 0` puede conservar espacio y dar CLS=0 aunque oculte contenido crítico.

**Long tasks.** Observar `longtask`, comprobar `PerformanceObserver.supportedEntryTypes` y guardar tareas de más de 50 ms. Dos o más tareas breves pueden arruinar un frame sin cruzar ese umbral. El total de tareas largas no es una medida directa de fluidez, ni se debe llamar INP a un máximo de `requestAnimationFrame`. [web.dev: Long Tasks](https://web.dev/articles/long-tasks-devtools).

**Actualización de fecha:** el documento W3C de Long Tasks aparece como **Discontinued Draft, 20 de octubre de 2026**. Eso no significa que el API haya desaparecido de Chromium. LoAF aporta información sobre frames largos, script y render; su especificación consultada es trabajo en curso. Incluir `long-animation-frame` cuando esté disponible, sin presentarlo como API universal. [W3C: Long Tasks](https://www.w3.org/TR/longtasks-1/), [W3C: LoAF, borrador](https://w3c.github.io/long-animation-frames/), [Chrome: Long Animation Frames](https://developer.chrome.com/docs/web-platform/long-animation-frames).

**Frames.** Registrar intervalos de rAF sirve como señal de congestión del main thread, no como conteo de presentación real: un compositor puede seguir animando mientras rAF se atrasa, y headless no reproduce necesariamente el display de un teléfono. Revisar frames presentados/perdidos y main/compositor/raster en una traza de Performance para diagnosticar. Si el refresco es 60 Hz, usar 16.67 ms como presupuesto de referencia; no asumir que todo dispositivo es de 60 Hz. [Chrome: Performance reference](https://developer.chrome.com/docs/devtools/performance/reference).

**Movimiento causal.** Para un page-flip, almacenar posición de input y el punto agarrado en coordenadas comparables; graficar el error durante el contacto y observar la inversión. Para canvas, conviene exponer telemetría propia del motor. Un error en píxeles pequeño no prueba buen diseño, pero descubre un tween que va por otro camino. Medir además tiempo hasta feedback visible y hasta contenido utilizable en los escenarios concretos; definir esos hitos explícitamente.

### 3.6 Ejemplo ejecutable: Playwright como transporte, CDP para captura y eventos

El código siguiente es un ejemplo de investigación autocontenido; no modifica el detector ni instala dependencias del proyecto. Ejecuta un recorrido en modo normal y otro en `reduce`, conserva frames, JSON y un visor con slider/play. Usa acciones de mouse reales para hover, click y arrastre, sin el auto-wait de estabilidad que podría retrasar un click deliberadamente temprano.

Preparación en un directorio temporal; copiar el bloque `capture-motion.mjs` de abajo allí. El caché se ubica también en `/tmp` para no depender de escritura en el home:

```bash
mkdir -p /tmp/motion-probe
npm install --prefix /tmp/motion-probe --cache /tmp/motion-probe/npm-cache \
  --no-package-lock --no-audit --no-fund playwright-core
# Ajustar al ejecutable local. El ejemplo usa Chromium ya instalado.
MOTION_BROWSER=/usr/bin/chromium node /tmp/motion-probe/capture-motion.mjs \
  http://127.0.0.1:3000 /tmp/motion-probe/out /tmp/motion-probe/actions.json
```

`actions.json`, adaptado a los selectores reales del producto. No ejecutar compras, borrados u otras acciones irreversibles al explorar un sitio real: usar un entorno y datos de prueba para esos recorridos.

```json
[
  { "kind": "wait", "ms": 700 },
  { "kind": "hover", "selector": "#card" },
  { "kind": "wait", "ms": 220 },
  { "kind": "click", "selector": "#open" },
  { "kind": "wait", "ms": 70 },
  { "kind": "click", "selector": "#close" },
  { "kind": "wait", "ms": 280 },
  { "kind": "drag", "selector": "#card",
    "points": [[20, 0, 20], [50, 0, 20], [90, 0, 20], [50, 0, 20], [20, 0, 20]] },
  { "kind": "wait", "ms": 250 },
  { "kind": "scroll", "dy": 500 },
  { "kind": "wait", "ms": 200 }
]
```

Los puntos son desplazamientos desde el agarre y espera posterior en ms. Esta muestra verifica dirección y reversión con mouse; no prueba por sí sola física táctil o velocidad real de un dedo. Los tiempos observados están en `actionLog`; los costos del driver hacen que no coincidan exactamente con las esperas solicitadas.

Fuentes de las APIs de transporte y opciones de captura: [Playwright: CDPSession](https://playwright.dev/docs/api/class-cdpsession), [Browser contexts](https://playwright.dev/docs/api/class-browser#browser-new-context), [Page screenshot](https://playwright.dev/docs/api/class-page#page-screenshot). Usar `animations: 'allow'`; deshabilitarlas produciría evidencia de una interfaz diferente.

**Archivo `capture-motion.mjs`:**

```js
import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const [url, out = './motion-artifacts', actionsFile] = process.argv.slice(2);
if (!url) throw new Error('Uso: node capture-motion.mjs URL OUT [actions.json]');
const actions = actionsFile ? JSON.parse(await fs.readFile(actionsFile, 'utf8'))
  : [{ kind: 'wait', ms: 600 }, { kind: 'scroll', dy: 500 }, { kind: 'wait', ms: 600 }];
const browser = await chromium.launch({
  executablePath: process.env.MOTION_BROWSER || '/usr/bin/chromium', headless: true
});
try {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const dir = path.resolve(out, reducedMotion);
    await fs.mkdir(dir, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    await context.addInitScript(() => {
      const report = window.__motionProbe = {
        timeOrigin: performance.timeOrigin,
        supported: PerformanceObserver.supportedEntryTypes,
        shifts: [], tasks: [], loafs: [], rafGaps: [], snapshots: []
      };
      const observe = (type, consume) => {
        if (!report.supported.includes(type)) return;
        new PerformanceObserver(list => list.getEntries().forEach(consume))
          .observe({ type, buffered: true });
      };
      const label = n => n?.id ? '#' + n.id : n?.nodeName || null;
      observe('layout-shift', e => report.shifts.push({
        t: e.startTime, value: e.value, recentInput: e.hadRecentInput,
        sources: (e.sources || []).map(s => ({
          node: label(s.node), before: s.previousRect, after: s.currentRect
        }))
      }));
      observe('longtask', e => report.tasks.push({ t: e.startTime, duration: e.duration }));
      observe('long-animation-frame', e => report.loafs.push({
        t: e.startTime, duration: e.duration, blockingDuration: e.blockingDuration
      }));
      let last;
      const tick = t => {
        if (last !== undefined) report.rafGaps.push({ t, dt: t - last });
        last = t;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      setInterval(() => report.snapshots.push({
        t: performance.now(), animations: document.getAnimations().map(a => ({
          name: a.animationName || a.transitionProperty || a.id,
          target: label(a.effect?.target), state: a.playState,
          timeline: a.timeline?.constructor.name,
          timing: a.effect?.getTiming(), computed: a.effect?.getComputedTiming(),
          keyframes: a.effect?.getKeyframes()
        }))
      }), 100);
    });
    const cdp = await context.newCDPSession(page);
    const events = [], frames = [], buffers = [], errors = [], actionLog = [];
    const active = new Map();
    for (const name of ['animationStarted', 'animationUpdated', 'animationCanceled']) {
      cdp.on('Animation.' + name, event => {
        events.push({ event: name, receivedEpochMs: Date.now(), ...event });
        if (event.animation) active.set(event.animation.id, event.animation);
        else active.delete(event.id);
      });
    }
    cdp.on('Page.screencastFrame', frame => {
      // Este sessionId identifica el frame; no es el ID de la conexión CDP.
      void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId })
        .catch(e => errors.push(String(e)));
      if (frames.length >= 1200) return; // Límite de memoria; se informa truncado.
      const file = String(frames.length).padStart(5, '0') + '.jpg';
      frames.push({ file, ...frame.metadata, receivedEpochMs: Date.now() });
      buffers.push(Buffer.from(frame.data, 'base64'));
    });
    await cdp.send('Page.enable');
    await cdp.send('Animation.enable');
    await cdp.send('Page.startScreencast', {
      format: 'jpeg', quality: 80, maxWidth: 1280, maxHeight: 800, everyNthFrame: 1
    });
    // Captura antes de navegar: incluye la entrada inicial.
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const point = async selector => {
      const b = await page.locator(selector).first().boundingBox();
      if (!b) throw new Error('Elemento no visible: ' + selector);
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    for (const a of actions) {
      actionLog.push({ ...a, t: await page.evaluate(() => performance.now()) });
      if (a.kind === 'wait') await sleep(a.ms);
      else if (a.kind === 'scroll') await page.mouse.wheel(0, a.dy);
      else if (a.kind === 'hover' || a.kind === 'click') {
        const p = await point(a.selector);
        await page.mouse.move(p.x, p.y);
        if (a.kind === 'click') await page.mouse.click(p.x, p.y);
      } else if (a.kind === 'key') await page.keyboard.press(a.key);
      else if (a.kind === 'drag') {
        const p = await point(a.selector);
        await page.mouse.move(p.x, p.y);
        await page.mouse.down();
        // Puntos relativos al inicio; permiten invertir dirección sin soltar.
        for (const [dx, dy, ms = 16] of a.points) {
          await page.mouse.move(p.x + dx, p.y + dy);
          await sleep(ms);
        }
        await page.mouse.up();
      } else throw new Error('Acción desconocida: ' + a.kind);
    }
    await sleep(300);
    // Playwright debe conservar las animaciones al tomar la captura.
    await page.screenshot({ path: path.join(dir, 'final.png'), animations: 'allow' });
    const raw = await page.evaluate(() => JSON.stringify(window.__motionProbe,
      (_, v) => typeof v === 'number' && !Number.isFinite(v) ? String(v) : v));
    const metrics = JSON.parse(raw);
    // CLS: máximo de ventanas con gap <1s y extensión <5s; excluir recentInput.
    let start = 0, previous = -Infinity, sum = 0, cls = 0;
    for (const e of metrics.shifts.filter(e => !e.recentInput).sort((a, b) => a.t - b.t)) {
      if (e.t - previous >= 1000 || e.t - start >= 5000) { start = e.t; sum = 0; }
      sum += e.value; cls = Math.max(cls, sum); previous = e.t;
    }
    await cdp.send('Page.stopScreencast');
    await sleep(50);
    const report = {
      url, reducedMotion, browser: browser.version(), viewport: page.viewportSize(),
      cls, metrics, actionLog, events, activeAtEnd: [...active.values()], frames,
      errors, truncated: frames.length >= 1200,
      note: 'activeAtEnd son candidatos CDP, no prueba de actividad; contrastar snapshots.state.'
    };
    for (let i = 0; i < frames.length; i++)
      await fs.writeFile(path.join(dir, frames[i].file), buffers[i]);
    await fs.writeFile(path.join(dir, 'report.json'), JSON.stringify(report, null, 2));
    const data = JSON.stringify(frames).replaceAll('<', '\\u003c');
    await fs.writeFile(path.join(dir, 'viewer.html'), `<!doctype html><meta charset="utf-8">
      <title>Frames de movimiento</title><button id="play">Reproducir</button>
      <input id="seek" type="range" min="0" max="${Math.max(0, frames.length - 1)}" value="0">
      <output id="time"></output><br><img id="frame" alt="Frame capturado" style="max-width:100%">
      <script>
      const frames=${data}, seek=document.querySelector('#seek'), img=document.querySelector('#frame');
      let timer; const epoch=f=>(f.timestamp ? f.timestamp*1000 : f.receivedEpochMs);
      function show(){const f=frames[+seek.value];if(!f)return;img.src=f.file;
        document.querySelector('#time').textContent=seek.value+' / '+frames.length+' · '+
        Math.round(epoch(f)-epoch(frames[0]))+' ms';}
      function next(){if(+seek.value>=frames.length-1)return;
        seek.value=+seek.value+1;show();
        if(+seek.value<frames.length-1)timer=setTimeout(next,
          Math.max(1,epoch(frames[+seek.value+1])-epoch(frames[+seek.value])));}
      seek.oninput=()=>{clearTimeout(timer);show()};
      document.querySelector('#play').onclick=()=>{clearTimeout(timer);seek.value=0;show();
        if(frames.length>1)timer=setTimeout(next,Math.max(1,epoch(frames[1])-epoch(frames[0])))};
      show();</script>`);
    console.log(JSON.stringify({ reducedMotion, frames: frames.length, cls,
      tasks: metrics.tasks.length, loafs: metrics.loafs.length, dir }));
    await context.close();
  }
} finally { await browser.close(); }
```

### 3.7 Leer la evidencia y extender la captura

Abrir `out/no-preference/viewer.html` y `out/reduce/viewer.html`. Si el entorno no permite imágenes locales, servir el directorio por HTTP con un servidor estático. El visor conserva timestamps de los frames recibidos; muestra el material **muestreado**, no reconstruye frames ausentes.

El `report.json` conserva `metrics.timeOrigin` en epoch ms, `actionLog.t` relativo al documento, frames con timestamp epoch en segundos y eventos CDP con hora de recepción. Para alinear imágenes y acciones, usar `frame.timestamp * 1000 - metrics.timeOrigin`. No restar directamente el `startTime` de Animation a un timestamp Unix: depende del timeline. La hora de recepción de un evento incluye latencia del transporte.

**Verificación realmente ejecutada en esta investigación:** Node 24.21.0, Playwright Core 1.65.2 y Chromium 158.0.8127.36, headless en Linux. Se creó una página local con un loop de opacidad, hover de 180 ms, panel de 240 ms, inserción tardía para generar layout shift y bloqueo deliberado de ~85 ms. El recorrido incluyó cierre a mitad de apertura, arrastre con inversión y scroll. En el segundo run revisado:

| Evidencia del fixture | Normal | Movimiento reducido |
| --- | --- | --- |
| Frames capturados | 112 | 19 |
| Eventos Animation registrados | 9 | 0 |
| Layout shifts | 1 | 1 |
| CLS del recorrido | 0.0008599182 | 0.0008599182 |
| Long tasks ≥50 ms | 1 | 1 |
| Long animation frames | 1 | 1 |
| Errores de captura/ACK | 0 | 0 |

También se comprobó por assertions que se registraran duraciones de 180 y 240 ms, que `Infinity` se conservara como string, que las muestras reducidas carecieran de animaciones del fixture y que funcionaran slider/reproducción sin errores JavaScript. Una transición invertida apareció con duración de ~99.7 ms: evidencia de por qué no basta con leer el CSS original de 240 ms. **Estos resultados verifican el mecanismo del ejemplo, no validan un clasificador de slop ni el rendimiento de Apple, Linear, Things o Stripe.**

La caída del número de frames en `reduce` refleja menos cambios de imagen; no significa que ese modo tenga menos FPS. Que tasks y shifts persistan demuestra además que desactivar animaciones no resuelve trabajo pesado o inserción tardía de contenido.

**Capturas por tiempo como alternativa:** medir contra deadlines absolutos y guardar el tiempo observado. No hacer simplemente `wait(100)` + screenshot varias veces y etiquetarlas 100/200/300 ms, porque cada screenshot también tarda. Este fragmento supone un `page` ya disponible y un control visible; usarlo en una ejecución separada de Screencast:

```js
// Preparar el target antes de t0 para no contaminar la cronología del trigger.
const box = await page.locator('#open').boundingBox();
if (!box) throw new Error('Falta #open');
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
const t0 = performance.now(); // Reloj del proceso de captura.
await page.mouse.down();
await page.mouse.up();
const samples = [];
for (const targetMs of [0, 50, 100, 150, 250, 400, 800]) {
  await sleep(Math.max(0, t0 + targetMs - performance.now()));
  const beforeMs = performance.now() - t0;
  await page.screenshot({ path: `frame-${targetMs}.png`, animations: 'allow' });
  samples.push({ targetMs, beforeMs, afterMs: performance.now() - t0 });
}
await fs.writeFile('samples.json', JSON.stringify(samples, null, 2));
```

La screenshot representa un instante entre solicitud y devolución, no necesariamente el deadline pedido. Para imágenes comparables en progresos exactos de **una animación WAAPI concreta**, se puede pausar y asignar `currentTime`, o usar `Animation.setPaused` + `Animation.seekAnimations`. Eso permite comparar poses, **pero altera la ejecución**: no sirve para medir latencia, interrupciones naturales ni física de un motor rAF. `Animation.setPlaybackRate` tampoco ralentiza todos los timers, videos o simulaciones JS.

**Medición sin el costo de grabación:** ejecutar el mismo recorrido en otro contexto, sin Screencast, screenshots ni inventario de keyframes cada 100 ms. Conservar sólo observadores mínimos o una traza corta con `Tracing.start`/`Tracing.end`; si se usa `transferMode: 'ReturnAsStream'`, esperar `Tracing.tracingComplete`, leer con `IO.read` hasta `eof`, respetar `base64Encoded` y cerrar con `IO.close`. Analizar en DevTools/Perfetto eventos de trabajo y presentación según la versión; no usar nombres de eventos internos como una API estable. [Esquema oficial CDP, dominios Tracing e IO](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json).

El muestreo del ejemplo enumera animaciones y keyframes: tiene costo y no pretende medir rendimiento sin perturbación. El límite de 1200 imágenes acota memoria, informa truncamiento y sigue haciendo ACK. Para producción, escribir con backpressure, limitar duración y terminar cada escenario limpiamente; una secuencia larga o una navegación entre varios documentos requiere recolectar métricas de cada documento antes de perderlo.

### 3.8 Paquete de evidencia para un juez

Por cada escenario entregar:

1. `manifest`: URL o commit, versión del navegador, flags, viewport/DPR, dispositivo, preferencias, estado de datos, cronología del recorrido y limitaciones.
2. `viewer.html` o clip con tiempos preservados, frames originales y tira de poses relevantes. Incluir el principio y el final aunque entre ellos haya pocos cambios.
3. Timeline de acciones, animaciones observadas y métricas; anotar si un campo falta o el API no está soportado.
4. Hallazgo con **causa → objeto → efecto para la tarea**, archivo/nodo cuando exista y rango temporal de la evidencia.
5. Comparación normal/reducida, y baseline sin animación cuando ayude a decidir si el movimiento aporta algo.

**Rúbrica editorial propuesta, cada dimensión de 0 a 2:** propósito, continuidad espacial, control/interrupción, timing por contexto, contención de atención, accesibilidad y ejecución fluida. `0` significa problema demostrado, `1` resolución parcial, `2` criterio satisfecho en escenarios probados. Usar `N/A` si no corresponde y `no evaluado` si falta evidencia. No castigar una interfaz estática por no tener springs.

El juez debe poder decir «este número tarda 900 ms en mostrar el valor verdadero» o «al invertir el gesto salta 30 px», no sólo «parece IA». La decisión sobre propósito sigue necesitando contexto humano; un navegador no puede deducirlo completamente de los estilos.

## 4. Movimiento que nace del objeto real, por tipo de aplicación

Los siguientes son **diseños propuestos**, no descripciones verificadas de implementaciones internas de una marca. «Objeto real» incluye objetos del dominio digital —un evento con duración, una fila con posición, una transacción con estado—; no exige simular papel o metal. La pregunta es qué propiedades y restricciones tiene ese objeto y qué movimiento vuelve comprensible su transformación.

### 4.1 Agenda y tareas

**Evento que se reprograma.** El bloque conserva identidad, duración y punto de agarre al pasar de las 10:00 a las 11:30. Mientras se arrastra, sigue el input y el eje horario convierte distancia en minutos; una guía de destino muestra el snap de 15 minutos. Al soltar, un resorte amortiguado resuelve el pequeño desajuste, sin rebote de las etiquetas. Si hay conflicto, se señala el intervalo concreto y se mantiene un destino válido; si falla el guardado, volver con explicación. En modo reducido, posición directa y confirmación textual.

**Tarea que se completa.** El check responde inmediatamente; el texto cambia de estado antes de que la fila se retire o reubique. Puede convenir mantenerla un momento para deshacer y evitar que la siguiente fila se mueva bajo un click repetido. Si se colapsa el hueco, que el movimiento explique la nueva posición de las tareas vecinas, sin hacer entrar toda la lista. Una tecla que completa veinte tareas no debería producir veinte ceremonias seriales.

**Cambio de semana.** El desplazamiento entre dos intervalos responde al orden del calendario, con encabezado y cuadrícula coherentes. Durante un swipe parcial se ven ambas semanas; se puede volver sin comprometer la navegación. No usar un flip de libro sólo porque el calendario tenga «páginas» si dificulta comparar horarios.

### 4.2 Finanzas y datos

**Barra de presupuesto.** Al registrar un gasto real, sólo el segmento consumido pasa de su proporción previa a la nueva, en unos 150–220 ms como punto de partida. El importe exacto está disponible desde el inicio y la escala permanece fija para comparar. Si se supera el presupuesto, una indicación textual acompaña el estado. No animar el saldo desde cero ni hacer rebotar el porcentaje.

**Reclasificar una transacción.** La misma fila se mueve al grupo destino, o permanece en su posición y cambia la categoría si el orden no depende de ella. Un hueco o highlight local explica el cambio. No inventar una moneda que atraviesa la pantalla: el objeto es un asiento contable y su pertenencia, no una pieza de metal. La confirmación del servidor se muestra como pendiente/confirmada/error con significado explícito.

**Comparación de series.** Con IDs y escalas estables, las mismas marcas del gráfico se desplazan entre dos conjuntos compatibles. Si cambian las unidades, la escala o el significado de los puntos, preferir corte o crossfade claramente rotulado; un morph fluido puede fabricar continuidad estadística que no existe. En reduced-motion, mostrar antes/después o valor y delta sin interpolación.

### 4.3 Juego y objetos con peso

**Ficha sobre un tablero.** La ficha sigue el punto de agarre, adquiere una sombra según su altura aparente y encuentra destinos válidos. El release puede conservar velocidad, amortiguar en un borde o atraer al casillero. Colisión, deslizamiento y snap obedecen reglas comunes; las fichas vecinas no vibran sin contacto. Permitir selección por teclado o controles alternativos según el juego.

**Carta que se voltea.** El pivote, perspectiva, grosor aparente y orden de oclusión describen el giro de esa carta; su reverso no es un texto espejado. En un juego de cartas la animación puede explicar qué información se revela y a quién. Una lista administrativa no necesita aplicar el mismo flip a sus tarjetas de contenido.

**Impacto y puntuación.** La deformación breve o las partículas nacen del punto de contacto y terminan; comunican un acierto que efectivamente ocurrió. La puntuación final queda accesible y el siguiente input no espera a que se disipe la celebración. Un modo reducido conserva la información del impacto con menos cámara, flashes y partículas. «Juego bien hecho» puede ser deliberadamente estilizado: no exige simulación newtoniana de cada detalle.

### 4.4 Herramientas, edición y documentos

**Redimensionar un panel.** El divisor permanece bajo el puntero, el ancho se actualiza según el gesto y los límites aparecen como resistencia o topes claros. No aplicar una transición de 300 ms a cada nuevo ancho: introduciría una persecución con retardo. Si se colapsa, el panel vuelve a su borde de origen y deja un control recuperable; si está ocupado calculando, el gesto no pierde la respuesta básica.

**Reordenar capas.** Se arrastra el mismo objeto, los vecinos anticipan su nueva posición y el hueco corresponde al destino real. Cuando se mueve una capa detrás de otra, su oclusión en el lienzo refleja el nuevo orden. No es necesario hacer saltar toda la toolbar para comunicar esa relación.

**Tinta que se seca.** Cada segmento aparece cuando llega el input; grosor y opacidad pueden depender de presión y velocidad si el dispositivo las ofrece. Luego decae **localmente**, según el tiempo desde su depósito, un pequeño brillo o saturación hasta el aspecto seco. La punta nunca espera al secado y el trazo no se dibuja de nuevo en un loop. El estado guardado del documento se comunica aparte: tinta visualmente seca no debe fingir que hubo persistencia exitosa.

Para un prototipo de tinta: almacenar por segmento posición, presión, timestamp y estilo; usar un parámetro de secado `a = clamp((ahora − tSegmento) / T, 0, 1)` para interpolar únicamente el aspecto húmedo/seco. `T = 300–800 ms` es un rango experimental propuesto, no una medición del comportamiento de tinta física. Mantener el trazo definitivo y detener el loop cuando todos los segmentos se asentaron. En reduced-motion, trazo final instantáneo y ninguna simulación decorativa posterior.

### 4.5 Tienda y compra

**Galería de producto.** La foto se desplaza con el swipe y el borde de la siguiente imagen explica que hay más. La velocidad de liberación puede decidir entre volver o avanzar; la foto no se reduce arbitrariamente mientras se sostiene. El zoom nace del punto de pinza y conserva el área observada. Botones anterior/siguiente y zoom explícito completan el gesto.

**Variante o talle.** El swatch cambia el objeto de compra concreto; si cambian fotos, puede haber crossfade breve con geometría estable. Precio, disponibilidad y nombre del color se actualizan de forma legible, con estado de carga cuando haga falta. No animar el stock con un contador falso ni mostrar una disponibilidad intermedia inventada.

**Agregar al carrito.** El control responde, indica pendiente si corresponde y el resumen cambia cuando la operación se conoce. Una miniatura que se vincula al carrito puede ayudar en una primera interacción, pero no debe cruzar toda la pantalla durante cada compra ni bloquear agregar otro producto. Para uso repetido, una confirmación local y el badge actualizado suelen bastar; errores y cantidades quedan explícitos.

### 4.6 Page-flip que sigue el dedo: especificación de calidad

Una hoja curvada no es equivalente a un rectángulo que hace `rotateY(180deg)` durante 800 ms después de un click. Ambas técnicas pueden servir, pero ofrecen modelos de interacción distintos.

**Diseño propuesto del objeto y sus restricciones:**

1. **Identidad y geometría:** hoja con anclaje en el lomo, cara frontal y posterior, borde, flexibilidad y un campo de deformación. La cantidad de papel aparente no cambia arbitrariamente entre poses.
2. **Agarre:** registrar coordenadas locales del punto tocado; el pliegue depende de ese punto y de la posición del lomo. Evitar que una esquina salte debajo del dedo al comenzar.
3. **Seguimiento:** el input mueve el punto agarrado durante todo el gesto. La curvatura responde al agarre y a la restricción del lomo; sombras y oclusión se derivan de la geometría, sin un glow independiente.
4. **Resistencia:** al tensar la hoja cerca de un límite, el desplazamiento visual puede ser no lineal; volver por el mismo recorrido debe devolver un estado coherente. La resistencia se siente en la relación input/desplazamiento, no por agregar retraso.
5. **Liberación:** decidir completar o regresar según posición y velocidad; resolver desde posición y velocidad actuales, sin resetear el pliegue. El umbral no tiene por qué ser siempre exactamente el 50%.
6. **Interrupción:** permitir volver a agarrar durante la resolución; al cambiar dirección, no sustituir la hoja por otra pose pregrabada. Atender `pointercancel` y cambios de viewport.
7. **Contenido:** mantener texto nítido, reverso correcto, orden de lectura y estado lógico de página definido. Un renderer Canvas/WebGL necesita una representación accesible o alternativa DOM.
8. **Alternativa:** controles de anterior/siguiente y modo de corte/fade sin curvatura para movimiento reducido. La lectura no depende de dominar el gesto.

Puede implementarse mediante una aproximación geométrica estable, un modelo de deformación o una simulación más completa. **No exigir «física real» si una aproximación mantiene las invariantes perceptuales y el control**; tampoco llamar física a un tween sólo porque tenga rebote. La prueba decisiva es sostener, detener, invertir y retomar la hoja, no mirar una vuelta automática. Para juzgarla, capturar el gesto y la telemetría de agarre junto con los frames.

### 4.7 Qué aprender de Apple, Linear, Things y Stripe sin copiar su piel

| Referente | Evidencia verificable | Lección aplicable | Lo que esta investigación no demuestra |
| --- | --- | --- | --- |
| Apple | HIG y charla de interfaces fluidas explican coherencia gestual, cancelación y continuidad | Modelar el objeto y la intención del input; no impedir que la persona cambie de idea | Que toda pantalla de Apple cumpla perfectamente la guía, o que exista una curva universal «Apple» |
| Linear | Su equipo describe en marzo de 2026 una interfaz más calma y una jerarquía que no compite por atención | La calidad de producto puede requerir **quitar** presencia, incluyendo movimiento; el artículo citado trata sobre todo estructura y jerarquía | Duraciones, springs o motores internos de su app a partir de capturas de marketing |
| Things | Cultured Code presenta interacciones diseñadas a medida y un toolkit de animación propio | Diseñar el comportamiento como parte del objeto y la tarea, no adjuntar un pack de efectos al final | Coeficientes físicos o timings no publicados; tampoco equivale a Thinglist |
| Stripe | Su artículo técnico de Connect explica composición de animaciones y tratamiento de reduced-motion para CSS y JS | La expresión de marca exige presupuesto, control y una alternativa; una hero de marketing tiene otra frecuencia que un flujo de pago | Que sus recomendaciones históricas de soporte de navegadores sigan vigentes hoy, ni que todo checkout deba copiar la hero |

Fuentes: [Apple: Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/), [Linear: A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh), [Things: Features](https://culturedcode.com/things/features/), [Stripe: Connect, behind the front-end experience](https://stripe.com/blog/connect-front-end-experience). El artículo de Stripe es histórico: su referencia a soporte de Safari no describe la compatibilidad actual.

Emil también documenta una animación de marketing de Linear para explicar Product Intelligence; eso no es una recomendación de reproducir su coreografía en cada lista de trabajo. La landing pública de [animations.dev](https://animations.dev/) se abrió: confirma el enfoque del curso, pero no da acceso al contenido completo de pago. Este informe se apoya en sus ensayos públicos para las afirmaciones técnicas.

## 5. Especificación mínima para producir movimiento propio

Antes de implementar una interacción, completar esta ficha propuesta:

```text
Objeto del dominio y estado previo → estado nuevo:
Acción/condición que dispara el cambio:
Información que aporta el movimiento:
Frecuencia de uso y modalidad de input:
Origen, destino, pivote y geometría compartida:
Relación input/posición durante el contacto:
Condición de liberación, velocidad y límites:
Curva/duración o parámetros físicos con unidades:
Qué ocurre al invertir, cancelar o fallar:
Estado accesible, foco, teclado y versión reducida:
Presupuesto de render y dispositivo de referencia:
Escenario y evidencia para aceptar el resultado:
```

Un sistema de motion necesita vocabulario común, tokens y ejemplos, además de prohibiciones. Val Head propone incluir principios, bloques de construcción y decisiones de aplicación dentro del design system; publicar sólo una bolsa de duraciones deja sin especificar cuándo corresponde moverse. [Including Animation In Your Design System](https://www.smashingmagazine.com/2019/02/animation-design-system/), [bibliografía de la autora](https://valhead.com/books/).

**Criterio final propuesto para review:** si se reemplaza el contenido por el de otra industria y nada del movimiento necesita cambiar, revisar si su función es demasiado genérica. Es una pregunta para encontrar decisiones ausentes, no una regla que prohíba componentes compartidos. Un buen switch puede ser genérico como componente y seguir ofreciendo movimiento preciso y útil.

## 6. Registro de fuentes y estado de verificación

Todas las referencias de esta sección se comprobaron en esta sesión. **Abierta** significa que se obtuvo y leyó contenido pertinente; no implica que se haya evaluado cada demo interactiva, comprado el curso o auditado el producto completo. **Renderizada** significa que se recuperó el contenido con JavaScript en Chromium. No se deriva la fecha de publicación de una fecha de rastreo del buscador.

| Fuente | Estado y uso |
| --- | --- |
| [Apple HIG Motion, página](https://developer.apple.com/design/human-interface-guidelines/motion) y [Markdown oficial](https://developer.apple.com/design/human-interface-guidelines/motion.md) | HTML abierto con aviso JS; contenido verificado en Markdown. Propósito, gestos, frecuencia y cancelación |
| [Apple: Designing Fluid Interfaces, WWDC18](https://developer.apple.com/videos/play/wwdc2018/803/) | Abierta, texto/transcripción pública. Gestos y continuidad |
| [Apple: Animate with springs, WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/) | Abierta, texto/transcripción pública. Springs e interrupción |
| [Material 3: Motion physics system](https://m3.material.io/styles/motion/overview/how-it-works) | Renderizada. Cambio a sistema físico, mayo de 2025 |
| [Material 3: Specs](https://m3.material.io/styles/motion/overview/specs) | Renderizada. Tabla de conversión para web |
| [Material 3: Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration) | Renderizada. Sistema anterior y advertencia de mantenimiento |
| [Material 1: Duration & easing](https://m1.material.io/motion/duration-easing.html) | Abierta. Valores históricos identificados como tales |
| [Material 2: Customization](https://m2.material.io/design/motion/customization.html) | Renderizada. Expresión, contención y stagger |
| [Frank & Ollie: Physical Animation](https://frankandollie.com/PhysicalAnimation.html) | Abierta. Lista de doce principios; adaptación a UI propia del informe |
| [Rauno: Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design) | Abierta. Ensayo de julio de 2023 |
| [Rauno: Web Interface Guidelines](https://interfaces.rauno.me/) | Abierta. Reglas prácticas; se usa sólo el contenido pertinente a motion |
| [Emil: You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) | Abierta. Propósito, frecuencia y velocidad |
| [Emil: Great Animations](https://emilkowal.ski/ui/great-animations) | Abierta. Calidad, ejecución e interrupción; cautela con comparaciones históricas de motores |
| [Emil: animations.dev](https://animations.dev/) | Abierta la landing pública; no se verificó el interior del curso de pago |
| [Josh Comeau: Spring Physics](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/) | Abierta. Parámetros y modelo |
| [Josh Comeau: Springs and Bounces in Native CSS](https://www.joshwcomeau.com/animation/linear-timing-function/) | Abierta. Actualización indicada en mayo de 2026; límites de aproximación temporal |
| [Val Head: Reduced Motion In The Wild](https://valhead.com/2020/05/09/reduced-motion-in-the-wild/) | Abierta. Sustituciones y preferencias |
| [Val Head: Including Animation In Your Design System](https://www.smashingmagazine.com/2019/02/animation-design-system/) | Abierta, artículo escrito por la autora. Principios y tokens |
| [Val Head: Books](https://valhead.com/books/) | Abierta. Bibliografía de primera mano; no se afirma lectura de sus libros completos |
| [NN/G: The Role of Animation and Motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/) | Abierta. Propósito y atención |
| [NN/G: Executing UX Animations](https://www.nngroup.com/articles/animation-duration/) | Abierta. Duraciones y características |
| [NN/G: Scroll Fading 101](https://www.nngroup.com/articles/scroll-fading-101/) | Abierta. Efectos sobre lectura y persistencia del contenido |
| [Tailwind: transition-property](https://tailwindcss.com/docs/transition-property) | Abierta. Defaults y variantes de movimiento reducido |
| [Tailwind: animation](https://tailwindcss.com/docs/animation) | Abierta. Clases, duraciones y loops de utilidades |
| [Motion: React transitions](https://motion.dev/docs/react-transitions) | Abierta. Springs, tween, velocidad, duración y repetición |
| [Motion: accessibility](https://motion.dev/docs/react-accessibility) | Abierta. MotionConfig y useReducedMotion |
| [GSAP: ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Abierta. Capacidades y sintaxis; no se usa para atribuir slop a la biblioteca |
| [AOS: repositorio oficial](https://github.com/michalsnik/aos) | Abierta. Atributos y opciones |
| [Animate.css](https://animate.style/) | Abierta. Clases y soporte incorporado para reduced-motion |
| [W3C: CSS Transitions](https://www.w3.org/TR/css-transitions-1/) y [CSS Easing](https://www.w3.org/TR/css-easing-1/) | Abiertas. Valores iniciales, curvas e inversión de transiciones |
| [W3C: Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/) | Abierta. Modelo de input y touch-action |
| [W3C: Web Animations](https://www.w3.org/TR/web-animations-1/) | Abierta. Inventario, efecto y timing |
| [W3C: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) | Abierta. Documento explicativo de SC 2.3.3 AAA |
| [W3C: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) | Abierta. Documento explicativo de SC 2.2.2 A |
| [CDP: Animation](https://chromedevtools.github.io/devtools-protocol/tot/Animation/) y [Page](https://chromedevtools.github.io/devtools-protocol/tot/Page/) | Índices abiertos; detalles contrastados con esquema oficial y ejecución real |
| [CDP: browser_protocol.json](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json) | Abierto y parseado. Campos, dominios y métodos; documento móvil, registrar versión local |
| [MDN: getAnimations](https://developer.mozilla.org/en-US/docs/Web/API/Document/getAnimations) y [getComputedTiming](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEffect/getComputedTiming) | Abiertas. Referencias de API complementarias a la especificación |
| [web.dev: High-performance CSS animations](https://web.dev/articles/animations-guide) | Abierta. Composición y costos de propiedades |
| [web.dev: CLS](https://web.dev/articles/cls) | Abierta. Ventanas de sesión y exclusiones |
| [web.dev: Long Tasks](https://web.dev/articles/long-tasks-devtools) | Abierta. Umbral y bloqueo del hilo principal |
| [W3C: Long Tasks](https://www.w3.org/TR/longtasks-1/) | Abierta. Estado Discontinued Draft en octubre de 2026 |
| [W3C: Long Animation Frames, borrador](https://w3c.github.io/long-animation-frames/) | Abierta. Trabajo en curso; no se presenta como recomendación final |
| [Chrome: Long Animation Frames](https://developer.chrome.com/docs/web-platform/long-animation-frames) | Abierta. Implementación y alcance |
| [Chrome: Rendering performance](https://developer.chrome.com/docs/devtools/rendering/performance) y [Performance reference](https://developer.chrome.com/docs/devtools/performance/reference) | Abiertas. Diagnóstico de pintura, composición y frames |
| [Playwright: CDPSession](https://playwright.dev/docs/api/class-cdpsession), [Browser](https://playwright.dev/docs/api/class-browser), [Page](https://playwright.dev/docs/api/class-page) | Abiertas. APIs usadas y comprobadas ejecutando el ejemplo |
| [Linear: A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh) | Abierta. Artículo del equipo, 12 de marzo de 2026 |
| [Things: Features](https://culturedcode.com/things/features/) | Abierta. Declaración del desarrollador sobre toolkit e interacciones |
| [Stripe: Connect, behind the front-end experience](https://stripe.com/blog/connect-front-end-experience) | Abierta. Artículo técnico histórico, no tabla de soporte actual |
| [Pasquale D'Silva: Transitional Interfaces](https://medium.com/@pasql/transitional-interfaces-926eb80d64e3) | Abierta. Artículo del autor, 9 de abril de 2013 |

### Rutas intentadas sin contenido verificable

No se usan para fundamentar el informe:

- **[no verificada]** [Val Head, ruta tentativa de UI Animation and UX](https://valhead.com/2013/11/12/ui-animation-and-ux-a-not-so-secret-friendship/): la apertura no devolvió contenido. Los aportes de Val Head se verificaron en sus otras páginas y su artículo firmado.
- **[no verificada]** [Linear, ruta tentativa how-we-design](https://linear.app/now/how-we-design): no se obtuvo el artículo. Se utilizó en cambio el artículo accesible del refresh de 2026.
- **[no verificada]** [Apple, ruta alternativa de datos motion.md](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.md): no accesible por la herramienta. Se verificó la versión enlazada desde la propia página HIG, `/design/human-interface-guidelines/motion.md`.
- **[no verificada]** [CDP 1-3/Animation](https://chromedevtools.github.io/devtools-protocol/1-3/Animation/): 404. No asumir que Animation está disponible como dominio estable en ese índice.
- **[no verificada]** [CDP Animation/index.html](https://chromedevtools.github.io/devtools-protocol/tot/Animation/index.html) y [ruta tentativa en Chrome docs](https://developer.chrome.com/docs/devtools/protocol/animation): no se obtuvo contenido útil. Se usaron el esquema oficial y la ejecución de Chromium.

### Validación del entregable

El ejemplo se ejecutó y se revisaron sus salidas; el visor se probó con navegador. Se corrió además `npm test` en el repositorio: **293 tests correctos, 0 fallos**. `package.json` no declara un script de build. La investigación agrega este documento; no incorpora reglas nuevas al detector ni modifica su camino de screenshots. Los umbrales y la rúbrica son propuestas que requieren calibración antes de convertirse en decisiones automáticas.
