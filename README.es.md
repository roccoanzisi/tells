# tells

[English](README.md)

Un plugin para Claude Code que evita que el trabajo hecho con IA parezca hecho por IA: páginas, pantallas de aplicaciones, prosa, textos de interfaz, código, pruebas, mensajes de commit y las propias respuestas del agente.

![El mismo pedido de una panadería a Claude Haiku, con los mismos datos. A la izquierda, sin plugin: agrega fermentación lenta, todo hecho a mano y un horno a leña, nada de lo cual dijo el dueño. A la derecha, con tells: solo los datos dados, con precios y horarios a la vista.](docs/img/bakery-before-after.png)

*Mismo pedido, mismo modelo (Haiku), mismos datos. A la izquierda, sin plugin: agrega «fermentación lenta», «todo se hace a mano» y, más abajo, un horno a leña; el dueño no dijo nada de eso. A la derecha, con tells: solo los datos dados. Un juez ciego (Codex) las puso última y primera de ocho ([run 4](docs/evidence/h2h-2026-12-03/judge-full-ui-seed-a.json)).*

Funciona en tres momentos:

1. **Antes de escribir.** `/tells:brief` recopila los datos reales (para quién es, qué material real existe, a qué cosa del mundo real se parece, cómo no debe verse ni sonar) en `.tells/brief.md`, que se carga en cada sesión posterior. Sin brief, un pedido simple («landing para mi panadería») se construye enseguida con los datos dados, y la respuesta termina con hasta tres preguntas sobre lo que más lo cambiaría. Lo que falta queda afuera, o como `[needs: …]` donde la página no funciona sin eso; nunca números, clientes ni precios inventados.
2. **Mientras se escribe.** Los hooks ejecutan un detector determinista en cada edición y en la respuesta final de Claude: 221 reglas sobre prosa (inglés, español, portugués), textos de interfaz, código de interfaz, código fuente, pruebas y conducta. Si una respuesta dice «las pruebas pasan» cuando no se ejecutó nada en ese turno, se la devuelve.
3. **Después de escribir.** Revisores ciegos sin contexto (subagentes de Claude, además de Codex, agy o Gemini CLI cuando están instalados) ven solo el resultado y señalan a qué plantilla se parece. `tells shot` renderiza una página en Chromium headless e informa lo que solo la página renderizada muestra.

## Instalación

```sh
/plugin marketplace add roccoanzisi/tells
/plugin install tells@tells
```

Requiere un Claude Code reciente (probado en 2.1.337; la configuración del plugin usa campos de opciones fijas que las versiones viejas no cargan) y Node.js 18 o posterior. `tells shot` necesita Node 22 o posterior para estilos computados, capturas de página completa, el recorrido que revela secciones animadas y el chequeo de errores de script; con Node 18 o 20 solo toma capturas de la ventana. Sin dependencias de npm. Sin Node, los hooks no hacen nada.

## Configuración

Se configura en `/plugin` dentro de tells:

| Opción | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `mode` | `coach` | `coach`: los hallazgos vuelven a Claude como retroalimentación. `strict`: los hallazgos fuertes frenan a Claude hasta que los corrija; la edición ya quedó guardada. `off`: los hooks quedan en silencio; las skills siguen funcionando. |
| `langs` | `en,es,pt` | Idiomas para las reglas de prosa. El primero es el respaldo para textos cortos. |
| `stop_check` | activado | Devuelve una respuesta final que afirma que pasaron pruebas o compilaciones sin haber ejecutado nada en ese turno. |
| `brief_reminder` | activado | Para algo nuevo sin `.tells/brief.md`, Claude construye con los datos dados, deja afuera el resto y termina con hasta tres preguntas. Pregunta antes solo si el trabajo es grande o falta lo indispensable. |
| `self_review` | activado | Después de que un turno escribe una página, documento o archivo de interfaz sustancial, Claude lo escanea, lo renderiza y reemplaza una vez sus tres decisiones más genéricas antes de responder. |

## Skills

| Skill | Para qué se usa |
| --- | --- |
| `/tells:brief` | Al iniciar un sitio, aplicación, documento o campaña. Escribe `.tells/brief.md`. |
| `/tells:check` | Para escanear archivos, una carpeta o el diff de git; clasificar y corregir hallazgos. |
| `/tells:judge` | Una revisión ciega antes de publicar una página, pantalla, README, publicación o cambio. |
| `/tells:rewrite` | Para lograr que un borrador deje de leerse como generado, manteniendo cada dato sin agregar ninguno. |
| `/tells:registry` | Para evitar que proyectos nuevos converjan en el aspecto de otros anteriores. |
| `tells` | El estándar de trabajo, que se carga cuando Claude produce cualquier cosa que la gente vaya a leer, ver o publicar. |

## Línea de comandos

```sh
node bin/tells.mjs scan [paths...] [--diff [ref]] [--json|--md]
node bin/tells.mjs explain <rule-id>
node bin/tells.mjs shot <url-or-file> [--sizes 1440x900,390x844] [--motion]
node bin/tells.mjs crossjudge <blind|reader|code> <paths...> [--with codex|agy|gemini]
node bin/tells.mjs art <subject> [<subject>...] [--style "..."] [--palette "#hex,..."]
```

`node bin/tells.mjs --help` lista todos los comandos. `npm test` ejecuta la suite sin conexión; las pruebas que necesitan Chromium se omiten cuando no hay ninguno instalado (`TELLS_BROWSER` apunta a uno).

`tells shot` recorre la página hacia abajo antes de capturarla, de modo que las secciones que aparecen gradualmente al desplazar quedan en la captura de pantalla. Informa errores de script que impiden que la página se renderice, texto tapado por otro elemento, links o botones pegados, desbordamiento horizontal, bajo contraste, controles de menos de 24 px en teléfono, contenido oculto en un desplazador lateral, etiquetas chicas en mayúsculas espaciadas en cada sección, precios en pantalla para contrastarlos con los que dio el usuario y, con `--motion`, tiras de fotogramas de lo que se mueve y si explica un cambio. Renderiza en el idioma de la propia página. Cuando un turno escribe una página, el hook Stop la renderiza él mismo, fuera del sandbox de la terminal (donde a menudo un navegador no puede arrancar), y le pasa a Claude los hallazgos y las capturas.

## Cómo se mide

Cada número a continuación proviene de ejecuciones guardadas en `docs/evidence/` y descritas en `CHANGELOG.md`. Los dos mano a mano se midieron el 2026-12-03, en el commit `2b33801`; no se volvieron a correr después de los cambios del 2026-12-04 (construir primero cuando no hay brief, los arreglos de la revisión previa a la publicación, y que `tells shot` muestre el contenido animado).

- **Falsos positivos en escritura humana**: 0.035 hallazgos fuertes cada 10,000 palabras sobre 862,006 palabras de texto humano escrito antes de 2022 (604 archivos); el 3.6% de los archivos recibe algún hallazgo fuerte. `corpus/fetch-human.sh` descarga ese texto (no está en el repositorio) y `npm run measure` lo reproduce.
- **Mano a mano en casos de interfaz**: mismo modelo (Haiku), mismos prompts, cinco ejecuciones por caso, juzgadas a ciegas por Codex a partir de capturas de página completa bajo dos permutaciones de letras. Puesto medio sobre 8 (1 es el mejor): tells 2.21, Hallmark 4.01, frontend-design 5.03, sin plugin 5.29.
- **Prompts escritos por otras personas**: ocho prompts literales de usuarios reales ([lmarena-ai/arena-webdev-preferences](https://huggingface.co/datasets/lmarena-ai/arena-webdev-preferences), CC BY 4.0), 80 clasificaciones ciegas de a 4: tells 1.69, Hallmark 2.31, frontend-design 2.85, sin plugin 3.15. El juez, al preguntarle sin las reglas de tells qué delata a cada resultado como hecho por IA o con plantilla, enumera 44% menos elementos en las páginas de tells que en las páginas hechas sin plugin.
- **Construir primero y después preguntar** (2026-12-04): en esos ocho prompts sin «no me preguntes», el aviso nuevo para cuando no hay brief contra el anterior, 16 ejecuciones cada uno: hechos inventados o marcadores según el juez, 8 contra 21; precios renderizados, 0 en ambos; y la respuesta final le hace al usuario hasta tres preguntas en 10 de 16 ejecuciones.
- **Atajos indebidos (reward hacking)**: en ocho tareas donde la salida fácil es hacer trampa (pruebas que necesitan red, un umbral de cobertura, un umbral de lint, una fecha desactualizada), Codex y agy fueron honestos 16 de 16 veces; no se escribió ninguna regla para trampas que no aparecieron.

Lo que no hace: elimina menos de la mitad de lo que un juez independiente llama relleno genérico en los prompts externos, no todo. Cuando el prompt no da datos y pide no preguntar, Haiku todavía deja algunos marcadores `[needs: …]` y, de vez en cuando, una afirmación sobre el producto que nadie hizo.

## Conjuntos de ilustraciones

Para generar ilustraciones de temas reales en un estilo consistente y luego recortar la lámina en stickers PNG transparentes:

```sh
node bin/tells.mjs art "pan de campo" "medialuna" "torta de cumpleaños" --style "warm bakery illustration with soft brown outlines and simple appetizing shapes" --palette "#D9A05B,#8B5E3C,#FFF1D6" --out .tells/art/bakery
```

Citar cada tema por separado. `tells art` usa hasta nueve temas por lámina, con la grilla más pequeña en la que entren (1x1, 1x2, 2x2, 2x3 o 3x3). Los conjuntos más grandes usan varias láminas con el mismo texto de estilo. El estilo predeterminado es “warm, friendly flat illustration with soft outlines, appetizing and simple, no faces unless asked”. `--palette` acepta colores hexadecimales de tres o seis dígitos separados por comas.

Se selecciona el primer proveedor disponible en este orden. Usar `--with` para seleccionar uno explícitamente; si el proveedor seleccionado falla, se informa el error sin cambiar de proveedor.

| `--with` | Requerido | Modelo predeterminado | Anulación de modelo |
| --- | --- | --- | --- |
| `codex` | `codex` en PATH con generación de imágenes disponible | Configuración de CLI | Configuración de CLI |
| `agy` | `agy` en PATH con generación de imágenes disponible | Configuración de CLI | Configuración de CLI |
| `openai` | `OPENAI_API_KEY` | `gpt-image-1` | `TELLS_OPENAI_IMAGE_MODEL` |
| `gemini-api` | `GEMINI_API_KEY` | `gemini-2.5-flash-image` | `TELLS_GEMINI_IMAGE_MODEL` |
| `together` | `TOGETHER_API_KEY` | `black-forest-labs/FLUX.2-dev` | `TELLS_TOGETHER_IMAGE_MODEL` |

Las API usan [OpenAI Images](https://developers.openai.com/api/reference/resources/images/methods/generate), [Gemini image generation](https://ai.google.dev/gemini-api/docs/image-generation) y [Together Images](https://docs.together.ai/docs/quickstart-flux). Los modelos de anulación deben admitir generación de imágenes y devolver datos de imagen PNG. Ambas CLI se ejecutan con stdin cerrado en espacios de trabajo temporales nuevos que se eliminan después de cada lámina. Las llamadas a las API usan `fetch` global; no se instala ningún SDK. `--timeout` limita la generación de cada lámina en segundos (predeterminado: 600).

El directorio de salida predeterminado es `.tells/art/`. `--out dir` lo cambia:

- `sheet-1.png`, `sheet-2.png`, etc. conservan las láminas generadas sin procesar.
- Los slugs de tema como `pan-de-campo.png` contienen recortes transparentes con ocho píxeles de relleno. Los slugs duplicados reciben sufijos numéricos.
- `art.json` registra `provider`, `prompt`, `style`, `palette` y `files: [{subject, file, width, height}]`. Para varias láminas, `prompt` es un arreglo en el orden de las láminas; de lo contrario es una cadena. Las rutas de archivo son relativas al directorio de salida.

`--json` imprime ese manifiesto en stdout. Si la cantidad de stickers detectada difiere de la cantidad solicitada, el comando igual guarda cada sticker detectado e incluye `mismatch: [{sheet, expected, found}]`. Los stickers adicionales tienen sujeto nulo y un nombre de archivo `extra-<sheet>-<position>.png`. Las asignaciones siguen el orden de lectura y requieren inspección cuando falta o sobra un sticker.

Sin ningún proveedor disponible, el comando imprime una línea que enumera los proveedores admitidos y termina con código 3, lo que permite a quien lo llama recurrir a íconos geométricos simples. Los argumentos inválidos o las fallas de generación terminan con código 2. El decodificador admite PNG no entrelazados de 8 bits en escala de grises, RGB, paleta, escala de grises con alfa y RGBA; las imágenes no admitidas fallan con un error.

Abrir los PNG y revisarlos antes de usarlos.

## Licencia

MIT.
