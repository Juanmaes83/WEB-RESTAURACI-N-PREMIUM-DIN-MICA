# M12 · Atención 24/7 acotada · «Probar respuestas» (26/12/2026, dormido)

Tramo siguiente de M12. Es un motor que responde las preguntas frecuentes de un cliente **solo con lo que el local ya ha publicado** en su web y su carta. Cuando no tiene el dato, o la pregunta es sensible, **deriva a una persona**. No inventa nada.

Este tramo **no conecta ningún canal** (ni WhatsApp, ni Instagram, ni correo). Solo existe el panel de prueba del Studio. **No se vende ni se promete Atención 24/7 ni el asistente FS19**: FS19 sigue siendo solo un contrato.

## Qué hace

- **Panel «Probar respuestas» en el Studio** (`studio-respuestas.mjs`, en el panel del proyecto con sesión). El dueño escribe una pregunta, o pulsa un ejemplo, y ve tres cosas: si se respondería o se derivaría, el texto, y la **fuente** de cada dato. Por ejemplo: «Carta publicada (versión 3) · «Arroz a banda»».
- **Motor** (`server/respuestas-publicadas.mjs`). Usa reglas y búsqueda de texto sobre los datos publicados. **Sin IA generativa y sin red externa.** Lee lo mismo que `server/facts.mjs`: solo la carta **publicada** (`quotes_context`), nunca un borrador. Además lee los textos de la web publicada (Portada, Filosofía, Origen, Atmósfera, Chef y Visita).
- **Ruta:** `POST /api/kitchen` con sesión. No añade ninguna función de Vercel.
  - `{restaurantId, action:'respuestas-status'}` devuelve `{enabled}`.
  - `{restaurantId, action:'respuestas-probar', question}` devuelve `{answer:{kind, reason, text, sources, link}}`.
  - Solo atiende al **dueño** del restaurante: sin sesión, 401; otra persona, 404 (como si no existiera).

### Lo que responde (con fuente)

| Pregunta | De dónde sale |
|---|---|
| Horario de la semana, de un día, de hoy o de mañana | Horario de cada sede en la carta publicada. Si no hay, el «Servicio» de Visita |
| Dirección | Sede publicada o «Dirección» de Visita |
| Si hay un plato y su precio | Platos activos de la carta publicada |
| Reparto y recogida | Modalidades de cada sede. La cobertura por código postal se comprueba al pedir: no se promete |
| Contacto | «Contacto» de Visita |
| Terraza | Solo si un texto publicado la menciona, y se cita literal |
| ¿Se puede reservar? (en general) | Enlace de reserva publicado |
| La carta | Número de platos y enlace |

### Lo que siempre deriva a una persona

Lo sensible va primero y gana a todo lo demás.

1. **Quejas** y petición de hablar con una persona.
2. **Pagos:** cobros, tarjeta, Bizum, facturas, devoluciones y propinas.
3. **Alérgenos:** alergias, intolerancias, «sin gluten», «lleva…». Como mucho, el motor cita la ficha publicada del plato («declara: Lácteos y Gluten») y pide **confirmarlo con el personal**. Si la ficha no indica alérgenos, lo dice con este aviso: «eso no garantiza que no los tenga».
4. **Reservas concretas:** personas, día, hora, cambios o cancelaciones. Se da el enlace de reserva publicado, sin confirmar nada.
5. **Dato ausente:** si no está publicado (parking, wifi, perros, un plato que no está, un precio sin publicar o un festivo concreto), se dice que no se tiene el dato.

Cada derivación acaba con «Esto lo responde una persona del equipo».

## Qué no hace

- No conecta ningún canal ni envía nada a nadie. No hay bandeja, ni avisos, ni cola. Solo es una prueba interna para el dueño.
- No usa IA generativa, ni el AI Gateway, ni ninguna red. No guarda las preguntas.
- No toma pedidos, reservas ni pagos. No confirma alérgenos.
- No lee borradores, ni datos privados (dueño, códigos postales, tarifas, aforos o cupones).
- No usa base de datos nueva: **no hay SQL** en este tramo.
- No entiende cualquier frase. Es un juego de reglas acotado: lo que no reconoce, lo deriva.

## Interruptor (dormido)

- Variable de servidor **`ATENCION_RESPUESTAS_TEST=1`**, y **nunca en Producción**: con `VERCEL_ENV=production` se ignora aunque esté puesta (`respuestasEnabled`).
- Apagado: `respuestas-status` dice `enabled:false`, `respuestas-probar` responde 404 y el Studio **no monta el panel**. Si la respuesta no es clara, tampoco se pinta nada.
- Además, como todo `/api/kitchen`, exige el comercio encendido (`COMMERCE_ENABLED`) y Supabase del servidor. Sin carta publicada, el panel dice «Publica tu carta para probar las respuestas».
- Mismo patrón que `atencion-status` (`studio-atencion.mjs`) y `heroes-status`.
- **Encendido solo en la Preview de la rama `m12/respuestas-publicadas`:** variable de Vercel `ATENCION_RESPUESTAS_TEST=1`, de tipo Preview y limitada a esa rama, creada el 26/12. Se borra al fusionar o cerrar la PR. Producción no la tiene.

## Qué está probado

- **Unitaria** `tests/m12-respuestas-unit.mjs` (16/16 en local, 26/12). Sin red ni base de datos. Cubre:
  - el interruptor, incluido Producción;
  - respuestas con fuente: horario (día, hoy y mañana), dirección, contacto, reparto, carta, reservar, plato y precio, y terraza;
  - derivación de alérgenos (con la ficha citada), quejas, pagos y reservas concretas;
  - dato ausente → derivar;
  - el plato retirado no existe;
  - sin publicar → 404;
  - el manejador **real** de `/api/kitchen`: solo el dueño, apagado → 404, y en Producción nunca, aunque el local esté habilitado.
- **E2E** `tests/m12-respuestas-e2e.mjs` (11/11 en local, 26/12). Chromium con Playwright de la raíz. El panel real llama a `/api/kitchen` y la petición la atiende el manejador real en Node, con sesión, dueño y carta simulados. Cubre:
  - interruptor apagado → panel no montado;
  - Producción con la variable puesta → no montado;
  - otra persona → no montado;
  - un solo panel aunque se monte dos veces;
  - respuesta con fuente (horario y precio);
  - alérgenos y queja derivados;
  - dato ausente derivado;
  - ejemplos con un clic;
  - pregunta vacía sin llamada;
  - texto pintado como texto (sin HTML);
  - móvil a 390 px sin desbordes ni errores.
  - Capturas en `tests/screenshots/m12-respuestas/` (artefacto del CI, no se suben al repo).
- **Workflow propio** `.github/workflows/m12-respuestas.yml`: unitaria y e2e.
- Datos ficticios en `tests/support/m12-fixture.mjs` («MAREA ficticia»).

## Qué no está probado

- **Con una sesión real de dueño y una carta publicada real en la Preview:** queda para el OK visual de Juan, con `ATENCION_RESPUESTAS_TEST=1` solo de Preview y solo para la rama `m12/respuestas-publicadas`.
- Preguntas reales de clientes. Las reglas se han probado con frases de ejemplo. Habrá preguntas que se deriven aunque el dato exista (es lo seguro) y redacciones que no se reconozcan.
- Otras lenguas. Solo español.
- Cualquier canal real. No hay ninguno conectado.

## Qué decide Juan

1. **OK visual** del panel en la Preview de la rama, con su cuenta de dueño y una carta publicada de prueba.
2. Si las respuestas y las derivaciones le parecen bien, o qué cambiar de la redacción o de las reglas.
3. Si se fusiona dormido (sin la variable, nada cambia en Producción) tras la auditoría de Muse.
4. Más adelante, y no en este tramo: si este motor sustituye o acompaña al asistente del fork de Atención 24/7, y con qué canal oficial. Eso requiere cuentas de empresa y su autorización.
