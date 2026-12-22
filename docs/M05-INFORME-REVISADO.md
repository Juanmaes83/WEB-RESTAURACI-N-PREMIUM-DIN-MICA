# M05 · Informe de 3 mejoras revisado por una persona (en rama, 21/12/2026)

**Base:** la piedra C01 («Enseñar antes de cobrar») y la PR #281, que ya genera el borrador del informe (`menu-audit.js`) en la hoja de visita (`visita.html`).

**Estado:** M05 es de la fase 2. Va en rama, apilada sobre #281 y sin fusionar, siguiendo la indicación de Juan del 21/12 («sigue con fichas», tras adelantar M03). La puerta de la fase 1 sigue abierta.

## Qué añade

- **Revisión humana obligatoria.** En la hoja de visita, quien revisa:
  - elige qué mejoras entran;
  - puede reescribir «qué haríamos» y el beneficio;
  - firma con su nombre.
- **La firma se pierde con cualquier cambio.** Después hay que volver a revisar.
- **Sin cifras inventadas.** Un texto con porcentajes, «el doble» o «x veces» no se puede firmar, y tampoco uno vacío. Hace falta al menos una mejora.
- **Informe de una página A4** con el nombre del local, de una a tres mejoras, quién revisó y la fecha.
  - Solo se puede imprimir si está firmado.
  - En papel no sale nada más de la hoja: ni precios ni planes.
  - El título cuenta las mejoras que quedan («Dos cosas de la carta de…»).
- **Respuesta del local registrada.** Opciones: «Quiere activar la ficha», «Hablamos 15 minutos otro día», «Lo piensa» o «No le interesa», con una nota y la fecha.
  - Se guarda en el navegador (las últimas 50 visitas).
  - Se puede descargar como JSON.
  - El registro no lleva datos de clientes del local.

| Pieza | Archivo |
|---|---|
| Reglas, funciones puras (UMD, `RestaurantAuditReview`) | `audit-review.js` |
| Revisión, impresión y respuesta en la hoja | `visita.html` |
| Pruebas | `tests/m05-informe.mjs` (y `.github/workflows/piedras-visita.yml`) |

## Validado / Sin probar / Decisión de Juan

**Validado (en local, 21/12):** `m05-informe` da 19/19.
- Reglas:
  - sin firma no se imprime ni se responde;
  - sin nombre no se firma;
  - cuatro formas de cifra rechazadas, y también un texto vacío o no elegir ninguna mejora;
  - un cambio quita la firma;
  - respuestas fuera de lista rechazadas;
  - el registro solo lleva los campos previstos.
- Chromium en escritorio y móvil:
  - flujo completo;
  - el PDF A4 sale en **una página** y solo con el informe;
  - respuesta guardada y descarga del registro.
- `piedras-visita` sigue en 33/33.

**Sin probar:**
- imprimir en una impresora real;
- el flujo en la Preview con un local del sandbox;
- el uso en una visita real con la respuesta de un local.

**Decisión de Juan:**
1. Si el registro de visitas debe ir a la base de datos (hoy queda en el navegador y en un JSON descargado).
2. El texto exacto del pie del informe.
3. Si el informe lleva el logotipo o la marca de Food Studio.

## Desde el alta de M04 (#307, fusionada el 23/12)

- Al terminar el alta desde la foto, el Studio enseña el primer borrador de este informe para esa carta. La firma sigue en la hoja de visita.
- **Fallo corregido en `menu-audit.js`:**
  - los alérgenos «sin confirmar» (como los deja M04) y los «pendiente de revisión de cocina» contaban como declarados;
  - ahora cuentan como mejora, con el título «N platos no tienen los alérgenos confirmados».
- `piedras-visita` 48/48 (con una prueba nueva) y `m05-informe` 19/19.
- **Validado en Preview (23/12):** al terminar un alta de 16 platos sale el borrador, con 3 mejoras: precio que falta, alérgenos sin confirmar y contacto. Lleva la nota de la firma, sin cifras inventadas. Detalle en [`ENSAYO-M04-M09-23-12.md`](ENSAYO-M04-M09-23-12.md).

## Dormida en Producción (Lote C, 22/12/2026)

- Va sobre #281 y hereda su interruptor `VISITA_TEST` (apagado por defecto, nunca en Producción): sin él, `visita.html` no pinta ni el informe ni el precio provisional.
- Sin migración. `m05-informe` 19/19 con la hoja encendida en la prueba.
