# Propuestas cerradas para las decisiones de Juan (23/12/2026)

Para cada decisión abierta: el estado real, de dos a tres opciones con lo que implica cada una, y una recomendación. **Nada de esto está decidido.** Lo decide Juan; Claude no lo aplica sin su orden.

Las fichas completas están en el documento madre, sección 5. Las piedras, en `food-studio-pack/piedras/`.

> **Contradicción que hay que resolver antes que M10:** el catálogo de Stripe en modo de prueba tiene **49, 99 y 199 €/mes** sin IVA (Básico, Pro y Premium; ver `STRIPE-FACTURACION-SAAS.md`). La piedra C08 dice que Food Studio **no tiene precio fijado** y que **19, 39 y 69 €** son solo una estimación orientativa. Se señala, no se resuelve: la cifra que valga la elige Juan en M10. Hasta entonces, ninguna de las dos se publica.

## M10 · Comparativa honesta contra el TPV y oferta piloto

**Estado:**
- la hoja de visita con precio provisional existe y está dormida (`VISITA_TEST`);
- el precio no es definitivo y no se publica;
- el piloto (M02) aún no está verificado en un local real.

**Opciones:**
1. **Piloto gratuito y cerrado.** De 30 a 60 días, con 1–3 locales, el primer plan (carta, QR, impresión y alérgenos) y soporte directo de Juan. Al final se mide si el local sigue, y solo entonces se fija el precio.
2. **Piloto con precio reducido desde el primer día.** Por ejemplo, el Básico a mitad de precio durante 3 meses. Da una señal de compromiso real, pero obliga a tener ya Stripe real, M16 y la factura.
3. **Precio de catálogo desde el primer día.** Rápido, pero se vende lo que todavía no está verificado en un local real, en contra de la regla de la ficha.

**Recomendación: la opción 1.**
- No necesita Stripe real ni facturar al principio, aunque M16 sigue siendo obligatorio para la web pública.
- Respeta «prometer solo lo validado».
- La página comparativa se escribe con lo que ya funciona en `main`, y los módulos dormidos salen como «próximamente».

**Lo que hace falta de Juan:**
- la duración y el número de locales;
- qué incluye el piloto;
- qué cifra de precio vale después: la del catálogo de Stripe o la de C08.

## M11 · Captación de locales tras el piloto en verde

**Estado:** bloqueada por su propia condición, porque va después de M10 y con el piloto verificado. No hay código. Krabat está sin analizar.

**Opciones:**
1. **Solo captación cálida.** El primer contacto es el informe de M05 de cada local. Después, la muestra de la ficha y la visita, con un registro sencillo de estados: contactado, interesado, piloto, cliente o descartado, con el motivo.
2. **Cálida más prospección en frío con Krabat**, limitada a correo profesional publicado por el propio local. Antes hay que revisar la base legal: en España, la LSSI (artículo 21) prohíbe enviar comunicaciones comerciales por correo sin consentimiento previo, también a empresas, salvo que ya haya una relación previa. Si la base no se sostiene, esta opción no se hace.
3. **Esperar a tener 3 locales en piloto** antes de captar.

**Recomendación: la opción 1 ahora y la 3 como límite de ritmo.**
- Krabat solo después de una revisión legal hecha por un profesional. Juan lo decide.
- El registro de estados puede ser una hoja de cálculo al principio; no necesita código.

**Lo que hace falta de Juan:** la base legal de la prospección (o descartar el frío) y la lista de locales objetivo.

## M12 · Atención 24/7: un flujo acotado en servicio real

**Estado:**
- el editor de flujos existe;
- el consentimiento y las quejas están en #256, ya fusionada en el Lote A del 22/12;
- el ensayo conectado de #256 sigue pendiente, y sus variables de rama se dejan a propósito.

Faltan las cuentas de empresa (WhatsApp Business o Instagram profesional) y la clave del AI Gateway.

**Opciones:**
1. **Un flujo de preguntas frecuentes sin IA generativa.** Horario, ubicación y cómo reservar, con respuestas cerradas y aprobadas palabra por palabra por el local, más la recogida de quejas. No necesita la clave del AI Gateway.
2. **Preguntas frecuentes con IA que reformula, siempre sobre las respuestas aprobadas.** Necesita la clave del AI Gateway y más revisión, porque el riesgo de inventar sube.
3. **Aplazar hasta después del piloto.**

**Recomendación: la opción 1, con un local del piloto y en un solo canal.**
- Elegir el canal que el local ya usa.
- Apagado en un toque y revisión diaria la primera semana.
- Los alérgenos nunca se responden por mensaje: se deriva a la carta confirmada.

**Lo que hace falta de Juan:**
- la cuenta de empresa del canal, que da de alta Juan (Claude no crea cuentas);
- el local que lo prueba;
- si quiere IA (opción 2) o no (opción 1).

## M14 · Extra «una foto, un vídeo»

**Estado:** sin código, por diseño: es un extra manual. Falta permiso para generar imágenes o vídeo, porque la regla es que no se genera con IA sin permiso.

**Opciones:**
1. **Manual con una herramienta externa elegida por Juan.** Por ejemplo, Higgsfield o Canva, que tienen conector. Solo con la foto real del plato, con el permiso del local y con revisión de parecido antes de entregar.
2. **Encargarlo a un profesional externo** y revenderlo.
3. **No ofrecerlo** hasta que haya locales en piloto.

**Recomendación: la opción 3 ahora y la 1 cuando haya un local en piloto que lo pida.**
- Cada pieza se apunta con su tiempo y su coste, para saber si compensa.
- No lo bloquea nada técnico.

**Lo que hace falta de Juan:**
- la herramienta;
- el permiso expreso para generar;
- el precio por pieza.

## M19 · Canales que traen reservas (Google, WhatsApp e Instagram)

**Estado:**
- las reservas y la lista de espera (M17 y C05) están en código y dormidas;
- falta la reserva pública abierta en Producción, y sin ella M19 no tiene destino;
- bloqueada por su condición: va después de M02 y se refuerza con M17.

**Opciones:**
1. **Solo enlaces.** Un enlace corto de reservas y otro de carta por local, con instrucciones de dos minutos para pegarlos en Google Business Profile y en WhatsApp, y una disponibilidad única con límites por canal. Sin integraciones.
2. **Enlaces más la integración «Reservar con Google»** (Reserve with Google, que exige ser socio de Google). Más alcance, pero meses de proceso y requisitos técnicos.
3. **Esperar** a que M17 esté encendida en un local.

**Recomendación: la opción 3 como condición y la 1 como alcance.**
- Construir M19 solo cuando la reserva pública de M17 funcione en un local real.
- No prometer «integración con Google»: lo real es un enlace bien puesto.

**Lo que hace falta de Juan:** cuándo se enciende la reserva pública (M17) en Producción para el primer local.

## C09 / M21 · Dominio y alojamiento a nombre del local

**Estado:**
- los dominios propios están en fase 0, con el enrutado apagado;
- #255 trae el simulador de contratación, con 7 migraciones reales, conflicto con `main` y la revisión automática en contra (ver `BUCLE-NOCHE-23-12.md`, punto 3);
- falta el proveedor de dominios.

**Opciones:**
1. **El local compra su dominio y Food Studio lo conecta.** El dominio está a su nombre desde el principio; el local paga al registrador y nosotros le guiamos. Sin riesgo de custodia.
2. **Food Studio lo compra por el local con la API de un registrador** (por ejemplo Vercel Domains u otro con API) y lo registra **a nombre del local**: titular, contacto y código de traspaso. Comodidad de C09, pero Food Studio gestiona dinero de terceros y renovaciones.
3. **Food Studio compra a su nombre.** Descartada: contradice la mejora declarada de C09, que es el dominio a nombre del local.

**Recomendación: la opción 1 para el piloto y la 2 solo cuando haya volumen.**
- La opción 2 necesita elegir registrador, el cobro de renovaciones y M16 actualizado.
- #255 sigue en borrador como material de partida. Si se retoma, sus migraciones pasan antes a `supabase/candidates/`.

**Lo que hace falta de Juan:** el proveedor de dominios (o la opción 1) y si M21 entra en esta fase.
