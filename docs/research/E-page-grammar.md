# Why tidy, honest pages still read as AI-made (blind review, 2026-12-01)

Codex reviewed six screenshots (bakery, bouldering gym, labor-law firm; with and without tells) after the owner said all six still looked AI-made. Kept verbatim as the source for the structure rules in lib/floors.mjs.

1. **La misma página con distintas marcas.** Hero → presentación → tarjetas → horarios/precios → contacto → footer. Cambia el rubro, pero casi nunca cambia la manera de recorrerlo. Se ve en **las seis**; especialmente en **1, 2 y 3**, con apertura en dos columnas y sucesión de franjas horizontales. Esa intercambiabilidad es la señal más fuerte.

2. **Composición demasiado resuelta por una grilla automática.** Dos columnas equilibradas, tarjetas iguales, alineaciones impecables y ningún elemento que imponga una excepción. **3 y 6:** cuatro problemas legales convertidos en una matriz 2×2. **2 y 5:** tres precios de idéntico formato. **4:** prácticamente toda sección tiene título, subrayado y contenido centrados. Cada bloque parece completar una plantilla.

3. **Un componente para cualquier contenido.** Horarios, personas, precios y direcciones reciben el mismo tratamiento de rectángulo redondeado con padding. **1:** horario y contacto; **2:** precios, días y cupo; **3:** casos, abogadas y ubicación; **4–6:** repiten variantes. El contenido entra en el componente; rara vez determina su forma.

4. **Espacio reservado para “lo visual” sin una escena real.** **1:** un enorme placeholder domina el hero. **2:** una matriz de círculos representa la escalada como patrón decorativo. **4 y 5:** puntos y resplandores ambientales. **3 y 6:** iniciales dentro de círculos sustituyen presencia humana. Son recursos distintos con el mismo efecto: llenar la composición sin aportar evidencia del lugar o del trabajo.

5. **Jerarquía tipográfica de receta.** Antetítulo pequeño en mayúsculas espaciadas, titular grande, fragmento en color, párrafo gris y dos botones. Muy claro en **1, 2 y 5**; variantes en **3, 4 y 6**. Serif para tradición/autoridad; sans gruesa para deporte. Son elecciones pertinentes, pero previsibles y aplicadas sin rasgos editoriales propios.

6. **El mismo presupuesto de aire en todas partes.** Márgenes generosos y secciones con pausas parecidas, aunque su información tenga pesos distintos. **1:** la breve historia ocupa una franja completa; **4:** ubicación mínima rodeada de mucho vacío; **5:** las clases reciben un gran panel con una sola hora. El ritmo responde al armado de bloques más que a la lectura.

7. **Énfasis superpuestos y prefabricados.** **1:** titular bicolor, dos botones y sello flotante “Desde 1987”. **2:** titular bicolor, etiqueta flotante en el hero y otra sobre el abono. **4:** botones, indicador de apertura y decoración de fondo. Varias piezas reclaman atención sin establecer una prioridad suficientemente clara.

8. **Acabado de biblioteca de componentes.** Botones cápsula, bordes tenues, sombras suaves, esquinas redondeadas y paneles de fondo apenas diferente. Predomina en **1–5**; **6** usa la versión más rectangular y austera. Ninguno de esos recursos delata nada por separado; su combinación sistemática refuerza la impresión.

- **Panadería — una lista de despacho del mostrador.** Abrir con una fotografía amplia del mostrador real y, al lado, una lista compacta: producto, próxima hornada, precio y disponibilidad. Debajo, organizar el pedido como se conversa en el local: “Para hoy” y “Para una fecha”, con cantidades para pan y medialunas y consulta para tortas. Cerrar con horario y dirección impresos como pie de ticket. La historia familiar aparece junto a una foto del horno o una bolsa antigua. La estructura nace de comprar pan.

- **Escalada — el tablero de problemas del gimnasio.** Abrir con una fotografía del muro real, identificando sectores. Debajo, un tablero de la última renovación: sector, dificultad, fecha y problemas nuevos, usando las etiquetas que efectivamente se ven en la pared. Dos recorridos claros: “Vengo por primera vez”, con clase, alquiler y reserva; “Vengo a entrenar”, con pase y abono. Horarios y dirección siempre accesibles. La composición nace de llegar, elegir un problema y probarlo.

- **Estudio laboral — la carpeta de una primera consulta.** Una apertura sobria con nombres, teléfono y una pregunta concreta: “¿Qué pasó en tu trabajo?”. Seguir con un índice de situaciones que lleve a explicaciones breves, documentos útiles y próximos pasos. Después, una secuencia de consulta: contar lo ocurrido → revisar documentación → evaluar opciones. Las abogadas firman esa explicación con retratos reales y matrículas; turno y dirección cierran la página. La estructura nace de preparar y revisar un caso.