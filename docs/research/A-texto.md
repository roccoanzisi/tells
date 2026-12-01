# Señales de texto escrito con IA: catálogo para un linter y guía de reescritura

Fecha de corte y consulta: **1 de diciembre de 2026**. Idiomas: inglés (EN), español (ES; con voseo y tuteo) y portugués (PT; distinguir Brasil y Portugal). Superficies: prosa, interfaces, marketing, READMEs, commits, documentación y correo.

Este catálogo busca una cobertura amplia y operativa, no promete enumerar todas las salidas posibles de modelos que cambian continuamente. **Un detector determinístico puede identificar patrones; no puede demostrar la autoría de cualquier texto.** Un cliché humano, una traducción, una plantilla y una salida de IA pueden ser idénticos. La ausencia de patrones tampoco acredita autoría humana.

## 1. Cómo interpretar la evidencia

Separar tres resultados en la implementación:

- **F: residuo de generación o asistencia**, fuerte sólo si aparece accidentalmente en contenido final, fuera de citas, ejemplos y documentación sobre IA. Sugiere intervención de un asistente, no que todo el documento sea suyo. No hay una tasa de precisión universal publicada para estas reglas.
- **D: indicio débil de estilo**, que sólo merece atención cuando se acumula con familias independientes y desentona con el género. Ninguna palabra, raya, tríada, negrita o fórmula de cortesía entra en F.
- **V: problema verificable de contenido o de publicación**: referencia incorrecta, cifra sin respaldo, placeholder expuesto, promesa de UI que el producto no cumple. Puede ser grave aunque el autor sea humano. No sumar automáticamente como evidencia de IA.

La columna «base» distingue **E** (estudio empírico; limitado a su corpus/modelo), **O** (observación editorial o de usuarios; sin sensibilidad/especificidad conocida) y **H** (heurística propuesta aquí, incluyendo traducciones y adaptación a otra superficie). Una entrada `H ← [fuente]` significa que la fuente motiva el problema, **no que haya validado esa regex, ese umbral o cada variante del diccionario**. Las justificaciones describen por qué revisar el fragmento, no una explicación causal demostrada del funcionamiento del modelo.

Todos los ejemplos del catálogo y de las reescrituras son **sintéticos**, salvo los términos breves identificados expresamente como estudiados. Sus números no son datos reales. Los enlaces de las tablas usan referencias Markdown: al final están las URLs completas, su alcance y su estado de apertura.

### 1.1 Hallazgos que sí sostienen las fuentes

| Fuente | Qué se verificó | Consecuencia para el detector |
|---|---|---|
| [Kobak et al., 2024/2025][K] | La versión final estudia más de 15 millones de abstracts de PubMed de 2010–2024; estima una cota inferior de 13,5% de abstracts de 2024 asistidos por LLM. El preprint de 2024 se difundió con otro título y una estimación anterior de al menos 10%. | No mezclar versiones ni convertir una cota poblacional en probabilidad de autoría individual. |
| [Liang et al., 2024][L24] | 950.965 trabajos; estimación poblacional de modificación por LLM, hasta 17,5% en informática en ese conjunto. | Es un modelo de distribución, no una lista negra de palabras. |
| [Liang et al., repositorio de la publicación de 2025][L25] | Publica datos y distribuciones para el trabajo posterior, *Quantifying large language model usage in scientific papers*. | La versión publicada y el preprint anterior no son el mismo corte de datos. El artículo de Nature no abrió en esta consulta; véase registro. |
| [Juzek y Ward, COLING 2025][JW] | Identifican 21 palabras focales en inglés científico. Las comparaciones son compatibles con un papel del ajuste/RLHF; el experimento exploratorio no demuestra una causa única. | No afirmar que «RLHF causa todas estas muletillas» ni trasladar automáticamente los resultados a ES/PT. |
| [Schmalz y Tack, BEA 2025][ST] | Evalúan vocabularios de GPTZero con ensayos: las características léxicas pierden mucha capacidad al pasar de textos ChatGPT a Claude, acercándose al azar en ese caso. | Un vocabulario fijo no generaliza entre familias. |
| [Kousha y Thelwall, Scientometrics 2026][KT] | Analizan 12 términos en seis bases y más de 2,4 millones de textos completos de PMC. Encuentran crecimiento y coaparición; el artículo aclara que no demuestra causalidad ni distingue generación, edición e imitación humana. | Medir coocurrencia y repetición contextual; conservar las limitaciones. |
| [Shaib et al., 2025; v3 de octubre de 2026][SH] | Taxonomía de calidad percibida con anotación por fragmentos; los juicios de «slop» tienen subjetividad. La medición automática completa sigue abierta. | Mantener separados «parece IA», «es poco útil» y «es falso». |
| [Pacheco et al., RAPL 2025][RAPL] | 20 preguntas y 80 respuestas GPT-3.5 sobre cosmetología en portugués, comparadas con especialistas; observan más marcadores discursivos y repeticiones/tautologías en las respuestas del modelo. | Evidencia específica en PT, no un diccionario universal de portugués ni una validación de modelos de 2026. |
| [Graphite, septiembre de 2026][G26] | Estudio comercial primario con 10.000 artículos humanos anteriores a ChatGPT y 90.000 artículos generados sobre los mismos temas. Identifica diferencias entre familias y versiones. | Sus cocientes pertenecen a artículos web en inglés. Hay confusión posible con época, selección de temas y prompts. |
| [Graphite, actualización de octubre de 2026][GUP] | En su corpus, Opus 5.5 reduce fuertemente las rayas frente a Opus 5; cambian las preferencias de vocabulario. | La falta de rayas no es una señal de humanidad. Tampoco conviene invertir la regla y condenar cualquier texto sin rayas. |
| [Liang et al., 2023][BIAS] | Detectores estudiados confundían textos de escritores no nativos de inglés con generación automática. | Auditar falsos positivos por idioma, nivel lingüístico y traducción. No extrapolar sus tasas a este linter sin medirlo. |

### 1.2 Qué cambió en 2025–2026

El repertorio clásico incluye `delve`, `intricate`, `meticulous`, `pivotal`, `underscore` y `tapestry`. La presencia histórica de varios de estos términos está documentada; su valor depende del corpus. Los estudios no autorizan a declarar IA cada aparición de `crucial`.

Para finales de 2026 hay evidencia de **deriva de los indicios**. Graphite observa, en las versiones evaluadas, preferencias por correcciones retóricas en GPT, énfasis/superlativos en Claude y transiciones formales/intensificadores en Gemini. Sus ejemplos incluyen `rather than`, `not simply`, `single most`, `every single`, `furthermore` y `additionally`. La actualización de Opus añade cambios hacia expresiones de ayuda como `can help you`. Son candidatos fechados; no una identificación forense de marca. [G26][GUP]

El proyecto de [Louis Abraham][LA] agrupa descripciones de PR por vocabulario y encuentra un grupo en crecimiento asociado a palabras como `load-bearing` y `seam`. Es exploración reproducible de textos observados: **un clúster no equivale a una etiqueta de autoría Claude confirmada**. Usar su corpus para investigar, no para acusar a autores.

Otra exploración comercial de octubre de 2026 propone `underexplored`, `grounded`, `aligns`, `synthesizes`, `replaces`, `leaving`, `recovers`, `expose`, `structurally`, `reproducible`, `treats` y `vanishes`. Se abrió la metodología publicada, pero aquí no se reprodujeron los cálculos ni se verificó revisión por pares. Estas palabras entran sólo en una **lista de observación desactivada**, por su elevada dependencia del tema. [SG26]

La [guía de WikiProject AI Cleanup][W] es una página de consejos, no una política universal ni un estudio controlado. Su revisión consultada distingue indicios actuales e históricos y advierte sobre la interpretación contextual. Se conserva un [enlace permanente a esa revisión][WREV]. La [versión portuguesa][WPT] aclara que traducir resultados léxicos del inglés no los valida en portugués.

## 2. Especificación determinística común

### 2.1 Notación del catálogo

- `L{a; b; c}`: alternativas **literales**, insensibles a mayúsculas, con límites de palabra Unicode; `;` separa entradas. Cada variante es una entrada independiente, no una cadena que deba aparecer completa.
- `X → Y / n`: ambos literales, en ese orden, dentro de **n palabras** de una misma oración, salvo que se indique «párrafo». No se cruza un bloque de código ni un encabezado.
- `A & B / n`: coocurrencia dentro de una ventana deslizante de n palabras; no exige orden.
- `inicio`: primeras 40 palabras del cuerpo o comienzo de párrafo cuando se especifique; `cierre`: últimas 60 palabras del cuerpo.
- `≥k`, porcentajes y longitudes son **umbrales iniciales propuestos aquí**, sin calibración empírica. No son resultados de las fuentes.
- En tablas, una variante con puntos suspensivos describe un molde; los términos concretos y el límite de ventana definen su implementación. Las reglas puramente semánticas se marcan «revisión»: no fingir que una regex decide si una afirmación es verdadera, vacía o sarcástica.

### 2.2 Preparación del texto y exclusiones

1. Guardar original y offsets. Crear una copia NFC, unificar espacios y apóstrofos tipográficos para las coincidencias léxicas; `casefold`. Conservar acentos. Crear, si se desea, otro canal sin diacríticos con menos peso y offsets mapeados. No convertir `ñ` silenciosamente en `n`.
2. Detectar idioma por párrafo, preferentemente con metadatos de localización. Con regex solamente, aceptar `language` como entrada; en textos mixtos analizar segmentos por separado. La cercanía entre portugués y español exige abstención si no se conoce el idioma.
3. Separar cuerpo, encabezados, botones, alt text, subject, mensajes de error, citas, bibliografía, enlaces, bloques y spans de código. Para Markdown/HTML, usar un parser y conservar el texto visible; una regex global que elimina backticks no es un parser.
4. Excluir de la **puntuación de procedencia** citas declaradas, tutoriales de IA, listas de palabras, fixtures, ejemplos de prompts, firmas automáticas y archivos de plantilla. Analizarlos aparte para calidad/publicación cuando corresponda. Este propio documento debe quedar excluido del detector de procedencia.
5. No borrar rastros técnicos antes de buscarlos: analizar marcadores crudos en un canal separado. Después excluir URLs y código de las reglas estilísticas. Los placeholders se revisan en ambos canales, distinguiendo ejemplos intencionales de producción.
6. Tokenizar Unicode; conservar palabras con apóstrofo/guion, como `isn't` y `load-bearing`. Marcar oraciones y párrafos. En textos menores de 100 palabras, priorizar coincidencias concretas: las tasas normalizadas son inestables. En un botón de dos palabras, abstenerse de atribuir autoría.
7. Buscar expresiones largas antes que palabras cortas. Una coincidencia `plays a crucial role` no debe contar además como tres hallazgos distintos de la misma familia. Conservar todas las reglas activadas para explicar, pero limitar su contribución al puntaje.
8. Las normalizaciones y el orden de ejecución forman parte de la versión del detector. Guardar `ruleset_version`, fecha, idioma, superficie y parámetros para repetir el resultado.

### 2.3 Acumulación, salida y calibración

La salida recomendada es un conjunto de **hallazgos explicables**, no un porcentaje de «texto IA»:

```json
{
  "rule_id": "ES-04",
  "class": "D",
  "evidence": "H",
  "language": "es-AR",
  "surface": "prose",
  "span": "cabe destacar que",
  "offset_start": 120,
  "offset_end": 137,
  "reason": "Preámbulo que puede omitirse",
  "rewrite": "Empezar por la afirmación",
  "source_ids": ["TES"],
  "ruleset_version": "2026-12-01"
}
```

Política inicial opcional, diseñada aquí: cada familia D aporta como máximo 1 punto por ventana de 250 palabras; umbral de revisión 4 puntos de **al menos tres familias** (léxico, estructura, formato, tono). En fragmentos de menos de 100 palabras no emitir veredicto agregado. Reportar F y V por separado, sin convertirlos en puntos D. Las listas de observación de 2026 empiezan con peso cero. Son parámetros de arranque, **no umbrales validados**.

No premiar vocabulario raro, errores ortográficos o informalidad como supuestas pruebas de humanidad. Tampoco penalizar de oficio el español académico, el portugués jurídico, la escritura accesible o el voseo.

Para calibrar: reunir textos humanos con procedencia documentada y salidas identificadas de modelos, emparejados por idioma, género, longitud, fecha y tema; separar por autor y plantilla al dividir evaluación/desarrollo. Incluir traducción, corrección gramatical, asistencia parcial y modelos no vistos. Medir precisión, recall, FPR, cobertura/abstención y falsos positivos por subgrupo, con intervalos de confianza. Un puntaje sin esa evaluación no tiene interpretación probabilística.

Ejemplo bayesiano **hipotético**, no rendimiento medido: en 10.000 documentos, si 10% fueran IA y una prueba tuviera 80% de sensibilidad y 90% de especificidad, habría 800 aciertos positivos y 900 falsos positivos; sólo 47,1% de sus positivos serían verdaderos. Por eso «muchas coincidencias» y «casi seguro IA» no son intercambiables.

## 3. Señales fuertes: residuos, siempre con condición de contexto

Estas son las candidatas más cercanas a «casi siempre hubo IA», pero **sólo después de descartar reproducción deliberada, documentación técnica, humor y plantillas**. Ni las fuentes ni esta investigación aportan una precisión individual universal del 99%. Que un marcador identifique un sistema de citas tampoco prueba quién redactó el resto.

| ID / clase | Patrón concreto | Ejemplo sintético | Por qué revisarlo | Falso positivo típico | Qué hacer en su lugar / base |
|---|---|---|---|---|---|
| F-01 / F | Marcador crudo `cite…`, `filecite…` o `…`; validar contenido interior. | `La tasa aumentó citeturn2search1`. | Residuo de renderizado de una herramienta. | Manual de exportación que lo muestra literalmente. | Reemplazar por enlace comprobado; revisar todas las citas. O [G15]. |
| F-02 / F | `turn` + dígitos + `search/view/fetch/file` + dígitos, fuera de código; elevar si va entre delimitadores de cita. | `Fuente: turn0search3`. | Identificador interno sin referencia accesible. | Log o test de un integrador. | Resolver a documento real o quitar afirmación. O [G15]. |
| F-03 / F | `oaicite`, `contentReference[`, `attributionIndex` cerca de una supuesta referencia. | `:contentReference[oaicite:2]{index=2}`. | Sintaxis de atribución filtrada al texto final. | Reporte de un bug de citas. | Reconstruir bibliografía desde originales. O [G15]. |
| F-04 / F condicional | `L{as a large language model; as an AI language model; como modelo de lenguaje; como inteligencia artificial; como modelo de linguagem; enquanto modelo de linguagem}` en voz propia de un autor que debía ser humano. | `Como modelo de lenguaje, no tengo vivencias personales`. | Autorreferencia del asistente incongruente con el documento. | Ensayo que cita un chatbot o personaje ficticio. | Recuperar información del autor real; no simular vivencias. O [G15]. |
| F-05 / F condicional | `L{here is your; here's your; aquí tienes el; acá tenés el; aqui está o; segue o}` + tipo solicitado (`article/email/README/artículo/correo/texto`) / 12, en prólogo de documento final. | `Aquí tienes el email solicitado:` seguido del email. | Se copió la envoltura de una entrega de chat. | Persona que presenta un adjunto en un correo auténtico. | Publicar sólo el contenido pertinente y verificarlo. H ← [G15]. |
| F-06 / F condicional | `L{my training data; my last training update; mi última actualización de entrenamiento; meu último treinamento}` con fecha, afirmado por la voz autora. | `Mi entrenamiento llega hasta junio de 2024`. | Limitación del modelo insertada en una biografía o informe. | Nota explícita sobre metodología de IA. | Fechar la investigación real y nombrar el límite concreto. O [G15]. |
| F-07 / F condicional | Delimitadores de roles/modelo, p. ej. `<\|im_start\|>assistant`, más instrucciones ajenas al documento o respuesta duplicada. Buscar literales, no interpretar como HTML. | `assistant: Claro, aquí va una versión más humana…`. | Posible filtración del transcript o prompt. | Documentación de formatos de conversación. | Volver al borrador y eliminar instrucciones; revisar el origen. H ← [G15]. |
| F-08 / F condicional | Negación de tarea con voz de asistente: `L{I cannot fulfill this request; I can't assist with that request; no puedo cumplir esa solicitud; não posso atender a essa solicitação}` dentro de un texto ajeno a soporte/seguridad. | Una ficha de producto contiene `No puedo cumplir esa solicitud`. | Respuesta del asistente quedó donde debía haber contenido. | Carta humana de rechazo, aviso de moderación o crítica que cita el rechazo. | Sustituir por información comprobada; documentar límites reales si existen. H ← [W]. |

No clasificar como F: `Generated with…`, `Co-authored-by…`, una firma de bot o una declaración de uso de IA. Son **metadatos de procedencia declarada**, útiles para etiquetar asistencia, no pruebas de baja calidad ni de generación total. Tampoco promover un placeholder aislado a F: se trata como V más abajo.

## 4. Vocabulario inglés: familias y diccionario inicial

Todas las entradas EN son **D**. En las marcadas E, el estudio apoya el término o la familia en su corpus; las flexiones, las combinaciones y su aplicación a UI/email siguen siendo H. Las listas no son todas las palabras de un paper. No aplicar stemming indiscriminado: `underscore` en un manual de identificadores, `robust` en estadística y `landscape` en jardinería tienen sentidos legítimos.

| ID / base | Patrón literal o combinación | Ejemplo sintético | Por qué cuenta sólo acumulado | Falso positivo típico | Reescritura / fuente |
|---|---|---|---|---|---|
| EN-01 / E+H | `L{delve; delves; delved; delving}`; revisar especialmente `delve into`. | `We delve into the intricate problem`. | Léxico históricamente sobrerrepresentado; no acredita investigación real. | Crítica literaria o autor que ya lo usaba. | Nombrar operación: `We compared the two datasets`. [K][JW] |
| EN-02 / E+H | `L{intricate; intricately; intricacies}`. | `The intricate intricacies of deployment`. | Declara complejidad sin descomponerla. | Anatomía o diseño con mecanismos intrincados. | Enumerar los componentes que interactúan. [JW][KT] |
| EN-03 / E+H | `L{meticulous; meticulously}`. | `We meticulously reviewed every item`. | Autoelogio metodológico. | Método con protocolo de doble revisión especificado. | Decir quién revisó, qué y con qué criterio. [K][KT] |
| EN-04 / E+H | `L{underscore; underscores; underscored; underscoring}` como verbo discursivo. | `This underscores the importance of quality`. | Reitera importancia sin desarrollar consecuencia. | Instrucción literal sobre subrayado o nombres de variables. | Explicitar qué cambia por el resultado. [JW][KT] |
| EN-05 / E+H | `L{pivotal; crucial; paramount; imperative}`; mayor interés si ≥2 distintos/150 palabras. | `A pivotal and crucial initiative`. | Énfasis intercambiable. | Requisito indispensable con consecuencia demostrada. | `Without the key, decryption fails`. [K][JW] |
| EN-06 / E+H | `L{interplay; interconnectedness; multifaceted}`. | `The multifaceted interplay of factors`. | Puede sustituir una explicación de relaciones. | Estudio real de interacción multifactorial. | Nombrar las variables y la relación observada. [K] |
| EN-07 / O+H | `L{tapestry; rich tapestry; woven tapestry}` en sentido abstracto. | `A vibrant tapestry of digital experiences`. | Metáfora ornamental repetible en cualquier tema. | Textiles, historia del arte, metáfora literaria deliberada. | Nombrar experiencias y diferencias concretas. [W][GUO] |
| EN-08 / E+H | `L{realm; realms; landscape}` en sentido abstracto; sólo disparo léxico automático. | `In the ever-evolving digital landscape`. | Contexto amplio que demora el asunto. | Geografía, ecología o análisis sectorial real. | Empezar por el cambio específico. [K][GUO] |
| EN-09 / E+H | `L{showcase; showcases; showcasing; highlight; highlighting}` como evaluación. | `Showcasing its commitment to excellence`. | Presenta acciones como evidencia de valores sin probar vínculo. | Catálogo que muestra obras o función de resaltado. | Describir la acción, sin conclusión valorativa automática. [K][ZINN] |
| EN-10 / E+H | `L{foster; fosters; fostering; bolster; bolstered; bolstering}`. | `Fostering collaboration and bolstering innovation`. | Beneficios abstractos sin mecanismo. | Medida concreta de colaboración o *foster care*. | Decir quién colabora y cómo. [K] |
| EN-11 / E+H | `L{leverage; leverages; leveraging; harness; harnessing}` en sentido figurado. | `Leverage AI to harness your potential`. | Verbo comodín que no informa la operación. | Finanzas, palancas o arnés técnico. | `Use the API to import invoices`. [K][ZINN] |
| EN-12 / E+H | `L{enhance; enhances; enhancing; empower; empowers; empowering}`. | `Empowering teams to enhance outcomes`. | Objeto y resultado suelen quedar difusos. | Tratamiento de imagen que sí mejora contraste. | Expresar tarea habilitada y destinatario. [K] |
| EN-13 / E+H | `L{seamless; seamlessly; streamline; streamlined; streamlining}`. | `A seamless workflow that streamlines everything`. | Promete ausencia de fricción sin condiciones. | Unión de telas o flujo medido. | Describir pasos que se eliminan y límites. [K][ANTI] |
| EN-14 / O+H | `L{unlock; elevate; supercharge; unleash; skyrocket}` como CTA/beneficio. | `Unlock and supercharge your potential`. | Hiperbole publicitaria genérica, anterior a los LLM. | Marca con esa voz; desbloqueo literal de cuenta. | `Export your invoices`; nombrar el beneficio verificable. [ANTI] |
| EN-15 / E+H | `L{groundbreaking; transformative; revolutionize; revolutionizing; unparalleled}`. | `A groundbreaking, transformative solution`. | Novedad proclamada sin comparación. | Descubrimiento con antecedente y diferencia demostrados. | Especificar qué capacidad nueva agrega. [K][ANTI] |
| EN-16 / E+H | `L{commendable; invaluable; remarkable; renowned; notable; noteworthy}`. | `A remarkable and commendable contribution`. | Elogio sustituye evaluación o dato. | Reseña firmada con argumentación. | Nombrar el aporte o atribuir el juicio. [K] |
| EN-17 / E+H | `L{adept; swift; swiftly; burgeoning; enduring}`. | `Swiftly navigating a burgeoning market`. | Fluidez enfática sin magnitud. | Velocidad medida, o pájaro *swift*. | Dar tiempo, tamaño o acción. [K] |
| EN-18 / E+H | `L{additionally; furthermore; moreover; consequently; ultimately}` al comienzo de ≥3 párrafos/500 palabras. | `Furthermore,… Additionally,… Ultimately,…`. | Conectores automáticos pueden simular progresión. | Artículo argumentativo con relaciones reales. | Conservar sólo la relación lógica necesaria. [K][G26] |
| EN-19 / O+H | `L{it's worth noting; it is worth noting; importantly; notably; interestingly}` ≥2/250 palabras. | `It's worth noting that this is important`. | Anuncia relevancia en lugar de explicarla. | Advertencia que altera una decisión. | Escribir la advertencia directamente. [ZINN][NOAI] |
| EN-20 / O+H | `L{a testament to; stands as a testament; plays a vital role; plays a crucial role; serves as a beacon}`. | `A testament to our dedication`. | Fórmula de prestigio aplicable a casi todo. | Discurso ceremonial o análisis de una función crítica. | Describir acción, consecuencia o prueba. [NOAI] |
| EN-21 / O+H | `L{deep dive; let's dive in; embark on a journey; navigate the complexities; explore the world of}`. | `Let's embark on a journey into productivity`. | Excursión metafórica sin avance informativo. | Libro de viajes o documentación de buceo. | Indicar lo que aprenderá o hará el lector. [GUO][NOAI] |
| EN-22 / O+H | `L{robust; scalable; intuitive; powerful; comprehensive; cutting-edge; state-of-the-art; next-generation}` ≥3 distintos/150 palabras, fuera de citas técnicas. | `A robust, intuitive and powerful platform`. | Acumulación de atributos sin criterios de prueba. | Clasificación técnica definida por benchmark. | Expresar capacidad, escala y condiciones verificadas. H ← [ANTI][GD] |
| EN-23 / E+H, fechado 2026 | `L{rather than; not simply; need not; not necessarily; may provide; can provide}`; buscar reiteración, no prohibir cada uso. | `It need not be complex; it may provide value`. | Preferencias de algunos modelos evaluados, con muchos usos humanos. | Cautela científica y contraste necesario. | Afirmar alcance y condición concretos. [G26] |
| EN-24 / E+H, fechado 2026 | `L{single most; arguably the most; every single; enormously; is genuinely}`. | `The single most genuinely important change`. | Énfasis/superlativos medidos en ciertos modelos. | Narrativa, opinión o máximo calculado. | Definir comparación o quitar intensificador. [G26][GUP] |
| EN-25 / O+H, observación 2026 | `L{load-bearing; seam; seams; scaffolding; quietly; honest take}` usados figurativamente. | `The load-bearing seam in this quietly powerful system`. | Léxico observado en PR y comentario editorial; no etiquetado de origen confirmado. | Ingeniería estructural, costura o andamios. | Precisar dependencia, unión o decisión. Peso cero hasta calibrar. [LA][ZINN] |
| EN-26 / E+H, fechado 2026 | `L{can help you; the most powerful}` repetidos en presentación de beneficios. | `This can help you unlock the most powerful workflow`. | Deriva medida en la actualización examinada, no firma universal. | Ayuda contextual legítima. | Explicar acción y destinatario; no deducir versión del modelo. [GUP] |

**Flexiones y cobertura:** conservar listas explícitas de variantes. `foster` no implica que deba coincidir `fostered` si no se agregó al diccionario; una implementación puede ampliarlo con un lematizador, pero eso cambia la especificación. Admitir variantes británicas como `emphasise/emphasising` y `optimise/optimising` cuando se incorporen esos lemas. No tratar `potential`, `important`, `challenge`, `key` o `practical` como palabras condenatorias aisladas: su frecuencia de base es alta.

## 5. Vocabulario español: candidatos, no resultados importados del inglés

Todas las entradas ES son **D/H**. [TES] es una guía editorial comercial; [HES] es un repertorio de edición publicado en GitHub. Se verificó que existen y contienen observaciones pertinentes, **no sus afirmaciones sobre frecuencia poblacional**. No se encontró en las fuentes revisadas una validación comparable a Kobak para este diccionario español. [MAL] aporta observaciones de expertos y límites de detección, no tasas por palabra.

| ID | Patrón literal / condición | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente orientativa |
|---|---|---|---|---|---|
| ES-01 | `L{en el mundo actual; en el mundo de hoy; en la era digital; en un mundo cada vez más; en el vertiginoso mundo; en el panorama actual}` en inicio. | `En el vertiginoso mundo digital, gestionar tareas es crucial`. | Apertura intercambiable, sin tiempo ni lugar. | Ensayo que analiza una época definida. | Empezar por el problema situado. [HES] |
| ES-02 | `L{hoy en día; en la actualidad; actualmente; en estos tiempos}` en inicio de ≥3 párrafos/500 palabras. | `En la actualidad, las organizaciones enfrentan desafíos`. | Deícticos sin referente temporal estable. | Reporte actualizado con fecha explícita. | Dar año o quitar el marco temporal. [TES] |
| ES-03 | `L{es importante destacar; es importante señalar; es importante mencionar; es importante recordar; es fundamental comprender; resulta esencial comprender}`. | `Es importante señalar que el archivo pesa 2 MB`. | Anuncio prescindible antes de la información. | Advertencia operativa destacada por riesgo concreto. | `El archivo pesa 2 MB`. [TES] |
| ES-04 | `L{cabe destacar que; cabe señalar que; cabe resaltar que; vale la pena mencionar; conviene destacar; es menester señalar}`. | `Cabe destacar que existe un límite`. | Muletilla de autoridad o solemnidad. | Prosa jurídica con convención estable. | Nombrar límite y consecuencia. [TES][HES] |
| ES-05 | `L{en este sentido; en este contexto; bajo esta perspectiva; por otra parte; por otro lado; asimismo; además}` abriendo ≥3 párrafos/500 palabras. | `En este sentido, además, cabe destacar…`. | Encadenamiento de conectores sin relación clara. | Argumentación que efectivamente cambia de perspectiva. | Conservar sólo el conector que corresponde; el resto se borra. [TES] |
| ES-06 | `L{fundamental; crucial; esencial; primordial; imprescindible; vital}` ≥3 distintos/150 palabras. | `Un aspecto crucial, fundamental y esencial`. | Intensidad redundante. | Criterios de prioridad definidos. | Explicar qué impide o permite. [TES][HES] |
| ES-07 | `L{robusto; robusta; potente; poderoso; poderosa; sólido; sólida; integral; holístico; holística}` ≥3/150 palabras. | `Una solución robusta, potente e integral`. | Atributos que requieren especificación. | Robustez estadística o integración real de módulos. | Nombrar tolerancia a fallos, módulos y límites. [HES] |
| ES-08 | `L{innovador; innovadora; revolucionario; revolucionaria; transformador; transformadora; disruptivo; disruptiva; de vanguardia; de última generación}`. | `Una experiencia innovadora y revolucionaria`. | Novedad sin antecedente comparativo. | Publicación que documenta una primicia. | Explicar qué cambia frente a la versión anterior. H ← [ANTI][HES] |
| ES-09 | `L{fomentar; fomenta; fomentando; impulsar; impulsa; impulsando; potenciar; potencia; potenciando}`. | `Impulsar la innovación y fomentar el crecimiento`. | Verbos amplios sin mecanismo ni actor. | Programa que nombra incentivos y objetivos. | Escribir la acción concreta y su efecto esperado. [HES] |
| ES-10 | `L{empoderar; empodera; empoderando; habilitar el potencial; desbloquear el potencial; liberar el potencial; llevar al siguiente nivel}`. | `Empodera a tu equipo y libera su potencial`. | Promesa abstracta; puede ser calco de marketing. | Estudio sobre poder de decisión o permisos literales. | Decir qué puede decidir o hacer ahora el equipo. [HES]; adaptación de marketing H ← [ANTI] |
| ES-11 | `L{sumérgete; sumergite; sumergirse; adéntrate; adentrate; adentrarse; embarcarse en; embarcate en; embárcate en}`. | `Sumergite en un mundo de posibilidades`. | Invitación ornamental previa a la tarea. | Turismo, buceo o ficción. | `Ver planes`, `Aprendé a configurar el servidor`. [HES] |
| ES-12 | `L{explorar; exploraremos; profundizar; profundizaremos; desentrañar; desentrañando}` en anuncio de contenido. | `Exploraremos las complejidades del tema`. | Anuncia indagación sin presentar su resultado. | Objetivo genuino de investigación. | Nombrar pregunta, método o hallazgo. H ← [HES][TES] |
| ES-13 | `L{un abanico de; una amplia gama de; un sinfín de; un amplio espectro de; una miríada de; innumerables posibilidades}`. | `Una amplia gama de innovadoras posibilidades`. | Cantidad vaga que evita listar opciones. | Taxonomía acompañada por inventario real. | Dar opciones representativas o rango verificable. [HES] |
| ES-14 | `L{rico tapiz; vibrante tapiz; entramado complejo; intrincado entramado; tejido de posibilidades; mosaico de experiencias}`. | `Un rico tapiz de conexiones humanas`. | Metáfora de complejidad sin relaciones explícitas. | Crítica de una obra con ese motivo. | Nombrar personas, conexiones y diferencias. H ← [HES] |
| ES-15 | `L{panorama; paisaje; ecosistema; ámbito; esfera}` & `L{digital; dinámico; cambiante; vibrante; en constante evolución}` / 12. | `Un ecosistema digital en constante evolución`. | Escenario inespecífico que sirve para cualquier producto. | Ecología o mapa real de actores. | Indicar sector, actor y cambio. [HES] |
| ES-16 | `L{pilar fundamental; piedra angular; eje vertebrador; pieza clave; papel crucial; rol fundamental}`. | `La comunicación es un pilar fundamental`. | Importancia proverbial sin causalidad. | Arquitectura o dependencia técnicamente demostrada. | Describir qué depende de qué. [HES] |
| ES-17 | `L{se erige como; se posiciona como; se consolida como; constituye un testimonio; es un testimonio de; marca un hito}`. | `La app se erige como referente de innovación`. | Prestigio proclamado. | Análisis histórico con fuentes comparativas. | Describir función, fecha o reconocimiento atribuible. [HES] |
| ES-18 | `L{se destaca por; destaca por su; cuenta con; ofrece una experiencia; brinda una experiencia}` ≥3/250 palabras. | `Cuenta con una experiencia que destaca por su calidad`. | Verbo de folleto sustituye información. | Enumeración legítima de instalaciones. | `Tiene tres salas`; explicar calidad con criterio. [HES] |
| ES-19 | `L{sin lugar a dudas; sin duda alguna; indudablemente; innegablemente; incuestionablemente; está claro que}`. | `Sin lugar a dudas, es la mejor opción`. | Certeza proclamada sin comparación. | Opinión explícita o conclusión demostrada. | Dar razones y alcance; quitar el blindaje. H ← [HES][MAL] |
| ES-20 | `L{en última instancia; en definitiva; en conclusión; en resumen; para concluir; en síntesis; a modo de cierre; en pocas palabras}` en cierre. | `En conclusión, la calidad es importante`. | Puede repetir sin avanzar. | Resumen solicitado o abstract estructurado. | Cerrar con decisión, límite o siguiente acción. [TES][HES] |
| ES-21 | `L{con esto en mente; dicho esto; ahora bien; en ese orden de ideas; vale aclarar}` repetidos sin cambio argumentativo comprobable. | `Dicho esto, la situación sigue siendo importante`. | Bisagra automática. | Matización necesaria de una afirmación previa. | Escribir la objeción concreta o quitar transición. H ← [TES] |
| ES-22 | `L{no solo; no solamente; no es solo; no se trata solo de; no se trata únicamente de}` → `L{sino; también; es; se trata}` / 30. | `No es solo una app, es una revolución`. | Elevación retórica formulaica. | Corrección real de un alcance incompleto. | Afirmar la función o diferencia directamente. [HES] |
| ES-23 | `L{la clave está en; el secreto radica en; aquí está la cuestión; la cuestión es; esto lo cambia todo; y eso importa}`. | `La clave está en cambiar las reglas del juego`. | Promesa de revelación que puede no existir. | Explicación que sí demuestra una condición decisiva. | Nombrar condición y consecuencia. H ← [NOAI][TES] |
| ES-24 | `L{optimizar; maximizar; minimizar; garantizar; asegurar}` + objeto abstracto (`resultados/eficiencia/éxito/calidad`) / 8. | `Garantiza el éxito y maximiza resultados`. | Resultado absoluto o mejora sin métrica. | Optimización matemática con objetivo definido. | Decir variable y condiciones; no inventar garantías. H ← [GD][ANTI] |
| ES-25 | CTA `L{potenciá; potencia; potencie; descubrí; descubre; descubra; transformá; transforma; elevá; eleva; desbloqueá; desbloquea}` + objeto abstracto / 8. | `Potenciá tu futuro. Descubrí lo extraordinario`. | CTA que oculta la acción de interfaz. | Voseo/tuteo legítimos; campaña de descubrimiento real. | `Crear cuenta`, `Ver cursos`, `Comparar planes`. H ← [MS][ANTI] |
| ES-26 | `L{con gusto; por supuesto; excelente pregunta; gran pregunta; tienes toda la razón; tenés toda la razón; absolutamente}` en inicio de respuesta a una tarea neutra. | `¡Excelente pregunta! Con gusto te ayudaré`. | Ceremonia o aprobación sin mérito relevante. | Atención al cliente o elogio merecido. | Responder la tarea; agradecer cuando aporte. H ← [MAL][SY][OAI] |
| ES-27 | `L{es posible que; podría ser que; cabe la posibilidad; en cierta medida; hasta cierto punto; en términos generales}` ≥3/100 palabras. | `Podría ser posible que, en cierta medida, ayude`. | Apila incertidumbre sin especificar la duda. | Cautela estadística correctamente justificada. | Separar dato, hipótesis y dato faltante. H ← [G26][TES] |
| ES-28 | Mezcla de `vos/tenés/podés` con `tú/tienes/puedes` o `vosotros/podéis` aplicada al mismo destinatario en ≤300 palabras. | `Descubrí tu panel. Tú puedes configurarlo`. | Posible ensamblaje/localización descuidada; no firma IA. | Narrador con personajes de países distintos. | Elegir variante según destinatario; conservar citas. H ← [HES][GLOBAL] |

Variantes a ampliar según corpus: `catalizador`, `sinergia`, `resiliencia`, `dinámico`, `holístico`, `enriquecedor`, `invaluable`, `trascendental`, `profundo`, `significativo`, `notable`, `inigualable`, `de manera efectiva`, `de forma eficiente`, `a medida que avanzamos`, `a lo largo de este artículo`. Son una lista de observación editorial; sólo activar después de comparar su frecuencia con la del género. Una palabra usada con precisión no necesita sustitución.

## 6. Vocabulario portugués: separar observación PT-BR de evidencia PT-PT

Todas las entradas PT son **D**. [SLL] publica una lista editorial y un analizador propios; su existencia no valida sus afirmaciones de «palabra favorita». [WPT] traduce/adapta una guía inglesa. El estudio [RAPL] apoya el fenómeno de conectores y repetición en su muestra portuguesa, **no cada palabra de esta tabla**. La forma exacta de las reglas y sus equivalentes son H.

| ID / base | Patrón literal / condición | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente orientativa |
|---|---|---|---|---|---|
| PT-01 / H | `L{no mundo atual; no mundo de hoje; na era digital; no cenário atual; em um mundo cada vez mais; num mundo cada vez mais}` en inicio. | `No mundo atual, a eficiência é fundamental`. | Introducción transferible a casi cualquier tema. | Ensayo con período histórico definido. | Comenzar por un problema situado. [SLL] |
| PT-02 / H | `L{atualmente; hoje em dia; nos dias de hoje; nos tempos atuais; em constante evolução}` en ≥3 aperturas/500 palabras. | `Atualmente, vivemos em constante evolução`. | Temporalidad vaga. | Informe con fecha y tendencia documentada. | Fechar el cambio o suprimir la fórmula. [SLL] |
| PT-03 / H | `L{é importante destacar; é importante ressaltar; é importante mencionar; é importante notar; é fundamental entender; é essencial compreender}`. | `É importante destacar que existe um limite`. | Preámbulo antes del dato. | Advertencia con consecuencia concreta. | `O limite é de…`, si el dato fue verificado. [SLL] |
| PT-04 / H | `L{vale ressaltar; vale destacar; vale lembrar; cabe destacar; cabe ressaltar; convém destacar; é digno de nota}`. | `Vale ressaltar que isso é relevante`. | Importancia anunciada, no explicada. | Comentario editorial deliberado. | Decir la información y por qué afecta al lector. [SLL] |
| PT-05 / E+H | `L{além disso; ademais; outrossim; igualmente; adicionalmente}` abriendo ≥3 párrafos/500 palabras. | `Ademais,… Além disso,… Adicionalmente,…`. | Adición mecánica, con evidencia de más marcadores en una muestra PT. | Documento jurídico o lista argumentada. | Conservar conectores que establecen una relación real. [RAPL][SLL] |
| PT-06 / E+H | `L{nesse sentido; neste contexto; nesse contexto; dessa forma; desse modo; diante disso; por sua vez}` ≥3/250 palabras. | `Nesse sentido, dessa forma, o tema importa`. | Cohesión aparente o repetición. | Referentes previos claros y distintos. | Explicitar el vínculo o eliminarlo. [RAPL][SLL] |
| PT-07 / H | `L{no entanto; entretanto; contudo; todavia; em contrapartida; por outro lado}` ≥3/250 palabras. | `Contudo… Todavia… Entretanto…` sin oposición. | Variación de conectores puede esconder falta de contraste. | Debate con objeciones reales. | Mantener `mas` u otra conjunción precisa. [SLL] |
| PT-08 / H | `L{fundamental; crucial; essencial; primordial; imprescindível; indispensável; vital}` ≥3 distintos/150 palabras. | `É crucial, essencial e fundamental`. | Intensidad redundante. | Requisito crítico descrito con claridad. | Nombrar la consecuencia de incumplirlo. [SLL] |
| PT-09 / H | `L{robusto; robusta; abrangente; poderoso; poderosa; holístico; holística; estratégico; estratégica}` ≥3/150 palabras. | `Uma solução robusta, abrangente e estratégica`. | Elogio técnico sin especificaciones. | Robustez formal o cobertura enumerada. | Dar capacidades y límites medibles. [SLL] |
| PT-10 / H | `L{inovador; inovadora; revolucionário; revolucionária; transformador; transformadora; de ponta; sem precedentes}`. | `Uma experiência de ponta e sem precedentes`. | Comparación tácita no sustentada. | Hito con evidencia histórica. | Decir qué se agregó y respecto de qué. [SLL] |
| PT-11 / H | `L{potencializar; potencializa; alavancar; alavanca; impulsionar; impulsiona; fomentar; fomenta}`. | `Alavancar resultados e fomentar inovação`. | Verbos de beneficio amplio. | Finanzas o programa con mecanismo definido. | Decir operación y efecto. [SLL][WPT] |
| PT-12 / H | `L{desbloquear seu potencial; desbloqueie seu potencial; liberar seu potencial; elevar a outro patamar; elevar a um novo patamar; levar ao próximo nível}`. | `Leve sua produtividade ao próximo nível`. | Calco/promesa de ascenso sin tarea. | Subir un nivel real en un curso/juego. | `Importe os recibos`, `Compare os planos`. H ← [ANTI][MS] |
| PT-13 / H | `L{mergulhe; mergulhar; mergulhando; adentre; embarque; embarcar; explorar o universo}`. | `Mergulhe no universo da inovação`. | Excursión metafórica. | Buceo, viaje o narración. | Nombrar contenido o acción. [SLL][WPT] |
| PT-14 / H | `L{uma ampla gama; um leque de; uma infinidade de; um vasto leque; um universo de possibilidades; inúmeras possibilidades}`. | `Um vasto leque de possibilidades incríveis`. | Cantidad y amplitud vagas. | Inventario real de posibilidades. | Listar opciones y condiciones. [SLL] |
| PT-15 / H | `L{rica tapeçaria; tapeçaria de; intrincada teia; teia complexa; mosaico vibrante; cenário dinâmico}`. | `Uma rica tapeçaria de experiências`. | Metáfora ornamental, dependiente del género. | Textiles, poesía o análisis cultural. | Identificar elementos y vínculos. [WPT] |
| PT-16 / H | `L{desempenha um papel fundamental; desempenha um papel crucial; pilar fundamental; pedra angular; peça-chave; fator-chave}`. | `A comunicação desempenha um papel fundamental`. | Importancia sin mecanismo. | Función causal demostrada. | Decir qué hace la comunicación en ese caso. [SLL] |
| PT-17 / H | `L{é um testemunho de; serve como testemunho; destaca-se como; consolida-se como; representa um marco; é um farol}`. | `A plataforma consolida-se como um farol de inovação`. | Prestigio genérico. | Historia documentada o lenguaje ceremonial. | Describir actividad y atribuir reconocimiento. H ← [WPT][SLL] |
| PT-18 / H | `L{não apenas; não só; não se trata apenas de; não se trata de; vai muito além de; mais do que}` → `L{mas; como também; é}` / 30. | `Não é apenas um produto, é uma revolução`. | Reencuadre grandilocuente. | Contraste de alcance real. | Afirmar la función o diferencia. [SLL] |
| PT-19 / H | `L{a verdade é que; o segredo está em; a chave está em; e isso muda tudo; a pergunta que fica é; o grande diferencial é}`. | `A verdade é que isso muda tudo`. | Revelación sin información nueva. | Argumentación que sí identifica una causa. | Especificar qué cambia. [SLL] |
| PT-20 / H | `L{sem dúvida; indubitavelmente; inegavelmente; incontestável; sem sombra de dúvida; certamente}`. | `É, sem sombra de dúvida, a melhor solução`. | Certeza retórica sin prueba. | Opinión explícita o conclusión demostrada. | Explicar criterio o acotar juicio. [SLL] |
| PT-21 / H | `L{em resumo; em suma; em conclusão; para concluir; por fim; em última análise; em síntese}` en cierre. | `Em suma, a qualidade é importante`. | Cierre redundante si repite la introducción. | Resumen solicitado o texto didáctico extenso. | Terminar con resultado, decisión o límite. [SLL][RAPL] |
| PT-22 / H | `L{dito isso; posto isso; com isso em mente; no que diz respeito a; quando se trata de; faz-se necessário; torna-se necessário}` ≥2/250 palabras. | `Dito isso, faz-se necessário considerar…`. | Bisagras y nominalizaciones que diluyen actor/acción. | Parecer jurídico con función concreta. | Nombrar quién necesita hacer qué. [SLL] |
| PT-23 / H | CTA `L{descubra; descubra mais; potencialize; transforme; eleve; desbloqueie; impulsione; aproveite}` + objeto abstracto / 8. | `Descubra o extraordinário. Potencialize seu futuro`. | No explica el resultado del clic. | Campaña de marca deliberada; desbloqueo literal. | `Criar conta`, `Ver preços`, `Baixar relatório`. H ← [ANTI][MS] |
| PT-24 / H | `L{com certeza; claro; certamente; excelente pergunta; ótima pergunta; você está absolutamente certo; tem toda a razão}` en respuesta neutra. | `Ótima pergunta! Você está absolutamente certo`. | Aprobación/cortesía automática. | Soporte amable o acuerdo razonado. | Responder y justificar el acuerdo si corresponde. H ← [SY][OAI] |
| PT-25 / H | `L{pode ser que; talvez; possivelmente; de certa forma; em certa medida; de modo geral; pode-se dizer}` ≥3/100 palabras. | `Talvez possa, em certa medida, possivelmente ajudar`. | Incertidumbre apilada sin objeto. | Cautela proporcional a evidencia limitada. | Indicar exactamente qué se sabe y qué falta. [SLL]; adaptación H ← [G26] |
| PT-26 / H | `L{otimizar; maximizar; minimizar; garantir; assegurar}` + `L{resultados; eficiência; sucesso; qualidade}` / 8. | `Garanta o sucesso e maximize resultados`. | Beneficio absoluto o sin medida. | Problema de optimización con función objetivo. | Especificar métrica, condiciones y evidencia. H ← [ANTI][GD] |
| PT-27 / H | Mismo destinatario: mezclar `tu podes/teu` y `você pode/seu` en ≤300 palabras; revisar además cambio BR/PT de terminología contractual. | `Tu podes acessar seu ficheiro no celular`. | Localización incoherente; no necesariamente IA. | Variedades regionales brasileñas que mezclan pronombres de forma natural. | Ajustar a la variedad acordada, no «corregir» dialectos a ciegas. [RAPL][GLOBAL] |
| PT-28 / E+H | Repetir el mismo trigrama no funcional ≥3 veces/250 palabras, fuera de nombres técnicos y citas. | `É importante usar… É importante usar… É importante usar…`. | Repetición/tautología observada en un corpus PT pequeño. | Instrucciones de seguridad que requieren repetición. | Unificar información o distinguir las condiciones. [RAPL] |

Observación complementaria sin peso inicial: `sinergia`, `resiliência`, `jornada`, `ressignificar`, `protagonismo`, `disruptivo`, `vibrante`, `multifacetado`, `intrincado`, `meticuloso`, `valor agregado`, `agregar valor`, `conectar pessoas`, `soluções sob medida`, `de forma eficaz`. Hay usos técnicos y comunitarios legítimos; no existen aquí tasas verificadas por término. Conservar el léxico de la comunidad antes que imponer un portugués «neutral» artificial.

## 7. Estructuras y razonamiento aparente

Entradas **D**; los moldes se pueden detectar, pero determinar si el contraste es artificial o la conclusión carece de información exige revisión. Los umbrales de repetición son H. No confundir la presencia de una construcción retórica con un error.

| ID / base | Patrón concreto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente |
|---|---|---|---|---|---|
| ST-01 / O+H | EN `not → but / 25`, `isn't → it's / 25`; ES `no es → sino/es / 25`; PT `não é → mas/é / 25`; ≥2 en 250 palabras. | `It's not a tool. It's a movement`. | Antítesis que fabrica una interpretación equivocada. | Corrección real: `No es público: requiere contraseña`. | Afirmar qué es y aportar la diferencia necesaria. [NOAI][HES][SLL] |
| ST-02 / O+H | `not only → but also / 30`; `no solo → sino también / 30`; `não só → como também / 30`. | `Not only fast, but also reliable`. | Complementariedad previsible presentada como revelación. | Dos beneficios realmente distintos. | Listar los atributos que importan con sus pruebas. [GUO][W] |
| ST-03 / E+H | `less → more / 20`, en particular `less like a → more like / 20`; ES `menos → más / 20`; PT `menos → mais / 20`. | `Less a hammer, more a scalpel`. | Metáfora comparativa en lugar de instrucción. | Comparación conceptual útil y explicada. | Describir cuándo usarlo y qué limita. [G26][RH] |
| ST-04 / O+H | ≥3 enumeraciones de exactamente tres miembros en 500 palabras; candidato superficial: dos comas y `and/y/e` en una oración, sin comas internas. | `Fast, simple and secure. Build, scale and win`. | Cadencia uniforme que puede reemplazar selección real. | Tres opciones existentes o tríada oratoria deliberada. | Usar la cantidad real de razones, aun si son tres. [GUO][NOAI] |
| ST-05 / O+H | `L{here's the thing; here's the deal; let me be clear; the truth is; aquí está la cosa; la verdad es que; o ponto é; a verdade é que}` en inicio o ≥2/250 palabras. | `Here's the thing: quality matters`. | Anuncio de una idea en vez de la idea. | Transcripción oral, giro conversacional propio. | Empezar por lo que sigue a los dos puntos. [NOAI][RH] |
| ST-06 / O+H | `L{what nobody tells you; the part everyone misses; what most people get wrong; lo que nadie te cuenta; o que ninguém te conta}`. | `What nobody tells you about logging`. | Supone ignorancia general sin evidencia. | Investigación que demuestra una omisión concreta. | Presentar el hallazgo y su fuente. [NOAI] |
| ST-07 / O+H | Revelación con dos puntos: `L{the best part; the secret; the real issue; lo mejor; el verdadero problema; a melhor parte; o segredo}` + `:`. | `The secret: consistency`. | Suspenso de una obviedad. | Titular o sección que orienta de verdad. | Dar la condición con contexto. [NOAI] |
| ST-08 / O+H | Fragmento interrogativo ≤5 palabras seguido por respuesta inmediata; `L{the result?; the solution?; ¿el resultado?; ¿la solución?; o resultado?; a solução?}`. | `The problem? Complexity. The answer? Us`. | Diálogo simulado que dramatiza sin aportar evidencia. | FAQ o enseñanza socrática auténtica. | Escribir la relación causal en una oración. [GUO] |
| ST-09 / O+H | ≥3 oraciones interrogativas/250 palabras, con respuesta propia inmediata y sin sección FAQ declarada. | `Want more? Need speed? Ready to grow?`. | Preguntas retóricas usadas como impulso comercial. | Email que solicita respuestas reales. | Hacer una pregunta concreta o dar la información. H ← [GUO][MS] |
| ST-10 / O+H | `L{that's it; that's the whole point; full stop; period; así de simple; punto; é isso; simples assim}` repetidos como remate. | `That's it. That's the whole thing`. | Falso cierre enfático. | Voz personal o instrucción que realmente termina ahí. | Cerrar al completar el contenido. [NOAI][RH] |
| ST-11 / O+H | ≥4 oraciones consecutivas ≤5 palabras, fuera de poesía/listas. | `No noise. No friction. Just results. Built for you`. | Ritmo publicitario prefabricado. | Escritura accesible, suspenso o fragmentos deliberados. | Conectar las ideas que lo necesiten; no alargar por cuota. [RH][NOAI] |
| ST-12 / O+H | `L{and that matters; this changes everything; that's the point; y eso importa; esto cambia todo; e isso importa; isso muda tudo}` sin detalle en misma/siguiente oración. | `The button moved. And that matters`. | El texto se aplaude sin demostrar relevancia. | Señalización didáctica seguida de explicación. | Indicar consecuencia o eliminar remate. [RH][ZINN] |
| ST-13 / O+H | ≥2 `L{in conclusion; in summary; to sum up; en resumen; en conclusión; em suma; em resumo}` en documento corto (<600 palabras). | Cada apartado termina con su propio resumen. | Recapitulaciones ocupan espacio sin avanzar. | Informe largo con resúmenes por sección. | Dejar el resultado o acción en el sitio pertinente. [TES][RH] |
| ST-14 / H | Similitud Jaccard de palabras de contenido ≥0,65 entre primer y último párrafo, cada uno ≥25 palabras; excluir títulos, citas y términos del dominio. | Abre y cierra con «la innovación es esencial». | Candidato a conclusión circular. | Abstract más conclusión solicitados. | Cerrar con implicación o límite nuevo; revisión manual. H ← [TES] |
| ST-15 / O+H | `L{in this article we will; this guide will explore; a continuación abordaremos; neste artigo vamos; ao longo deste artigo}` en texto <600 palabras. | `En este artículo abordaremos los aspectos más relevantes`. | Preanuncia lo que podría decir directamente. | Alcance necesario de un manual largo. | Dar objetivo y límite en una frase concreta, si hacen falta. [TES][GD] |
| ST-16 / H | ≥5 párrafos; coeficiente de variación de palabras por párrafo <0,15; sólo candidato. | Cinco párrafos casi idénticos en longitud. | Molde uniforme, aunque no exclusivo de IA. | Plantilla editorial, columnas o textos educativos. | Dar a cada idea el espacio que necesita. No forzar irregularidad. H ← [TES] |
| ST-17 / H | ≥12 oraciones; coeficiente de variación de longitud <0,25; no aplicar a instrucciones. | Todas las oraciones tienen 17–20 palabras. | Ritmo posiblemente mecánico; no hay umbral universal validado. | Lenguaje controlado, accesibilidad o traducción. | Revisar contenido y lectura en voz alta, no «burstiness» artificial. H ← [GUO][GD] |
| ST-18 / H | ≥4 secciones repiten encabezados `benefits/challenges/future`, `beneficios/retos/futuro`, `benefícios/desafios/futuro` o la misma plantilla de subapartados. | Cada tema termina con «Desafíos y perspectivas». | Arquitectura de plantilla puede ocultar ausencia de hallazgos. | Comparación que exige dimensiones constantes. | Organizar por preguntas reales del lector. H ← [HES][ZINN] |
| ST-19 / O+H | EN oración con `, highlighting/emphasizing/underscoring/showcasing`; ES `, destacando/subrayando/demostrando/reflejando`; PT `, destacando/evidenciando/ressaltando`; ≥2/250 palabras. | `They launched a page, showcasing their commitment`. | Gerundio valorativo añade interpretación sin fuente. | Consecuencia causal demostrada o acción simultánea. | Separar hecho de interpretación atribuida. [NOAI][HES] |
| ST-20 / O+H | `L{experts say; studies show; many believe; expertos coinciden; diversos estudios; especialistas afirmam; estudos mostram}` sin referencia asociada en oración/párrafo. | `Studies show that everyone prefers simplicity`. | Autoridad vaga difícil de verificar. | Resumen introductorio que remite a referencias próximas. | Nombrar estudio, fecha y hallazgo exacto. [NOAI][TES] |
| ST-21 / O+H | `L{some argue; others believe; on the one hand; por un lado; por otro lado; por um lado; por outro lado}` con bandos no identificados. | `Some argue it's good; others disagree`. | Equilibrio formular sin actores ni magnitudes. | Debate real, citado y pertinente. | Identificar posiciones y peso de evidencia. H ← [TES][SH] |
| ST-22 / H | Ráfaga de nominalizaciones: ≥4 sufijos `-tion/-ment`, `-ción/-miento`, `-ção/-mento` por oración de ≤40 palabras; excluir términos técnicos del proyecto. | `La implementación de la optimización facilita la transformación`. | Actor y acción se pierden en abstracciones. | Derecho, administración o explicación de procesos definidos. | `El equipo cambió el índice y redujo…`, sólo con dato real. H ← [GD] |
| ST-23 / O+H | `L{serves as; stands as; functions as; se erige como; constituye; representa; atua como; configura-se como}` usados en definiciones ≥3/250 palabras. | `This page serves as a testament and stands as a resource`. | Perífrasis que puede esconder definición simple. | Función parcial que sí requiere `sirve como`. | Usar `is/es/é` o describir la función precisa. [W][HES] |
| ST-24 / H | Mismo concepto técnico nombrado con ≥3 alias no definidos; detección por glosario del proyecto, no por sinónimos automáticos. | `token de acceso`, `credencial`, `llave` para el mismo objeto. | Variación elegante que rompe trazabilidad. | Conceptos realmente distintos. | Mantener término canónico y definir equivalencias. H ← [TES][GLOBAL] |
| ST-25 / H | ≥3 frases pasan intactas a otro producto sustituyendo sólo nombre de marca; prueba humana o plantillas léxicas, no regex de «vacuidad». | `Our solution empowers your journey toward success`. | Texto portable: casi no informa sobre este caso. | Misión corporativa deliberada. | Agregar función, usuario y limitación específicos. H ← [ZINN] |

## 8. Formato y tipografía

Entradas **D/H**, salvo residuos ya cubiertos por F. Deben compararse con la guía del proyecto. **Markdown, Title Case, emojis y negritas son convenciones humanas normales**. La fuente editorial motiva revisar su exceso; no valida los umbrales siguientes.

| ID | Patrón concreto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente |
|---|---|---|---|---|---|
| FM-01 | ≥4 `—`/500 palabras o ≥3 en un párrafo de ≤100 palabras; contar fuera de diálogos, rangos, código y citas. | `Our app—fast—and secure—changes everything`. | Exceso de incisos o golpes de efecto; señal histórica que perdió estabilidad. | Ensayo, literatura y puntuación editorial humana. | Conservar incisos útiles; dividir sólo para aclarar. [GUO][GUP] |
| FM-02 | Proporción de palabras en `<strong>`/`**…**` >0,15, en cuerpo de ≥100 palabras; excluir nombres de UI. | Un tercio de cada frase está en negrita. | Jerarquía visual indiscriminada. | Manual que marca controles en negrita según su guía. | Destacar sólo lo que necesita navegación/énfasis. [GUO][GD] |
| FM-03 | ≥4 bullets y ≥80% empiezan con `**etiqueta**:` en texto breve. | `- **Impact:** …` en cada línea de un email. | Esqueleto repetido donde podría bastar prosa. | Glosario, comparación o formato institucional. | Usar etiquetas si facilitan consultar; quitar las redundantes. H ← [NOAI][GD] |
| FM-04 | ≥3 encabezados en cuerpo <250 palabras; no contar asunto ni secciones legales obligatorias. | `Overview / Why it matters / Key takeaways` en 120 palabras. | Sobreorganización de una respuesta simple. | Documento accesible o plantilla requerida. | Unir secciones si ayuda a leer. H ← [ZINN][GD] |
| FM-05 | ≥3 títulos de ≥4 palabras con >70% de palabras capitalizadas, excluidos nombres propios y siglas. | `Cómo Mejorar Tu Flujo De Trabajo`. | Title Case importado o plantilla; en ES/PT suele desentonar. | Títulos ingleses con convención editorial de Title Case. | Usar mayúsculas según idioma y guía. H ← [GD][GLOBAL] |
| FM-06 | ≥3 líneas de lista comienzan con emoji; detectar por propiedades Unicode/tabla de rangos, no por «carácter no ASCII». | `🚀 Launch`, `✨ Improve`, `🎯 Win`. | Decoración uniforme y jerarquía dudosa. | Redes sociales, señalética o voz de marca. | Usar estructura y etiquetas útiles; emojis sólo con función. H ← [GUO][ANTI] |
| FM-07 | Encabezado o CTA con `L{🚀; ✨; 💡; 🔥; 🎯}` más promesa genérica, en ≥3 componentes. | `🚀 Unlock your potential`. | Combinación de icono aspiracional y copy intercambiable. | Campaña diseñada expresamente con ese tono. | Mostrar acción o dato del producto. H ← [ANTI] |
| FM-08 | ≥2 separadores horizontales `---` entre párrafos de un mensaje <300 palabras. | Separador después de cada dos líneas de un email. | Formato de respuesta de chat trasladado a otra superficie. | Markdown editorial o newsletter. | Aplicar el formato propio del canal. H ← [GUO][ZINN] |
| FM-09 | Caracteres de alfabetos matemáticos U+1D400–U+1D7FF usados como letras decorativas fuera de matemáticas. | `𝗦𝗲𝗮𝗺𝗹𝗲𝘀𝘀 𝗿𝗲𝘀𝘂𝗹𝘁𝘀`. | Decoración que perjudica búsqueda/accesibilidad. | Convención humana muy común en redes. | Usar formato semántico o texto plano. [GUO][GD] |
| FM-10 | Tabla ≥4×3 en respuesta <300 palabras, con ≥50% de celdas cualitativas `high/medium/low`, `alto/medio/bajo`, `alto/médio/baixo`, sin escala. | Comparación de «calidad alta» sin criterios. | Apariencia de análisis sin medición. | Matriz cualitativa con rúbrica declarada. | Definir criterio o redactar diferencias reales. H ← [SH][GD] |
| FM-11 | Markdown sin renderizar donde el contrato del canal es texto plano: `###`, `**`, cercos de código. | Un botón muestra `**Get Started**`. | Desajuste de salida; no autoría por sí mismo. | Usuario que escribe Markdown a propósito. | Renderizar o entregar el formato esperado. H ← [W][MS] |
| FM-12 | Conjunto de ≥10 oraciones sin `; : ( ) —` en prosa larga: sólo **métrica descriptiva con peso cero**. | Texto largo reducido a puntos y comas. | Candidato de deriva tras instrucciones contra puntuación; evidencia insuficiente para regla causal. | Escritura accesible, estilo sobrio, instrucciones. | No agregar signos para «parecer humano». Revisar claridad. H ← [W][GUP] |
| FM-13 | Comillas curvas, coma de Oxford, punto y coma o ortografía perfecta, sin otra condición. | `“Hello,” she said`. | Se incluyen para impedir que se implementen como positivos. | Edición profesional, autocorrector y escritura normal. | **Desactivar como señal independiente.** [GUO][BIAS] |

## 9. Copy de interfaz y marketing genérico

Entradas **H**, principalmente de calidad. Una coincidencia de botón aislada no tiene longitud suficiente para detección de autoría. [ANTI] recoge preferencias de una comunidad de desarrolladores; [MS], [ERR] y [GD] aportan criterios de usabilidad/escritura, **no validación de señales de IA**. Aplicar las comprobaciones sobre texto visible y contexto del componente.

| ID / clase | Patrón concreto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente orientativa |
|---|---|---|---|---|---|
| UX-01 / D | Verbo aspiracional de EN-14, ES-25 o PT-23 + sustantivo abstracto; sin acción concreta en nombre accesible. | `Unlock potential / Potenciá tu futuro / Eleve seu potencial`. | No anticipa qué pasa al pulsar. | Campaña de reconocimiento de marca. | `Compare plans / Comparar planes / Comparar planos`. [ANTI][MS] |
| UX-02 / V | `L{get started; empezar; comenzar; comece agora}` lleva a cobro/contrato/acción irreversible sin explicación próxima. | `Empezar` ejecuta una compra. | Etiqueta insuficiente para una decisión. | Inicio de onboarding sin compromiso. | Nombrar acción real y consecuencia. Requiere inspección de destino. H ← [MS] |
| UX-03 / D | `L{seamless experience; effortless experience; sin fricciones; sin esfuerzo; sem esforço; experiência fluida}` sin pasos/condiciones explicados. | `Gestioná todo sin esfuerzo`. | Promesa absoluta de comodidad. | Flujo muy simple descrito y probado con usuarios. | Decir qué tarea simplifica y qué sigue siendo necesario. H ← [ANTI][MS] |
| UX-04 / D | `L{all-in-one; one-stop solution; todo en uno; solución integral; tudo em um; solução completa}` sin inventario de alcance. | `La solución completa para todo tu negocio`. | Exhaustividad implícita sin límites. | Suite que enumera módulos y exclusiones. | Nombrar funciones principales y límites. H ← [ANTI][READ] |
| UX-05 / D | `L{built for you; designed for everyone; hecho para vos; diseñado para todos; feito para você; para todos}` sin destinatario definido. | `Built for everyone. Designed for you`. | Personalización proclamada sin rasgo del usuario. | Mensaje inclusivo deliberado y no promesa funcional. | Identificar usuario y tarea cuando importe. H ← [ANTI][ZINN] |
| UX-06 / D | `L{whether you're; tanto si eres; ya seas; tanto si sos; seja você; quer você seja}` seguido de dos extremos o tres perfiles. | `Whether you're a beginner or an expert…`. | Audiencia universal por plantilla. | Producto que atiende ambos perfiles con rutas diferentes. | Decir para quién sirve y qué cambia según experiencia. H ← [NOAI][ZINN] |
| UX-07 / D | ≥3 tarjetas con títulos `L{innovation; efficiency; excellence; innovación; eficiencia; excelencia; inovação; eficiência; excelência}` y sin objeto concreto. | `Innovation / Excellence / Success`. | Atributos abstractos ocupan lugar de funciones. | Página institucional de valores. | `Importar CSV`, `Asignar responsables`, `Exportar informe`. H ← [ANTI][MS] |
| UX-08 / D | Hero combina ≥3 familias: «next-gen», beneficio ilimitado, CTA abstracto, tríada aspiracional. | `Next-gen collaboration. Faster, smarter, better`. | Plantilla reconocible pero anterior a IA. | Landing de agencia humana con esa estética. | Explicar producto, usuario y tarea en primera pantalla. H ← [ANTI][ZINN] |
| UX-09 / V | `L{trusted by; loved by; elegido por; usado por; confiado por; amado por}` + cantidad o logos sin registro de clientes asociado. | `Trusted by 10,000 teams`. | Afirmación de adopción requiere procedencia. | Cifra real o mockup privado rotulado como demostración. | Mostrar sólo datos confirmados; quitar prueba social ficticia. H ← [ANTI][FTC] |
| UX-10 / V | `L{99.9%; 99,9%; 100%; 10x; 10×; 3x; 3×}` cerca de éxito/uptime/velocidad sin período, método o fuente. | `100% secure. 10x faster`. | Exactitud o garantía no sustentada. | SLA o benchmark con condiciones accesibles. | Adjuntar evidencia y alcance, o retirar. La regex sólo selecciona candidatos. H ← [ANTI][GD] |
| UX-11 / V | Testimonios con citas + nombre/rol pero sin identificación interna del caso/permiso/procedencia; no decidir falsedad por el nombre. | `“Cambió mi vida”. Ana, CEO`. | Apariencia de experiencia real sin respaldo rastreable. | Cliente real anonimizado por acuerdo. | Confirmar y atribuir testimonio; si es demo, rotularlo claramente. H ← [FTC][ANTI] |
| UX-12 / V | `L{no credit card required; sin tarjeta; sem cartão}` y flujo exige tarjeta; `free/gratis/gratuito` contradice tarifa. | `Gratis` antes de un checkout obligatorio. | Contradicción verificable entre copy y producto. | Prueba gratuita con condiciones explícitas. | Alinear texto, precios y flujo. H ← [MS][ANTI] |
| UX-13 / D | Error `L{oops; something went wrong; algo salió mal; algo deu errado; ocorreu um erro}` sin causa accionable ni recuperación. | `Oops! Something went wrong. Try again`. | Puede ser cierto pero no ayuda a resolver. | Fallo desconocido genuino con reintento útil. | Explicar problema conocido, conservar datos y dar acción real. H ← [ERR][MS] |
| UX-14 / D | Estado vacío con `L{your journey starts here; tu viaje comienza aquí; sua jornada começa aqui; endless possibilities}` sin acción. | `Tu próxima gran aventura te espera`. | Adorno en lugar de orientación. | App de viajes o juego con narración intencional. | `Todavía no hay facturas. Crear factura`. H ← [MS][ANTI] |
| UX-15 / D | Éxito con `L{awesome; amazing; fantastic; increíble; fantástico; parabéns; incrível}` + elogio desproporcionado para tarea trivial. | `¡Sos increíble! Guardaste la preferencia`. | Entusiasmo automático ajeno a la gravedad de la acción. | Juego, hábito o marca con celebración pertinente. | `Preferencia guardada`; conservar celebración cuando tenga sentido. H ← [MS][MAIL] |
| UX-16 / V | Privacidad/seguridad absoluta `L{we never track; no recopilamos datos; nunca rastreamos; 100% private; totalmente privado}` sin correspondencia con inventario técnico. | `No usamos rastreadores`, mientras se cargan trackers. | Promesa factual puede ser falsa aunque suene profesional. | Servicio que sí cumple lo declarado. | Auditar comportamiento y redactar afirmación precisa. Regex no evalúa cumplimiento. H ← [ANTI][SH] |
| UX-17 / D | Mismo párrafo genérico en ≥3 campos `hero/meta description/alt/og/manifest`, sin adaptar propósito. | Imagen con alt `Unlock your potential with our platform`. | Reutilización mecánica; alt no describe la imagen. | Frase de marca compartida legítimamente en metadatos. | Redactar cada campo para su función y accesibilidad. H ← [GD][ANTI] |

## 10. Servilismo, hedging y voz de asistente

Entradas **D/H** salvo procedencia explícita F-04. [SY] estudia complacencia como acuerdo con el usuario, que no equivale a mera amabilidad. [OAI] documenta un episodio concreto de 2025. No se puede deducir sycophancy psicológica o causal de un saludo.

| ID | Patrón concreto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente |
|---|---|---|---|---|---|
| TN-01 | `L{great question; excellent question; brilliant insight; excelente pregunta; gran observación; ótima pergunta; excelente observação}` en tarea rutinaria. | `Brilliant question! The command is ls`. | Elogio vacío antes de respuesta. | Tutoría o atención humana afectuosa. | Responder; reservar elogio para mérito específico. H ← [SY][OAI] |
| TN-02 | `L{you're absolutely right; exactly right; tienes toda la razón; tenés toda la razón; você está absolutamente certo; tem toda a razão}` sin comprobación ni razones. | `Tenés toda la razón` ante una premisa falsa. | Acuerdo puede sustituir contraste con hechos. | Usuario efectivamente correcto. | Verificar premisa y explicar acuerdo o desacuerdo. H ← [SY][OAI] |
| TN-03 | ≥2 disculpas no provocadas: `sorry/apologize/disculpa/lamento/peço desculpa/sinto muito` en ≤150 palabras. | `Lamento la confusión. Disculpá. Siento las molestias…`. | Ritual repetitivo que demora solución. | Incidente real que requiere reparación y empatía. | Reconocer problema una vez y resolverlo. H ← [MAIL][MS] |
| TN-04 | `L{happy to help; I'd be happy to; estaré encantado; con mucho gusto; terei prazer; será um prazer}` + anuncio de la tarea. | `Con mucho gusto voy a proceder a ayudarte`. | Habla de disponibilidad en lugar de actuar. | Email de ofrecimiento genuino. | Dar respuesta o acción concreta. H ← [W][GD] |
| TN-05 | Cierre `L{let me know if you need anything else; hope this helps; no dudes en preguntar; espero que te sea útil; se precisar de mais alguma coisa; espero que ajude}` en documento autónomo. | Un README termina `Let me know if you need anything else`. | Audiencia de chat trasladada a un artefacto. | Soporte humano con canal real de respuesta. | Enlazar canal de ayuda o quitar cierre. H ← [W][READ] |
| TN-06 | ≥3 hedges distintos `may/might/could/perhaps/arguably`, `quizás/tal vez/podría`, `talvez/possivelmente/poderia` en ≤100 palabras. | `It might perhaps arguably help in some cases`. | Incertidumbre sin variable ni fuente. | Investigación genuinamente incierta. | Nombrar hipótesis, condiciones y dato faltante. H ← [G26][GD] |
| TN-07 | `L{both sides have valid points; it's important to consider both sides; ambas posturas son válidas; ambos os lados têm razão}` sin evidencia para ambos. | `Ambas posturas son válidas` frente a un hecho comprobable. | Neutralidad formular puede crear falsa equivalencia. | Debate de preferencias o valores. | Separar hechos comprobados de desacuerdos de criterio. H ← [SH][SY] |
| TN-08 | `L{as of my knowledge; information may be limited; no information is readily available; no se encontró información; não há informações disponíveis}` sin alcance de búsqueda. | `No hay información disponible sobre esta persona`. | Ausencia universal afirmada desde una búsqueda limitada. | Informe que documenta bases, fecha y consultas. | `No encontré X en las fuentes A/B consultadas el día D`. H ← [W][GD] |
| TN-09 | `L{responsibly and ethically; always consult a professional; de forma responsable y ética; consulte a un profesional; de forma responsável e ética; consulte um profissional}` repetido sin relación con la tarea. | Un manual de CSS recomienda consultar a un profesional en cada apartado. | Advertencia genérica que no informa del límite concreto. | Asunto donde la consulta profesional sí es pertinente. | Explicar restricción relevante y acción útil. No borrar cautelas necesarias. H ← [GD][SH] |
| TN-10 | Adverbios de acuerdo/intensidad `absolutely/genuinely/truly/incredibly`, `absolutamente/realmente/increíblemente`, `absolutamente/realmente/incrivelmente` ≥4/250 palabras. | `This is genuinely incredibly useful`. | Intensidad prefabricada, fechada/modelo dependiente. | Entusiasmo o testimonio humano auténtico. | Dar razón o quitar intensificador. H ← [G26][GUP][MAIL] |

## 11. Datos inventados, fuentes y placeholders

Entradas **V/H**. Son controles de factualidad/publicación, **no detectores automáticos de mentira ni pruebas automáticas de IA**. Algunas fuentes describen errores reales de modelos antiguos, pero no se heredan sus porcentajes a modelos de 2026. La invención deliberada humana, una errata, el bloqueo de red y la degradación de enlaces siguen siendo explicaciones posibles.

| ID | Patrón concreto / comprobación | Ejemplo sintético | Por qué revisarlo | Falso positivo típico | Qué hacer / fuente |
|---|---|---|---|---|---|
| EV-01 | Extraer números con `%/×/x` y comprobar que la afirmación tenga fuente/metodología en el párrafo o anotación asociada. | `Mejora la eficiencia un 73,4%`. | Precisión aparente no es evidencia. | Métrica interna válida cuya referencia está en anexo. | Solicitar/adjuntar origen, período, denominador y método; si falta, retirar cifra. H ← [SH][GD] |
| EV-02 | Cifra exacta o rango temporal acompañado de `typically/usually/en general/geralmente` sin medición declarada. | `Se configura en 5–10 minutos`. | Puede ser estimación no medida; **un rango no prueba invención**. | Estimación humana honesta con variabilidad real. | Etiquetar estimación, decir condiciones; no sustituir por «7 minutos» inventados. H ← crítica de [RH] |
| EV-03 | DOI sintácticamente válido que no resuelve, o título/autores que no coinciden al resolver. | DOI de biología bajo una cita de bases de datos. | Bibliografía plausible puede mezclar obras. | Errata, DOI recién registrado o servicio caído. | Buscar en registro/editor, contrastar metadatos y reintentar. H ← [WW][MAL] |
| EV-04 | ISBN con checksum inválido y sin correspondencia bibliográfica tras buscar título/autor/edición. | Libro con ISBN inventado de aspecto correcto. | Inconsistencia verificable, más fuerte si se repite. | Error de tipeo, edición distinta o ISBN mal impreso. | Contrastar catálogo y edición; no inferir IA del checksum solo. H ← [G15] |
| EV-05 | ≥2 fuentes no localizables tras resolver URL, buscar título/autor y revisar archivo web. | Tres «estudios» que no aparecen en registros. | Posible bibliografía inventada; exige comprobación externa. | Enlaces rotos, geobloqueo o trabajos no indexados. | Marcar «no verificada»; no llamar falsa a una fuente inaccesible. H ← [G15][WW] |
| EV-06 | Fechas incompatibles: fuente anterior al hecho que afirma reportar; edad/año inconsistente; fechas futuras tratadas como pasado. | Artículo de 2020 «documenta» un lanzamiento de 2025. | Inconsistencia de temporalidad. | Actualización del artículo sin cambiar URL o fecha visible. | Revisar versiones y distinguir publicación/actualización/evento. H ← [G15] |
| EV-07 | Citas textuales sin ubicación, o atribuidas a fuente que al abrir no contiene el pasaje. | `“La herramienta duplica el rendimiento”, dijo el estudio`. | La cita exige coincidencia y contexto. | Texto en PDF, audio o versión archivada distinta. | Localizar pasaje exacto, parafrasear fielmente o eliminar. H ← [WW][MAL] |
| EV-08 | URL con `utm_source=chatgpt.com` u otro referente de asistente; preservar valor para auditar. | Enlace de una referencia con ese parámetro. | Posible rastro de navegación/asistencia, **no prueba de quién escribió**. | Persona que compartió una URL recibida en chat. | Abrir fuente, limpiar tracking opcionalmente; registrar procedencia sin condenar. O [W] |
| EV-09 | `L{[insert; [your name]; [company name]; [nombre]; [fecha]; [inserta; [nome]; [data]; [insira}` en contenido final, con variantes y cierre de corchete. | `Estimado [Nombre], el evento será el [Fecha]`. | Personalización incompleta. | Plantilla de email intencional. | Completar con datos confirmados; bloquear sólo si destino es producción. H ← [G15] |
| EV-10 | `L{lorem ipsum; dolor sit amet; placeholder; TODO; TBD; FIXME; your text here; texto aquí; texto aqui; inserir texto}` en texto visible. | Página publicada con `Lorem ipsum dolor sit amet`. | Scaffolding no terminado. | Tutorial de tipografía, backlog o comentario de código. | Sustituir con contenido real o quitar módulo. **No atribuir automáticamente a IA.** H ← [ANTI][READ] |
| EV-11 | Links/correos a `example.com`, `example.org`, `example.net`, `.invalid`, o campos `YOUR_API_KEY/SEU_NOME/TU_EMPRESA` fuera de ejemplo rotulado. | Botón de soporte a `help@example.com`. | URL de ejemplo llevada a producción. | Documentación que usa correctamente dominios reservados. | Usar destino real en producción y conservar ejemplos explícitos. [IANA]; regla H |
| EV-12 | ≥3 testimonios con mismo esqueleto fraseológico y distinta persona; verificar identidad/procedencia, no juzgar por uniformidad solamente. | Tres clientes dicen «transformó por completo nuestra forma de trabajar». | Posible copy de maqueta presentado como experiencia real. | Edición común de testimonios auténticos. | Revisar evidencia/consentimiento; publicar citas reales o marcarlas como demostración. H ← [FTC][ANTI] |

Un `404`, una cita sin número de página, un nombre común, una foto de stock o un testimonio breve **no son, por separado, prueba de falsedad ni de IA**. El detector puede abrir una tarea de verificación; la conclusión debe guardar evidencia de lo comprobado.

## 12. READMEs, documentación y mensajes de commit/PR

Todas son **H**, derivadas de criterios editoriales y controles del repositorio. [READ], [GIT] y [CC] describen convenciones útiles, no detectores de IA. Las observaciones sobre resúmenes de edición de Wikipedia se pueden estudiar como analogía, pero no validan tasas para commits. [LA] sí analiza PR observados, sin etiquetas de autoría confirmadas.

| ID / clase | Patrón concreto / contexto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente orientativa |
|---|---|---|---|---|---|
| DV-01 / D | Primera descripción de README contiene ≥3 adjetivos EN-22/ES-07/PT-09 y ningún objeto/entrada/salida identificado. | `A modern, robust and scalable solution for everyone`. | No deja saber qué hace el proyecto. | README preliminar o marca deliberadamente abstracta. | Decir qué procesa, qué entrega y para quién. H ← [READ][ANTI] |
| DV-02 / V | `L{production-ready; enterprise-grade; battle-tested; listo para producción; pronto para produção}` sin evidencia de versión, soporte o validación. | `Enterprise-grade` en prototipo de una tarde. | Promesa de madurez que requiere respaldo. | Herramienta con historial y pruebas publicados. | Expresar estado real y limitaciones comprobadas. H ← [READ][ANTI] |
| DV-03 / V | Secciones Installation/Usage con `your-username`, `your-repo`, paquete/archivo que no existe en manifiestos o árbol. | `pip install amazing-tool` sin paquete publicado. | Scaffolding o instrucción inventada. | Guía genérica rotulada como plantilla. | Ejecutar instalación y ejemplo en entorno limpio. H ← [READ] |
| DV-04 / V | Función anunciada no tiene símbolo, ruta, prueba o implementación correspondiente. | README anuncia exportación PDF inexistente. | Copy puede describir intención como producto terminado. | Roadmap identificado como futuro. | Vincular cada capacidad a código/comportamiento comprobado. H ← [READ][SH] |
| DV-05 / D | ≥4 secciones vacías o con frases genéricas `Contributing/License/Support/Acknowledgements/Roadmap`. | `Contributions are welcome!` sin cómo ni dónde. | Índice completo por apariencia, sin contenido útil. | Template intencional o convención de comunidad. | Completar lo necesario o quitar apartado vacío. H ← [READ][ZINN] |
| DV-06 / D | `L{simply; just; easily; it's easy; simplemente; solo tienes que; es fácil; basta; simplesmente; é fácil}` ante pasos con dependencias no indicadas. | `Simply deploy to production`. | Minimiza dificultad y oculta requisitos. | Paso realmente trivial en el contexto previsto. | Especificar requisito, comando y resultado esperado. H ← [INC][GD] |
| DV-07 / V | Documentación promete valores por defecto, flags, rutas o códigos HTTP que contradicen esquema/CLI/contrato. | `--fast-mode` no aparece en `--help`. | Información fluida pero no ejecutable. | Docs de otra versión o función experimental. | Fijar versión y probar el ejemplo. H ← [READ][GD] |
| DV-08 / D | `L{this function is responsible for; esta función se encarga de; esta função é responsável por}` repite el nombre de la función sin contrato ni excepción. | `save_file saves the file`. | Paráfrasis del identificador sin aportar intención. | Referencia API generada automáticamente. | Documentar entradas, efectos, errores y decisiones no obvias. H ← [GD][ANTI] |
| DV-09 / D | En commit: `L{enhance; improve; optimize; streamline; mejorar; optimizar; aprimorar; otimizar}` + `L{functionality; performance; experience; funcionalidad; experiencia; funcionalidade; experiência}` sin objeto identificable. | `feat: enhance overall user experience`. | Resumen genérico que no identifica el cambio. | Reorganización amplia con explicación en cuerpo. | `fix(auth): conservar la sesión al recargar`. H ← [GIT][CC] |
| DV-10 / D | Commit/PR usa primera persona de asistente: `L{I've successfully; I have implemented; he implementado exitosamente; implementei com sucesso; all set}`. | `I've successfully enhanced the application`. | Reporte al solicitante en vez de registro del cambio. | Cultura de commits conversacional. | Describir cambio y motivo, acorde a convención local. H ← [GIT][W] |
| DV-11 / D | `L{ensuring consistency; ensuring maintainability; siguiendo las mejores prácticas; garantindo a qualidade; following best practices}` sin práctica identificada. | `Refactored everything following best practices`. | Garantía de calidad vacía. | Cuerpo que sí cita estándar y decisión. | Nombrar invariante, dependencia o requisito preservado. H ← [GIT][GD] |
| DV-12 / V | `L{all tests pass; fully tested; 100% coverage; todas las pruebas pasan; todos os testes passam}` sin ejecución reproducible asociada. | `Fully tested` tras sólo cambiar documentación. | Garantía técnica sin evidencia disponible. | CI real enlazado o declaración que luego se comprueba. | Registrar comando y resultado reales; no afirmar cobertura no medida. H ← [GIT][SH] |
| DV-13 / D | PR de cambio pequeño con ≥5 encabezados, >300 palabras y repetición de la misma modificación en Summary/Changes/Impact/Benefits. | Una corrección de typo descrita como transformación arquitectónica. | Desproporción entre cambio y relato. | Plantilla de auditoría requerida. | Problema, cambio y validación en extensión proporcional. H ← [GIT][LA] |
| DV-14 / V | PR/commit promete que «no se cambió X / preserved X / manteve X» pero diff/tests contradicen afirmación. | `No behavior changes` en parche que cambia un valor por defecto. | Proceduralismo puede ocultar impacto real. | Reorganización realmente equivalente. | Revisar diff, describir efecto y riesgo verdadero. H ← [GIT][W] |
| DV-15 / D, exclusión | `feat:`, `fix:`, imperativo, asunto breve, bullets de cambios o trailer `Co-authored-by` sin otro indicio. | `fix(parser): reject empty input`. | Son convenciones normales; no deben disparar detección. | Precisamente un commit humano correcto. | Mantener formato acordado. Peso cero de procedencia. [CC][GIT] |
| DV-16 / D | Mismo cuerpo de PR genérico en ≥3 cambios distintos; normalizar sólo IDs/rutas para comparación y revisar plantillas. | Tres PR distintos afirman `improved reliability and maintainability`. | Posible resumen automático sin lectura del diff. | Template del repositorio o bot declarado. | Explicar el cambio particular; no penalizar automatización declarada. H ← [LA][GIT] |

### 12.1 Términos académicos adicionales para completar la cobertura de Juzek–Ward

Las 21 **formas**, no 21 lemas distintos, de su tabla 2 son: `delves`, `delved`, `delving`, `showcasing`, `delve`, `boasts`, `underscores`, `comprehending`, `intricacies`, `surpassing`, `intricate`, `underscoring`, `garnered`, `showcases`, `emphasizing`, `underscore`, `realm`, `surpasses`, `groundbreaking`, `advancements`, `aligns`. Es un inventario factual de resultados del estudio, no una recomendación de prohibirlos. No confundir sus tasas en abstracts 2020–2024 con tasas de todos los modelos en diciembre de 2026. [JW]

| ID / clase / base | Patrón concreto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente |
|---|---|---|---|---|---|
| EN-27 / D / E+H | `L{boasts; garnered; garner; garnering}` en descripción de prestigio. | `The tool boasts features and garnered acclaim`. | Posesión/elogio más ornamental que descriptivo. | Reseña cultural o reconocimiento documentado. | Decir qué tiene y quién lo reconoció. [JW] |
| EN-28 / D / E+H | `L{comprehending; emphasizing; emphasising}` en metadiscurso. | `Emphasizing advancements in comprehending complexity`. | Puede anunciar explicación sin darla. | Comprensión como variable cognitiva medida. | Exponer mecanismo o resultado. [JW] |
| EN-29 / D / E+H | `L{surpasses; surpassing; advancements}` sin referencia de comparación en el párrafo. | `Surpassing previous advancements`. | Progreso/comparación sin línea base. | Benchmark con baseline identificable. | Nombrar qué supera y según qué medida. [JW] |
| EN-30 / D / E+H | `L{aligns; align with; aligns with; aligned with; aligning with}` como aprobación general. | `This aligns with the broader vision`. | Vinculación vaga si no se explica el criterio. | Alineamiento geométrico o cumplimiento concreto. | Explicar requisito y correspondencia. [JW][K] |

## 13. Emails y mensajes breves

Entradas **D/H**: las fórmulas de correspondencia existían mucho antes de ChatGPT. No tratar a una persona educada, formal o que escribe en una segunda lengua como sospechosa por eso. En correspondencia comercial puede ser correcto usar plantillas declaradas.

| ID | Patrón concreto | Ejemplo sintético | Motivo de revisión | Falso positivo típico | Reescritura / fuente orientativa |
|---|---|---|---|---|---|
| EM-01 | Inicio `L{I hope this email finds you well; I hope you're doing well; espero que te encuentres bien; espero que estés muy bien; espero que este e-mail o encontre bem; espero que esteja bem}`. | Saludo largo antes de pedir un archivo urgente. | Fórmula de cortesía genérica; peso mínimo o cero por sí sola. | Email humano formal o aprendizaje de idiomas. | Saludar con naturalidad y pasar al asunto. H ← [MAIL][GUO] |
| EM-02 | `L{I am writing to; me dirijo a usted con el fin de; el motivo del presente; venho por meio deste; venho por este meio}` en mensajes operativos breves. | `Me dirijo a usted con el fin de solicitar el enlace`. | Preámbulo burocrático que demora pedido. | Correspondencia formal que lo exige. | `¿Podés enviarme el enlace hoy?` H ← [MAIL][GD] |
| EM-03 | ≥3 expresiones `L{thank you for your time; appreciate your consideration; gracias por tu tiempo; agradezco tu consideración; agradeço a atenção; agradeço a compreensão}` en ≤150 palabras. | Agradecimiento en apertura, centro y cierre. | Cortesía redundante. | Mensaje delicado o norma cultural de deferencia. | Un agradecimiento pertinente y pedido concreto. H ← [MAIL][TONE] |
| EM-04 | Cuerpo >200 palabras para solicitud con un solo objeto; ≥2 anuncios de ayuda y resumen final. | Email extenso que sólo pide cambiar una fecha. | Expansión de una tarea simple. | Negociación que necesita contexto o cuidado. | Contexto necesario, acción, responsable y fecha. H ← [MAIL][ZINN] |
| EM-05 | `L{just checking in; gentle reminder; kindly; amable recordatorio; por medio de la presente; lembrete amigável; gentilmente}` acumulados sin fecha/pedido. | `Just a gentle reminder to kindly follow up`. | Atenuación que puede borrar lo que se necesita. | Cultura de cortesía o relación sensible. | Especificar pedido y plazo sin imponer informalidad. H ← [MAIL][TONE] |
| EM-06 | Mensaje responde a pedido explícito pero no contiene objeto requerido, decisión, fecha ni pregunta concreta; revisar con lista de requisitos. | `We value your patience and remain committed to excellence`. | Respuesta pulida sin resolver la conversación. | Acuse de recibo identificado como tal. | Responder cada punto pendiente o decir qué falta para hacerlo. H ← [SH][MS] |
| EM-07 | El email reproduce la pregunta completa, la convierte en encabezados y añade `key takeaways`, aunque no se pidió resumen. | Tres encabezados para contestar «¿sirve el martes?». | Forma de respuesta de asistente trasladada al canal. | Respuesta a cuestionario complejo o necesidad de accesibilidad. | Confirmar fecha y condiciones directamente. H ← [GUO][MAIL] |
| EM-08 | Mezcla de remitente/persona: `I/we`, `yo/nosotros`, `eu/nós`; nombre o cargo de firma no coincide con datos del remitente. | `Yo confirmo… Nuestro equipo… Atentamente, [Name]`. | Posible plantilla mal personalizada; no origen demostrado. | Persona que escribe en nombre de equipo. | Verificar identidad, destinatario y autoridad antes de enviar. H ← [MAIL][GLOBAL] |

## 14. Guía de reescritura: corregir información y propósito

La reescritura no debe consistir en cambiar `delve` por `explore`, quitar todas las rayas o inyectar errores. El objetivo es que el lector pueda entender, comprobar y usar el texto. Un texto puede conservar señales débiles y estar bien escrito; una salida de IA puede ser útil y correcta. [SH][ZINN][GD]

### 14.1 Orden de trabajo

1. **Aclarar la tarea.** ¿Explicar un hecho, pedir una respuesta, enseñar un procedimiento, confirmar una acción o vender una capacidad? Identificar lector, idioma/variante y nivel de conocimiento.
2. **Inventariar afirmaciones.** Separar dato comprobado, estimación, interpretación, opinión, promesa y dato faltante. Buscar originales de cifras, citas, fechas y testimonios. No convertir un dato no verificado en una afirmación elegante.
3. **Corregir el contenido antes del estilo.** Si una capacidad no existe o una fuente no sostiene el dato, cambiar la afirmación. Si no se sabe, decir qué se desconoce o retirar el fragmento. No esconder el vacío sustituyendo palabras.
4. **Hacer explícita la acción.** Nombrar actor, verbo, objeto, condición y resultado cuando sean necesarios. En interfaz: qué pasa al activar el control. En instrucciones: requisito, paso y salida. En correo: pedido y plazo.
5. **Quitar preámbulos y duplicaciones.** Aplicar la prueba de borrado: si al quitar una frase no se pierde información ni cortesía necesaria, quitarla. Conservar resúmenes cuando cumplan una función real.
6. **Reemplazar adjetivos por criterios.** `Robusto` puede ser correcto si se define qué fallos soporta; `rápido` si se explican carga y medida. Si no hay medición, describir la capacidad sin inventar una cifra.
7. **Revisar relaciones lógicas.** Usar contraste sólo si hay dos cosas que contrastar; enumerar las razones reales; mantener incertidumbre justificada. No transformar `podría` en `hará` para sonar decidido.
8. **Ajustar voz y formato al canal.** Elegir voseo/tuteo/PT-BR/PT-PT, glosario y jerarquía. Conservar negritas de controles, listas de pasos y advertencias que aporten. No buscar «imperfección humana» como objetivo.
9. **Probar lo que se promete.** Ejecutar ejemplos y comandos, recorrer enlaces y botones, contrastar el commit con el diff, leer el email como destinatario. Las fuentes de estilo orientan; la verificación del producto decide.
10. **Conservar atribución y proceso.** Si corresponde declarar asistencia, mantenerla. Una edición de estilo no convierte un borrador ajeno o asistido en autoría exclusivamente humana.

Estos pasos son una síntesis operativa propia, motivada por [TES], [ZINN], [GD], [READ], [GIT] y [MS]; no un protocolo cuya efectividad haya sido medida aquí.

### 14.2 Sustituciones útiles, con condiciones

| Familia | Pregunta que falta responder | Sustitución preferible |
|---|---|---|
| `crucial / fundamental / essencial` | ¿Qué falla sin esto? | Explicar dependencia o consecuencia. |
| `robust / robusto` | ¿Frente a qué fallos, carga o variaciones? | Describir tolerancia comprobada. |
| `seamless / sin fricciones / sem esforço` | ¿Qué paso se ahorra? | Nombrar el paso eliminado y condiciones. |
| `innovative / revolucionario / inovador` | ¿Qué es nuevo frente a qué versión? | Dar diferencia verificable. |
| `empower / potenciar / alavancar` | ¿Quién podrá hacer qué? | Verbo de tarea + objeto. |
| `studies show / diversos estudios / estudos mostram` | ¿Qué estudio, población, fecha y resultado? | Referencia verificable y alcance. |
| `may perhaps / podría tal vez / talvez possivelmente` | ¿Cuál es la incertidumbre? | Una cautela precisa y su causa. |
| `not X but Y / no es X sino Y / não é X mas Y` | ¿Había una confusión real? | Afirmación directa; conservar contraste si corrige un error real. |
| `In conclusion / en resumen / em suma` | ¿El cierre agrega decisión, resultado o límite? | Conclusión útil o terminar antes. |
| Cifra o testimonio sin origen | ¿Se puede comprobar? | Verificar; si no, retirar o rotular ejemplo ficticio fuera de producción. |

### 14.3 Ejemplos completos por superficie

Todos los datos de estos ejemplos son ficticios y sirven para ilustrar redacción. Una aplicación real necesita sustituirlos por hechos comprobados; no copiarlos como prueba social o benchmarks.

**Prosa EN.** Antes: `In today's fast-paced world, seamless collaboration plays a pivotal role. Our platform isn't just a tool—it's a game-changer, empowering teams to unlock their full potential.`

Después: `The app lets a team assign invoice reviews and see which approvals are still pending. It requires an internet connection.` La mejora está en la tarea y el límite explícitos. Sólo es válida si el producto efectivamente hace eso.

**Prosa ES.** Antes: `En el panorama actual, resulta fundamental destacar el papel crucial de la comunicación, fomentando una amplia gama de sinergias.`

Después: `El equipo registra cada cambio de turno en un formulario compartido. Así, la persona que entra puede consultar las incidencias pendientes.` La segunda oración expresa una consecuencia, no una garantía medida de productividad.

**Prosa PT.** Antes: `No mundo atual, é importante ressaltar que a plataforma não é apenas uma ferramenta, mas uma jornada transformadora que alavanca resultados.`

Después: `A plataforma reúne os pedidos e permite atribuir um responsável a cada um. A integração com o estoque ainda não está disponível.` Conserva una limitación concreta en vez de prometer transformación.

**Botón/estado ES-AR.** Antes: `🚀 Potenciá tu futuro` → después: `Crear cuenta`, si ésa es la acción. Antes: `¡Sos increíble! Tu viaje acaba de empezar` → después: `Cuenta creada. Agregá tu primera factura`. No elegir `Crear cuenta` si en realidad el clic contrata un plan.

**Error PT.** Antes: `Ops! Algo deu errado. Tente novamente.` → después, sólo si se conoce esa causa: `O arquivo excede o limite permitido. Envie um arquivo menor.` Si la causa es desconocida, no inventar una; informar qué se conservó y qué acción puede intentar el usuario. [ERR][MS]

**README EN.** Antes: `A cutting-edge, production-ready solution that seamlessly empowers developers. Simply install and enjoy.`

Después: `Converts a CSV of invoice rows into a JSON file. Requires Python 3.12. Run the command below with the sample file to check the output. It does not validate tax rules.` Los requisitos y el comportamiento deben haber sido probados; la oración no acredita que este proyecto ficticio exista.

**Commit ES.** Antes: `feat: enhance overall user experience and ensure robustness` → después: `fix(auth): conservar la sesión al recargar`. Cuerpo, si corresponde: `La recarga borraba el token en memoria. Guardar la sesión permite recuperarlo al iniciar la página.` Sólo describir esa implementación si coincide con el diff. Escribir un commit no requiere vender el parche. [GIT][CC]

**Email ES.** Antes: `Espero que este correo te encuentre bien. Me dirijo a ti con el fin de solicitar amablemente tu valiosa colaboración para avanzar con el proceso. Quedo a tu entera disposición.`

Después: `Hola, Ana. ¿Podés revisar el archivo adjunto y enviarme tus comentarios antes del jueves a las 15? Necesito confirmar la versión para la reunión del viernes. Gracias.` Conservar más formalidad si la relación la necesita; un saludo convencional no prueba IA.

### 14.4 Instrucción reutilizable para un editor o asistente

```text
Editá este texto para su lector, idioma y superficie indicados.
Primero separá hechos verificables, estimaciones, opiniones y datos faltantes.
Conservá significado, grado de certeza, nombres técnicos y citas correctas.
Señalá las afirmaciones que requieren comprobación; no inventes reemplazos.
Quitá anuncios vacíos, elogios genéricos y repeticiones que no cumplan función.
Reemplazá abstracciones por acciones específicas sólo si el borrador las respalda.
Usá contrastes, tríadas, listas y negritas cuando ayuden a entender o consultar.
No agregues errores ni experiencias personales ficticias para parecer humano.
Entregá una versión revisada y una lista breve de cambios de contenido pendientes.
```

## 15. Regex ejecutables de referencia y pruebas

El siguiente bloque es Python 3 con biblioteca estándar. Implementa **24 detectores de candidatos** de muestra y un compilador de diccionarios literales; no implementa los 195 controles completos ni la comprobación factual. Está pensado para copiar y adaptar las condiciones del catálogo.

Contrato: recibe un **segmento preseleccionado de prosa final**, con código, citas y ejemplos ya separados por el parser. El objeto `Segment` permite desactivar la detección en estos últimos. El texto se normaliza a NFC antes de localizar; los offsets devueltos corresponden a **ese texto normalizado**, no al original descompuesto. Para offsets de archivo originales, mantener el mapa exigido en §2.2. Los controles crudos F se ejecutan antes de retirar marcado; los estilos se ejecutan sobre el texto visible.

Los límites `(?<!\w)` y `(?!\w)` aprovechan Unicode en `re` de Python. Al portar a JavaScript, no asumir que `\b` trata los acentos igual: usar límites basados en `\p{L}\p{M}\p{N}_` con flag `u`, o tokenizar. Para texto no confiable, preferir diccionarios/trie y ventanas acotadas; evitar patrones anidados sin límite que puedan provocar ReDoS.

```python
from dataclasses import dataclass
import re
import unicodedata

def nfc(text):
    return unicodedata.normalize("NFC", text)

def literal_rx(terms):
    # No interpola términos como regex. Prioriza la expresión más larga.
    ordered = sorted({nfc(t) for t in terms}, key=lambda t: (-len(t), t))
    if not ordered:
        raise ValueError("El diccionario no puede estar vacío")
    return re.compile(
        r"(?<!\w)(?:" + "|".join(re.escape(t) for t in ordered) + r")(?!\w)",
        re.IGNORECASE,
    )

# ID local, expresión, ejemplo positivo, ejemplo sin coincidencia.
# Un negativo léxico prueba límites/sintaxis, no ausencia real de IA.
CASES = [
    ("F01", r"\ue200(?:cite|filecite)\ue202[^\ue201\r\n]{1,400}\ue201",
     "Dato \ue200cite\ue202turn2search1\ue201", "Dato [1]"),
    ("F02", r"(?<!\w)turn\d+(?:search|view|fetch|file)\d+(?!\w)",
     "Fuente: turn0search2", "turnover search2"),
    ("F03", r"(?<!\w)(?:oaicite|attributionIndex)(?!\w)",
     "contentReference[oaicite:2]", "normal citation"),
    ("F04", r"(?<!\w)(?:as an AI language model|como modelo de lenguaje|como modelo de linguagem)(?!\w)",
     "Como modelo de lenguaje, no puedo vivirlo", "Es un modelo de lenguaje"),
    ("EN01", r"(?<!\w)delv(?:e|es|ed|ing)(?!\w)",
     "We are delving into it", "shelved data"),
    ("EN02", r"(?<!\w)intric(?:ate|ately|acies)(?!\w)",
     "the intricacies of setup", "an intrinsic property"),
    ("EN04", r"(?<!\w)underscor(?:e|es|ed|ing)(?!\w)",
     "This underscores the result", "an underscore_name"),
    ("EN13", r"(?<!\w)seamless(?:ly)?(?!\w)",
     "It works seamlessly", "seamless_mode"),
    ("EN14", r"(?<!\w)(?:unlock|elevate|supercharge|unleash)(?!\w)",
     "Unlock your potential", "the unlocked door"),
    ("EN24", r"(?<!\w)(?:single most|every single|is genuinely)(?!\w)",
     "the single most useful option", "a single option"),
    ("ES03", r"(?<!\w)es (?:importante|fundamental|esencial) (?:destacar|señalar|mencionar|comprender)(?!\w)",
     "Es importante señalar el límite", "Es importante para Ana"),
    ("ES04", r"(?<!\w)cabe (?:destacar|señalar|resaltar) que(?!\w)",
     "Cabe destacar que hay un límite", "No cabe el archivo"),
    ("ES13", r"(?<!\w)(?:un abanico de|una amplia gama de|un sinfín de)(?!\w)",
     "Una amplia gama de opciones", "un abanico azul"),
    ("ES25", r"(?<!\w)(?:potenciá|descubrí|elevá|desbloqueá|potencia|descubre|eleva|desbloquea)(?!\w)",
     "Potenciá tu futuro", "la potencia nominal"),
    ("PT03", r"(?<!\w)é importante (?:destacar|ressaltar|mencionar|notar)(?!\w)",
     "É importante ressaltar o limite", "É importante para Ana"),
    ("PT04", r"(?<!\w)(?:vale|cabe) (?:ressaltar|destacar)(?!\w)",
     "Vale ressaltar o limite", "um vale profundo"),
    ("PT16", r"(?<!\w)desempenha um papel (?:fundamental|crucial)(?!\w)",
     "Isso desempenha um papel fundamental", "Isso desempenha outra função"),
    ("ST05", r"(?<!\w)(?:here['’]s the thing|let me be clear|la verdad es que|a verdade é que)(?!\w)",
     "Here's the thing: it works", "Here is the file"),
    ("ST08", r"(?<!\w)(?:the (?:result|solution)|¿el (?:resultado|problema)|o resultado)\?",
     "¿El resultado? Más ruido", "El resultado está disponible"),
    ("FM02", r"\*\*[^*\r\n]{1,200}\*\*",
     "A **powerful** tool", "A powerful tool"),
    ("EV08", r"[?&]utm_source=chatgpt\.com(?:[&#\s]|$)",
     "https://example.org/?utm_source=chatgpt.com", "https://example.org/?q=chatgpt.com"),
    ("EV09", r"\[(?:insert[^\]\r\n]{0,60}|your name|company name|nombre|fecha|nome|data)\]",
     "Hola [Nombre]", "Hola Ana"),
    ("EV10", r"(?<!\w)(?:lorem ipsum|dolor sit amet|your text here|texto aquí|texto aqui)(?!\w)",
     "Lorem ipsum dolor sit amet", "El texto está aquí"),
    ("TN05", r"(?<!\w)(?:hope this helps|espero que te sea útil|espero que ajude)(?!\w)",
     "Espero que te sea útil", "El comando produce el archivo"),
]

COMPILED = {rule_id: re.compile(pattern, re.I) for rule_id, pattern, _, _ in CASES}

@dataclass(frozen=True)
class Segment:
    text: str
    kind: str = "prose"  # parser externo: code, quote, example, template, prose
    purpose: str = "final"  # final o, p. ej., ai_research

def candidates(segment):
    if segment.kind != "prose" or segment.purpose != "final":
        return []
    text = nfc(segment.text)
    findings = []
    for rule_id, rx in COMPILED.items():
        for match in rx.finditer(text):
            findings.append((rule_id, match.start(), match.end(), match.group()))
    return sorted(findings, key=lambda item: (item[1], item[2], item[0]))

def ordered_frame(text, left, right, max_between=30):
    # Tokenización pequeña de ejemplo; conserva apóstrofos y guiones.
    token_rx = re.compile(r"[^\W_]+(?:['’\-][^\W_]+)*", re.UNICODE)
    tokens = [m.group().casefold() for m in token_rx.finditer(nfc(text))]
    ltok = [m.group().casefold() for m in token_rx.finditer(nfc(left))]
    rtok = [m.group().casefold() for m in token_rx.finditer(nfc(right))]
    if not ltok or not rtok:
        raise ValueError("Los extremos deben contener palabras")
    for i in range(len(tokens) - len(ltok) + 1):
        if tokens[i:i + len(ltok)] != ltok:
            continue
        start = i + len(ltok)
        for j in range(start, min(len(tokens) - len(rtok), start + max_between) + 1):
            if tokens[j:j + len(rtok)] == rtok:
                return True
    return False

def selftest():
    for rule_id, _, positive, negative in CASES:
        rx = COMPILED[rule_id]
        assert rx.search(nfc(positive)), (rule_id, "positivo")
        # ES25 muestra un falso positivo semántico intencional: "potencia".
        # El lexema coincide; el contexto debe decidir si es un CTA.
        if rule_id == "ES25":
            assert rx.search(nfc(negative))
        else:
            assert not rx.search(nfc(negative)), (rule_id, "negativo")
    es = literal_rx(["potenciá", "descubrí", "cabe destacar que"])
    assert es.search("POTENCIÁ el texto")
    assert not es.search("redescubrí")
    assert es.search(nfc("potencia\u0301 tu futuro"))
    assert not candidates(Segment("We delve", kind="quote"))
    assert not candidates(Segment("turn0search2", kind="code"))
    assert not candidates(Segment("lorem ipsum", kind="template"))
    assert not candidates(Segment("oaicite", purpose="ai_research"))
    assert candidates(Segment("turn0search2"))[0][0] == "F02"
    assert ordered_frame("No es solo un archivo, sino también un índice", "no es solo", "sino también")
    assert ordered_frame("Não é apenas um produto, mas uma rotina", "não é apenas", "mas")
    assert not ordered_frame("not " + "word " * 31 + "but", "not", "but", 30)
    assert not ordered_frame("A compact but useful tool", "not", "but")
    print("24 regex y controles de límites, Unicode, ventanas y exclusiones: OK")

if __name__ == "__main__":
    selftest()
```

Los IDs del código son abreviaturas locales; `F01` remite a F-01, `ES25` a ES-25, etc. FM02 sólo localiza negritas Markdown, sin decidir que sean excesivas: la proporción requiere contar palabras y conocer el componente. EV09 no cubre toda forma posible de placeholder. `ordered_frame` debe recibir **una oración ya segmentada**; aquí no separa oraciones ni bloquea dominios por sí solo. El parser y la política de contexto son requisitos, no extras opcionales.

### 15.1 Casos de evaluación que deben conservarse

| Caso | Qué se espera del detector completo |
|---|---|
| Texto humano anterior a ChatGPT con rayas y `delve` | Puede devolver coincidencias editoriales; no atribuirlo a ChatGPT por vocabulario. Verificar la fecha de la versión, no sólo la URL. |
| README que explica cómo funciona `oaicite` | Excluir ese ejemplo de procedencia; conservarlo si es información correcta. |
| Botón `Descubrí cursos` en una marca argentina | No marcar el voseo como IA; evaluar sólo si la acción/destino son claros. |
| Manual de Python que habla de underscores | Excluir sentido técnico; no sumar EN-04. |
| Texto PT-BR que usa `tu` y `você` según costumbre local | No corregir dialecto sin criterio de localización. |
| Instrucción de seguridad con frases cortas y repeticiones | No «variar el ritmo» a costa de claridad y consistencia. |
| Cita real cuyo enlace da 403 | Estado «inaccesible/no verificada», no «inventada». |
| Página con `99.9% uptime` respaldado por SLA y período | Revisar contenido si corresponde, no marcar número exacto como IA. |
| GPT sin `delve`, rayas ni listas | No declarar humano; abstención o análisis de otras familias. |
| Humano con seis clichés de marketing | Aviso de estilo; sin afirmación categórica de autoría. |
| Email pulido por traductor o corrector | Evaluar calidad y asistencia según evidencia, no generación total. |
| Plantilla con `[Nombre]` en carpeta de templates | Correcta si se renderiza; error si llega sin sustituir al destinatario. |

## 16. Límites de los posts populares y de este catálogo

Los posts de [Charlie Guo, octubre de 2025][GUO], [Steph Zinn, agosto de 2026][ZINN], el [repertorio de Peter Yang][NOAI] y el [post de Ruben Hassid][RH] son fuentes primarias de sus propias observaciones. Sirven para rastrear qué perciben usuarios y editores. Sus coincidencias no equivalen a replicaciones independientes: varios repertorios enlazan a Wikipedia o se copian entre sí.

Hay que separar observaciones útiles de generalizaciones no sustentadas. El post de Hassid sugiere que un rango como «5–10 minutos» indica que no se hizo la tarea y aconseja un número puntual. Eso no es una regla válida de detección: la variabilidad real suele requerir rangos. Tampoco se verificó experimentalmente aquí su promesa de reducción de mala escritura con una instrucción de lenguaje controlado. [RH]

No adoptar afirmaciones comerciales como «esta palabra siempre delata IA», «el detector da 90% de humanidad» o «quitar estas palabras mejora SEO/AEO» sin un estudio pertinente. El catálogo incluye entradas con **peso cero** para evitar esconder esa incertidumbre detrás de exhaustividad aparente.

Las señales débiles no identifican de manera fiable GPT, Claude o Gemini, ni distinguen generación completa, corrección, traducción e imitación humana. Las diferencias por familia de los estudios de 2026 valen en los experimentos publicados, no como etiqueta automática para una persona. Un detector determinístico de este catálogo sería, ante todo, un **linter de estilo, residuos y contenido pendiente de verificar**.

## 17. Registro de fuentes y apertura

**Verificada** significa que se abrió contenido sustantivo de esa página/documento durante esta investigación, además de localizarlo por búsqueda o por un enlace de la fuente. No significa que se reprodujeran sus experimentos, que cada afirmación del autor sea correcta ni que todos sus enlaces internos se hayan comprobado. **[no verificada]** significa que el acceso al contenido falló o sólo devolvió bloqueo; los snippets de búsqueda no se hacen pasar por lectura del original. Fecha de consulta para todas: **2026-12-01**.

### 17.1 Estudios y datos primarios

| ID | Fuente y URL | Fecha/tipo y estado | Uso y límite |
|---|---|---|---|
| K | Kobak, González-Márquez, Horvát y Lause, *Delving into LLM-assisted writing in biomedical publications through excess vocabulary*. [Registro arXiv](https://arxiv.org/abs/2406.07016), [texto v5](https://arxiv.org/html/2406.07016v5). | Preprint inicial 2024; versión final 2025. **Verificadas** ambas páginas; se leyó metodología/limitaciones. | Inglés biomédico; corpus, no identificación individual. |
| L24 | Liang et al., *Mapping the Increasing Use of LLMs in Scientific Papers*. https://arxiv.org/abs/2404.01268 | 2024, preprint. **Verificada** ficha/resumen. | Versión anterior, 950.965 trabajos; no mezclar con actualización publicada. |
| L25 | Liang et al., repositorio *Mapping-the-Increasing-Use-of-LLMs-in-Scientific-Papers*. https://github.com/Weixin-Liang/Mapping-the-Increasing-Use-of-LLMs-in-Scientific-Papers | Repositorio de datos/código del trabajo publicado en 2025. **Verificado** README. | Distribuciones por venue y datos; no se reprodujo el estimador. |
| JW | Juzek y Ward, *Why Does ChatGPT “Delve” So Much? Exploring the Sources of Lexical Overrepresentation in Large Language Models*. https://aclanthology.org/2025.coling-main.426/ ; [PDF](https://aclanthology.org/2025.coling-main.426.pdf). | COLING, enero de 2025. **Verificados** ficha y PDF, incluida tabla 2. | 21 formas focales; evidencia causal limitada. |
| ST | Schmalz y Tack, *Can GPTZero’s AI Vocabulary Distinguish Between LLM-Generated and Student-Written Essays?* https://aclanthology.org/2025.bea-1.71/ | BEA, julio de 2025. **Verificada** ficha/resumen. | Evidencia de mala transferencia entre generadores en ese conjunto. |
| KT | Kousha y Thelwall, *How much are LLMs changing the language of academic papers after ChatGPT? A multi-database and full text analysis*. https://link.springer.com/article/10.1007/s11192-026-05601-5 ; [preprint](https://arxiv.org/abs/2509.09596). | Scientometrics, 3 de abril de 2026; preprint 2025 revisado en 2026. **Verificados** artículo y ficha arXiv. | Coocurrencia y frecuencia; no causalidad ni identificación individual. |
| SH | Shaib, Chakrabarty, Garcia-Olano y Wallace, *Measuring AI “Slop” in Text*. https://arxiv.org/abs/2509.19163 | 2025; v3 del 16 de octubre de 2026. **Verificada** ficha/resumen de versión vigente. | Calidad percibida y taxonomía; no detector determinístico completo validado. |
| RAPL | Pacheco, Guimarães, Torres, Silvano y Almeida, *Será o ChatGPT um bom divulgador científico em cosmetologia? Um estudo linguístico sobre textos de divulgação científica*. https://ojs.apl.pt/index.php/rapl/article/view/306 | 17 de octubre de 2025, Revista da Associação Portuguesa de Linguística. **Verificada** ficha con resumen detallado y DOI. | Muestra específica GPT-3.5/PT; no estadística universal de PT-BR. |
| BIAS | Liang, Yuksekgonul, Mao, Wu y Zou, *GPT detectors are biased against non-native English writers*. https://arxiv.org/abs/2304.02819 | 2023. **Verificada** ficha/resumen. | Justifica evaluar sesgos; no estima el FPR de este catálogo. |
| SY | Anthropic, *Towards understanding sycophancy in language models*. https://www.anthropic.com/research/towards-understanding-sycophancy-in-language-models | 23 de octubre de 2023. **Verificada** página con resumen de investigación. | Acuerdo con creencias del usuario; cortesía no es sinónimo de complacencia. |
| WW | Walters y Wilder, *Fabrication and errors in the bibliographic citations generated by ChatGPT*. https://pmc.ncbi.nlm.nih.gov/articles/PMC10484980/ | Scientific Reports, 7 de septiembre de 2023. **Verificado** texto completo en PMC. | Errores de referencias en GPT-3.5/GPT-4; no trasladar tasas a modelos actuales. |

### 17.2 Mediciones exploratorias de 2026

| ID | Fuente y URL | Fecha/tipo y estado | Uso y límite |
|---|---|---|---|
| G26 | Druck, Paredes y Smith / Graphite, *AI Tells*. https://graphite.io/research/ai-tells | 16 de septiembre de 2026 según página; contenido vigente al corte. **Verificado**, incluidas metodología y limitaciones publicadas. | Investigación comercial primaria en artículos EN; no revisión por pares verificada. |
| GUP | Graphite, *AI Tells: Opus 5.5 Update*. https://graphite.io/research/ai-tells-opus-5-5-update | 1 de octubre de 2026. **Verificada**. | Actualización de comparación por versiones; algunas métricas usan juez LLM. |
| LA | Louis Abraham, *The load-bearing vocabulary of Claude*. https://github.com/louisabraham/load-bearing ; [visualización](https://louisabraham.github.io/load-bearing/). | Proyecto de 2026 con datos/código mutables. **Verificado** README/metodología; visualización abrió sin texto extraíble. | Clúster de PR, sin ground truth de autoría Claude. No se ejecutó el análisis. |
| SG26 | Jack Stovell / ScriptGrain, *The AI tells moved: 2.1 million arXiv abstracts, 2015 to 2026*. https://scriptgrain.com/research/the-ai-tells-moved | Investigación comercial SGR-008, realizada 4 y corregida 12 de octubre de 2026 según página. **Verificada** la publicación. | Candidatos recientes sólo en observación; cálculos y validación no reproducidos aquí. |

### 17.3 Guías de detección y observaciones editoriales

| ID | Fuente y URL | Fecha/tipo y estado | Uso y límite |
|---|---|---|---|
| W | WikiProject AI Cleanup, *Wikipedia:Signs of AI writing*. https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing | Guía colaborativa vigente al corte. **Verificada**. | Observación contextual; no política ni prueba universal. |
| WREV | Revisión permanente consultada de la guía anterior. https://en.wikipedia.org/w/index.php?oldid=1388199657&title=Wikipedia:Signs_of_AI_writing | Snapshot por identificador. **Verificado** mediante enlace permanente. | Fija la versión; las URLs sin revisión seguirán cambiando. |
| G15 | Wikipedia, *Criteria for speedy deletion*, apartado G15. https://en.wikipedia.org/wiki/Wikipedia:G15 | Política local consultada en diciembre de 2026. **Verificada**, incluido apartado de indicadores técnicos y cautelas. | Regla de moderación de Wikipedia, no ley estadística de autoría. |
| WPT | *Wikipédia:Sinais de texto gerado por inteligência artificial*. https://pt.wikipedia.org/wiki/Wikip%C3%A9dia:Sinais_de_texto_gerado_por_intelig%C3%AAncia_artificial | Guía comunitaria PT vigente al corte. **Verificada**. | Advierte que traducciones léxicas no son validación en PT. |
| GUO | Charlie Guo, *The Field Guide to AI Slop*. https://www.ignorance.ai/p/the-field-guide-to-ai-slop | 22 de octubre de 2025, ensayo primario del autor. **Verificado**. | Patrones percibidos y falsos indicios; no benchmark. |
| ZINN | Steph Zinn, *The habits of AI writing, and what to do about them*. https://a16zfrontier.substack.com/p/the-habits-of-ai-writing-and-what | 22 de agosto de 2026; la URL antigua de a16zcrypto redirige aquí. **Verificado** contenido vía redirección. | Criterio editorial y prueba de portabilidad, no clasificador. |
| NOAI | Peter Yang, *no-ai-slop*. https://github.com/petergyang/no-ai-slop | Repertorio comunitario consultado en 2026. **Verificado** README y listado de patrones. | Preferencias de edición, no tasa de detección validada. |
| ANTI | Miqdad Badjuber, *anti-slop*, reglas de texto/UI. https://github.com/miqdadbadjuber/anti-slop/blob/main/antislop.md ; [repositorio](https://github.com/miqdadbadjuber/anti-slop). | Repertorio comunitario de 2026. **Verificados** README y reglas. | Fuente de criterios editoriales, cifras/testimonios/claims; no se adoptan sus prohibiciones como ciencia. |
| RH | Ruben Hassid, post *I absolutely hate AI writing…*. https://www.linkedin.com/posts/ruben-hassid_i-absolutely-hate-ai-writing-and-my-entire-share-7493618680224788481-S8nJ/ | Post social consultado al corte; la vista pública ofrece una fecha relativa inestable, **no se certifica aquí fecha exacta de publicación**. **Verificado** texto sustantivo del post. | Observación popular; se cuestionan su regla de rangos y sus promesas de efectividad. |
| TES | Tesify, *Por qué tu texto «suena a IA»: muletillas, frases sin contenido y el registro que levanta sospecha*. https://tesify.com.co/por-que-tu-texto-suena-a-ia-muletillas-frases-vacias-2026/ | 20 de septiembre de 2026 según página. **Verificada**. | Guía comercial ES, no estudio cuantitativo de léxico. |
| HES | Willbytee-sudo, *humanizer-mit*, repertorio español. https://github.com/willbytee-sudo/humanizer-mit/blob/main/SKILL.md | Archivo comunitario vigente al corte. **Verificado** contenido sobre español. | Se cita como fuente documental; no se instaló ni se ejecutaron sus instrucciones. No se asumen probadas sus afirmaciones de frecuencia. |
| SLL | Rodolfo Andrade / Sem Lero-Lero, *As palavras que entregam um texto escrito por IA*. https://semlerolero.com.br/blog/palavras-que-entregam-texto-de-ia | 8 de agosto de 2026 según página. **Verificada**. | Lista editorial/analizador PT-BR comercial; no validación cuantitativa independiente. |
| MAL | Maldita.es, *¿Se puede saber si un texto está escrito con inteligencia artificial?* https://maldita.es/malditatecnologia/20250917/detectar-textos-generados-inteligencia-artificial/ | Publicado 2024; actualizado 17 de septiembre de 2025. **Verificada**. | Reporteo en español con expertos; límites de detección y verificación de fuentes. |
| OAI | OpenAI, *Sycophancy in GPT-4o: what happened and what we’re doing about it*. https://openai.com/index/sycophancy-in-gpt-4o/ | 29 de abril de 2025. **Verificada**. | Incidente concreto y explicación del proveedor; no todas las versiones actuales. |

### 17.4 Guías primarias para reescritura y controles de contenido

Estas fuentes justifican criterios de utilidad y corrección. **No afirman que incumplirlos demuestre IA**. Los controles de este informe que se basan en ellas están marcados H.

| ID | Fuente y URL | Estado / alcance |
|---|---|---|
| GD | Google developer documentation style guide, *Highlights*. https://developers.google.com/style/highlights | **Verificada**. Formato, encabezados, listas, voz activa, nombres de controles. |
| TONE | Google, *Voice and tone*. https://developers.google.com/style/tone | **Verificada**. Tono respetuoso, claridad y cortesía sin exceso. |
| INC | Google, *Write inclusive documentation*. https://developers.google.com/style/inclusive-documentation | **Verificada**. Evitar minimizar dificultad con `easy/simply` y otras exclusiones de audiencia. |
| GLOBAL | Google, *Write for a global audience*. https://developers.google.com/style/translation | **Verificada**. Localización, consistencia y claridad. |
| MS | Microsoft Learn, *Writing style — Windows apps*. https://learn.microsoft.com/en-us/windows/apps/design/style/writing-style | **Verificado** cuerpo sustantivo, pese al aviso de autorización que también aparece en la página. Acciones, errores, concisión y tono. |
| ERR | GOV.UK Design System, *Error message*. https://design-system.service.gov.uk/components/error-message/ | **Verificada**. Errores de validación comprensibles y recuperables; no confundirlos con fallos del servicio. |
| MAIL | Mailchimp Content Style Guide, *Voice and Tone*. https://styleguide.mailchimp.com/voice-and-tone/ | **Verificada**. Claridad, contexto emocional y proporcionalidad del tono. No valida las muletillas de email como señales de IA. |
| READ | GitHub Docs, *About the repository README file*. https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes | **Verificada**. Propósito y contenido útil de un README. |
| GIT | Git, *SubmittingPatches*. https://git-scm.com/docs/SubmittingPatches | **Verificada**, incluida sección sobre mensaje del commit. Convenciones del proyecto Git, adaptables a otros proyectos. |
| CC | *Conventional Commits 1.0.0*. https://www.conventionalcommits.org/en/v1.0.0/ | **Verificada**. Formato convencional legítimo, no indicio IA. |
| IANA | IANA, *Example Domains*. https://www.iana.org/help/example-domains | **Verificada**. Dominios de ejemplo para documentación; no endpoints de producción. |
| FTC | FTC, *The Consumer Reviews and Testimonials Rule: Questions and Answers*. https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers | **Verificada**. Fuente primaria sobre reseñas/testimonios falsos. Aquí sólo motiva comprobar autenticidad; no se ofrece dictamen jurídico ni se usa como detector de IA. |

### 17.5 Fuentes localizadas cuyo contenido no pudo abrirse

No se inventaron sustitutos ni se usó un snippet como si fuera texto completo. Cuando se encontró una copia primaria accesible se indica expresamente; el estado de la URL fallida se mantiene.

| URL real localizada | Estado de apertura | Tratamiento |
|---|---|---|
| https://pmc.ncbi.nlm.nih.gov/articles/PMC12219543/ | **[no verificada]**: devolvió control de navegador/reCAPTCHA. | Kobak sí se verificó en arXiv, enlazado en K. |
| https://www.nature.com/articles/s41562-025-02273-8 | **[no verificada]**: redirección de autorización inaccesible. | Liang 2025 se contextualiza mediante su repositorio; no se atribuye lectura integral a Nature. |
| https://nlp.stanford.edu/~manning/papers/Liang_et_al-2025-Nature_Human_Behaviour.pdf | **[no verificada]**: timeout. | No se extrajeron tablas del PDF. |
| https://www.nature.com/articles/s41598-023-41032-5 | **[no verificada]**: redirección de autorización. El PDF del mismo dominio también falló. | Walters–Wilder sí se verificó completo en PMC, enlazado en WW. |
| https://appyweb.org/diccionario/patrones-de-escritura-ia/ | **[no verificada]**: la búsqueda localizó título/URL, apertura con `Cache miss`. | No se usa para sostener entradas del catálogo. |
| https://www.e-cogni.com.br/skills/7u2f/ | **[no verificada]**: apertura con `Cache miss`. | No se adoptaron sus metas numéricas de estilo. |
| https://ctrlmasia.com/errores-y-mitos/humanizar-un-texto-de-ia/ | **[no verificada]**: apertura con `Cache miss`. | No se presenta su ejemplo como comprobado. |

### 17.6 Cobertura y trazabilidad del entregable

Se incluyen **195 entradas**: 8 F; 30 EN; 28 ES; 28 PT; 25 ST; 13 FM; 17 UX; 10 TN; 12 EV; 16 DV; 8 EM. Algunas son exclusiones explícitas o listas de observación con peso cero; no son 195 pruebas positivas independientes. Una familia puede reunir varios términos y una misma coincidencia puede activar varias entradas: aplicar deduplicación por familia.

Se verificaron aperturas y alcance de fuentes con búsquedas web y lectura de páginas/PDF. No se reprodujeron los corpus, no se entrenó un detector y no se midió precisión de las reglas propuestas. Se comprobó localmente la integridad de las referencias Markdown, la unicidad de IDs, las columnas de las tablas y la ejecución del bloque de regex/autopruebas. No hay build de producto asociado a este documento.

La delegación prevista a `agy` no pudo realizarse: la prueba de conexión terminó con HTTP 429 / `RESOURCE_EXHAUSTED` por cuota individual agotada. La búsqueda, selección y revisión final se completaron directamente, sin atribuirle resultados a esa herramienta.

## Referencias enlazadas del catálogo

[K]: https://arxiv.org/html/2406.07016v5
[L24]: https://arxiv.org/abs/2404.01268
[L25]: https://github.com/Weixin-Liang/Mapping-the-Increasing-Use-of-LLMs-in-Scientific-Papers
[JW]: https://aclanthology.org/2025.coling-main.426/
[ST]: https://aclanthology.org/2025.bea-1.71/
[KT]: https://link.springer.com/article/10.1007/s11192-026-05601-5
[SH]: https://arxiv.org/abs/2509.19163
[RAPL]: https://ojs.apl.pt/index.php/rapl/article/view/306
[BIAS]: https://arxiv.org/abs/2304.02819
[SY]: https://www.anthropic.com/research/towards-understanding-sycophancy-in-language-models
[WW]: https://pmc.ncbi.nlm.nih.gov/articles/PMC10484980/
[G26]: https://graphite.io/research/ai-tells
[GUP]: https://graphite.io/research/ai-tells-opus-5-5-update
[LA]: https://github.com/louisabraham/load-bearing
[SG26]: https://scriptgrain.com/research/the-ai-tells-moved
[W]: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
[WREV]: https://en.wikipedia.org/w/index.php?oldid=1388199657&title=Wikipedia:Signs_of_AI_writing
[G15]: https://en.wikipedia.org/wiki/Wikipedia:G15
[WPT]: https://pt.wikipedia.org/wiki/Wikip%C3%A9dia:Sinais_de_texto_gerado_por_intelig%C3%AAncia_artificial
[GUO]: https://www.ignorance.ai/p/the-field-guide-to-ai-slop
[ZINN]: https://a16zfrontier.substack.com/p/the-habits-of-ai-writing-and-what
[NOAI]: https://github.com/petergyang/no-ai-slop
[ANTI]: https://github.com/miqdadbadjuber/anti-slop/blob/main/antislop.md
[RH]: https://www.linkedin.com/posts/ruben-hassid_i-absolutely-hate-ai-writing-and-my-entire-share-7493618680224788481-S8nJ/
[TES]: https://tesify.com.co/por-que-tu-texto-suena-a-ia-muletillas-frases-vacias-2026/
[HES]: https://github.com/willbytee-sudo/humanizer-mit/blob/main/SKILL.md
[SLL]: https://semlerolero.com.br/blog/palavras-que-entregam-texto-de-ia
[MAL]: https://maldita.es/malditatecnologia/20250917/detectar-textos-generados-inteligencia-artificial/
[OAI]: https://openai.com/index/sycophancy-in-gpt-4o/
[GD]: https://developers.google.com/style/highlights
[TONE]: https://developers.google.com/style/tone
[INC]: https://developers.google.com/style/inclusive-documentation
[GLOBAL]: https://developers.google.com/style/translation
[MS]: https://learn.microsoft.com/en-us/windows/apps/design/style/writing-style
[ERR]: https://design-system.service.gov.uk/components/error-message/
[MAIL]: https://styleguide.mailchimp.com/voice-and-tone/
[READ]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes
[GIT]: https://git-scm.com/docs/SubmittingPatches
[CC]: https://www.conventionalcommits.org/en/v1.0.0/
[IANA]: https://www.iana.org/help/example-domains
[FTC]: https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers







