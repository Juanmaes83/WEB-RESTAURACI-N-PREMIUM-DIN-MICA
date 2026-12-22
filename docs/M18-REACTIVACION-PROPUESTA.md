# M18 · Volver a invitar: propuesta, nunca automática (en rama, 21/12/2026)

**Estado:** M18 es de la fase 3. Se adelanta en rama, sin fusionar («sigue con fichas», 21/12). Es la pieza 5 de la piedra C07. La función de la base es candidata (`supabase/candidates/customers_reactivation.sql`) y no se ha aplicado en ningún sitio. **No envía nada:** prepara la lista y el texto, y una persona decide.

## Qué hace
- **En Studio → Clientes, la sección «Volver a invitar (propuesta)».**
  - No se carga sola: hay que pulsar «Ver a quién volver a invitar».
  - Lista a los clientes con permiso de correo que llevan más de 60 días sin venir: primero los más habituales y, entre ellos, los que llevan más tiempo fuera. Como mucho 50 por tanda.
- **Texto en borrador, editable.** El botón «Copiar texto» lo copia con el nombre del cliente. Sin portapapeles, enseña el texto para copiarlo a mano. El envío lo hace una persona desde su propio correo.
- **Consentimiento:**
  - solo salen quienes **hoy** tienen aceptado el correo comercial y tienen un correo guardado;
  - quien retira el permiso desaparece en ese momento;
  - el borrador recuerda cómo darse de baja («Mi cuenta»).
- **Visita:** pedido recogido o entregado y cobrado. Los pedidos sin terminar o devueltos enteros no cuentan (los mismos criterios que M06).
- **Quién lo ve:** quien ya ve Clientes (`customers.read`); cocina no. No enseña datos nuevos: el nombre y el correo ya salían en la búsqueda. Añade las visitas y los días sin venir.
- **Si la función no está aplicada,** la sección dice «aún no está disponible en este entorno» y el resto del panel sigue igual.

| Pieza | Archivo |
|---|---|
| Función `customers_reactivation(local, días)`, con los días acotados a 30–365, solo para `service_role` | `supabase/candidates/customers_reactivation.sql` |
| Ruta `reactivation` (dentro de `action:'customers'`) | `server/customers.mjs`, `server/commerce-http.mjs` |
| Sección del panel y borrador | `studio-customers.mjs` |
| Pruebas | `tests/m18-reactivation-pg.mjs`, un caso en `tests/studio-kitchen-ui.mjs` y `.github/workflows/servidor-pedidos.yml` |

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `m18-reactivation-pg` 10/10, en PGlite con las migraciones reales y el flujo real de pedido, cobro y cocina:
  - orden: los habituales primero;
  - quedan fuera quien vino hace poco y quien nunca vino;
  - los días se acotan a 30–365;
  - retirar el permiso saca al cliente al momento, y si lo vuelve a dar, vuelve;
  - sin correo guardado no sale;
  - los pedidos sin terminar o devueltos no cuentan;
  - otro local no ve nada; la función es solo de `service_role`;
  - el encargado recibe la propuesta y cocina 403; sin la función, 503 sin error;
  - el texto pone el nombre y saluda si no lo hay.
- `studio-kitchen-ui` 13/13, en Chromium: la propuesta no se carga sola, copia el texto con el nombre y no hace ninguna llamada de envío.
- Sin cambios: FS14 8/8, FS15 6/6 y Studio completo (e2e).

**Sin probar:**
- la Preview contra el sandbox, que necesitaría la candidata y un bypass con tu permiso;
- el botón de copiar en un navegador real con portapapeles (en la prueba se usa el texto de respaldo);
- con datos de un local real.

**Lo que falta de C07 y no está aquí:**
- ficha viva, aviso de quién llega y etiquetas confirmadas por una persona;
- cumpleaños y ocasiones (hoy no se guardan);
- envío con aprobación por tandas (depende de #256 y del canal).

**Decisión de Juan:**
1. **El texto exacto del borrador.** C07 exige tu OK a cualquier texto enviado en tu nombre o en el del local. Hoy es un borrador neutro.
2. **El umbral de 60 días** y el máximo de 50 por tanda.
3. **Alergias en el perfil.** C07 las pide, pero FS14 decidió el 16/12 no guardar datos de salud en el perfil. No se ha tocado.
4. **Propiedad y exportación de la base de clientes** (C07, pieza 6). Sigue pendiente; no se promete.

## Dormida en Producción (Lote D, 22/12/2026)

- Interruptor de servidor `REACTIVATION_TEST=1`, apagado por defecto y nunca en Producción (`reactivationEnabled` en `server/customers.mjs`).
- Apagado, la ruta responde 404 sin tocar la base y Studio no enseña la sección «Volver a invitar»: el servidor la ofrece en la respuesta del club (`reactivation:true`) y solo entonces se monta.
- Migración solo candidata (`supabase/candidates/customers_reactivation.sql`). Nada se envía: el texto se copia y lo manda una persona.
- Se trae main (Lote A): conflicto en `server/customers.mjs` resuelto conservando la búsqueda con Atención 24/7 de main y la propuesta.
- `m18-reactivation-pg` 11/11; `studio-kitchen-ui` 14/14 (incluye el caso dormido).
