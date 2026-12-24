# Servicios en desarrollo · fichas «En desarrollo» en el Studio (23/12/2026)

**Estado:** **FUSIONADA** en `main` (#317, `384768c`) el 23/12 con la auditoría de Muse de las 12:15 y el OK de Juan en el chat. Dormida: en Producción responde 503 y la tabla candidata no está en la base de Producción. **Encendida solo en la Preview fija de la demo** (rama `demo/inversores-23-12`, que se conserva), con la tabla aplicada de nuevo en el sandbox `rvkfzqdyjclfmnxwmuga` (orden de Juan del 23/12 por la tarde: todo encendido en la demo).

**Origen:** auditoría de Muse de las 10:46 y órdenes de Juan de las 10:48, 10:50, 10:51 y 10:53 (buzón en [`BUZON-MUSE.md`](BUZON-MUSE.md)).

Donde falta una función, una ficha visible con:
- nombre del servicio;
- beneficio breve;
- en pequeño, «En desarrollo · Contacta con nuestro equipo técnico».

Reglas que se cumplen:
- Sin activar nada, sin simular resultados y sin prometer fecha.
- La demanda se mide solo con un clic o con un contacto consentido.
- Diseño propio de Food Studio, integrada como un servicio real.

## Qué hay

- **Pestaña «Servicios» en el Studio** (`studio-servicios.mjs`), junto a las demás. Seis fichas, de [`commerce/servicios-catalogo.mjs`](../commerce/servicios-catalogo.mjs):

  | Ficha | Servicio | Beneficio |
  |---|---|---|
  | M19 | Reservas desde tu web y Google | Tus clientes eligen día, hora y personas sin llamar. Tú confirmas desde el Studio. |
  | M03 | Pedir desde la mesa | El cliente escanea el QR de su mesa, elige y la comanda llega a cocina. |
  | M09 | Barra y cocina, cada una con lo suyo | Cada pedido llega repartido a barra y a cocina, y cada una marca su parte. |
  | M12 | WhatsApp e Instagram en el Studio | Los mensajes de tus redes, en el mismo sitio que tu carta y tus pedidos. |
  | M14 | Vídeo de tus platos | De la foto de un plato, un vídeo corto listo para tus redes. |
  | M21 | Tu dominio y tu correo | Tu web con el nombre de tu restaurante y un correo a juego. |

- **Diseño:** el del Studio.
  - Fondo crema `#fffdf8` y línea del Studio.
  - Icono en lima `#d8ff4f` sobre negro `#1d1b17`.
  - Título en la serif del Studio.
  - «En desarrollo» en una etiqueta de 9 px.
  - «Contacta con nuestro equipo técnico» como enlace subrayado de 44 px de alto (se toca bien con el dedo).
- **Al pulsar «Contacta…»** se abre un diálogo: «Todavía no está disponible y no tiene fecha».
  - **Sin sesión** (el Studio de demostración): pide entrar con la cuenta y no envía nada.
  - **Con sesión** (Studio en la nube): nota opcional (hasta 500 caracteres) y casilla de consentimiento. El texto de la casilla dice: «Acepto que el equipo técnico de Food Studio guarde este mensaje y me escriba al correo de mi cuenta sobre este servicio. Se borra a los 180 días». Sin la casilla no sale nada.

## Cómo se mide la demanda

Por `POST /api/quotes` (no hay función nueva) y la tabla **candidata** [`supabase/candidates/food_studio_service_demand.sql`](../supabase/candidates/food_studio_service_demand.sql):

- **Clic:** un registro por servicio y visita, solo con el servicio y la hora. **Sin usuario, sin local, sin IP y sin huella.**
- **Contacto:** se guardan:
  - el usuario de la sesión (el equipo le escribe al correo de su cuenta);
  - el local, solo si es el dueño;
  - la nota;
  - la hora del consentimiento.

  Uno por usuario y servicio. Se borra a los 180 días.
- **Lectura:** `select * from public.service_demand_summary();` solo con `service_role`. Ni `anon` ni `authenticated` pueden leer, escribir ni llamar a las funciones.

## Dormido

- **Interruptor:** `SERVICIOS_TEST=1` y **nunca en Producción** (`server/service-demand.mjs`).
- **Al abrir el Studio:** `class4-runtime-guard.js` pregunta `servicios-status`. Solo si está encendido descarga las fichas. En Producción la ruta responde 503 y no se descarga nada.
- **El Studio en la nube** no descarga las fichas. Solo presta la sesión (`RestaurantCloudPreview.servicesSession()`) para el contacto.

## Validado

- **En local:**
  - `tests/servicios-en-desarrollo.mjs` **10/10**: Chromium a 390 y 1280 px sobre el Studio real. Comprueba:
    - dormidas y en Producción: sin pestaña, sin módulo descargado y sin contar nada;
    - 6 fichas con nombre, beneficio y «En desarrollo» en pequeño, sin desbordar;
    - el clic se cuenta una vez y sin datos;
    - sin sesión no se envía;
    - con sesión, el consentimiento es obligatorio;
    - sin errores de página.
  - `tests/servicios-demanda-pg.mjs` **6/6**: la candidata sobre las migraciones reales (PGlite) y la ruta. Comprueba:
    - la forma de los datos y el borrado a 180 días;
    - permisos;
    - 401 sin sesión y 422 sin consentimiento;
    - el local solo si es del dueño;
    - dormida sin interruptor y en Producción.
  - Sin cambios en `m13-editor-e2e` 13/13, `studio-kitchen-ui` 16/16, `c10-c11-hoja-visita` 13/13, `c12-calculadora` 8/8, `m07-caritas` 13/13, `restaurant-cloud-preview-e2e`, `fs10-quote(-pg)`, `quotes-un-local-r5`, `commerce-rollout-r2`, `c05-espera-pg`, `m13-pedido-pg`, `m09-repetir` ni `fs17-contact-pg`.
- **En Preview contra el sandbox (23/12, tarde)**, con `tests/ensayo-servicios-preview.mjs` **6/6**:
  - **Montaje:**
    - rama `ensayo/servicios-23-12` sin PR;
    - `SERVICIOS_TEST` solo para ella;
    - candidata aplicada al sandbox `rvkfzqdyjclfmnxwmuga`.
  - **Resultado:**
    - el interruptor responde encendido solo allí;
    - el contacto sin sesión da 401 y un servicio fuera de la lista da 422;
    - la pestaña sale con 6 fichas en el Studio real a 390 y 1280 px, sin errores;
    - Producción responde 503.
  - **En la base:** quedó **un clic** sin usuario, local, nota ni consentimiento. Permisos comprobados en el Postgres real: `anon` y `authenticated` no leen, no escriben y no llaman a las funciones; `service_role` sí.
  - **Retirado al terminar ese ensayo (23/12, mediodía):** tabla y funciones borradas del sandbox, la variable `SERVICIOS_TEST` de esa rama borrada en Vercel y **solo la rama de ensayo `ensayo/servicios-23-12`** borrada. La rama del código, `servicios/en-desarrollo`, se fusionó en #317; la de la demo, `demo/inversores-23-12`, no se ha borrado.
  - **Después (23/12, tarde):** la tabla y sus funciones se aplicaron otra vez en el sandbox y `SERVICIOS_TEST` se encendió en la rama de la demo, por orden de Juan. Ensayo allí: 6/6; el clic de prueba se borró de la tabla.

## Sin probar

- **El contacto con una sesión real** en Preview: pide la sesión del dueño de prueba. Está probado en PGlite y en Chromium con la sesión simulada.
- **Cómo llega el contacto al equipo técnico:** hoy solo queda en la tabla. No hay aviso por correo.

## Decisión de Juan

1. **Lista de servicios y textos** de las seis fichas: quitar, añadir o cambiar.
2. **Quién lee la demanda y con qué frecuencia,** y si el equipo recibe un aviso cuando llega un contacto (correo de Food Studio, que depende del dominio).
3. **Texto de privacidad** del consentimiento: antes de Producción tiene que enlazar a la política de privacidad publicada (M16).
4. **Encenderlo en la Preview de la demo para inversores** (`demo/inversores-23-12`) una vez fusionado.
5. Aplicar la candidata en Producción y encenderlo allí: solo con tu orden.
