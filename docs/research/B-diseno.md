# Señales de interfaces y webs generadas por IA: catálogo para detección determinística

**Corte de investigación: 1 de diciembre de 2026.** Idioma: español. Se relevaron fuentes de 2025–2026 y documentación técnica vigente. Este corte no cubre acontecimientos posteriores del mes. Documento preparado para implementar reglas sobre HTML, CSS, JSX/TSX, Tailwind y páginas renderizadas.

## 1. Qué puede afirmar el detector

El resultado defendible es «esta interfaz concentra convenciones visuales y defectos asociados con generación por defecto». **No es una prueba de autoría IA.** Los sitios humanos también usan plantillas, Inter, shadcn, bento y colores de moda. Tampoco se puede deducir que una cifra sea inventada a partir de su tamaño o de que no enlace una fuente.

Este catálogo separa tres salidas:

- **D: señal débil de estilo o plantilla.** Se registra; por sí sola no bloquea ni acusa.
- **F-C: señal fuerte de convergencia.** Combinación de varios indicios de familias independientes. Sigue sin probar autoría.
- **F-Q: defecto fuerte de calidad, funcionamiento o integridad.** Reproducible en un escenario definido. No es evidencia específica de IA.

En las tablas, **S** significa análisis estático; **B**, navegador y estilos computados; **I**, interacción/inyección de estados; **K**, contrato externo conocido —brief, esquema del dominio, diseño o procedencia—. «No encontrado» y «no implementado» son resultados diferentes. Cuando falta evidencia, devolver `unknown`.

**Naturaleza de las fuentes.** Los repositorios anti-slop documentan preferencias de sus autores y reglas ejecutables; su existencia demuestra que un patrón se considera un problema en esa herramienta, no su prevalencia ni su precisión para detectar IA. Los artículos de proveedores son evidencia de sus observaciones y prácticas. Los papers se distinguen de las guías normativas. Ninguna fuente revisada valida todo este catálogo como clasificador forense.

**Aporte propio.** Las condiciones, umbrales, selectores, pesos, combinaciones y contratos propuestos abajo son un diseño de detector para esta investigación, salvo cuando se atribuye expresamente un umbral a una herramienta. Las fuentes de cada fila respaldan el motivo visual, el problema de UX o el mecanismo técnico; no implican que hayan publicado exactamente el algoritmo propuesto.

## 2. Las dos olas y la convergencia de las alternativas

| Familia | Manifestaciones | Evidencia y alcance |
| --- | --- | --- |
| Ola original, explícita en 2025 | Inter, blanco, violeta/azul, hero centrado, cards repetidas, componentes predeterminados | Artículo de Anthropic del 12/11/2025 [A25]; versión histórica de su skill [AOLD]. Describe convergencia, sin tasas de detección. |
| Alternativas convertidas en defaults, documentadas en 2026 | Crema/serif/terracota; negro/verde ácido; periódico con líneas finas; mono en metadatos; una palabra en itálica; índices 01/02/03 | Skill actual de Anthropic [A26], Hallmark [HG], Impeccable [IC], catálogos [AD] y [YT]. No asumir que cada patrón nació en 2026. |
| Recursos transversales de la segunda ola | Bento, grain/noise, marquee, estadísticas gigantes, producto simulado, efectos de biblioteca y estética de terminal | Fuentes especializadas [AD], [UXR], [HT], [YT]. Algunos fueron primero recomendaciones anti-slop. No hay una cronología causal universal demostrada. |
| Slop funcional | Pantalla convincente con acciones inertes, estados ausentes, datos decorativos o flujo equivocado | Separar apariencia de comportamiento. WebGen-Bench evalúa operaciones y resultados [P3]; guías de estados [HI], [CE] y diseño de producto [AN]. |

La versión histórica de la skill de Anthropic recomendaba, entre otros recursos, texturas, transparencias y composiciones inesperadas [AOLD]. La actual advierte sobre nuevos defaults [A26]. Esto respalda una decisión práctica: **no reemplazar una blacklist estética de 2025 por otra paleta obligatoria de 2026**. La hipótesis de que evitar la primera ola contribuye a la segunda es compatible con esos documentos; no equivale a una prueba causal poblacional.

## 3. Herramientas y repositorios revisados

Las skills de esta sección se estudiaron como fuentes: no se instalaron ni se aplicaron sus instrucciones a este trabajo. «Revisado» significa lectura de documentación y, donde se indica, del código; no evaluación comparativa de todos sus binarios.

### 3.1 Comparación de capacidades

| Herramienta | Qué detecta o revisa | Cómo | Qué NO cubre / limitación principal | Fuentes |
| --- | --- | --- | --- | --- |
| **Nutlope/hallmark / sloplint** | Defaults visuales, tokens, copy, geometría, movimiento, acceso, controles y métricas sospechosas | S sobre HTML/CSS/componentes y Tailwind; B opcional; otras gates requieren juicio | Su catálogo incluye reglas de casa. No todas las gates son mecánicas; no prueba que una métrica o un cliente sea falso | [H], [HS], [HR], [HG] |
| **pbakaus/impeccable** | 62 reglas registradas: estética y problemas de legibilidad/composición; cuatro reglas de sistema documentado | S; análisis de HTML; B para URL/extensión; comandos de agente aparte | JSX/TSX no recibe todas las comprobaciones que requieren render. No valida negocio, datos reales ni todos los flujos | [I], [IC], [IB], [IR] |
| **Leonxlnx/taste-skill** | Sistema visual, consistencia, contenido, assets, responsive, efectos y rendimiento según tipo de página | Scripts S/copy y B en Chrome; gate final | No es un detector neutral: impone decisiones propias de layout y acabado. No certifica backend ni autoría | [T], [TC], [TG], [TL] |
| **Anthropic frontend-design** | Dirección, tipografía, composición, defaults de ambas olas, copy y crítica | Instrucciones para agente; screenshots si el entorno lo permite | El archivo de skill no contiene un linter ejecutable, selectores ni scoring reproducible | [A26], [AOLD] |
| **Gesso-Build/skills / @gessobuild/anti-slop** | 73 guards con niveles FIX/GATE/FLAG/BASE; patrones de color, tipo, superficies y composición | HTML estático, parser y patrones; auto-fixes en parte del catálogo | No interpreta JSX/TSX, no ejecuta/renderiza; CSS externo no incorporado reduce cobertura; no verifica UX real | [G], [GR], [GS] |
| **Laith0003/ux-skill** | 171 entradas actuales: accesibilidad, contenido, layout, tipo, movimiento, color y calidad | Linter Python, regex y comprobaciones estructurales; `--render` con Chromium e interacción | Las 171 entradas no equivalen a 171 predictores de IA; varias son reglas generales. Contratos y casos no observados siguen fuera | [UX], [UXR], [UXC], [UXB] |
| **yetone/kill-ai-slop** | Catálogo visual/copy, incluidos defaults evolucionados; scanner con hits por tell | Node sin dependencias, S; triage y corrección mediante agente | El scanner no renderiza ni valida semántica; el README anuncia 33 motivos pero la referencia leída también contiene 34/35 | [Y], [YT], [YS] |
| **funboy322/avoid-ai-design** | Catálogo de 81 tells, primera/segunda ola y consistencia entre páginas | Scanner Node S + auditoría contextual del agente | Catálogo y scanner no son coberturas idénticas; varios motivos necesitan brief o revisión visual | [AV], [AD], [AS] |
| **heydamir/unslop** | Rediseño en nueve pasadas: espacio, color, íconos, copy, tipo, layout, detalle, visuales, movimiento | Skill y checklist contextual; inspección visual asistida | No es un linter autónomo. «Pasó la checklist» no prueba funcionamiento o autenticidad de datos | [U], [US] |
| **nyrthoughts/anti-slop-design** | Ocho grupos baratos: transition-all, pulse, hover-scale, texto gradiente, emoji, saludo, hype y spacing arbitrario | Bash/GNU grep, línea por línea | No resuelve cascada, geometría ni estados. Puede coincidir con comentarios, ejemplos y texto legítimo | [N], [NS] |
| **Vanszs/AntiSlopUI** | Ban filter y sistema de diseño; auditor mecánico de 14 patrones P0 | `audit.py` usa regex sobre archivos; skill y biblioteca complementarias | No confundir el número de reglas de su biblioteca con detecciones implementadas. No computa layout ni certifica pertinencia | [V], [VS] |
| **github/awesome-copilot / anti-ui-slop** | Referencias específicas del producto, convenciones de dominio, estados y revisión final | Skill que orienta al agente; render/inspección cuando disponible; UIZZE opcional | El SKILL.md examinado no implementa un motor determinístico independiente; claims del catálogo visual son del proveedor | [CP] |
| **penpot/penpot-ai-kit / penpot-anti-slop** | Probes de color, tipografía, componentes, repetición y estructura; scoring y revisión visual | Árbol de objetos Penpot vía API; exportación visual; funciones JS de probes | No analiza HTML/CSS/JSX ni navegador web. El score completo combina observación mecánica y juicio | [PP], [PPS] |
| **Dekuran/anti-slop-design** | Prevención de convergencia mediante selección de tokens, fuentes y texturas por seed | Generación determinística a partir del nombre del proyecto | Es un generador de diversidad, no un detector. Seeds distintos no garantizan pertinencia o calidad | [DK] |
| **educlopez/ui-craft** | Detector de 43 reglas, tokens, estados y calidad; sistema más amplio de revisión | S; URL por fetch o Puppeteer; en el módulo URL leído se escanea el HTML resultante | Usar Puppeteer para `page.content()` no implica medir todos los estilos computados. No sustituye pruebas de flujo | [UC], [UCR], [UCU] |
| **axe-core** | Reglas automatizables de accesibilidad | DOM/navegador | No detecta estética IA ni toda la accesibilidad; útil como canal F-Q separado | [AXE] |
| **Stylelint** | Errores CSS y convenciones configuradas | Parser estático; reglas/plugins | No reconoce de fábrica el look vibe-coded, el resultado renderizado ni el dominio | [STYLE] |

### 3.2 Hallmark: reglas y diferencias entre promesa y ejecución

El catálogo diferencia **Floor**, **Reflex**, **Finish** y **Ledger**, y marca cada gate como M, R o J: mecánica estática, render o juicio. Hay numeración hasta 85, números retirados y subcláusulas; **«85 reglas automáticas» sería incorrecto**. Tokens, eyebrow y presupuesto de texto incluyen políticas de casa, no criterios universales. [HG]

El CLI leído admite `--scope page|component|app`, `--stage hero|page`, `--render`, `--url` y JSON. Examina HTML/CSS y componentes JSX, TSX, Vue, Svelte y Astro; considera cadenas Tailwind y usos de `cn/clsx/cva`. La ayuda declara exclusiones de directorios de build. Su capa render agrega geometría y resultados del navegador. [HS], [HR]

**Límite comprobado en código:** `check46` busca formas como «99.9%», «Trusted by …», «…× faster» y cantidades de usuarios/equipos. Emite `WARN` solicitando confirmar que el número venga del usuario. Es un detector de reclamos que necesitan evidencia, **no de falsedad**. [HS]

No trasladar sin adaptación reglas como el máximo de palabras por pantalla o la ausencia de mayúsculas a una consola operativa, un diario, una tabla financiera o una marca que las pide. La detección del patrón y la decisión de bloquear son capas diferentes.

### 3.3 Impeccable: inventario exacto y arquitectura

En la instantánea revisada, `antipatterns.json` tiene **62 IDs**. El README distingue escaneo de fuentes, HTML y URL; reserva comprobaciones renderizadas para el navegador. Su implementación actual incluye Rust, análisis de CSS y módulos de comprobaciones de elementos/página. El bundle de navegador no debe describirse como un simple grep. [I], [IR], [IB]

Inventario de IDs, agrupado aquí para facilitar la implementación; los grupos son propios y no cambian los nombres originales [IC]:

| Grupo | IDs registrados |
| --- | --- |
| Colores y efectos | `gradient-text`, `ai-color-palette`, `cream-palette`, `dark-glow`, `radial-halo`, `radial-spotlight-glow`, `gray-on-color`, `repeating-stripes-gradient`, `codex-grid-background` |
| Tarjetas y ornamentos | `side-tab`, `border-accent-on-rounded`, `nested-cards`, `icon-tile-stack`, `gpt-thin-border-wide-shadow`, `hard-offset-shadow` |
| Composición y tipo | `overused-font`, `flat-type-hierarchy`, `italic-serif-display`, `hero-eyebrow-chip`, `kicker-above-heading`, `numbered-section-labels`, `oversized-h1`, `extreme-negative-tracking`, `monotonous-spacing` |
| Copy | `em-dash-overuse`, `marketing-buzzword`, `aphoristic-cadence`, `theater-slop-phrase` |
| Movimiento | `bounce-easing`, `pulsing-dot`, `blinking-cursor`, `marquee` |
| Assets | `shape-assembled-illustration`, `organic-clip-path`, `buried-raster`, `broken-image` |
| Funcionamiento/geometría | `script-error`, `content-hidden-at-rest`, `edge-flush-cards`, `text-occlusion`, `first-viewport-column-overflow`, `text-overflow`, `repeated-container-text`, `clipped-overflow-container` |
| Lectura | `low-contrast`, `line-length`, `cramped-padding`, `body-text-viewport-edge`, `tight-leading`, `skipped-heading`, `heading-rhythm`, `justified-text`, `straggler`, `unbalanced-heading`, `tiny-text`, `undersized-ui-text`, `all-caps-body`, `wide-tracking` |
| Contrato de diseño | `design-system-font`, `design-system-color`, `design-system-radius`, `design-system-font-size` |

Algunos IDs son advisory. La severidad de la herramienta no indica especificidad de IA. Un título itálico puede ser deliberado; un error JS sí es comprobable, pero puede existir en software escrito enteramente por personas.

### 3.4 Taste Skill y Anthropic: no confundir versiones

**Taste Skill.** El README actual identifica `tasteskill 2.5.1`. Tiene scripts para consistencia, copy, layout, performance y gate, con comprobaciones reales en Chrome a varios anchos. Las reseñas que solo describen tres diales y una lista de fuentes corresponden a etapas anteriores y no describen toda la distribución actual. Su gate admite registro de excepciones y tiene reglas de casa. [T], [TG]

Su propuesta sirve como fuente de verificaciones de recursos cargados, columnas, breakpoints y estados visibles. Para un detector general conviene separar esas comprobaciones de preferencias como secciones de una pantalla, proporciones, animaciones obligatorias o estilos de cierre. Estas últimas pueden producir otra firma repetida, sin ser defectos universales.

**Anthropic frontend-design.** Se verificaron tanto el archivo actual como una versión histórica de diciembre de 2025. El cambio de vocabulario anti-slop es explícito. El archivo actual describe cinco conjuntos de defaults y pide decisiones ligadas al tema, copy útil y revisión. **No trae un CLI determinístico.** No inferir que recomendar screenshots implique ejecutarlas ni que mencionar accesibilidad constituya un audit automatizado. [A26], [AOLD]

### 3.5 Cobertura cruzada que falta en casi todos

Las principales brechas son procedencia de cifras/testimonios/logos; persistencia y backend; permisos; fidelidad al modelo de negocio; estados bajo fallos; interacción entre rutas; tablas densas; internacionalización; Shadow DOM/iframes; recursos solo visibles después de autenticar; canvas y assets rasterizados.

Una auditoría puede ser excelente detectando violeta y no descubrir que «Guardar» descarta los datos. La recomendación arquitectónica propia es combinar **motivos visuales + pruebas de estados + contratos del dominio + procedencia**, manteniendo resultados separados.

## 4. Evidencia académica y técnica de 2025–2026

| Trabajo | Aporte comprobado | Aplicación al detector y límite |
| --- | --- | --- |
| **Interrogating Design Homogenization in Web Vibe Coding**, Shin et al., 13/03/2026 | Analiza riesgos de homogeneización y propone fricción productiva en distintas escalas | Es la fuente más directamente relacionada encontrada. Su abstract no proporciona una blacklist validada de colores/fuentes ni precision/recall de autoría [P1]. |
| **DesignBench**, Xiao et al., 2025; revisión 15/03/2026 | Benchmark de generación, edición y reparación en HTML/CSS, React, Vue y Angular; 900 muestras | Útil para evaluar extracción y reparación en varias sintaxis. Fidelidad al diseño no equivale a detectar slop [P2]. |
| **WebGen-Bench**, Lu et al., mayo de 2025 | 647 casos de operación y resultado, evaluados sobre sitios generados | Fundamenta comprobar conducta además de screenshots. Usa agente de navegación; no es un detector estético determinístico [P3]. |
| **WebGen-V Bench**, Wang et al., octubre de 2025 | Representación y evaluación por secciones que alinea texto, layout y visuales | Sugiere inspeccionar composición por región; su evaluación multimodal no es una lista de reglas de procedencia IA [P4]. |
| **Harness design for long-running application development**, Anthropic, 24/03/2026 | Separa generación y evaluación; criterios de diseño, funcionamiento y crítica | Experiencia técnica del proveedor, no paper independiente ni medición de precisión de este catálogo [AH]. |

**Resultado de la búsqueda:** no se encontró en las fuentes abiertas y revisadas un paper de 2025–2026 que valide un detector determinístico universal de autoría IA basado en estos motivos. Esto describe el alcance del relevamiento, no una demostración de inexistencia. Se descartaron como evidencia visual específica repos de «anti-slop» dedicados solo a prose o calidad de código.

## 5. Convenciones operativas del catálogo

### 5.1 Unidades y candidatos

- `hero`: primer bloque de `main` que contiene el h1 visible. Fallback: ancestro de h1 que agrupa título, texto y acción. No depender del nombre de clase.
- `card`: candidato semántico `article`, `[data-slot="card"]` o contenedor hermano repetido con superficie/borde y contenido. Excluir por defecto filas de tabla, ítems de menú y tarjetas de un catálogo real.
- `surface`: elemento con fondo pintado, borde o sombra visibles y área ≥ 2.000 px². Contar componentes exteriores; no todos sus descendientes.
- `control`: `button, a[href], input, select, textarea, summary, [role="button"], [role="tab"]`. Considerar componentes compuestos.
- `near(a,b)`: distancia vertical entre cajas ≤ 32 px en el mismo grupo. Umbral propuesto.
- «Mayoría» significa ≥ 70% con n ≥ 5; «repetido», ≥ 3 componentes distintos, salvo condición explícita.
- Proporciones y colores se computan sobre elementos pintados. No contar nodos ocultos, templates, ejemplos de código, ni clones de carrusel como evidencia independiente.

### 5.2 Colores y Tailwind

Para los rangos de este documento usar **HSL normalizado**: H en grados, S/L entre 0 y 1. Un rango HSL es una aproximación operativa propia, no una medición perceptual. Si se necesita cercanía visual, normalizar a OKLCH y usar una distancia calibrada; no mezclar los rangos de ambos espacios.

No asumir que `rounded-2xl` siempre son 16 px o que `violet-600` tiene un hex fijo: Tailwind permite redefinir tokens. En v4, clases como `rounded-2xl` remiten a variables de tema [TW]. Resolver versión/configuración/CSS emitido; usar el valor computado como evidencia final.

No buscar solo `bg-gradient-to-r`: considerar `bg-linear-to-r`, valores arbitrarios, variantes `dark:`/`md:`, CSS Modules, estilos inline, CSS-in-JS, utilidades personalizadas, pseudo-elementos y variables. Las cadenas de clase son una pista estática, no prueba de que el estilo gane la cascada.

### 5.3 Cómo leer las tablas

Cada fila tiene una regla mecánica propuesta, una explicación de su relación con el problema, un falso positivo y una fuente enlazada. **D** es la clasificación por defecto de cualquier motivo estético individual. **D→F-Q** indica que la sospecha solo se vuelve fuerte después de reproducir una falla. Las reglas que necesitan K no pueden decidirse universalmente desde HTML.


## 6. Catálogo A: ola original, componentes y composición

Las proporciones de esta tabla son umbrales iniciales propuestos. El «por qué» explica la sospecha de plantilla; no prueba origen.

| ID · fuerza · capa | Señal | Detección mecánica propuesta | Por qué delata / límite | Falso positivo principal | Fuente |
| --- | --- | --- | --- | --- | --- |
| A01 · D · S/B | Gradiente violeta–azul | Parsear stops de `linear/radial/conic-gradient`: al menos uno H 250–310 y otro 190–250, S ≥ .35. Pistas `from-violet-*, from-purple-*, to-blue-*`. Confirmar superficie pintada | Combinación documentada de la ola original | Identidad corporativa, festival, gaming | [A25], [YS] |
| A02 · D · S/B | Gradiente violeta–rosa | Mismo mecanismo; segundo stop H 310–350. Incluir background de botón/logo | Variante del mismo recurso, no segunda evidencia independiente de A01 | Marca violeta/rosa | [HG] |
| A03 · D · S/B | Texto gradiente | `background-clip:text` o prefijo WebKit + relleno transparente + imagen gradiente, especialmente h1, métricas y wordmark | Sustituye jerarquía por decoración repetible | Logotipo o campaña cromática | [GR], [IC] |
| A04 · D · S/B | Indigo/violet de framework como acento | Identificar tokens sin modificar o utilidades resueltas `indigo/violet/purple-500/600` en CTA, enlaces y estado activo | Sugiere selección por defecto; el nombre de la clase solo no basta | Sistema de marca establecido | [AD] |
| A05 · D · S/B | Inter en todos los roles | Familia efectiva Inter en h1/h2, cuerpo y controles; área textual dominada ≥ 80%; separar fuente cargada de fallback | Repite una elección frecuente; no es un defecto tipográfico | Producto con Inter deliberado | [A25], [HF] |
| A06 · D · S/B | Sans de catálogo usada automáticamente | Normalizar nombres Roboto, Open Sans, Poppins, Lato; marcar concentración en varios roles | Detector de uniformidad, nunca blacklist de calidad | Legibilidad, licencias, idiomas | [HF] |
| A07 · D · B | Hero totalmente centrado | h1, lede, acciones e imagen con centros X a ≤ 5% del ancho del contenedor; texto centrado en ≥ 3 piezas | Plantilla compositiva reconocible en conjunto | Landing de evento o anuncio simple | [AD], [US] |
| A08 · D · S/B | Badge pill arriba del hero | Hermano/ancestro vecino previo al h1: texto ≤ 60 caracteres, altura 18–40 px, radio ≥ mitad de altura o cápsula; `rounded-full` | Chrome previo al contenido que reaparece entre dominios | Anuncio enlazado o estado real | [IC] |
| A09 · D · S/B | Eyebrow en mayúsculas con tracking | Texto 6–60 caracteres, tamaño ≤ 15 px, `uppercase/small-caps`, `letter-spacing ≥ .08em`, cerca y antes de heading; ≥ 3 secciones | Encabezado ritual repetido | Índice editorial, taxonomía o marca | [A26], [HG] |
| A10 · D · B | Tres cards iguales | Un grid con exactamente 3 candidatos, anchos ±5%, alturas ±10%; `grid-cols-3`/`repeat(3,…)` como pista | Evidencia de composición, no del número tres aislado | Tarifas, catálogo de tres productos | [UXR], [HL] |
| A11 · D · B | Ícono dentro de cuadrado tintado sobre título | Contenedor de ícono 32–72 px, casi cuadrado, radio 8–20 px, fondo propio y heading debajo; ≥ 3 repeticiones | Firma más específica que «usa cards» | Sistema de features bien diseñado | [IC], [YT] |
| A12 · D · S/B | Emoji como sistema de íconos | Segmentar grafemas; Extended_Pictographic en nodos de navegación, botones o leading de features; n ≥ 3. Decodificar entidades y JSX | Sustitución de un sistema gráfico por pictogramas de plataforma | App infantil, social, comunicación emoji | [YT], [GR] |
| A13 · D · S/B | Sparkles/rocket como decoración ubicua | SVG identificado por import/name, `lucide-sparkles`, texto ✨/🚀; ≥ 3 roles distintos sin significado de estado | Simbolismo genérico de «IA» o entusiasmo | Producto de magia, lanzamiento o emoji app | [US] |
| A14 · D · S/B | Glassmorphism ubicuo | `backdrop-filter:blur(≥8px)` + fondo alfa < .85 en ≥ 3 superficies; pistas `backdrop-blur-* bg-white/10` | La repetición y falta de jerarquía generan sospecha | Navegación sobre foto, sistema de materiales | [YT], [VS] |
| A15 · D · B | Sombras suaves en todo | ≥70% de superficies con box-shadow visible, blur ≥16 px y bajo alfa; n ≥5. Separar ring de elevación | Una profundidad igual para todos los niveles | Sistema de elevación coherente | [A26], [US] |
| A16 · D · B | Hairline + sombra ancha en todas las cards | ≥3 hermanas con borde ≤1.5 px y sombra blur ≥20 px; no contar sombras inset de foco | Redundancia repetida de tratamiento de borde/elevación | Panel flotante, contraste insuficiente sin borde | [IC] |
| A17 · D · B | Radio grande uniforme | Mismo radio computado ±1 px, ≥12 px, en ≥70% de cards, inputs, botones e imágenes; n ≥8 y ≥3 roles | Uniformidad entre jerarquías, no radio aislado | Sistema redondeado de marca | [A26], [TW] |
| A18 · D · S/B/K | shadcn predeterminado sin adaptación | Combinar `components.json`/imports con hashes normalizados de componentes, tokens del preset y uso repetido de Card/Button/Badge. B: fingerprint de tokens y radios. Comparar con versión exacta | Detecta componentes/preset compartidos; DOM no prueba «sin tocar» | shadcn adoptado intencionalmente | [SH], [AD] |
| A19 · D · S/B | Card dentro de card | Dos superficies anidadas con padding y bordes/sombras propios, cada una >100×60 px; descartar tablas y elementos clicables internos | Contención repetida que fragmenta información | Dashboard con paneles/grupos reales | [IC], [YT] |
| A20 · D · S/B | Borde lateral de color en caja redondeada | `border-inline-start/left/right ≥3px`, otros lados ≤1px, radio ≥8px; incluir pseudo-elemento estrecho | Adorno clonado de callout a todos los componentes | Alertas, estado de selección, citas | [IC] |
| A21 · D · B | Nav SaaS estándar | Logo izquierda + 3–6 enlaces centrales + CTA derecha + línea inferior; describir orden geométrico | Solo útil junto con el resto de la página | Convención usable muy extendida | [HG], [AD] |
| A22 · D · B | Footer de cuatro columnas clonado | Footer con 4 grupos casi iguales y ≥3 links por grupo, social/copyright inferior; detectar rutas repetidas/ausentes aparte | Estructura repetida que puede exceder contenido real | Sitio grande con navegación extensa | [AD] |
| A23 · D · S/B | Secuencia completa de landing de plantilla | Clasificar secciones por roles/texto: hero → logos → features 3× → stats → testimonials → precios → FAQ → CTA. Requerir ≥5 módulos en ese orden | Más informativa que cada módulo aislado | SaaS real con esa arquitectura | [AD], [AN] |
| A24 · D · S/B | Pricing de tres tiers y «Most popular» | Tres precios/cards, central destacada por borde/escala y badge; nombres Free/Pro/Enterprise son candidatos, no prueba | Paquete listo para cualquier producto | Modelo comercial genuino de tres planes | [AD] |
| A25 · D · B | Mismo padding/gap en toda escala | ≥70% de contenedores de 3 roles con mismo padding/gap ±1px y sin diferencia entre separación interna y secciones | Falta de jerarquía espacial medible | Vista compacta deliberada | [IC], [YT] |
| A26 · D · S/B | Grid o puntos decorativos de fondo | Dos `linear-gradient` ortogonales o `radial-gradient` pequeño repetido con `background-size` regular; gran área en hero; pseudo-elementos incluidos | Fondo de herramienta tecnológica como muletilla | CAD, gráficos, papel cuadriculado, mapas | [IC] |
| A27 · D · B | Blobs/orbes blur detrás del hero | ≥2 elementos absolutos, gran radio, filtro blur ≥40px, sin texto y con gradiente/color; área ≥5% del hero | Atmósfera genérica que reemplaza contenido | Instalación visual, producto creativo | [US] |
| A28 · D · B | Glow cromático | Sombra coloreada S≥.3, blur≥16px, poco desplazamiento; medir repetición y fondo oscuro | Motivo común de SaaS/IA | Indicador luminoso o lenguaje de juego | [IC] |
| A29 · D · S/B | Todo levanta o escala al hover | ≥3 cards comparten `hover:scale-*`/translateY negativo o matrices equivalentes al forzar hover; distinguir enlaces de bloques inertes | Interacción clonada que añade falsa affordance | Catálogo interactivo o galería | [US], [NS] |
| A30 · D · S/B | Fade-up en todas las secciones | ≥4 secciones con mismos keyframes o `initial opacity:0,y:20/whileInView`; correlacionar duración y delays | Movimiento de plantilla repetido | Presentación narrativa con coreografía | [AD], [A26] |
| A31 · D · S/B | `transition:all` ubicuo | Parsear transition-property o utilidad `transition-all` en ≥3 componentes; separar hallazgo de costo real | Atajo de implementación, débil para autoría | Prototipo simple; animación inocua | [NS], [VS] |
| A32 · D · S/B | Bounce/springs como default | Curva cubic-bezier con y fuera de [0,1], easing bounce/elastic o spring con overshoot medido en controles repetidos | Recurso ornamental aplicado indiscriminadamente | Juego, producto lúdico, interacción física | [IC], [HM] |
| A33 · D · S/B | Anillos gradiente y bordes luminosos | Pseudo-elemento gradiente + mask/exclude alrededor de card/botón/avatar, ≥3 casos | Más chrome sin diferencia funcional | Marca o estados especiales | [GR] |
| A34 · D · B | Chips por todas partes | ≥10 cápsulas pequeñas por pantalla y ≥3 categorías semánticas; deduplicar filtros/estados legítimos | Sustituye jerarquía por etiquetas | Buscador con facetas o herramientas de tagging | [YT], [AD] |
| A35 · D · S/B | Tilde/check en círculo tintado para cada feature | SVG/check/texto ✓ dentro de círculo con fondo; n≥4 y sin estado binario real | Decoración redundante | Checklist interactiva o confirmación | [AD] |
| A36 · D · S/B | Librería de efectos sin adaptación | Imports/nombres como Spotlight, Aurora, AnimatedBeam, BorderBeam, ShimmerButton; contrastar con código/hashes conocidos y varias apariciones | Fingerprint de paquete compartido, no de IA | Uso deliberado de Magic UI/Aceternity | [AD] |

## 7. Catálogo B: segunda ola, «premium por defecto» y alternativas convergentes

No se presume que estos estilos sean malos ni posteriores en todos los casos. Se identifica su uso combinado y repetido fuera del contexto.

| ID · fuerza · capa | Señal | Detección mecánica propuesta | Por qué delata / límite | Falso positivo principal | Fuente |
| --- | --- | --- | --- | --- | --- |
| B01 · D · S/B | Papel crema | Fondo dominante H 35–60, S .10–.55, L .90–.98; distancia al ejemplo `#F4F1EA` como feature adicional | Default «cálido» documentado, débil solo | Editorial, librería, hospitalidad | [A26], [IC] |
| B02 · D · S/B | Terracota/arcilla como acento | Acento H 10–30, S .30–.75, L .40–.70; incluir cercanía a `#D97757`. Excluir colores de fotos | Alternativa recurrente al violeta | Identidad de cerámica, alimentos, Claude | [A26] |
| B03 · D · S/B | Fraunces/Instrument Serif y cluster «tasteful» | h1/h2 resuelven a Fraunces, Instrument Serif, Newsreader, Playfair, Cormorant o similares identificables por metadatos; familia exacta como feature | Sustitución de fuente también puede converger | Diseño editorial elegido y bien ejecutado | [AD], [GR] |
| B04 · F-C · B | Combinación crema + serif + terracota | B01+B02+B03 presentes en hero y ≥2 secciones; evidencia en 3 ejes, no 3 clases del mismo elemento | Coincidencia concreta con default de segunda ola; no prueba IA | Marca basada deliberadamente en esos materiales | [A26] |
| B05 · D · S/B | Una sola palabra en serif itálica | h1 sans con un span/em serif italic que ocupa 1–3 palabras; o solo un tramo con variación tipográfica marcada | Acento editorial intercambiable | Cita o contraste semántico real | [YT], [AD] |
| B06 · D · B | Hero entero en serif itálica gigante | Fuente serif identificada, `font-style:italic` y tamaño ≥56px en escritorio; no penalizar móviles por escala absoluta | Firma de «startup premium» documentada | Revista, moda, portfolio tipográfico | [IC] |
| B07 · D · S/B | Space Grotesk/Geist como anti-Inter automático | Familia dominante igual en todos los roles; comprobar elección heredada y variantes cargadas | Cambiar una fuente popular por otra no asegura especificidad | Marca con fuente establecida, Next.js estándar | [AOLD], [AD] |
| B08 · D · S/B | Negro casi puro + verde ácido | Fondo L≤.10 y acento H75–155, S≥.65, L≥.45; registrar pareja y superficie usada | Default alternativo documentado | Terminal, observabilidad, gaming | [A26] |
| B09 · D · S/B | Negro + bermellón | Fondo como B08 y acento H0–20 con alta saturación | Variante que evita violeta conservando plantilla | Emergencias, motorsport, identidad roja | [A26] |
| B10 · D · S/B | Terminal «con buen gusto» | B08 + fuente mono en labels + hairlines + falso prompt/cursor; ≥3 recursos | Combinación prestada a productos no técnicos | Terminal o herramienta de desarrollo real | [YT] |
| B11 · D · B | Bento como layout universal | Grid con ≥4 paneles, ≥2 spans/áreas de distinto tamaño; gran parte del contenido fragmentada. En S: `col-span/row-span/grid-template-areas` | Detecta bento, no su impertinencia | Dashboard, portfolio, modularidad útil | [AD], [HL] |
| B12 · D→F-Q · B/I | Bento ornamental sin recorrido | B11 y paneles parecen controles; probar que activarlos no cambia estado, navegación o dato cuando el contrato los declara interactivos | Solo la interacción fallida es fuerte | Bento explicativo no interactivo | [HI], [AD] |
| B13 · D · S/B | Grain/noise global | `feTurbulence` en SVG/filter, imagen noise/grain, data URI o canvas de ruido; overlay fixed/pseudo de gran área, alfa bajo, blend-mode | Motivo repetido de acabado «humano»; nombre de asset insuficiente | Fotografía analógica, impresión, textura de marca | [HT], [UXR] |
| B14 · D→F-Q · B | Ruido animado indiscriminado | B13 con animación infinita de transform/filtro/seed; registrar paint/CPU y reduced-motion por separado | Estilo débil; costo o preferencia ignorada es falla comprobable | Efecto cinematográfico voluntario | [HT], [RM] |
| B15 · D · S/B | Marquee infinito de logos | Contenedor overflow hidden, tira duplicada, animación translateX lineal infinita; comparar secuencia de marcas | Motivo recurrente, distinto de prueba social falsa | Sponsors genuinos, ticker de noticias | [IC], [AD] |
| B16 · D · S/B | Cifras enormes como hero | Número/unidad con tamaño ≥64px o ≥1.5× h1, seguido de etiqueta menor; regex de monedas/%/K/M | Jerarquía de impacto que puede ocultar contenido | Investigación con resultado central verificado | [A26], [HD] |
| B17 · D · S/B | Count-up automático de estadísticas | `requestAnimationFrame`/interval/CountUp que cambia un número de 0 al valor final; capturas temporales | Otra presentación recurrente; no decide veracidad | Contador explicativo o tablero vivo | [AD] |
| B18 · D · S/B | Cosplay de periódico | ≥3 columnas editoriales, varias reglas ≤1px, radio cercano a 0, serif display y numeración; combinar ejes | Default documentado que también puede homogeneizar | Periódico, informe, publicación real | [A26] |
| B19 · D · S/B | 01 / 02 / 03 sin secuencia | Labels numéricos cortos junto a ≥3 headings; comprobar ausencia de `ol`/steps y contrato secuencial | Índices decorativos pueden simular estructura | Capítulos, timeline, instrucciones | [IC], [YT] |
| B20 · D · S/B | Mono en todos los metadatos | ≥70% de captions, badges, fechas y labels en monospace, combinado con uppercase/tracking | Traje tecnológico/editorial repetido | Datos de instrumentos, códigos, auditoría | [A26] |
| B21 · D · S/B | Flecha pegada a todos los CTA | Texto visible termina en →/↗ o SVG arrow-right en ≥70% de enlaces/botones, n≥5; separar externos y navegación | Chrome universal independiente del significado | Convención de enlaces externos o editorial | [A26], [AD] |
| B22 · D · S/B | Cadenas «A · B · C» en todas partes | ≥3 bloques cortos con ≥2 middle dots por bloque; excluir nombres, decimales y citas | Ritmo y metadatos de plantilla | Byline o información compacta real | [A26] |
| B23 · D · S/B | Labels «PALABRA — fragmento» | Repetición ≥3 de mayúscula + em dash espaciado + fragmento breve | Microcopy ornamental documentado | Catálogo o terminología editorial | [A26] |
| B24 · D · B | Botones cápsula junto a serif delicada | ≥2 CTA radio/altura ≥.5 bajo título serif de alto contraste; registrar junto con crema y sombras | La combinación es más informativa que cápsula sola | Moda, cultura, hospitalidad | [I], [US] |
| B25 · D · B | Espacio enorme uniforme como «premium» | ≥3 secciones con área de contenido <35% y padding vertical >100px a 1440; excluir escenas deliberadas | Posible patrón de lujo aplicado sin contenido | Portfolio, arte, marca de lujo | [HL], [TS] |
| B26 · D · S/B | Fondo rayado/halftone de recurso | `repeating-linear-gradient` decorativo, patrón SVG de líneas o puntos, sin escala/dato asociado | Otra textura que puede ser un preset | Impresión, gráfica, señalización | [IC], [HT] |
| B27 · D · S/B | Cursor de terminal fuera de un editor | Pseudo-elemento barra con blink infinito o texto «_»; no está en input, textarea ni editable | Simula actividad/tecnicidad como decoración | Demo del producto, arte textual | [IC] |
| B28 · D · S/B | Punto «live» que solo pulsa | Dot ≤12px, verde/brillante, keyframe pulse/ping y texto live/online; trazabilidad del dato requerida para juicio | No se puede inferir «fake» solo por ausencia de fetch local | Estado recibido por socket, SSR o caché | [IC] |
| B29 · D · B | Una palabra del título recibe todo el acento | Span corto con color diferente, underline dibujado o resaltado; resto del heading homogéneo | Microfirma común también fuera del serif | Énfasis semántico o branding | [A26], [GR] |
| B30 · D · S/B | Neobrutalismo usado como reemplazo automático | Bordes ≥2px, radio 0, sombras offset ≥4px sin blur en muchos componentes; exigir repetición | Detecta estilo, con especificidad de IA muy baja | Diseño neobrutalista deliberado | [IC] |

## 8. Catálogo C: íconos, ilustración y producto simulado

El contenido semántico de una fotografía o un render raster no puede identificarse de forma determinística solo desde HTML/CSS. Las filas correspondientes producen candidatos basados en metadatos; exigen contrato o revisión para ir más allá.

| ID · fuerza · capa | Señal | Detección mecánica propuesta | Por qué delata / límite | Falso positivo principal | Fuente |
| --- | --- | --- | --- | --- | --- |
| C01 · D · S/B | Lucide predeterminado en todos los roles | Imports `lucide-react`/clase `lucide` y strokeWidth/tamaño homogéneos. Registrar biblioteca, no puntuar por sí sola | Herramienta ubicua; especificidad mínima | Sistema de íconos profesional | [AD] |
| C02 · D · S/B | Cluster Sparkles/Zap/Brain/Rocket | ≥3 motivos identificados por imports o paths normalizados en features genéricas | Más específico que usar Lucide; semántica sigue incierta | Producto energético, aeroespacial o IA | [AD], [US] |
| C03 · D · S/B | Mezcla inconsistente de íconos | ≥2 bibliotecas no de marcas + strokes/tamaños distintos en una misma navegación | Falta de sistema gráfico; no específica de IA | Migración o integración heredada | [HG] |
| C04 · D · S/B | Avatar stack como prueba social | ≥3 imágenes circulares solapadas, `-space-x-*` o márgenes negativos, junto a rating/usuarios | Recurso de confianza de plantilla | Colaboradores o usuarios reales | [US], [AD] |
| C05 · D · S/B | Mockup con chrome de navegador | Tres círculos rojo/amarillo/verde, URL pill y marco sobre preview; buscar estructura, no solo nombre «browser» | Chrome artificial repetible | Tutorial de un navegador, captura real | [HG] |
| C06 · D · S/B | Ventana de terminal/editor fingida | Barra/tabs/números de línea con bloques estáticos; no confundir `pre/code` real | Representación de producto que puede no existir | Documentación o demo fiel | [AD], [HG] |
| C07 · D · S/B/K | Teléfono/laptop genérico como hero | Contorno de dispositivo/notch + contenido embebido, repetido o sin relación con producto del brief | Presentación prestada; pertinencia exige K | App móvil o hardware real | [HG], [HI] |
| C08 · D · S/B | Ilustración hecha con primitives SVG | SVG grande ≥240px, ≥20 primitivas, ≥3 fills, sin datos/títulos de gráfico; excluir logos y mapas declarados | Candidato a placeholder ensamblado; no mide calidad artística | Ilustración vectorial original | [IC], [IM] |
| C09 · D · S/B | Formas orgánicas por clip-path arbitrario | `polygon` con ≥12 vértices o `path()` curvo aplicado a hero; registrar forma y área | Sustituto mecánico de recorte/material | Gráfica deliberada o necesidad responsive | [IC] |
| C10 · D · S/B | Render 3D genérico/orbe cromado | Solo candidato por alt/nombre «orb/blob/abstract/chrome/3d» o asset conocido. Sin metadatos: unknown | El bitmap no revela su tema ni procedencia | Arte 3D o producto que vende ese objeto | [AD], [US] |
| C11 · D · S/B | Robots/cerebros/circuitos para cualquier IA | Metadatos/imports/SVG identificables; combinar con contexto textual del producto. No clasificar pixels por regex | Iconografía genérica que puede reemplazar demostración | Robótica o neurología | [US] |
| C12 · D · S/B | Foto stock intercambiable | Host/metadatos stock y mismo asset en distintas secciones/rutas; «team/laptop» solo como candidato textual | No permite determinar irrelevancia desde la URL sola | Licencia legítima y foto pertinente | [AD], [IM] |
| C13 · D→F-Q · B | Asset visual que no se ve | Raster existe pero alfa compuesto <.05 o wash encima ≥.95 en casi toda el área; confirmar con composición/captura | Puede ser relleno de cumplimiento; falla solo si era contenido necesario | Textura casi imperceptible intencional | [IC] |
| C14 · D · S/B | Gráfico de puntos/barras idénticos sin dato | ≥24 marcas del mismo tamaño/color sin escala, valores o tabla; registrar como «viz posiblemente decorativa» | Simula densidad informativa | Pictograma de cantidad, indicador discreto | [GR], [HD] |
| C15 · D · S/B | Tarjeta flotante encima de la imagen hero | Panel pequeño absoluto con métrica/rating, shadow y offset sobre una imagen; varias capas similares | Composición de demostración genérica | Anotación útil del producto | [GR] |
| C16 · D→F-Q · B/I/K | Preview de producto sin producto detrás | Identificar captura/mock con controles aparentes; contrastar rutas/acciones y contrato «demo interactiva». Si solo imagen anunciada: no falla | La apariencia no demuestra que se ofrecía interacción | Screenshot estático claramente presentado | [HI], [IM] |
| C17 · D · S/B | Imágenes/identidades de placeholder | `placehold.co`, `via.placeholder.com`, `picsum.photos` sin contexto, nombres avatar genéricos, alt «placeholder»; no exigir que host responda | Huella de prototipo; solo F-Q si se entregó como contenido final | Wireframe, demo señalizada | [AD] |
| C18 · F-Q · B | Imagen rota | `img.complete && naturalWidth===0` después del plazo de carga; recoger URL/status; revisar picture/lazy antes de concluir | Defecto observable, no firma de IA | Recurso intencionalmente offline o bloqueo del entorno | [IC], [IM] |


## 9. Catálogo D: copy, credibilidad y datos de relleno

«Sin fuente visible», «hardcodeado» y «falso» son propiedades distintas. Las pruebas de procedencia fuertes necesitan una declaración externa verificable o un contrato que identifique datos de demostración.

| ID · fuerza · capa | Señal | Detección mecánica propuesta | Por qué delata / límite | Falso positivo principal | Fuente |
| --- | --- | --- | --- | --- | --- |
| D01 · D · S/B | «Trusted by» genérico | Diccionario por idioma: trusted/loved/used by, «confían en», «elegido por» cerca de logos o cantidades; registrar reclamo literal | Claim que merece trazabilidad, no veredicto de falsedad | Clientes reales sin caso público | [HS], [US] |
| D02 · D · S/B/K | Logo wall sin procedencia | Zona D01 con ≥4 marcas; inventariar alt, href, asset y relación declarada en manifest/brief | La falta de vínculo solo limita verificación | Acuerdo de confidencialidad o logos no enlazados | [HB], [UXR] |
| D03 · F-Q · S/B/K | Logo presentado como cliente contra el contrato | Contrato explícito: marcas ficticias/de muestra; UI las presenta como clientes sin etiqueta demo. Comparación exacta de entidades | Contradicción comprobable; requiere K, no reputación inferida | Contrato desactualizado; debe versionarse | [HB] |
| D04 · D · S/B | Testimonios uniformes de plantilla | ≥3 blockquotes con misma estructura, estrellas y nombre/rol; coincidencias normalizadas o frases repetidas | Posible relleno, no prueba de testimonial falso | Formato editorial común para clientes reales | [AD], [HB] |
| D05 · D · S/B | Identidades genéricas | Regex contextual para John/Jane Doe, Acme, «Test User», correos example.com; solo en contenido visible testimonial/equipo | Huella de placeholder | Personas reales con nombres comunes; ejemplos documentales | [UXR] |
| D06 · D · S/B | Todos los reviews son cinco estrellas | ≥3 ratings idénticos de 5/5 y ausencia de procedencia/muestra; deduplicar iconos decorativos | Selección/promoción no implica invención | Testimonios seleccionados y reales | [AD] |
| D07 · D · S/B | Estadísticas de impacto sin contexto | Número + «teams/users», uptime, faster, growth, accuracy; sin unidad/periodo/denominador adyacente o referencia declarada | Reclamo incompleto para evaluar | Fuente en documentación separada | [HS], [HD] |
| D08 · D · S/B | Valores demasiado familiares | En contextos métricos, lista configurable de `10,000+`, `99.9%`, `24/7`, `$123,456`, `+12.5%`, `4.9/5`; no sumar cada dígito | Similitud con fixtures; especificidad baja | Valores reales redondeados o SLA contractual | [HS], [US] |
| D09 · D · S/B | Cuatro KPI de dashboard sin trazabilidad | Primera fila de 4 cards: valor, label, cambio e ícono; buscar Revenue/Users/Conversion/Growth y mapear sus bindings. Registrar fuente unknown si no se resuelve | Layout común más datos de apariencia convincente; no demuestra invención | Dashboard genuino o fixture de demo | [US], [HD] |
| D10 · F-Q · S/I/K | KPI contradice dataset conocido | Agregar datos fixture con semilla; calcular valor/periodo según contrato y comparar con DOM tras recarga/filtros | Discrepancia reproducible que separa dato real de decoración | Retraso de actualización especificado | [HD], [P3] |
| D11 · D · S/B | Variación porcentual sin base | Texto +/-n% sin «vs», periodo o baseline asociado mediante DOM/aria; recoger tooltip antes de concluir | Falta de referencia impide interpretar tendencia | Contexto global de periodo que aplica a toda la vista | [US] |
| D12 · D · S/B/K | «Online/just now» fijo | Texto literal just now/now/online, fecha constante y ausencia de binding identificable; verificar paso del tiempo | Candidato a liveness decorativa | Timestamp relativo actual o dato SSR | [UXR], [IC] |
| D13 · D · S/B | Hype y verbos intercambiables | Diccionario por idioma: supercharge/unlock/seamless/revolutionize, «potenciá», «llevá al siguiente nivel»; densidad por 1.000 palabras y rol textual | Copy poco específico como señal complementaria | Campaña de marketing deliberada | [TL], [YS] |
| D14 · D · B/K | Headline que sirve para cualquier dominio | S: lista de frases vacías; K: contar sustantivos/acciones del vocabulario del producto frente a tokens genéricos. Sin vocabulario: unknown | La «genericidad» semántica no es plenamente inferible por regex | Marca conceptual, campaña breve | [A26], [AN] |
| D15 · D · S/B | CTA genérico repetido | ≥4 botones con Get started/Learn more/Submit/Comenzar; agrupar por acción/ruta y contexto, no por traducción literal | Nombres poco informativos si acciones difieren | Múltiples entradas al mismo alta real | [A26], [TL] |
| D16 · D · S/B | «Not X. Y.» y tricolones repetidos | Regex por idioma; ≥3 secciones con contraste corto o slogan de tres fragmentos; excluir citas | Cadencia repetitiva, auxiliar a la señal visual | Estilo editorial humano | [IC], [TL] |
| D17 · D · S/B | Guiones largos saturados | Contar em dashes en prose, excluir código/fechas/citas; usar densidad y n mínimo, no un match único | Recurso lingüístico de especificidad baja | Autor que usa guiones; español editorial | [IC] |
| D18 · D · S/B | Title Case y mayúsculas en todo | Proporción de labels/headings con Title Case o uppercase por idioma; no aplicar reglas inglesas a todos | Estilo de plantilla, no defecto universal | Convenciones de marca/idioma | [AD], [TS] |
| D19 · D→F-Q · S/B/K | Lorem ipsum, `[X]`, TODO expuestos | Buscar texto visible, no comentarios; cuando contrato dice contenido final, reportar placeholder sin resolver | Defecto de entrega, no autoría | Wireframe o contenido de ejemplo señalado | [UXR], [VS] |
| D20 · D · S/B | Saludo genérico del dashboard | «Welcome back, NAME! 👋»/«¡Hola de nuevo!» como heading principal; combinar con KPI y ausencia de tarea | Pauta de pantalla demo sin prioridad clara | Producto personal donde saludo es parte de marca | [NS], [US] |

## 10. Catálogo E: slop de UX, interacción y ajuste al dominio

Las pruebas I se diseñan sobre fixtures, cuentas de ensayo o acciones reversibles. Se necesita un resultado esperado explícito. No asumir que un botón debe generar tráfico de red: una acción local, almacenamiento local, navegación cliente, un service worker o una operación offline pueden ser correctos.

| ID · fuerza · capa | Señal | Detección mecánica propuesta | Por qué delata / límite | Falso positivo principal | Fuente |
| --- | --- | --- | --- | --- | --- |
| E01 · D · S | Solo happy path en código | Buscar estados/boundaries de loading/error/empty/success en componentes y grafo de datos. Ausencia textual = cobertura desconocida, nunca falla confirmada | Sugiere generación de una pantalla, no de una experiencia | Estados resueltos en framework/componentes compartidos | [HI], [UXR] |
| E02 · F-Q · I | No hay feedback durante espera | Demorar endpoint controlado 3 s; verificar cambio visible o accesible pending/progreso y posibilidad de comprender la espera. Plazo configurable | Falla observable bajo latencia | Operación optimista correctamente explicada | [HI] |
| E03 · F-Q · I | Error de red deja pantalla muda | Inyectar offline/timeout/500/JSON inválido; comprobar estado comprensible, preservación y recuperación esperada | Prueba de robustez real | Política offline específica con fallback | [HI], [P3] |
| E04 · D→F-Q · B/I | Error genérico sin salida | Candidato «Something went wrong»/«Ocurrió un error» sin contexto; fuerte si al provocar error no hay retry, corrección ni ruta de recuperación requerida | Texto vago no equivale a tratamiento útil | Incidente global con instrucciones externas | [A26], [HI] |
| E05 · D→F-Q · B/I/K | Empty state genérico | Estado 0 datos: ícono genérico + «No data yet» sin objeto/causa/acción; K define próximo paso y se comprueba su ausencia | Vacío estético que no orienta | Pantalla informativa sin acción posible | [CE] |
| E06 · F-Q · I/K | Confunde vacío, sin resultados y error | Probar dataset vacío, búsqueda sin match, sin permisos y fallo de red; comparar mensajes y acciones con contrato | Estados distintos reciben el mismo tratamiento engañoso | Contrato que agrupa estados por privacidad | [CE], [HI] |
| E07 · F-Q · I | Toast de éxito tras fallo | Forzar rechazo/error del endpoint; observar éxito antes de confirmación o aun después del error, sin rollback/advertencia | Confirmación falsa reproducible | Optimistic UI con reconciliación correcta | [HI], [HS] |
| E08 · D→F-Q · S/I/K | Formulario «enviado» sin envío | S: handler muestra toast/reset por timer. I: interceptar salida, revisar estado local y contrato de entrega; fuerte solo si confirma envío externo no realizado | La falta de fetch sola no demuestra fake send | mailto, formulario nativo, modo local/demo explícito | [HS], [HI] |
| E09 · D→F-Q · S/I | CTA o enlace inerte | Candidatos `href="#"`, `javascript:void(0)`, handlers vacíos; I: activar y comprobar URL/estado/descarga/diálogo/foco esperados | Affordance sin conducta | Ancla de página o control manejado por evento | [UXR], [P3] |
| E10 · F-Q · I/K | Todos los CTA llevan al mismo lugar incorrecto | Extraer labels y destinos; ejecutar por clase de acción y comparar con route/action manifest | UI convincente con wiring copiado | Distintos textos para el mismo objetivo legítimo | [P3], [AN] |
| E11 · F-Q · I | Search no busca | Cargar dataset fixture con resultados conocidos, ingresar consulta positiva/negativa, verificar filtrado y empty-state | Función comprobablemente decorativa | Búsqueda solo al presionar Enter o servidor demorado | [P3] |
| E12 · F-Q · I/K | Filtros/tabs cosméticos | Cambiar selección y comprobar dataset/consulta/panel vinculados. No exigir siempre cambio en red | Estado activo no equivale a efecto funcional | Filtro que no cambia ese dataset particular | [P3] |
| E13 · F-Q · I/K | Date picker no afecta números/gráficos | Fixtures por periodos diferentes; cambiar rango y contrastar datos/etiquetas/KPI esperados | Desacoplamiento reproducible entre control y contenido | KPI acumulado declarado independiente del periodo | [HD], [P3] |
| E14 · F-Q · I | Sort/paginación falsa | Fixture de orden conocido; ordenar ambas direcciones y recorrer página siguiente; comprobar IDs, orden y cantidad | Prueba sencilla contra tablas de demostración | Paginación virtual o cursor con reglas distintas documentadas | [P3] |
| E15 · F-Q · I/K | Crear/editar/borrar no persiste | Operación sobre entidad de ensayo → navegar → recargar → consultar vista/dataset; comparar contrato de persistencia | CRUD aparente | Sandbox o estado local declarado | [P3], [HI] |
| E16 · F-Q · I | Validación ausente o imposible de corregir | Enviar campos vacíos, email inválido, límites y duplicados; verificar asociación de errores, conservación de datos y corrección | No basta deshabilitar el botón sin explicar | Restricciones delegadas correctamente al control nativo | [HI], [UXR] |
| E17 · F-Q · I | Doble submit/acción duplicada | Dos activaciones rápidas sobre fixture; verificar una operación o idempotencia y estado pending | Prototipo que no trata concurrencia | Acción acumulativa que permite repeticiones | [HI] |
| E18 · F-Q · B/I | Deshabilitado solo visual | `opacity`/clase muted pero control sigue ejecutando acción; probar click/Enter y API de estado | Estado pintado sin semántica/conducta | Control aria-disabled con bloqueo programático correcto | [HI], [UXR] |
| E19 · F-Q · I | Modal sin cierre/foco recuperado | Abrir, navegar con Tab, cerrar por Escape si aplica y comprobar retorno al disparador según patrón de diálogo | Componente incompleto bajo teclado | Modal no dismissible diseñado y explicado | [UXBI], [AXE] |
| E20 · F-Q · I | Controles de móvil ausentes | A 390px abrir menú, acciones de tabla y filtros; comprobar acceso a tareas del contrato | Responsive solo como reducción visual | Versión móvil con flujo alternativo completo | [HR], [UXB] |
| E21 · D→F-Q · S/I | Success toast para cualquier clic | Múltiples handlers comparten toast sin efecto; I confirma que la tarea prometida no ocurre | Recompensa cosmética reemplaza resultado | Feedback legítimo de copy/save local | [HI], [US] |
| E22 · F-Q · I | «Retry» no reintenta | Fallo inicial y éxito posterior controlados; activar retry y comprobar nueva operación/resultado | Error state de utilería | Backoff explícito o cooldown visible | [HI], [P3] |
| E23 · F-Q · I/K | «Cancelar» ejecuta o pierde datos sin aviso | Alterar entidad fixture y cancelar; revisar si hay mutation, destrucción de borrador o salida contraria al contrato | Etiqueta y comportamiento no coinciden | Cancelación con semántica distinta claramente rotulada | [HI] |
| E24 · D→F-Q · S/I/K | Login/permisos decorativos | Botones/auth state sin transiciones reales; fuerte solo al probar vistas protegidas con roles fixture definidos | Diseño de cuentas sin modelo de autorización | Demo visual sin autenticación prometida | [P3], [AN] |
| E25 · F-Q · I/K | Ruta profunda/Back rompe el flujo | Abrir URL directa de detalle, recargar, Back/Forward y conservar entidad/estado esperado | Solo funciona la secuencia de la demo | Aplicación efímera cuyo contrato excluye deep-link | [P3] |
| E26 · D · S/B/K | Flujo no corresponde al dominio | Cargar taxonomía fija: restaurante necesita menú/horarios/reserva; comercio necesita producto/precio/compra; agenda necesita disponibilidad/confirmación. Comparar objetos y acciones presentes | Solo determinístico respecto del contrato, no del gusto | Sitio institucional con objetivo distinto | [AN], [CP] |
| E27 · D→F-Q · B/I/K | Dashboard en lugar de tarea principal | Contract define first task; verificar que navegación inicial muestre acceso operativo. Cuatro KPI no sustituyen crear pedido/resolver alerta/reservar | Relevancia exige brief y perfil de usuario | Usuario analítico cuya tarea sí es mirar KPI | [AN], [CP] |
| E28 · D · S/B/K | CTA de newsletter en cualquier negocio | Form con email al cierre cuyo action/label es subscribe/join; comparar objetivo declarado del sitio | Cierre de plantilla, no flujo nativo | Publicación, evento, comunidad | [AN], [HG] |
| E29 · F-Q · B/I/K | Unidades y entidades del dominio equivocadas | Vocabulario/schema conocido; detectar moneda, zona horaria, cantidades o entidades incompatibles; valores parseables pero semánticamente inválidos | Trasplante de un scaffold a otro negocio | Datos multimoneda o contexto alternativo explícito | [AN], [HD] |
| E30 · F-Q · I/K | Relaciones imposibles | Fixture con stock agotado, turno ocupado, permisos limitados o factura cerrada; UI permite acción prohibida por reglas declaradas | Incoherencia de flujo, no aspecto visual | Regla de negocio distinta o override autorizado | [P3] |
| E31 · F-Q · I/K | Export/download sin contenido prometido | Activar sobre fixture, inspeccionar archivo, columnas, cantidad y formato según contrato | Botón de demo puede producir archivo vacío/genérico | Export deliberadamente parcial y rotulado | [P3] |
| E32 · F-Q · I/K | Estado loading eterno/skeleton permanente | Endpoint ya resolvió y contrato exige contenido; esperar plazo fijo, comprobar que no sigue skeleton/spinner | Estado agregado sin transición completa | Proceso largo con progreso real y cancelación | [HI] |
| E33 · F-Q · I/K | Racing: respuesta vieja pisa selección nueva | Dos consultas con demoras inversas; comprobar que la última selección controla resultados/label | Bug típico de wiring incompleto, no exclusivo de IA | UI que muestra varias consultas en paralelo | [HI], [P3] |
| E34 · F-Q · I/K | Operación optimista no revierte | Simular fallo tras cambio local y comparar estado final con backend fixture; exigir rollback o error según contrato | Feedback convincente con datos incorrectos | Cola offline visible y reconciliación definida | [HI] |
| E35 · D→F-Q · B/I/K | Gráficos sin equivalencia de información | Detectar canvas/SVG grande sin título/labels/tabla; probar lectura de valores y contraste con dataset conocido | Visual atractivo que no comunica datos; fuerte según contrato accesible | Visualización puramente decorativa | [HD], [AXE] |

## 11. Catálogo F: tipografía, accesibilidad y acabado funcional

Aquí predominan defectos F-Q. Se deben informar aunque el score estético sea cero. **Los umbrales tipográficos propios no son mínimos normativos WCAG.**

| ID · fuerza · capa | Señal | Detección mecánica propuesta | Por qué delata / límite | Falso positivo principal | Fuente |
| --- | --- | --- | --- | --- | --- |
| F01 · F-Q · B | Contraste insuficiente | Componer texto/fondo reales y aplicar 4.5:1 normal, 3:1 grande; grande ≈24 CSS px normal o 18.67px bold. Tratar imágenes/transparencia y excepciones | Defecto visual verificable, no autoría | Logo, decoración o control inactivo exceptuados | [WC] |
| F02 · D→F-Q · B/I | Focus invisible | Navegar teclado; medir indicador pintado y contraste/separación. `outline:none` solo es candidato si no hay sustituto | Accesibilidad requiere estado real, no regex aislada | Ring por box-shadow, borde o pseudoelemento | [UXBI], [AXE] |
| F03 · F-Q · B/K | Objetivos muy pequeños | Rect de área clicable; evaluar 24×24 CSS px y excepciones/espaciado de SC 2.5.8; 44px puede ser política propia, no mínimo AA universal | Evitar convertir «44px» en diagnóstico normativo erróneo | Enlace inline y otras excepciones | [WT] |
| F04 · F-Q · I | Mensajes de estado no anunciables | Tras operación, detectar mensaje visible sin rol/propiedad programática apropiada ni movimiento de foco equivalente; inspección AX | Estado visual puede ser inaccesible | Cambio que no es mensaje de estado según criterio | [WS] |
| F05 · F-Q · B/I | Movimiento no esencial sin alternativa | Emular reduced-motion, comparar animaciones/transforms; confirmar que la preferencia no cambia efecto no esencial relevante | Falla de preferencia, no estilo IA | Animación esencial con alternativa accesible | [RM] |
| F06 · F-Q · B/I | Marquee/carrusel sin pausa | Movimiento automático >5s junto a contenido; verificar pause/stop/hide funcional y excepciones de esencialidad | Distinto de la señal estética B15 | Movimiento esencial o presentado solo | [WP] |
| F07 · F-Q · I | JS falla y deja interfaz inutilizable | Capturar pageerror, errores de parse/hidratación y asociarlos a tarea o contenido roto; no contar scripts publicitarios ajenos sin efecto | Evidencia operacional reproducible | Error externo sin impacto en tarea | [IC], [IB] |
| F08 · F-Q · B/I | Contenido oculto tras reveal roto | Recorrer scroll, esperar handlers y verificar texto esperado aún con opacity 0/hidden; repetir sin JS para progressive-enhancement si se exige | Revela una implementación incompleta | Tab/panel deliberadamente cerrado | [IC], [HR] |
| F09 · F-Q · B | Overflow horizontal dañino | `scrollWidth > clientWidth + 1` y contenido necesario fuera del viewport/clipeado; inspeccionar nodo causante y contenedores | Falla de responsive, no prueba de origen | Tabla/galería desplazable de forma explícita | [HR] |
| F10 · F-Q · B | Texto tapado por otras capas | Rects de líneas + hit testing de puntos + opacidad/z-order; confirmar obstrucción real en captura | No inferirlo solo de intersección de cajas | Decoración transparente o superposición intencional | [IB] |
| F11 · F-Q · B/I | Tooltip/menú cortado | Abrir y medir bounding rect respecto de ancestros overflow hidden/clip y viewport; verificar texto/acciones inaccesibles | Componente renderizado fuera de su contenedor útil | Popover trasladado a portal sin recorte real | [IC] |
| F12 · D · B | Jerarquía tipográfica plana | Extraer medianas por rol y pesos; pasos de tamaño <1.25× en todas las transiciones como candidato | Medida de jerarquía, no regla universal | Herramienta densa que distingue por peso/espacio | [IC] |
| F13 · D→F-Q · B/K | Texto diminuto | Texto de contenido <12px o UI <11px: alerta de legibilidad propia; F-Q solo contra política de producto/zoom y resultado observado | WCAG no impone un mínimo general de 12/16px | Labels auxiliares no esenciales | [IC] |
| F14 · D · B | Prosa con leading demasiado estrecho | Texto multilinea tamaño 12–24px, line-height/font-size <1.3; excluir titulares/preformatted | Posible deterioro de lectura | Fuente con métricas peculiares y diseño probado | [IC] |
| F15 · D · B | Tracking extremo | Mixta/cuerpo con spacing >.05em; display <−.05em como alerta. Medir por rol/idioma | La cifra es heurística; overlap real puede elevar severidad | Display óptico o escritura que exige otra regla | [GR], [IC] |
| F16 · D · B | Líneas de prosa demasiado largas | `Range.getClientRects()` o segmentación por palabras para estimar caracteres por línea visible >80 en varios párrafos | Medición de lectura, no inferencia desde width solo | Código, tabla, lectura especializada | [A26], [IB] |
| F17 · D · B | H1 ocupa la pantalla por una oración completa | Tamaño grande + ≥8 palabras + caja >45% de alto del viewport; comprobar CTA fuera del primer viewport aparte | Forma que puede ocultar la tarea | Poster/campaña intencional | [IC], [HL] |
| F18 · D · B | Huérfanas/título desequilibrado | Medir última línea frente a anterior: una palabra o <30% de ancho; excluir palabras largas y títulos muy breves | Acabado tipográfico, sin especificidad IA | Corte editorial deliberado | [IC] |
| F19 · D · B | Spacing invertido alrededor de heading | En ≥3 headings, distancia al contenido anterior menor que al bloque que presenta; considerar fondos/grupos | Agrupación visual confusa | Layout editorial o separador explícito | [IC] |
| F20 · D→F-Q · B/K | Padding insuficiente | Texto cerca de borde: horizontal <max(8px,.5em), vertical <max(4px,.3em) como alerta propia; falla si recorta o viola contrato | Falta de acabado no siempre es error | Tablas densas y etiquetas compactas | [HR], [IB] |
| F21 · D · S/B | Radios que no anidan | Superficie hija casi pegada; comparar radio interior con max(0, radio exterior−inset), tolerancia 2px | Inconsistencia geométrica, no autoría | Geometría de marca o composición intencional | [YT] |
| F22 · D→F-Q · S/B | Fuente declarada pero no cargada | Revisar requests/font-face/font API y fuente realmente usada; no considerar `document.fonts.check()` prueba suficiente de la cara efectiva | Fallo fuerte si falta recurso o el contrato de marca se incumple | Fallback por preferencia/configuración de usuario | [AD], [TC] |
| F23 · F-Q · B/K | Drift entre rutas respecto del sistema | Comparar roles y tokens con manifest versionado: fuente, color, radio y type ramp; flaggear diferencia solo fuera de excepciones | Desviación objetiva del contrato, no «muchas fuentes» | Submarca o sección con tema propio | [IC], [TS] |
| F24 · D→F-Q · S/B/I | Semántica/etiquetado incompletos | Labels, nombres accesibles, heading hierarchy, roles y operabilidad; ejecutar axe y pruebas de teclado. Un salto de heading requiere contexto | No todo warning es incumplimiento ni slop | Componentes compuestos correctamente nombrados | [AXE], [UXR] |
| F25 · F-Q · B/I/K | RTL, idiomas y formatos rotos | Escenarios ar/he/es; medir recorte, orden, bidi, dígitos, fecha/moneda y dirección según contrato; no imponer tipografía latina | Hace visible un scaffold monolingüe aplicado a otro público | Pantalla bilingüe con islas LTR intencionales | [US], [UXB] |

**Inventario base:** A01–A36, B01–B30, C01–C18, D01–D20, E01–E35 y F01–F25: **164 señales/reglas candidatas**, más las combinaciones de la sección siguiente. No todas se habilitan por defecto; varias requieren contrato o interacción.


## 12. Combinaciones fuertes y puntuación sin doble conteo

**Estas combinaciones son propuestas de ingeniería, no resultados de un entrenamiento ni tasas científicamente validadas.** Deben conservar los falsos positivos de sus señales constituyentes.

| ID · fuerza | Condición propuesta | Interpretación | Falso positivo / fuente de los motivos |
| --- | --- | --- | --- |
| X01 · F-C | A01/A02 + A05 + A07/A08 + A10/A11, con ≥4 familias presentes en al menos 2 regiones | Concentración del kit original | Landing SaaS deliberada; [A25], [AD] |
| X02 · F-C | B04 + al menos dos de B05, B19, B20, B21, en ≥3 secciones | Convergencia «premium cálido» | Marca editorial coherente; [A26], [YT] |
| X03 · F-C | B08/B09 + B10/B20 + A26/A28 + B27/B28 | Convergencia terminal/dark | Devtool real cuyo contenido justifica todo el conjunto; [A26], [IC] |
| X04 · F-C | B11 + B13 + B16 + D07 + layout de features reutilizado | Bento/grain/impacto como plantilla | Sitio modular con métricas verificadas; [AD], [UXR] |
| X05 · F-C | B18 + B19 + B20 + B21/B22, repetidos entre dominios o rutas sin especialización | Editorialismo de plantilla | Publicación con diseño editorial real; [A26] |
| X06 · F-C | A18 confirmado + A07/A10 + D13/D15 + falta de variación entre roles | Sistema de componentes sin dirección particular | MVP con sistema convencional elegido; [SH], [AD] |
| X07 · D→F-Q | D09 + D11 + gráficos repetidos; F-Q solo si D10/E13 falla | Dashboard decorativo frente a dashboard operativo | Demo declarada; [US], [HD], [P3] |
| X08 · F-Q | E07 o E08 confirmado mediante contrato de entrega y escenario fallido | Éxito falso; priorizar corrección sobre estética | Optimistic/offline correctamente resuelto; [HI], [HS] |
| X09 · F-Q | E26/E27 sospechado y ≥2 tareas obligatorias del dominio no completables en prueba | Flujo no responde al producto pedido | Brief incompleto o perfil de usuario equivocado; [AN], [P3] |
| X10 · F-Q | F23 + token/entidad contractual infringida en ≥2 rutas | Integración inconsistente frente al sistema acordado | Submarca o excepción declarada; [TS], [IC] |

**Jerarquía de evidencia sugerida:**

1. Confirmar defecto reproducible o contradicción contractual: F-Q.
2. Confirmar una combinación X con evidencia observada: F-C.
3. Registrar motivo individual: D.
4. Registrar únicamente tecnología compartida —React/Tailwind/Lucide/shadcn—: inventario, cero puntos por tecnología sola.
5. No observado, no accesible, condicionado por contrato desconocido: unknown, no «pass».

Si se necesita una escala 0–100, usarla como **índice de concentración de motivos**, nunca «probabilidad de IA». Propuesta inicial:

- Familias de estilo: color/superficie (cap 15), tipo/chrome (15), composición (20), componentes (15), movimiento (10), copy/prueba social (15), imaginería genérica (10).
- Motivo individual: 1–3 puntos; composición local repetida: 4–6; aplicar máximo por familia.
- Bonificación de combinación X: hasta 10 puntos dentro del mismo cap global de 100, **reemplazando**, no sumando, sus contribuciones ya contadas cuando coinciden exactamente.
- Gates de calidad E/F: informe independiente por impacto; no aumentan automáticamente «apariencia de IA».
- D01/D02/D07: «procedencia no comprobada»; no asignar puntos de falsedad.
- No fijar un umbral público de «es IA»; presentar motivos y, después de calibración, bandas de densidad de plantilla.

Evitar A01+A02+A03+A04 como cuatro pruebas independientes si provienen del mismo gradiente. B04 ya contiene B01/B02/B03. Una sola Card reutilizada 100 veces no aporta 100 votos. Duplicados de marquee, SSR/hidratación y componentes ocultos tampoco.

## 13. Implementación determinística propuesta

### 13.1 Pipeline en cuatro capas

**Capa estática.** Parsear HTML y AST de JSX/TSX; extraer texto, props, estilos inline, componentes, imports, listas, handlers y referencias de datos. Parsear CSS, reglas, pseudo-elementos, variables, layers, media/container queries y keyframes. Resolver valores literales y concatenaciones finitas en `className`, `cn/clsx/cva`. Si una expresión depende de runtime, preservar su origen y marcar unresolved. No ejecutar JS arbitrario para «resolver» estilos.

No tratar una regex de todo el archivo como evidencia suficiente de composición. `rounded-2xl` y `shadow-lg` deben coexistir en el mismo componente/estado o demostrar su relación por cascada. Respetar comentarios, strings de documentación y scripts que no producen UI.

**Capa de normalización.** Construir tokens y firma por rol: fuentes/caras, colores, superficies, radios, sombras, espacios, tamaño/peso/leading/tracking, bordes y movimiento. Comparar valores finales y clases, con trazabilidad hasta archivo/línea o declaración cuando sea posible. Distinguir familias declaradas, fuentes descargadas y fuentes que dibujaron glifos.

**Capa de navegador.** Obtener estilos resueltos con `getComputedStyle(element)` y pseudo-elementos, geometría con `getBoundingClientRect()` y fragmentos de línea con `Range.getClientRects()`. Estas APIs proporcionan medidas; no identifican por sí mismas una card, un logo o una intención. `document.fonts.ready` ayuda a esperar la carga, pero no certifica la familia usada en cada glifo. En Chromium, CDP ofrece `CSS.getPlatformFontsForNode` para profundizar en esa evidencia. [MC], [MB], [MR], [MF], [CDP]

**Capa de interacción/contratos.** Escenarios fijos con datos semilla, permisos, resultados y límites de tiempo. Capturar DOM/AX, URL, foco, storage, requests/responses y resultado visible. Validar tareas con oráculos exactos: IDs esperados, sumas, persistencia, rutas, archivos y mensajes. El motor es determinístico aun cuando los contratos los redacte previamente una persona; no es universal si esos contratos faltan.

### 13.2 Protocolo de captura reproducible

Configuración inicial propuesta, ajustable al producto:

| Eje | Valores |
| --- | --- |
| Viewports | 390×844, 768×1024, 1280×800 y 1440×900; agregar 320px y 1920px para bordes del rango |
| Tema | Claro y oscuro cuando ambos sean ofrecidos; no penalizar por soportar uno solo |
| Movimiento | Preferencia normal y reduced-motion |
| Tiempo | Frame inicial, fuentes listas y estado estable con plazo fijo; conservar timeouts como resultado |
| Escenarios | Normal, sin datos, sin resultados, loading demorado, error, offline, permisos limitados |
| Acciones | Hover, teclado/focus-visible, press, disabled, abrir/cerrar, enviar y recuperar |
| Contenido | Fixture normal, texto largo, valores extremos y un locale/RTL soportado |
| Navegación | Entrada directa, transición cliente y recarga, en rutas relevantes |

Fijar navegador/versión, DPR, zoom, idioma, timezone, seeds, reloj y respuestas. No usar «network idle» como único criterio: sockets y polling pueden impedirlo indefinidamente. Guardar tanto la página original como una segunda captura con movimiento detenido. **No neutralizar transforms/opacity antes de observar fallos de reveal o movimiento**, porque se podría borrar la evidencia.

### 13.3 Selectores y valores de arranque

Son candidatos para extracción; no son reglas completas:

```js
const selectors = {
  headings: 'h1,h2,h3,h4,h5,h6,[role="heading"]',
  controls: 'button,a[href],input,select,textarea,summary,[role="button"],[role="tab"]',
  panels: 'article,section,[data-slot="card"],[role="tabpanel"]',
  messages: '[role="status"],[role="alert"],[aria-live],[aria-busy]',
  media: 'img,picture,video,svg,canvas',
  data: 'table,[role="table"],[role="grid"],meter,progress'
};

function snapshot(el, pseudo = null) {
  const s = getComputedStyle(el, pseudo);
  const r = el.getBoundingClientRect();
  const props = [
    'display', 'visibility', 'opacity', 'position', 'z-index',
    'font-family', 'font-size', 'font-weight', 'font-style',
    'line-height', 'letter-spacing', 'text-transform', 'text-align',
    'color', 'background-color', 'background-image',
    'background-clip', '-webkit-text-fill-color',
    'border-top-left-radius', 'border-top-right-radius',
    'border-bottom-left-radius', 'border-bottom-right-radius',
    'border-top-width', 'border-right-width',
    'border-bottom-width', 'border-left-width',
    'box-shadow', 'text-shadow', 'filter', 'backdrop-filter',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'row-gap', 'column-gap', 'grid-template-columns', 'grid-template-rows',
    'grid-column', 'grid-row', 'transform', 'clip-path',
    'animation-name', 'animation-duration', 'animation-iteration-count',
    'transition-property', 'transition-duration', 'overflow-x', 'overflow-y'
  ];
  return {
    tag: el.tagName.toLowerCase(),
    text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 500),
    rect: { x: r.x, y: r.y, width: r.width, height: r.height },
    style: Object.fromEntries(props.map(p => [p, s.getPropertyValue(p)])),
    pseudo
  };
}
```

No ejecutar `snapshot` sobre todos los nodos sin límites en páginas grandes. Seleccionar candidatos, memoizar estilos por captura y derivar composición sobre componentes exteriores. Capturar `::before`/`::after` por separado: mucho grain, glow, bordes gradiente y status dots vive allí.

### 13.4 Esquema de hallazgo

Ejemplo **sintético**, no resultado de una web real:

```json
{
  "ruleId": "B04",
  "rulesetVersion": "2026-12-01",
  "category": "visual-convergence",
  "strength": "F-C",
  "status": "observed",
  "scope": "page",
  "target": {"route": "/", "selector": "main", "viewport": [1440, 900]},
  "evidence": [
    {"type": "computed-color", "role": "canvas", "value": "#f4f1ea"},
    {"type": "font", "role": "display", "family": "Instrument Serif",
     "actualGlyphFontVerified": true},
    {"type": "computed-color", "role": "accent", "value": "#d97757"}
  ],
  "reason": "Coinciden superficie, tipografía y acento de una combinación documentada",
  "falsePositive": "Identidad editorial elegida expresamente",
  "requiresContract": false,
  "authorshipClaim": false,
  "sources": [
    "https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md"
  ]
}
```

Además: archivo/línea si existe, screenshot/rect, estado probado, escenario, duración, origen del token y excepción aplicada. Usar `status: unknown` cuando un CSS no se obtuvo, una ruta exige credenciales o un contrato falta. Ausencia de resultados no es ausencia de slop.

### 13.5 Excepciones que el motor debe poder expresar

Permitir excepciones por regla, selector/archivo/ruta, estado y razón; distinguir «marca lo pidió» de «detección falsa». Guardar autor/fecha y detectar excepciones obsoletas. Una excepción estética no silencia una falla funcional distinta.

No convertir el estilo de una herramienta en estándar general: Gesso incluye una regla sobre subrayados y una advertencia sobre página de una sola fuente; Anthropic permite una o dos familias; Hallmark impone tokens y otras restricciones de casa. Son políticas de sus proyectos. Un detector reutilizable debe poder registrar el patrón sin imponer el remedio. [G], [A26], [HG]

## 14. Lo que requiere contexto externo o no es inferible

| Pregunta | Lo observable | Lo que falta para decidir |
| --- | --- | --- |
| «¿Los logos son falsos?» | Marcas/asset/alt/links y reclamo adyacente | Procedencia, declaración del cliente o evidencia contractual |
| «¿Los KPI son inventados?» | Valor, binding, fixture, actualización | Dataset/oráculo y significado del KPI |
| «¿Este bento no tiene sentido?» | Geometría, jerarquía, acciones | Tarea prioritaria y modelo de información |
| «¿La serif fue una elección?» | Fuente usada y consistencia | Brief, identidad, decisión documentada |
| «¿Esta foto es genérica?» | URL/metadatos/repetición | Tema visual y pertinencia; pixels no son semántica |
| «¿Faltan estados?» | Estados encontrados y escenarios ejecutados | Cobertura restante; importaciones/framework pueden esconder implementación |
| «¿Lo hizo IA?» | Similitud con convenciones y trazas de herramientas | Procedencia completa; el aspecto por sí solo no alcanza |

Huellas complementarias: `meta[name="generator"]`, atribución explícita en footer, comentarios de secciones y archivos de scaffold pueden registrarse como **procedencia declarada o indicio de herramienta**. Solo nombres/valores que identifiquen explícitamente un generador justifican esa etiqueta. No inferir IA de React, Vite, Next.js, Tailwind, shadcn, Lucide, clases largas o comentarios `Hero/Features/CTA`. Estos últimos también aparecen en trabajo humano. [AD]

## 15. Validación ejecutada durante esta investigación

Se ejecutaron localmente los scanners estáticos disponibles de Hallmark, yetone y avoid-ai-design sobre **dos fixtures sintéticos creados para la revisión**. No se ejecutó un benchmark de sitios reales ni un build completo de los repositorios.

| Ejecución | Resultado observado | Qué demuestra |
| --- | --- | --- |
| Hallmark sobre `signals.html` | 12 FAIL, 3 WARN, render off; detectó gradientes y transition-all; gate 46a fue WARN para «Trusted by 10,000+» | El scanner corre y la sospecha de métrica no equivale a falsedad |
| Hallmark sobre `minimal.html` | 6 FAIL, 2 REFLEX, 1 WARN; incluye falta de stamp, falta de overflow-x:clip y literales fuera de tokens | Un contador de FAIL incluye política de casa; no mide probabilidad de IA |
| yetone sobre ambos | 6 grupos/hits; marcó el control visual con Georgia como «serif-italic emphasis» pese a no tener itálica | Falso positivo respecto del nombre de esa regla: la regex basta con Georgia |
| avoid-ai-design sobre ambos | 6 hallazgos, todos en fixture de señales; versión reportada 0.5.0 | Diferencias prácticas de granularidad/cobertura; no prueba precisión general |

Los fixtures no fueron elegidos para medir tasa de error; son una prueba de funcionamiento y lectura de resultados. No se debe comparar 12 FAIL contra 6 hits como si fueran la misma escala.

Artefactos locales de trazabilidad:

- `sources/fetch-manifest.json`: resultados de descarga de fuentes raw.
- `sources/*_tree.json`: inventarios GitHub y SHA de las instantáneas consultadas.
- `sources/validation/signals.html` y `minimal.html`: entradas sintéticas.
- `sources/validation/hallmark-*.json`, `yetone.json` y `avoid.json`: salidas originales de scanners.

Se verificaron también el conteo de IDs de Impeccable (62), el catálogo de UX-Skill (171), la estructura del Markdown y los enlaces fuente utilizados. Los resultados de enlaces se conservan en `sources/link-verification.json`.

### 15.1 Validación futura necesaria antes de usar un score

Crear un corpus etiquetado por **calidad, plantilla y procedencia por separado**: sitios humanos originales, templates humanos sin modificar, IA con dirección cuidada, IA por defecto y distintos rubros/idiomas/fechas. Un template humano es un negativo crucial para autoría y puede ser positivo para «look de plantilla».

Medir precision/recall por regla y combinación, falsos positivos por dominio, acuerdo entre evaluadores, cobertura por estado y sensibilidad a cambios de viewport. Separar train/calibración/test por familia de template para evitar que clones de la misma landing se filtren a ambos lados. Evaluar si los resultados se mantienen entre frameworks y olas.

Hasta realizarlo, los pesos son parámetros de revisión. Ningún porcentaje del índice de estilo debe etiquetarse como confianza probabilística o precisión validada.

## 16. Fuentes, verificación y versiones

Se hicieron búsquedas web en GitHub, arXiv y documentación primaria. Los repositorios descubiertos se abrieron en web y/o se descargaron por GitHub/raw para inspeccionar contenido real. Un fallo del visor web seguido de descarga raw exitosa se considera verificado por esa vía; no se presenta como lectura de una página inaccesible.

Fuentes principales y versiones observadas:

| Fuente | Instantánea / detalle |
| --- | --- |
| Hallmark | SHA `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` |
| Impeccable | SHA `f203ac0b2912b3ae147bc1a6a2c82ddb940d2e3e`; 62 IDs en catálogo leído |
| Taste Skill | SHA `952435f63acece7d2fcb4b4d3c1786c1c43603e0`; README 2.5.1 |
| Anthropic skills actual | SHA `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` |
| Anthropic skill histórica | Commit `00756142ab04c82a447693cf373c4e0c554d1005`, 04/12/2025 |
| Gesso | SHA `1c3908b7efb56ec24624436dea5c32a371eb487c`; 73 guards declarados |
| UX-Skill | SHA `b0a3aff443776a1e3a08d62a18ca390ec4d451b1`; 171 entries contadas |
| yetone | SHA `f6e2ae32b30443ec7bd0da4da971ee18d8f8ffcb` |
| avoid-ai-design | SHA `60f5853a706873da3a30b3ddf3cc29f9683c885c` |
| unslop | SHA `620163eedb3529d9cd23a3994ed8d287d06f760d` |

Los enlaces raw con `main`/`HEAD` son navegables pero mutables. Para reproducir, reemplazar la rama por el SHA correspondiente y usar las copias locales. Los números de reglas reflejan esta revisión, no promesas sobre versiones futuras.

### 16.1 Fuentes de herramientas

- [H]: Hallmark, README.
- [HG]: Hallmark, catálogo de gates.
- [HS]: sloplint estático; [HR]: capa render.
- [HF], [HL], [HT], [HD], [HB], [HI], [HM], [IM], [AN]: referencias específicas de fuentes, layout, textura, datos, honestidad, estados, microinteracciones, imágenes y anatomía.
- [I]: Impeccable README; [IC]: catálogo de IDs; [IR]: reglas; [IB]: comprobaciones del navegador.
- [T], [TC], [TG], [TL], [TS]: Taste Skill, consistencia, gate, copy y sistema.
- [G], [GR], [GS]: Gesso, guía y código de reglas.
- [UX], [UXR], [UXC], [UXB]: UX-Skill, datos de reglas y motores estático/render.
- [Y], [YT], [YS]: yetone, detección y scanner.
- [AV], [AD], [AS]: avoid-ai-design, catálogo y scanner.
- [U], [US]: unslop y signos de slop.
- [N], [NS]: nyrthoughts y scanner Bash.
- [V], [VS]: AntiSlopUI y auditor Python.
- [CP], [PP], [PPS], [DK], [UC], [UCR], [UCU]: otras herramientas de la comparación.

### 16.2 Otros repos encontrados y descarte explícito

[TheMizeGuy/anti-slop][TM] combina scanner estático de diseño/copy/código y revisión semántica mediante agente. El código de diseño declara adaptación de ideas de Impeccable; puede aportar reglas de estilos sin navegador. No resuelve por sí solo procedencia, flujos o estilos computados. Se abrió usando el SHA porque la ruta raw `main` devolvió 404.

[phcodesage/anti-slop-atlas][ATLAS] y [ravsau/awesome-ai-slop-removal][AWESOME] se usaron como índices de descubrimiento. Sus descripciones y conteos se contrastaron con proyectos originales; no se tomaron como validación experimental.

Los proyectos de anti-slop de TypeScript/Oxlint o prosa que aparecieron en búsqueda no se consideran detectores visuales. Tampoco se atribuye calidad empírica a un repo solo porque tenga «paper», «scientific» o un score en el README.

### 16.3 Rutas fallidas y fuentes no utilizadas como evidencia

| URL intentada | Estado |
| --- | --- |
| https://www.anthropic.com/engineering/improving-frontend-design-through-skills | **[no verificada]**: el visor no pudo abrirla. Se reemplazó por el artículo accesible [A25]. |
| https://github.com/Laith0003/ux-skill/blob/main/engine/linter/core.py | **[no verificada] en el visor** por cache miss; el archivo sí se leyó por raw [UXC]. |
| https://raw.githubusercontent.com/TheMizeGuy/anti-slop/main/README.md | **[no verificada] en esa ruta**, HTTP 404. El contenido sí se abrió con SHA [TM]. |

### 16.4 Referencias enlazadas

Las referencias cortas de cada fila resuelven directamente a las URLs siguientes; los links son parte del catálogo, no identificadores internos de búsqueda.


[H]: https://raw.githubusercontent.com/Nutlope/hallmark/main/README.md
[HG]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/gates.md
[HS]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/scripts/sloplint.mjs
[HR]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/scripts/sloplint-render.mjs
[HF]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/fonts.md
[HL]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/layout.md
[HT]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/texture.md
[HD]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/data-viz.md
[HB]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/brand-truth.md
[HI]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/interaction-and-states.md
[HM]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/microinteractions.md
[IM]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/imagery.md
[AN]: https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/anatomy.md
[I]: https://raw.githubusercontent.com/pbakaus/impeccable/main/README.md
[IC]: https://raw.githubusercontent.com/pbakaus/impeccable/main/crates/live/assets/antipatterns.json
[IR]: https://raw.githubusercontent.com/pbakaus/impeccable/main/crates/core/src/checks/rules.rs
[IB]: https://raw.githubusercontent.com/pbakaus/impeccable/main/crates/core/src/browser/element_checks.rs
[T]: https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/README.md
[TC]: https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/scripts/consistency.mjs
[TG]: https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/references/gate.md
[TL]: https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/references/copy-tells.md
[TS]: https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/references/system.md
[A26]: https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md
[AOLD]: https://raw.githubusercontent.com/anthropics/skills/00756142ab04c82a447693cf373c4e0c554d1005/skills/frontend-design/SKILL.md
[G]: https://raw.githubusercontent.com/Gesso-Build/skills/main/README.md
[GR]: https://raw.githubusercontent.com/Gesso-Build/skills/main/skills/anti-slop/references/rules.md
[GS]: https://raw.githubusercontent.com/Gesso-Build/skills/main/src/rules.ts
[UX]: https://raw.githubusercontent.com/Laith0003/ux-skill/HEAD/README.md
[UXR]: https://raw.githubusercontent.com/Laith0003/ux-skill/HEAD/data/anti-patterns.json
[UXC]: https://raw.githubusercontent.com/Laith0003/ux-skill/HEAD/engine/linter/core.py
[UXB]: https://raw.githubusercontent.com/Laith0003/ux-skill/HEAD/engine/render/core.py
[UXBI]: https://raw.githubusercontent.com/Laith0003/ux-skill/HEAD/engine/render/interact.py
[Y]: https://raw.githubusercontent.com/yetone/kill-ai-slop/main/README.md
[YT]: https://raw.githubusercontent.com/yetone/kill-ai-slop/main/skill/references/detection.md
[YS]: https://raw.githubusercontent.com/yetone/kill-ai-slop/main/skill/scripts/scan.mjs
[AV]: https://raw.githubusercontent.com/funboy322/avoid-ai-design/HEAD/README.md
[AD]: https://raw.githubusercontent.com/funboy322/avoid-ai-design/HEAD/references/ai-tells-catalog.md
[AS]: https://raw.githubusercontent.com/funboy322/avoid-ai-design/HEAD/scripts/detect.mjs
[U]: https://raw.githubusercontent.com/heydamir/unslop/main/README.md
[US]: https://raw.githubusercontent.com/heydamir/unslop/main/skills/unslop/references/signs.md
[N]: https://raw.githubusercontent.com/nyrthoughts/anti-slop-design/main/README.md
[NS]: https://raw.githubusercontent.com/nyrthoughts/anti-slop-design/main/scripts/lint-tells.sh
[V]: https://raw.githubusercontent.com/Vanszs/AntiSlopUI/main/README.md
[VS]: https://raw.githubusercontent.com/Vanszs/AntiSlopUI/main/scripts/audit.py
[CP]: https://raw.githubusercontent.com/github/awesome-copilot/main/skills/anti-ui-slop/SKILL.md
[PP]: https://raw.githubusercontent.com/penpot/penpot-ai-kit/main/shared/anti-slop.md
[PPS]: https://raw.githubusercontent.com/penpot/penpot-ai-kit/main/skills/penpot-anti-slop/scripts/scanSlopProbes.js
[DK]: https://raw.githubusercontent.com/Dekuran/anti-slop-design/main/README.md
[UC]: https://raw.githubusercontent.com/educlopez/ui-craft/main/README.md
[UCR]: https://raw.githubusercontent.com/educlopez/ui-craft/main/scripts/detect/rules.mjs
[UCU]: https://raw.githubusercontent.com/educlopez/ui-craft/main/scripts/detect/url.mjs
[TM]: https://raw.githubusercontent.com/TheMizeGuy/anti-slop/720055bb77d4500bae7b1b2a5f03e2ba242ed1bc/README.md
[ATLAS]: https://raw.githubusercontent.com/phcodesage/anti-slop-atlas/main/README.md
[AWESOME]: https://raw.githubusercontent.com/ravsau/awesome-ai-slop-removal/main/README.md
[A25]: https://claude.com/resources/articles/improving-frontend-design-through-skills
[AH]: https://www.anthropic.com/research/harness-design-long-running-apps
[P1]: https://arxiv.org/abs/2603.13036
[P2]: https://arxiv.org/abs/2506.06251
[P3]: https://arxiv.org/abs/2505.03733
[P4]: https://arxiv.org/abs/2510.15306
[SH]: https://ui.shadcn.com/docs/theming
[TW]: https://tailwindcss.com/docs/border-radius
[CE]: https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states
[WC]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[WT]: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
[WS]: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
[WP]: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
[RM]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
[MC]: https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle
[MB]: https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
[MR]: https://developer.mozilla.org/en-US/docs/Web/API/Range/getClientRects
[MF]: https://developer.mozilla.org/en-US/docs/Web/API/Document/fonts
[CDP]: https://chromedevtools.github.io/devtools-protocol/tot/CSS/
[AXE]: https://github.com/dequelabs/axe-core
[STYLE]: https://github.com/stylelint/stylelint
