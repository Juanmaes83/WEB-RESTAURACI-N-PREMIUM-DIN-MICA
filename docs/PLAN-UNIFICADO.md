# Plan unificado · objetivos y relevo (20/12/2026)

**Este es el único documento de objetivos.** Sustituye, como punto de entrada, a los dos prompts que circulaban el 20/12:

- el de **Food Studio** («implementar FS01–FS19, empezar por FS01»);
- el de **relevo a otra cuenta de Claude Code** (`docs/PROMPT-CONTINUAR-CLAUDE-2026-12-20.md`).

Los documentos de detalle siguen vigentes y se enlazan abajo. Si alguno contradice este plan, gana el de fecha más reciente. Quien termine una tarea actualiza este archivo en la misma PR.

## 1. Por qué se unifica

El prompt de Food Studio describe trabajo **ya hecho**. Comprobado en `main` (e50b9b6, 20/12):

- las 19 fichas tienen su documento `docs/FSNN-*.md`, su módulo en `commerce/` y sus pruebas;
- FS19 se fusionó en #219;
- el servidor de FS08–FS17 está en `main` y aplicado en el sandbox (ver `docs/FICHA-05-SERVIDOR.md`).

Empezar otra vez por FS01 incumpliría su propia regla («no dupliques funcionalidades existentes»). Lo que sigue valiendo de ese prompt es **la forma de trabajar** (sección 3) y **sus límites**:

- la ficha 05 es requisito de publicación;
- la 55 está aplazada;
- datos ficticios;
- sin cobros reales;
- sin cambios en producción.

La guía `docs/FOOD-STUDIO.md` se trae a `main` en esta PR. Así deja de depender de la rama de #199, en borrador y con conflictos.

## 2. Qué leer, en este orden

1. **Este archivo.**
2. `docs/PROMPT-CODEX-2026-12-16.md`: reglas de la plataforma, repos, Vercel 12/12 funciones, Supabase y lo pendiente del dueño.
3. `docs/RELEVO-ACTUAL.md`: tabla de Food Studio (FS01–FS19) y fichas 01–70 en `main`.
4. `docs/FICHA-05-SERVIDOR.md`: qué guarda el servidor y qué rutas hay (apagadas por defecto).
5. `docs/FOOD-STUDIO.md`: la guía de producto. Leerla como diseño, no como lista de tareas pendientes.
6. Si se toca Atención 24/7: `docs/ATENCION-247.md`. Para los motores visuales: `docs/ESTADO-MOTORES-Y-PENDIENTES.md`. Como historial: `docs/CONTINUAR-2026-12-12.md` y `docs/CONTINUIDAD.md`.

## 3. Forma de trabajar (común a cualquier IA)

Bucle por tarea:

1. **Auditar**: qué hay en `main` y en las PR abiertas. Nada se reimplementa.
2. **Implementar**: reutilizando motores, ficha compartida, pedido y compositor, con la calidad visual premium de Restaurant Studio.
3. **Probar**: en serie, nunca en paralelo, con red y con recursos locales.
4. **Revisar visualmente**: con Playwright y Chromium, a 320, 390 y 1280 px.
5. **Documentar**: en el `docs/` de la tarea y en este plan.
6. **Integrar**: solo con todos los checks en verde y la PR en estado CLEAN.

Después, pasar a la siguiente tarea.

Normas del bucle:

- **Ramas y PR**: una rama y una PR por tarea. Push normal: nunca `--force` ni `git stash` a secas.
- **Bloqueos**: un bloqueo se anota aquí (sección 6) y se pasa a la siguiente tarea independiente.
- **Prohibido**:
  - relanzar GitHub Actions a mano;
  - crear funciones nuevas de Vercel;
  - tocar secretos;
  - activar producción (`COMMERCE_ALLOW_PRODUCTION` y `BILLING_ALLOW_PRODUCTION` siguen apagados);
  - generar imágenes o vídeos sin permiso.
- El detalle de todas las reglas está en `docs/PROMPT-CODEX-2026-12-16.md` y en `docs/PROMPT-CONTINUAR-CLAUDE-2026-12-20.md`.

## 4. Estado de Food Studio (comprobado el 20/12)

| Ficha | Interfaz o contrato | Servidor | Lo que falta |
|---|---|---|---|
| FS01–FS07 · carta, catálogo, portada, ficha, menú combinado, móvil, bolsa | En `main` (#200–#206), tras `?tienda=ensayo` | No aplica | Revisión visual humana en Preview |
| FS08 · Equipo | En `main` (#207) | En `main` (#224, #225) | Permisos finos: PR #257 (borrador) |
| FS09 · Localizador | En `main` (#208) | Franjas reales (#228) | — |
| FS10 · Presupuesto | En `main` (#209) | En `main` (#222) | Elegir franja y entrega en el pago (objetivo B) |
| FS11 · Pago y orden | En `main` (#210) | En `main` (#221, #223, #242) | Cobro real: lo decide el dueño (Connect) |
| FS12 · Bandeja | En `main` (#211) | En `main` (#224) | — |
| FS13 · Seguimiento | En `main` (#212) | En `main` (#227); avisos por correo y push (#237, #238) | Dominio de Resend (dueño) |
| FS14 · Perfil y clientes | En `main` (#213) | En `main` (#239) | Clientes desde Atención 24/7: PR #256 |
| FS15 · Club | En `main` (#214) | En `main` (#240) | **Canje de puntos en la compra** (objetivo B) |
| FS16 · Panel del dueño | En `main` (#216) | En `main` (#230) | — |
| FS17 · Contacto y reputación | En `main` (#217) | En `main` (#228); reseñas con QR (#235) | Quejas desde Atención 24/7: PR #256 |
| FS18 · Estudio de imágenes | Modelo en `main` (#218) | — | Comparador visual sobre el editor de la ficha 33; proveedor externo no autorizado |
| FS19 · Asistente del equipo | Contrato sin IA en `main` (#219) | — | Espera permisos y límites (FS08 en servidor, ficha 05) |

## 5. Objetivos, en orden propuesto

El orden lo confirma el dueño. Cada objetivo es una o varias PR independientes.

| # | Objetivo | Qué es «terminado» | Depende de |
|---|---|---|---|
| A | **Ordenar las PR abiertas** | Cada PR fusionada, actualizada desde `main` o cerrada con motivo. Ninguna PR olvidada | Lectura de cada PR; las de Atención 24/7 necesitan las variables del dueño |
| B | **Pago completo** (FS10, FS11, FS15) | Franja horaria y modo de entrega elegidos en el pago; canje de puntos (100 pts = 5 €, máximo 200 por pedido) con `rewards_redeem`; pruebas en PGlite y Chromium | Nada nuevo; todo en modo de prueba |
| C | **Atención 24/7 en español** (repo `zernflow`) | Editor de flujos, Difusiones, Secuencias, Estadísticas, Captación, Plantillas y ficha de cliente en español, con `toLocale*("es-ES")`; vitest, tsc y eslint sin errores | Ninguna |
| D | **Mis fotos v2** | Biblioteca sincronizada entre dispositivos (bucket `restaurant-drafts` más índice en Supabase), con pruebas | Ninguna |
| E | **FS18 comparador visual** | Antes y después sobre el editor de la ficha 33, sin proveedor externo | Ninguna |
| F | **Backlog del producto** | Una PR por punto: alérgenos estructurados y filtrables (revisar antes #258), textos legales, carta en PDF (revisar #258), reservas con recordatorio, analítica sin cookies, webhook de Square y prueba de `restaurant_publish_preview` | Algunos piden decisiones del dueño |
| G | **Ficha 05 · publicación controlada** (PR #196) | Ensayo aislado y plan de reversión aprobados. Es el requisito para publicar cualquier cosa real | Decisión del dueño |
| H | **Calidad visual premium** | Revisión con capturas de que Studio deja editar todos los presets y motores (Heladería o Composer, helados, bombones, cajas, Visita 2.5, Bodega con botellas reales, Carta sincronizada, Reservas). Cada fallo, con su PR | Ninguna. Era el encargo del 13/12; parte se cerró con #134–#139 y **falta verificarlo de nuevo sobre `main`** |

Aplazado o bajo demanda:

- ficha 55;
- ficha 61, ambiente sonoro (#188);
- vídeos nuevos;
- The Table (#198, borrador).

## 6. Bandeja de PR abiertas (20/12)

| PR | Qué | CI | Nota |
|---|---|---|---|
| #252 | Atención 24/7 · firma de la conexión | verde | No fusionar sola: va con #256 |
| #256 | Atención 24/7 · clientes con consentimiento y quejas | verde | Revisar con `Juanmaes83/zernflow#8`. Falta aceptación en Preview (variables del dueño) |
| #255 | Dominios · titulares, dominios y eventos | verde | Migraciones ya aplicadas en el sandbox: no repetirlas |
| #257 | Piloto · permisos, recuperación por local, auditoría 01–70 | verde | Borrador |
| #258 | Piloto 08, 09 y 12 · QR, impresión A4, alérgenos | verde | Borrador. Cubre parte del objetivo F |
| #199 | Guía de Food Studio | — | Borrador y en conflicto. Su guía entra en `main` con esta PR, así que se puede cerrar |
| #172, #173 | Chromatic · barrido y vertido | — | Antiguas: comprobar si siguen haciendo falta |
| #188, #196, #198, #245–#248 | Fichas 61, 05, The Table, 16–18 y 07/10/13 | — | Borradores: revisar uno a uno en el objetivo A |

## 7. Pendiente del dueño (ninguna IA lo hace)

- Variables `ATTENTION_*` y `RESTAURANT_CONNECT_*` en Vercel Preview.
- WhatsApp de empresa e Instagram profesional, clave del AI Gateway y cierre del registro público en Supabase `restaurant-atencion-247`.
- Plan de Vercel.
- Rotar el secreto «bypass» y los webhooks.
- Protección de contraseñas filtradas en Supabase.
- **Volver a hacer privado el repositorio** (hoy es público).
- Licencia comercial de la previsión del tiempo (Open-Meteo o MET Norway).
- Pasos reales de Connect y dominio de Resend.
