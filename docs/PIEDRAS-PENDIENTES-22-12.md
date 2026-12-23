# Piedras pendientes · auditoría y diseño (22/12/2026, tarde)

Fichas del documento madre que la tarea de hoy pedía completar: M04, M07, M10, M11, M12, M13, M14 y M19; C09/M21 solo diseño; M16 solo preparar. **Regla:** antes de construir, REA sobre lo que ya hay en `main`. Nada de esta página está en Producción.

| Ficha | Hoy | Dónde |
|---|---|---|
| **M04** alta desde foto | **En código:** del texto de la carta a un borrador revisable (6/6) y **pantalla de revisión en el Studio** (8/8 e2e). Los platos entran ocultos y en borrador. **Lector local de la foto** (`tesseract.js`), con Preview 5/5. Falta medir con cartas reales | #302 y #305, fusionadas y dormidas (`M04_TEST`) · `docs/M04-ALTA-DESDE-FOTO.md` |
| **M13** configurador | **Modelo y página de ensayo dormida** (9/9 y 4/4) | #301, fusionada · `docs/M13-CONFIGURADOR.md` |
| **M07** reseñas | **Ya existe casi entero en `main`.** **Decidido por Juan (22/12): lo mismo para todos**, sin filtrar las buenas hacia Google | Abajo |
| **M10** comparativa | Cubierta en parte por la hoja de visita (C01–C03, C10–C12). Falta la tabla de tres columnas | Abajo |
| **M11** captación | **Bloqueada por su propia ficha** («tras M10 y con el piloto en producción, nunca antes»). Solo diseño | Abajo |
| **M12** Atención 24/7 | Producto en otro repo (ZernFlow), fases 1–4 hechas. Falta el piloto (cuentas de empresa) | Abajo |
| **M14** foto a vídeo | Extra manual. **No se generan imágenes ni vídeos sin permiso de Juan.** Solo proceso | Abajo |
| **M19** canales | **Bloqueada:** no existe la reserva pública. Solo diseño | Abajo |
| **C09/M21** dominio y hosting | Solo diseño hasta que Juan elija proveedor. #255 es material de partida | Abajo |
| **M16** legal | Preparado, sin publicar. Faltan los datos del titular | Abajo |

## M07 · Reseñas y opinión privada desde el QR

**Ya en `main`:**
- `opinion.html` / `opinion.mjs` (#235): página del QR de reseñas.
- El destino «opinión» del QR por mesa (M03) y el botón «Dejar tu opinión» de la mesa (M08). Probados hoy en la Preview: el QR de mesa con destino `opinion` abre la página.
- El mensaje privado llega al buzón «Mensajes» (FS17), con consentimiento aparte si quiere respuesta.
- Respuestas a reseñas en Studio, sin publicar nada (ficha 29, #181).
- Petición de opinión por correo con consentimiento (Resend).

**Contradicción con el documento madre (no se resuelve en silencio):**
- La ficha M07 dice: «si la experiencia fue buena, el paso a la reseña pública; si fue mala, en privado».
- Eso es **filtrar reseñas por la nota** («review gating»), que la política de Google prohíbe. La propia ficha lo pone como riesgo: «incentivar reseñas o esconder las malas puede sancionar la ficha pública».
- Lo que hay en `main` ofrece **lo mismo a todos**: publicar en Google o escribir en privado. **Decidido por Juan el 22/12: se mantiene así** (lo mismo para todos, sin filtrar las buenas hacia Google) y la ficha del documento madre se corrige en ese sentido.

**Lo que falta de la ficha:**
- ~~Hasta 3 preguntas rápidas (comida, servicio y espera) con caritas.~~ **Hecho el 23/12, dormido y en borrador** (rama `bucle/23-12-manana`, interruptor `M07_TEST`, nunca en Producción): las caritas van **solo dentro del mensaje privado** y son opcionales. El botón de Google sale igual para todos, elijan lo que elijan. Con caritas basta para enviar (sin texto); sin el interruptor, todo queda como antes. `tests/m07-caritas.mjs` 8/8 (390 y 1280 px).
- ~~La métrica «opiniones por cada 100 escaneos», que cruza los escaneos de M03 con el buzón.~~ **Hecha el 23/12, dormida y en borrador:** sale en el panel «QR de mesa» del Studio solo con `M07_TEST` (además de `RESTAURANT_QR_TEST`). Cuenta los escaneos de 30 días de los QR activos que hoy llevan a «Dejar opinión» (también por el destino del local) y los mensajes privados de `opinion.html` del buzón. Dice en claro que las reseñas en Google no se pueden contar, y pone «al menos» si el buzón llega a su tope de 200. Sin migraciones: usa la lectura del buzón que ya existe, con sus permisos de rol.
- **Ensayo en Preview (23/12):** `tests/ensayo-m07-preview.mjs`, 3/3, con Casa Prueba: caritas a 390 y 1280 px, Google visible igual tras elegir «mal», envío solo con caritas llega al buzón del sandbox, y Producción responde 503. Retirado: el mensaje ficticio borrado, la variable `M07_TEST` de la rama borrada y la rama `ensayo/m07-23-12` borrada.
- Ninguna de las dos necesita decisión, salvo la contradicción.

## M10 · Comparativa honesta contra el TPV y oferta piloto

**Ya en `main` (dormido, `VISITA_TEST`):** `visita.html`, la hoja de visita:
- C01: enseñar antes de cobrar;
- C02: precio en la primera pantalla, **provisional** 29/49/79 €, solo desde el servidor y nunca en Producción;
- C03: sin comisiones;
- C11: convivir con el TPV;
- C10: objeciones (solo las ganadas tienen respuesta);
- C12: calculadora con supuestos visibles.

Probada hoy en la Preview, a 390 y 1280 px, sin errores.

**Falta, según la ficha:**
1. **Tabla de tres columnas:** necesidad del local / quién la cubre hoy / qué aporta Food Studio. Con funciones observables, sin cifras de terceros.
2. **Oferta piloto escrita:** qué fichas, qué módulos, qué soporte, cuánto dura y qué se mide al final.
3. **Restaurante de ejemplo navegable sin cuenta:** hoy está la demo LÚMINA/MAREA. Hay que decidir si es «el» ejemplo.
4. **«Próximamente» honesto:** Atención 24/7, asistente y cobro por la plataforma no se dan como incluidos.

**Decisión de Juan:** alcance y duración de la oferta piloto, y si el precio deja de ser provisional (IVA, permanencia y reparto de módulos pendientes). **Sin eso, la tabla no se publica**; se puede redactar en `private/`.

## M11 · Captación de locales

**Bloqueo escrito en la ficha:** «Tras M10 y con el piloto verificable en producción. Nunca antes». Krabat no se usa ni se promete hasta cerrar su análisis.

**Diseño listo para cuando se abra:**
- Registro en Herramientas comerciales (ya existe, `COMERCIAL_USERS`).
- Una fila por local: nombre, contacto **profesional** y origen del dato.
- Estado: contactado, interesado, en piloto, cliente o descartado, con su motivo.
- Marca **«no contactar» permanente**, que bloquea cualquier envío futuro.
- Orden de cada contacto: informe de 3 mejoras (M05) → muestra de su ficha → oferta piloto (M10).
- Nada se envía desde la plataforma en esta etapa.

**Decisión de Juan:**
1. Base legal de la prospección a empresas en España (revisión jurídica).
2. Si Krabat entra, y con qué datos.
3. Fecha de inicio, una vez el piloto esté en verde.

## M12 · Atención 24/7: un flujo acotado

**Ya existe:** el asistente en su repo aparte (fork de ZernFlow; ver `docs/ATENCION-247.md`):
- fases 1–4 hechas el 16/12: datos reales publicados, botón de conexión en Studio, español y «Apagar bot»;
- `facts` en `/api/quotes` da al asistente solo datos publicados;
- consentimiento y quejas sin duplicar en #256 (borrador, validado en Preview conectado el 21/12).

**Flujo propuesto (el de la ficha):**
1. **Preguntas cerradas:** horario, ubicación y cómo reservar, con respuestas aprobadas palabra por palabra por el local.
2. **Queja:** se registra una sola vez aunque se repita (ya probado en #256).
3. **Alérgenos:** solo lo confirmado en la carta. Si no hay confirmación, se pasa a una persona.
4. **Pregunta desconocida o cliente enfadado:** a una persona, sin inventar.
5. **Aviso al empezar:** «hablas con un asistente automático» y cómo llegar a una persona.

**Bloqueos (de Juan):**
- WhatsApp de empresa e Instagram profesional del local piloto;
- clave del AI Gateway;
- fusión de #256;
- legal publicado (M16).

**No se vende** hasta que funcione en producción (línea roja del documento madre).

## M14 · Extra «una foto, un vídeo»

**Regla del repo:** prohibido generar imágenes o vídeos sin permiso de Juan. Hoy no se ha generado nada.

**Proceso propuesto (manual, por encargo):**
1. **Entrada:** foto real del plato, permiso escrito del local para usarla y destino (red social, pantalla o cabecera de la ficha).
2. **Producción:** con la herramienta que Juan elija, sin música ni imágenes de terceros sin licencia.
3. **Revisión antes de entregar:**
   - el plato es reconocible;
   - no promete ingredientes ni tamaños que no existen;
   - los alérgenos visibles coinciden con la carta.
   - Si falla algo, no se entrega.
4. **Registro por pieza:** local, plato, tiempo empleado y coste. Sirve para saber si el extra compensa.

**Decisión de Juan:** herramienta, precio por pieza, quién produce y permiso para generar.

## M19 · Canales que traen reservas

**Ya en `main` (dormido):** el libro de reservas en la base (M17).
- Campo `channel`: web, teléfono, sin reserva o marketplace.
- **La regla de 90 minutos por mesa es la «disponibilidad única»** que pide la ficha. Probada hoy por primera vez en el sandbox: rechaza la doble reserva.

**Falta, y bloquea la ficha:**
1. **La reserva pública** (el cliente reserva desde la web del local). No existe.
2. Confirmación, recordatorio y cancelación en un toque: necesitan un canal de aviso real, con consentimiento y lo legal publicado (M16).
3. Aviso en el móvil del local.

**Cuando exista la reserva pública:**
- enlaces cortos de carta y reservas por local, con `?canal=google|whatsapp|instagram`, listos para pegar;
- el canal se guarda en `channel`;
- días y horas abiertos por canal;
- instrucciones de dos minutos;
- y nunca «integración con Google»: es un enlace pegado a mano, y se dice así.

**Decisión de Juan:** cuándo se construye la reserva pública (M17) y con qué canal de aviso.

## C09 / M21 · Dominio y alojamiento a nombre del local (solo diseño)

**Material de partida:** #255 (tablas de titulares, dominios y eventos con un simulador de contratación). La revisión automática la rechazó por riesgo. También `docs/DOMINIOS-HOSTING.md`.

**Diseño:**
1. El dominio, **a nombre del local**: titular, NIF y correo del local, nunca de Food Studio.
2. Alta y renovación por el proveedor elegido, con el coste repercutido y a la vista.
3. La web publicada se sirve en ese dominio (`site_hosts` ya existe en `main`: `SITE_HOSTS_ENABLED`).
4. Si el local se va, se lleva su dominio (código de transferencia).

**Decisión de Juan, que bloquea todo lo demás:** el proveedor de dominios y si se revende o se le pide al local que lo contrate.

## M16 · Legal y cookies (preparado, sin publicar)

**Rama `feat/legal-cookies-calc` (`744b960`, sin PR):**
- `aviso-legal.html`, `privacidad.html`, `cookies.html` y `condiciones.html`;
- banner de cookies (`cookies-consent.js`) y una prueba de 214 líneas;
- todo marcado BORRADOR (`IS_DRAFT: true`);
- incluye también una calculadora que **no** es de M16 y debe ir aparte.

**Huecos por rellenar,** todos en `legal-config.js` (única fuente):
- marca;
- dominio definitivo;
- razón social;
- NIF/CIF;
- domicilio social;
- correo y teléfono de contacto;
- juzgados de la ciudad;
- plazo de responsabilidad («6 meses: validar con abogado»).

Además, en `cookies.html`: finalidades y duraciones de cada cookie.

**Para publicarlo (después de los datos):**
1. Una PR solo de lo legal, sin la calculadora.
2. Banner en la portada y en las fichas, no solo en las páginas legales.
3. Revisión de una persona designada por Juan.
4. Quitar BORRADOR.

**Nunca** entra arrastrado por la rama de reservas prepagadas.

**Decisión de Juan:** los datos del titular y quién revisa los textos.
