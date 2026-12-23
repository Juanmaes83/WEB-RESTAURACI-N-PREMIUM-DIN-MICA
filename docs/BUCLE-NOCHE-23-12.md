# Bucle nocturno del 23/12/2026 · registro

Autorización de Juan (23/12): seguir en bucle con todo lo pendiente. Lo que no se pueda resolver se anota con su bloqueo y se pasa a lo siguiente. Al final, resumen con las decisiones de Juan y los bloqueos.

Siguen en vigor las reglas de siempre:
- nada se fusiona sin la auditoría de Muse y el OK de Juan, por lote;
- nada de Producción ni de migraciones en Producción;
- ni cobros, ni datos reales, ni envíos reales;
- freno de presupuesto de Actions y documentación al día.

El orden es el del prompt de Muse de las 00:16 (ver `BUZON-MUSE.md`).

## 1. P2 · Stripe en modo de prueba — HECHO (en borrador)

- **Validado con evidencia en Stripe de prueba** (`acct_1UnFLh5odAZluPeZ`, `livemode: false`):
  - prueba de 14 días;
  - factura pagada de 49,00 €;
  - impago con la factura abierta, reintento programado y `past_due`;
  - devolución de 49,00 € (la suscripción sigue activa);
  - cancelación.
- **CI sin red:** `tests/billing-ciclo-prueba.mjs`, 7/7 con esos estados reales.
- **Sin probar:**
  - ~~la renovación mensual en Stripe~~: **vista el 23/12 por la mañana** (sección 8);
  - el webhook de punta a punta en la Preview.
- **Decisiones de Juan:**
  - si una devolución debe quitar el acceso (recomendación: no);
  - la configuración de reintentos de los impagos (recomendación: 4 en 2 semanas y luego cancelar).
- **Detalle:** `STRIPE-FACTURACION-SAAS.md`, sección «Ensayo P2».

## 2. Limpieza de los ensayos — HECHO

- **Variables de Vercel:** borradas 14 variables de Preview que estaban a «0» con la marca «borrar». Eran de ensayos terminados:
  - 3 `CONFIGURADOR_TEST`;
  - 3 `M04_TEST`/`M09_TEST`;
  - 7 de `ensayo/dormidas-22-12`;
  - `RESTAURANT_KITCHEN_REVIEW_TEST` de #258.
- **Resultado:** el proyecto pasa de 48 a 34 variables, y ninguna de Producción se ha tocado.
- **Ramas de ensayo:** borradas en GitHub. Solo llevaban commits vacíos de redespliegue o marcas de ensayo; los arreglos ya están en `main`. Se pueden recuperar con su SHA:

| Rama | SHA |
|---|---|
| `ensayo/dormidas-22-12` | `900407e8e8` |
| `ensayo/m04-m09-23-12` | `4c33c28f41` |
| `ensayo/m13-23-12` | `8a8ad95b9b` |
| `ensayo/m13-editor-23-12` | `faea4bf622` |
| `ensayo/m13-tramo2-22-12` | `4d170c5eba` |

- **Quedan, a propósito:**
  - las 3 variables de la rama de #256 (`ATTENTION_SYNC_TEST`, `ATTENTION_APP_ORIGIN`, `RESTAURANT_CONNECT_ORIGIN`): su ensayo sigue pendiente;
  - `RESERVAS_ENSAYO_TEST` y `COMERCIAL_USERS`, que Juan decidió el 22/12;
  - **en Producción**, `COMMERCE_ENABLED` y `STUDIO_ALLOW_PRODUCTION`, cuyo comentario dice «borrar y redeploy». **Decisión de Juan:** es Producción y no se toca sin su orden.

## 3. Auditoría de las PR antiguas #257, #255, #198 y #196 — HECHA

Método: cada PR se fusionó **en local** con el `main` de hoy (`717860c`) en una carpeta de trabajo temporal, ya retirada. Allí se pasaron sus pruebas. No se gastó ningún check de Actions y no se tocó ninguna rama.

Sus checks en verde son de hace días: las ramas van de 192 a 300 commits por detrás de `main`. Para fusionar cualquiera de ellas hace falta una vuelta de CI nueva.

| PR | Qué es | Con `main` de hoy | Pruebas en local sobre la fusión | Estado y siguiente paso |
|---|---|---|---|---|
| **#257** (borrador) | Piloto: permisos en Studio (`studio-permissions.mjs`), recuperación por local, pedidos y auditoría de las fichas 01–70. 19 archivos y una migración **candidata** de roles con su reversión (sin aplicar) | Limpia | `restaurant-permissions-e2e` PASS · `restaurant-roles-migration-pg` PASS (subida, 4 perfiles, revocación, publicación idempotente y reversión exacta) · `fs06-doble-cierre-e2e` 3/3 · `fs09-localizador-e2e` 16/16 · `class32-order-e2e` 68/68 · `restaurant-recovery`: no corre en Windows (`symlink` EPERM; tampoco en `main`), en CI Linux sí | Completa y dormida. P2 hecho hoy. **Falta:** aceptación conectada con sesiones reales de Studio (dos dispositivos) y la decisión de aplicar la migración de roles, que es Producción |
| **#255** (pasada a **borrador** hoy) | Dominios M21: titulares, dominios, eventos y simulador de contratación. **7 migraciones reales** en `supabase/migrations/` (`20261217150000_domain_demo` … `_domain_refund_receipts`) y 22 pruebas | **Conflicto** en `server/commerce-http.mjs` (su acción `domain-demo` contra las acciones de estado de M04, M09, M13, M17 y VISITA) y en `tests/restaurant-cloud-preview-e2e.mjs`. Se resuelve conservando los dos lados | Sin pasar: hace falta resolver antes | Dormida tras `ENABLE_DOMAIN_PROVISIONING` y nunca en Producción. **Decisión de Juan** (ya la rechazó la revisión automática por riesgo): si M21 entra ahora. Si entra, se resuelve el conflicto en una PR nueva desde `main` y las 7 migraciones pasan a `supabase/candidates/`, para que nada se aplique sin orden |
| **#198** (borrador) | Portada LÚMINA «The Table»: `the-table.css/js`, 2 imágenes webp y 1 svg, y 2 líneas en `index.html` | Limpia | `the-table-e2e` OK a 320 y 768 | Completa. **Decisión de Juan:** revisión visual (es portada pública) |
| **#196** (borrador) | Ficha 05: ensayo aislado de publicación controlada, `scripts/restaurant-monitor.mjs` y plan de reversión | Limpia | `restaurant-monitor` OK (caída, contenido, recuperación y desconexión) | Completa. **Choca con #257** en `supabase/candidates/restaurant_project_roles.sql` y `supabase/checks/restaurant_project_roles.sql`: la que entre segunda se rebasa sobre la otra. **Decisión de Juan:** ficha 05 |

**Recomendación:** el orden sería #257, después #196 rebasada sobre #257, después #198 tras tu revisión visual. #255 solo si M21 entra en esta fase. Cada una necesita la auditoría de Muse y tu OK, como siempre.

## 4. M04 con cartas reales — PENDIENTE (sin material)

- **Bloqueo:** no hay fotos de cartas reales; las del repo son maquetas.
- **Guion listo:** `tests/m04-cartas-reales.mjs`. Exige que las fotos y los resultados estén fuera del repo.
- **Probado** con una maqueta: el lector la marca como de calidad «mala», que es lo correcto.
- **Lo que necesita Juan:** de 3 a 5 fotos de cartas del piloto. Detalle en `M04-ALTA-DESDE-FOTO.md`.

## 5. Propuestas cerradas M10, M11, M12, M14, M19 y C09/M21 — HECHO

En `PROPUESTAS-DECISIONES-23-12.md`: el estado, de dos a tres opciones y una recomendación para cada una. **Nada se ha decidido por Juan.**

**Contradicción señalada:** el catálogo de Stripe en modo de prueba tiene 49/99/199 €; la piedra C08 dice que no hay precio fijado y habla de 19/39/69 €.

## 6. Lista para salir a vender — HECHO

En `CHECKLIST-LANZAMIENTO-23-12.md` están, punto por punto y con quién hace cada paso:
- legal M16 (los 9 datos de `legal-config.js` en la rama `feat/legal-cookies-calc`);
- Stripe real;
- nombre y dominio;
- SIM, WhatsApp e Instagram;
- el local piloto.

Nada se ha ejecutado: todo pide a Juan, dinero o Producción.

## 7. Casa Prueba en el sandbox — PREPARADA

- **Siembra:** `supabase/sandbox/casa-prueba.sql`, ejecutado en el **sandbox** `rvkfzqdyjclfmnxwmuga`.
  - Es una ficha **ficticia**: la carta y la marca son las de LÚMINA, con el mismo dueño de prueba.
  - Lleva el pedido encendido en la ficha, un local «centro» abierto todo el día (CP 03001) y la plantilla M13 «Monta tu pasta».
  - Queda publicada como versión 1, con id `e5a13000-2312-4000-8000-00000000ca5a`.
- **Retirada:** `supabase/sandbox/casa-prueba.down.sql`.
- **Comprobado en la Preview de #312** (`du31q9rsd`):
  - `site` devuelve Casa Prueba (versión 1);
  - `configurador-status`, `m04-status` y `m09-status` responden `enabled: false`: sin un `*_TEST` en la rama, todo sigue dormido.
- **Para un ensayo:** se crea la rama de ensayo con su `*_TEST=1`, se ensaya sobre Casa Prueba, se borra la variable y la rama, y se borran los presupuestos de prueba (`casa-prueba.down.sql` lo retira todo).
- **Se deja puesta a propósito** como banco de ensayo del sandbox. No es Producción: allí la «Casa Prueba M01» es otra.

## 8. Mañana del 23/12 · lote fusionado, renovación en Stripe y M07 — EN BORRADOR

- **Lote #312 + #313 fusionado** con la re-auditoría de Muse (08:05) y el OK de Juan (08:10), confirmado en el chat: `3673eef` y `b5d5476`. Producción `jj7o6e1jy`: configurador, M04 y M09 en 503; portada 200. Borrada la última variable de ensayo de #312.
- **Renovación vista en Stripe de prueba**, sin reloj: suscripción C con el ancla del ciclo a 2,5 minutos; Stripe abrió la factura del ciclo `AHQY0N7T-0005` (49,00 €) y la cobró sola una hora después. Suscripción siempre `active`; después cancelada. Detalle en `STRIPE-FACTURACION-SAAS.md`, «Ensayo P2».
- **M07 · caritas opcionales** (comida, servicio y espera) **solo dentro del mensaje privado** de `opinion.html`, dormidas con `M07_TEST` (nunca en Producción):
  - el botón de Google sale igual para todos, elijan lo que elijan (lo decidido por Juan el 22/12);
  - con caritas se puede enviar sin texto; el mensaje llega al buzón como «Valoración rápida · Comida: bien · …»;
  - sin el interruptor, la página queda exactamente como antes (texto obligatorio de 10 caracteres).
- **M07 · «opiniones por cada 100 escaneos»** en el panel «QR de mesa» del Studio, dormida con `M07_TEST`. Cruza los escaneos de 30 días de los QR que llevan a «Dejar opinión» con los mensajes privados del buzón. Dice que las reseñas en Google no se pueden contar. Sin migraciones.
- **Pruebas:** `tests/m07-caritas.mjs` 13/13 en local (390 y 1280 px, dormida, Producción 503, métrica); `studio-kitchen-ui` 16/16, `m03-qr-ui` 17 y `m08-mesa-ui` 18 siguen en verde.
- **Preview:** `tests/ensayo-m07-preview.mjs` 3/3 con Casa Prueba (rama `ensayo/m07-23-12`, desplegada sin Actions). Producción: `m07-status` 503. **Retirado:** el mensaje ficticio del sandbox, la variable `M07_TEST` de la rama y la rama.
- **Sin probar:** la métrica en una Preview con sesión real de dueño (necesita a Juan para iniciar sesión).
- **Auditoría de Muse (09:38): #314 apta. OK de Juan (09:38):** fusionar revalidando contra `main`, sin activar Producción.
