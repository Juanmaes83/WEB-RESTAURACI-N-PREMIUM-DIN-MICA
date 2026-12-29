# Qué falta para terminar Food Studio · lista cerrada (22/12/2026)

> **Anexo.** Lo que falta hoy está solo en [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md).

> **Fecha corregida (auditoría de Muse, 22/12, 22:56):** este archivo se llamaba `QUE-FALTA-23-12.md` y decía «23/12». Todo es del 22/12. Detalle en [`ENSAYO-M04-M09-22-12.md`](ENSAYO-M04-M09-22-12.md).

**Base:** `main` en `bb2ba76`, con #307 (M04, cierre del alta, y su enlace con M05) y #308 (M09) fusionadas el 22/12 con el OK de Juan y la auditoría de Muse. Humo de `main` en verde en las dos fusiones. En el despliegue de Producción de `bb2ba76`, `m04-status` y `m09-status` responden 503 («local no habilitado en producción»): no se ve nada nuevo.

**Fuentes:**
- [`PLAN-UNIFICADO.md`](PLAN-UNIFICADO.md);
- [`ENSAYO-DORMIDAS-22-12.md`](ENSAYO-DORMIDAS-22-12.md);
- la auditoría de las fichas 01–70 de la PR #257 (`docs/AUDITORIA-PILOTO.md`, del 17/12, sin fusionar): 1 terminada, 13 hechas y pendientes de aceptación, 22 parciales, 18 bloqueadas y 16 sin empezar.

**Niveles:** los de la sección 1 del plan. Aquí «validado» significa probado en Preview conectada, en el sandbox o en Producción con datos ficticios; una prueba solo en local o en CI no cuenta.

## 1. Validado con evidencia

- **M01 Producción:**
  - encendido el 21/12 para un solo local (Casa Prueba M01), con Stripe en modo de prueba;
  - humo 1–4: pedido `R0D5BC5A693` cobrado 12,00 € y recogido, con un solo aviso de Stripe y una sola entrada en cocina.
- **M02 (partes):**
  - #256: reintento y respuesta perdida sin duplicados, y firma alterada 401;
  - #258: retirada de cocina con la carta abierta.
  - Las dos, en Preview conectada el 21/12.
- **Ensayo de lo dormido, 22/12, en Preview y sandbox, 23/23:**
  - M03: QR por mesa con destino actual y escaneo anotado;
  - M08: mesa que pide ayuda, sin duplicados;
  - C05: lista de espera;
  - M17: regla de 90 minutos e historial;
  - aislamiento entre dueños;
  - M06, M18 y M20 se ejecutan en el Postgres real, pero solo con `service_role`.
- **M04, lector de la foto y acceso desde el Studio:** Preview 5/5 con `M04_TEST` (#305); apagado comprobado después.
- **M04, cierre del alta, y M05 desde el alta (#307):** Preview, 22/12, con detalle en [`ENSAYO-M04-M09-22-12.md`](ENSAYO-M04-M09-22-12.md):
  - dos fotos con el lector real;
  - la métrica;
  - el QR que abre la carta publicada real del sandbox;
  - el informe M05 en borrador;
  - 390 px.
- **M09 (#308 y el arreglo):** Preview, 22/12:
  - «Repetir» con la carta publicada real;
  - retraso y cancelación en el seguimiento.
  - La sesión del cliente y el pedido están simulados, porque el sandbox no tiene pedidos.
  - El ensayo encontró 2 fallos, ya arreglados: la carta sin pedidos y los nombres en inglés.
- **M13, configurador, con la lista única de alérgenos (#306):** Preview, 22/12, 4/4, con el interruptor real. No envía pedidos.
- **Lo dormido sigue apagado en Producción:** comprobado el 22/12 (M04) y el 22/12 (M04, M09 y M13, también después de los ensayos, en `e33ebf1`).

## 2. CI verde (o pruebas en local), sin probar en Preview ni en un local real

- **M09 con la sesión real de un cliente** y una carta con el pedido encendido: el sandbox no tiene pedidos. El enlace directo para Juan está en el documento del ensayo.
- **M13 unido al pedido real (segundo tramo, 22/12 noche, en borrador):** bolsa, presupuesto del servidor y cocina, dormido con `CONFIGURADOR_TEST`. En local: `m13-pedido` 8/8, `m13-pedido-pg` 3/3, `m13-bolsa-e2e` 6/6 y `m13-configurador-ui` 6/6. **Preview 22/12, noche: 5/5** con el interruptor real y una carta ficticia, retirada después; 1 fallo arreglado («Cambiar menú»). Sin probar en Preview: confirmar, cobro y cocina (no se cobra). **Editor de plantillas en Studio (23/12):** **#312**, en borrador y apilada sobre #311, en local 6/6 + 13/13 y **Preview 23/12: 4/4** (sin sesión no se alcanza).
- **Paneles de Studio con sesión de dueño:** QR y NFC (M15), avisos de mesa, lista de espera, libro de reservas, club que vuelve, volver a invitar, resumen semanal, Herramientas comerciales (C10–C12) e informe M05. Las rutas están probadas, los paneles con sesión no.
- **M06, M18 y M20 con datos:** solo en PGlite, porque el sandbox no tiene pedidos cobrados.
- **FS01–FS19:** código en `main` con pruebas; las de servidor, solo en el sandbox. FS19 es solo un contrato.
- **Fichas 01–70:** 13 «hechas, pendientes de aceptación» según la auditoría de #257 (sin fusionar).

## 3. Decisión de Juan

1. **#310** (arreglos de M09 y documentación de los ensayos del 22/12): **pendiente de la auditoría de Muse** y después de tu OK. No toca dinero ni la base; la corrección de Muse sobre su descripción está registrada en [`ENSAYO-M04-M09-22-12.md`](ENSAYO-M04-M09-22-12.md). También #257, #196 y #255, cuando Muse las audite. #255 dice en su descripción que no se fusione hasta su aceptación.
2. **M16, legal y cookies:** razón social, NIF/CIF, domicilio, correo, dominio y quién revisa los textos. Sin eso no se publica.
3. **M10, oferta:** precio 29/49/79 €/mes provisional (21/12). Faltan IVA, permanencia y qué módulos entran en cada plan.
4. **Stripe:** cuándo se pasa a clave real, y la cuenta de pagos del local.
5. **M09:**
   - si se crea en el sandbox un pedido de prueba a su nombre para probar «Repetir» con su sesión real;
   - si el historial de pedidos necesita un permiso aparte;
   - el pedido desde la mesa (migración de un modo «en mesa»);
   - el estado separado por barra y cocina.
6. **M04:** fotos de cartas reales del piloto, para medir el lector y las correcciones.
7. **M11** (base legal de la prospección y Krabat), **M12** (cuentas de empresa de WhatsApp e Instagram, y clave del AI Gateway), **M14** (herramienta y permiso para generar vídeo) y **M19** (cuándo se construye la reserva pública).
8. **Limpieza:**
   - borrar en Vercel `M04_TEST`, las 7 variables del ensayo del 22/12 y las 3 del 22/12 (`M04_TEST` y `M09_TEST` de la rama `ensayo/m04-m09-23-12`, y `CONFIGURADOR_TEST` de `ensayo/m13-23-12`), todas a `0` con la nota «borrar»;
   - borrar las ramas de ensayo `ensayo/m04-m09-23-12` y `ensayo/m13-23-12`;
   - rotar el «bypass»;
   - volver a hacer privado el repositorio;
   - activar la protección de contraseñas filtradas en Supabase;
   - revisar la app externa autorizada el 17/12.
9. **Piloto:** elegir el local, los responsables de sala y cocina, el alcance y el horario de soporte; confirmar la carta, los alérgenos y los derechos de las imágenes.

## 4. Bloqueante para vender

Sin esto no se puede cobrar a un restaurante real:

1. **Legal (M16):** páginas legales y banner de cookies con los datos reales del titular, revisados. Hoy está en la rama `feat/legal-cookies-calc`, con 9 datos por rellenar.
2. **Oferta cerrada (M10):** precio definitivo con IVA, permanencia y módulos por plan. Hoy es provisional y no se publica.
3. **Cobro real:** Stripe con clave real y alta de la cuenta de pagos del local. P2 de la auditoría de #257 **probado el 23/12 en Stripe de prueba**: factura pagada, impago con reintento y periodo de gracia, devolución y cancelación, más 7/7 sin red con esos estados reales (ver `docs/STRIPE-FACTURACION-SAAS.md`). Queda ver la renovación mensual en Stripe, que necesita avanzar el reloj de prueba desde el Dashboard, y el webhook de punta a punta en la Preview.
4. **Aceptación del piloto en un local real (M02 y fichas 01–15):**
   - permisos (02), restauración (03), privacidad (04) y publicación controlada (05, #196);
   - una retirada en menos de un minuto;
   - diez cambios seguidos coherentes en la web, el QR y la carta impresa;
   - alérgenos revisados por cocina;
   - formación y conformidad del local.
5. **Encender por local lo que se venda:** cada pieza dormida (M03, M04, M05, M06, M08, M09, M13, M17, M18, M20, C05, C06…) necesita su migración candidata aplicada en Producción, que solo se hace con la orden de Juan, y su interruptor.
6. **Seguridad de la cuenta:** repositorio privado, «bypass» rotado y protección de contraseñas filtradas activada.
7. **Soporte:** responsable, horario, registro de incidencias, copia y plan de reversión (05).

**No bloquea la venta del primer plan (carta, QR, impresión y alérgenos):** M11, M12, M14, M15, M19 y M21, el pedido desde la mesa ni el estado por barra. Son de las fases 3 a 5.

## Siguiente tarea exacta

- **Hecho el 22/12:** el ensayo de Preview de M04 (cierre del alta), M05 desde el alta y M09.
- **Hecho el 22/12:** el ensayo de Preview de M13 con la lista única de alérgenos (4/4).
- **Hecho el 22/12 (noche), en borrador:** M13, segundo tramo (ver `docs/M13-CONFIGURADOR.md`). Buzón de Muse registrado en `docs/BUZON-MUSE.md`.
- **Hecho el 22/12 (23:30):** «movil» de #310 relanzado una sola vez por la excepción de Muse de las 23:23: verde, 20/20.
- **Hecho el 22/12:** #310 fusionada con el OK de Juan (`ef026b0`). Producción lista y todo lo dormido responde 503.
- **Hecho el 22/12 (noche):** ensayo en Preview de #311, 5/5, todo retirado.
- ~~**Decisión de Juan:** #311, después de la auditoría de Muse~~ (fusionada el 23/12). Borrar la rama `ensayo/m13-tramo2-22-12` y la variable a «0».
- **Hecho el 23/12:** el editor de plantillas de M13 en Studio, dormido y en borrador: **#312**, apilada sobre #311.
- **Hecho el 23/12:** ensayo en Preview de #311 + #312 (5/5 y 4/4), todo retirado (orden de Muse de las 00:15).
- **Hecho el 23/12:** #311 fusionada con el OK de Juan (`717860c`). #312 reapuntada a `main`.
- **Hecho el 23/12 (mañana, Muse 07:19):** ensayo en Preview sobre `main` + #312, 4/4, todo retirado. Las ramas y variables de los ensayos anteriores ya se borraron (#313).
- **Hecho el 23/12 (mañana):** lote #312 + #313 **fusionado** tras la re-auditoría de Muse (08:05, apto) y el OK de Juan (08:10). #312 entró como `3673eef`; #313, después, revalidada contra el nuevo `main`. Todo sigue dormido y en Producción no se ha activado nada.
- **Hecho el 23/12 (mañana), fusionado como #314 (`a95082a`) con Muse 09:38 y el OK de Juan:** M07, caritas opcionales (comida, servicio y espera) dentro del mensaje privado, dormidas con `M07_TEST`; y la renovación mensual vista en Stripe de prueba. Registro en [`BUCLE-NOCHE-23-12.md`](BUCLE-NOCHE-23-12.md), sección 8.
- **Sin decisión de Juan, lo siguiente:** casi todo lo que queda del punto 3 pide una decisión de Juan. P2 en Stripe de prueba ya está hecho entero, también la renovación (23/12). El webhook de punta a punta en la Preview **ya se probó el 16/12** (corrección del 23/12); repetirlo con el código de hoy pide tu OK para reapuntar el endpoint de prueba. Lo que Claude necesita de Juan en Stripe: [`STRIPE-FACTURACION-SAAS.md`](STRIPE-FACTURACION-SAAS.md), «Lo que necesito de Juan en Stripe». Sin decisión queda la métrica de M07 con sesión real de dueño (Juan inicia sesión). Antes era: P2 de la auditoría de #257 (Muse 00:10). La Preview ya tiene una clave restringida de prueba (`rk_test_…`) de la cuenta de prueba; sin claves reales ni cobros. Antes era: el editor de plantillas de M13 en Studio. Antes era: el ensayo en Preview del segundo tramo de M13. Antes era: M13, segundo tramo. Unir la línea `type:'config'` a la bolsa (FS07) y al pedido (FS11/FS12) con el precio recalculado en el servidor, dormido con `CONFIGURADOR_TEST` y sin cobros reales. Probado en local y en CI, y después en Preview.
- **Con su OK:** el piloto en un local real (punto 4.4).
