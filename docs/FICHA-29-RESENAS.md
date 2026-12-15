# Ficha 29 · Respuestas a reseñas

**Ola 3 · Impacto medio · Esfuerzo 2 de 5 · Reputación · Tras 04**

## Qué hace

En el Studio hay un panel nuevo, «Reseñas». El responsable pega una reseña y obtiene un **borrador** de respuesta en el tono del restaurante («Cercano» o «Formal»), con su firma.

- **El sistema nunca publica.** «Aprobar y copiar» deja la respuesta en el portapapeles para que la persona la pegue en la plataforma. «Descartar borrador» la borra sin que salga del Studio.
- **Antes de aprobar, revisa:**
  - Bloquean la aprobación: falta la firma; la respuesta contiene un teléfono o un correo; menciona fechas, importes, invitaciones o descuentos, que hay que confirmar con el encargado.
  - Solo avisan: la reseña trae datos de contacto (no repetirlos); la reseña nombra a alguien del equipo (no confirmar ni culpar sin hablar con esa persona); y siempre, «comprueba que lo que dice la respuesta es cierto para esa visita».
- **Sin servicios externos (ficha 04).** El borrador se arma en el navegador con plantillas por tono y temas detectados: espera, servicio, comida, precio y ambiente. No llama a ninguna IA ni a ninguna API. La prueba comprueba que el panel no hace peticiones de escritura fuera.

## Medición

Minutos desde que se pega la reseña hasta que se aprueba la respuesta. El panel muestra la media de las respuestas aprobadas y cuántas se han aprobado y rechazado.

## Datos (Project State)

| Ruta | Qué guarda |
|---|---|
| `modules.reviews.tone` | `cercano` o `formal` |
| `modules.reviews.signature` | Firma, hasta 80 caracteres |
| `modules.reviews.log` | Últimas 50 decisiones: `{at, decision, rating, minutes}`. **Sin el texto de la reseña ni de la respuesta** |

## Archivos

- `review-replies.js`: modelo puro (`draft`, `checks`, `personal`, `minutes`) y el panel del Studio.
- `class4-runtime-guard.js`: lo carga solo con el Studio abierto (`loadReviewReplies`).
- `tests/review-replies-29.mjs`: modelo, 11 casos.
- `tests/review-replies-29-e2e.mjs`: Studio real, 7 comprobaciones con capturas en `QA_DIR`.
- `.github/workflows/review-replies-29.yml`: ejecuta ambas pruebas.

## Pruebas (15/12/2026)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `node tests/review-replies-29.mjs` | 11/11 | — |
| `tests/review-replies-29-e2e.mjs` | 7/7 | 7/7 |

## Pendiente o limitaciones

- **Borrador por plantillas, no redactado por IA.** Es deliberado: la ficha 04 pide no enviar datos a terceros sin inventario ni consentimiento. Conectar un modelo de lenguaje sería una mejora aparte, con su propia revisión de privacidad.
- **Revisión del tono** por el responsable del local piloto: las frases de cada tono son una propuesta.
- **Medir 4 semanas** antes de ampliar, como pide la ola 3.

## Cómo revertir

Revertir el commit de fusión de su PR. Lo único que se guarda es el registro sin textos (`modules.reviews.*`), que el resto de la web ignora.
