# Plan unificado · objetivos y relevo (actualizado el 21/12/2026, noche)

**Este es el único documento de objetivos del repo.** Quien termine una tarea lo actualiza en la misma PR.

**Reparto de autoridad** (decidido por Juan el 20/12):
- **El repo manda en ESTADO:** qué existe y en qué nivel.
- **El documento madre de Food Studio manda en INTENCIÓN:** producto, orden de fases, competencia, precios y líneas rojas. Vive **fuera del repo**: carpeta hermana `../food-studio-pack/`, Drive y Google Docs. No se copia aquí.
- Cada contradicción entre los dos se señala, no se resuelve en silencio.
- Al cerrar cada sesión: actualizar este plan en la PR y proponer a Juan la fila para el registro del documento madre.

Prompt único para cualquier IA: [`docs/PROMPT-CONTINUAR-CLAUDE-2026-12-20.md`](PROMPT-CONTINUAR-CLAUDE-2026-12-20.md). En la primera sesión con Food Studio, Juan pega además el prompt de arranque del pack.

## 1. Niveles de evidencia (usarlos siempre)

| Nivel | Significa |
|---|---|
| **Producción verificada** | Probado en vivo con datos y sesión reales. **Hoy: solo M01 con un local de prueba** (Casa Prueba M01): web publicada, pedido de recogida cobrado con Stripe en modo de prueba y bandeja de cocina (21/12) |
| **Código en `main`** | Existe y tiene pruebas, pero está apagado o sin base de datos de Producción |
| **PR o rama** | Fuera del producto hasta que Juan la apruebe |
| **Solo contrato o diseño** | Modelado, sin implementación real |
| **No existe** | Buscado y no encontrado |

Desplegado no es funcionando, y un check en verde no es aceptación.

## 2. Qué leer, en este orden

1. **Este archivo.**
2. [`docs/M01-PRODUCCION.md`](M01-PRODUCCION.md): inventario de producción, riesgos R0–R5, orden de encendido y prueba de humo.
   - [`docs/M01-GUION-ENCENDIDO.md`](M01-GUION-ENCENDIDO.md): el guion paso a paso para Juan (Supabase, Vercel, Stripe en modo de prueba y prueba de humo).
3. `docs/PROMPT-CODEX-2026-12-16.md`: reglas de la plataforma, repos y Supabase.
4. `docs/RELEVO-ACTUAL.md` y `docs/FICHA-05-SERVIDOR.md`: qué hay en `main` y qué guarda el servidor.
5. `docs/FOOD-STUDIO.md`: la guía de producto del 15/12. Se lee como diseño, no como lista de tareas.
6. Según el tema: `docs/ATENCION-247.md`, `docs/CONNECT-COBROS.md`, `docs/DOMINIOS-HOSTING.md` y `docs/ESTADO-MOTORES-Y-PENDIENTES.md`.

## 3. Forma de trabajar

**Bucle por tarea:**
1. Auditar qué hay en `main` y en las PR abiertas. Nada se reimplementa.
2. Implementar reutilizando lo que ya existe.
3. Probar en serie, con red y con recursos locales.
4. Revisar visualmente con Playwright y Chromium (320, 390 y 1280 px).
5. Documentar.
6. Integrar solo con todos los checks en verde, la PR en estado CLEAN **y el OK de Juan**.

**«Hecho»:** es el criterio «hecho cuando…» de la ficha, probado en el entorno que pida (Producción, Preview conectado, sesión real o papel impreso), no solo con el CI en verde.

**Normas:**
- Una rama y una PR por tarea. Push normal: nunca `--force` ni `git stash` a secas.
- Un bloqueo se anota aquí y se pasa a la siguiente tarea independiente **de la misma fase**.
- Prohibido:
  - relanzar Actions a mano;
  - crear funciones de Vercel (ver R3 en M01);
  - tocar secretos;
  - encender producción sin el OK de Juan;
  - generar imágenes o vídeos sin permiso.

## 4. Fases (orden del documento madre) y estado

Sin saltar puertas: una fase empieza cuando la anterior cumple su puerta de salida.

### Fase 1 · Cierre (en curso)

| Ficha | Qué es | Nivel hoy | Siguiente paso | Quién |
|---|---|---|---|---|
| **M01** Producción | Base de datos, variables, Studio en Producción, pagos y prueba de humo | **Encendido el 21/12 para un solo local (Casa Prueba M01) y con Stripe en modo de prueba.** Prueba de humo pasos 1–4 superada: pedido `R0D5BC5A693` cobrado 12,00 € y recogido; un solo aviso de Stripe y una sola entrada en cocina. Corregido por el camino: #267 (permiso de lectura de `service_role`) y #268 (Account Links v2). Después: #269 (Cobros refresca el alta), #271 (la web no hereda la demo LÚMINA), #272 (Studio sin «Preview» y cabecera neutra) y #273 (errores de Stripe en el registro) y #274 (aviso de plantillas), fusionadas. **22/12: paso 6 superado y M01 cerrado también en persistencia** (Juan en la Bandeja: `R0D5BC5A693` sigue recogido, sin duplicados). Registro en `docs/M01-PRODUCCION.md` §7 | Arreglo aparte: metadatos «LÚMINA» en la carta publicada (§7.5). Club (paso 5) cuando se abran altas. Prueba por una persona sin acceso técnico | Claude (código), Juan (cuentas y variables) |
| **M02** Piloto | #256 (con #252), #258 y #257 validadas en Preview conectado y en papel | PR en borrador. 21/12 noche, en Preview conectado con datos ficticios retirados al terminar: **#256** reintento y respuesta perdida sin duplicados, firma alterada 401, retirada sin restaurar datos (CI 7/7); **#258** retirada de cocina con la carta abierta por URL sin recargar (~8,5 s y ~22,5 s; CI 16/16); **#257** migración de permisos aplicada solo al sandbox, 44/44 con sesiones reales, en auditoría de Muse (CI 25/25). Detalle en [`ESTADO-2026-12-21.md`](ESTADO-2026-12-21.md) | #257: auditoría de Muse y OK de Juan. #258: revisión de recetas por cocina, papel A4 y destino de la migración. #256: recuperación programada (cron diario, solo en Producción), entrega real por Zernio y segundo espacio con datos. Decisiones de Juan en la sección 3 del estado | Juan valida, Claude prepara |
| **M16** Legal y cookies | Páginas legales y banner en todo el sitio | Rama `feat/legal-cookies-calc` sin PR, con huecos y BORRADOR; banner solo en las páginas legales | Juan aporta marca, razón social, NIF/CIF, domicilio, correo y dominio, y designa revisor. Después, una PR propia (nunca arrastrada por `feat/reservations-prepaid-pricing`) | Juan, después Claude |
| Ficha 05 · Publicación controlada (#196) | Ensayo aislado y plan de reversión | PR en borrador | Encaja dentro de M01 y M02 | Juan decide |

### Fase 2 · Entrar en el local
M03 QR dinámico · M04 alta desde foto · M05 informe de auditoría. Base existente: el QR estable de #258.

### Fase 3 · Que el cliente vuelva
M06 club · M07 reseñas · M08 mesa que pide ayuda · M09 estados y repetir pedido · M17 reservas sin huecos · M18 perfil.

Va aquí el antiguo **objetivo B (pago completo):**
- franja horaria y entrega en el pago;
- canje de puntos con `rewards_redeem`.

La rama `feat/reservations-prepaid-pricing` es material de partida de M17, nunca una fusión automática.

### Fase 4 · Vender
M10 comparativa y oferta · M11 captación · M12 Atención 24/7 acotada (incluye el antiguo **objetivo C**, Atención 24/7 en español) · M19 canales · M20 panel de valor · M21 dominio, hosting y marketing (#255 es material de partida).

Precios: **29/49/79 €/mes, sin comisiones ni alta: decisión PROVISIONAL de Juan del 21/12** (sustituye a la estimación 19/39/69, nunca aprobada). No es una oferta y no se publica en Producción; IVA, permanencia y reparto de módulos, pendientes. Piedras C01–C03 esculpidas en [`PIEDRAS-C01-C03.md`](PIEDRAS-C01-C03.md).

### Fase 5 · Escaparate
M13 configurador · M14 foto a vídeo (incluye el antiguo **objetivo E**, comparador de FS18) · M15 NFC.

También van aquí:
- el antiguo **objetivo D** (Mis fotos v2);
- el antiguo **objetivo H** (revisión visual de presets y motores), salvo fallos que bloqueen la fase 1.

### Food Studio FS01–FS19 (nivel real)
Las 19 fichas están en **código en `main`**, con pruebas. Ninguna está en producción verificada.
- Las de servidor (FS08–FS17) están aplicadas **solo en el sandbox**.
- FS19 es solo un contrato, sin IA.

Lo que falta de cada una lo recogen las fichas M de arriba. No se reimplementa.

## 5. Bandeja de PR (21/12)

| PR | Estado | Nota |
|---|---|---|
| #269, #270, #271, #272, #273, #274 | **Fusionadas el 21/12** | Cobros refresca el alta, registro del encendido, la web sin datos de la demo, Studio sin «Preview» con cabecera neutra, errores de Stripe en el registro y aviso de plantillas LÚMINA/MAREA |
| #266, #267, #268 | **Fusionadas el 21/12** | R5 (un solo local), permiso de lectura de `service_role` y Account Links v2 |
| #261, #262, #263, #264, #265 | **Fusionadas el 20/12** | OK de Juan: M01 inventario, R0, R1, R2 y guion de encendido (#265, tras la auditoría de Muse), una a una con checks en verde |
| #172, #173, #245, #246, #247, #248 | **Fusionadas el 20/12** | Aprobadas por Juan: prueba y arreglo de Chromatic, carta en lectura (fichas 07, 10, 13, 16, 17 y 18) |
| #277, #278, #279 | **Fusionadas el 21/12** | Estado de la tarde y noche, prueba intermitente de plantillas (MAREA) y validación de #256/#258 |
| #257, #258 | Borrador | 21/12 noche: #257 en auditoría de Muse, migración de permisos aplicada solo al sandbox (44/44 con sesiones reales) y fallo intermitente de la ficha corregido en el motor (CI 25/25 en `2f680e2`); #258 probada en la Preview redesplegada: la retirada llega a la carta abierta sin recargar (CI 16/16 en `d485228`). Siguen en borrador hasta validar M02 (ver [`ESTADO-2026-12-21.md`](ESTADO-2026-12-21.md)) |
| #256 (contiene #252) | Borrador | M02. Prueba A, reintento y respuesta perdida pasados el 21/12 en Preview conectado; `main` fusionado otra vez (`8d4acc5`, CI 7/7, limpia). Variables `ATTENTION_*` y `RESTAURANT_CONNECT_*` ya en Preview |
| #255 | Abierta | M01/M21. La revisión automática la rechazó por riesgo: necesita la decisión de Juan |
| #196, #198 | Borrador | Ficha 05 (decide Juan) y portada The Table (revisión visual de Juan) |
| #188, #199 | **Cerradas el 20/12** | Ficha 61 aplazada (la rama se conserva). Guía de Food Studio ya en `main` |

## 6. Pendiente de Juan (ninguna IA lo hace)

- **M01:** encendido el 21/12 (fases A–G y humo 1–4) y arreglos #269–#274. Falta: repetir la prueba el 22/12; Club al abrir altas; prueba por una persona sin acceso técnico; decidir cuándo pasar a clave real de Stripe; decidir si el aviso de plantillas debe pasar a bloqueo.
- **M02:** papel e impresora para la A4; revisión de recetas y avisos por cocina; si la migración de cocina pasa a `supabase/migrations/`; cómo lanzar la recuperación programada de Atención (hoy el cron es diario y solo en Producción); decidir qué hacer con las 15 fichas incompletas.
- **M16:** datos legales del titular y quién revisa los textos.
- **Vercel:** plan **decidido el 20/12 (Pro)**; queda el presupuesto y las alertas, y rotar el «bypass».
- **Supabase:** protección de contraseñas filtradas y revisar la app externa autorizada el 17/12.
- **Repo:** volver a hacerlo privado (hoy es público).
- **Otros:** licencia comercial de la previsión del tiempo (Open-Meteo o MET Norway); WhatsApp de empresa, Instagram profesional y clave del AI Gateway (M12).

## 7. Bucle del 22/12/2026, tarde (ensayo de lo dormido y piedras)

Nada fusionado, nada en Producción, sin cobros, ni datos reales, ni envíos. Todo lo encendido se apagó y se retiró al terminar.

**#298 y #299:** limpias y con los checks en verde (4/4 y 11/11). **No se fusionan:** faltan la auditoría de Muse y el OK de Juan (decisión de Juan).

**Ensayo de lo dormido en Preview + sandbox** (detalle en `docs/ENSAYO-DORMIDAS-22-12.md`):
- **Lado público: 23/23** en la Preview `900407e`.
  - QR por mesa (M03) y llamada al camarero (M08), sin duplicar.
  - Lista de espera (C05): mismo ticket al repetir.
  - Hoja de visita.
  - Reservas de ensayo.
  - Prepago, a 390 y 1280 px.
- **Lado del dueño, en Postgres del sandbox con la identidad del dueño:**
  - M08: pasa a «en camino» y no deja volver atrás.
  - C05: la oferta de mesa con su plazo, que el cliente vio («Mesa 4 · 4:31»).
  - M17: la regla de 90 minutos rechaza la doble reserva (primera vez probada) y guarda el historial.
  - Otro usuario no ve nada.
  - M06, M18 y M20 se ejecutan, y anon no puede.
- **Un defecto real:** la página de espera mostraba «null». Arreglado en **#300** (borrador; la prueba falla sin el arreglo).
- **Limpieza:**
  - sandbox otra vez en 3 proyectos y 1 publicación, sin tablas ni funciones de ensayo;
  - las 7 variables de la rama, a «0» con la nota «borrar».

**Piedras** (detalle en `docs/PIEDRAS-PENDIENTES-22-12.md`):
- **M13 configurador:** **#301** (borrador), con modelo, página dormida (`CONFIGURADOR_TEST`) y 9/9 + 4/4 en local.
- **M04 alta desde foto:** **#302** (borrador).
  - Modelo del borrador de carta: 6/6 en local.
  - **Pantalla de revisión en el Studio** (panel Pedido, `?tienda=ensayo`): 8/8 e2e en el Studio real, en local.
  - Los platos entran ocultos y en borrador FS02.
  - Aún no lee fotos.
- **M07:** casi entero en `main`. **Contradicción con la ficha:** mandar a Google solo las buenas es filtrar reseñas y Google lo prohíbe. Se mantiene «lo mismo para todos».
- **M10, M11, M12, M14, M19, C09/M21:** auditoría y diseño, sin código. M11 y M19 están bloqueadas por sus propias condiciones.
- **M16:** la rama `feat/legal-cookies-calc` está preparada, con 9 datos del titular por rellenar. No se publica.

**Decisión de Juan (nueva):**
1. Fusionar #298, #299, #300, #301 y #302, tras Muse.
2. M04: lector de texto, `tesseract.js` o un servicio.
3. M07: corregir la ficha.
4. M10: oferta piloto y si el precio deja de ser provisional.
5. M11: base legal de la prospección y Krabat.
6. M12: cuentas de empresa y clave.
7. M14: herramienta y permiso para generar.
8. M19: cuándo se construye la reserva pública.
9. C09/M21: proveedor de dominios.
10. M16: datos del titular.
11. Borrar las 7 variables de ensayo en Vercel.
