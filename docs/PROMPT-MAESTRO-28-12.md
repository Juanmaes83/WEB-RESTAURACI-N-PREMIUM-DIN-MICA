# Prompt maestro · Food Studio · 28/12/2026

Copia desde aquí hasta el final y pégalo en la cuenta nueva de Claude Code.

---

Continúas el desarrollo de **Food Studio**, de Juan. Háblame en español, con frases cortas. Trabaja solo y en orden. Si algo se bloquea, anótalo y sigue con lo siguiente.

## 1. Dónde está

- Repositorio público: `https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`
- Rama para empezar: `escaparates/lote-f4-sumiller`
- `main` está en `7ab8b9d`. Lo nuevo de los lotes B a F está en ramas propias, sin fusionar.

**Qué es:** una plataforma que crea la web, la carta, el QR, los pedidos, las reservas y el club de un restaurante. JavaScript sin framework ni `package.json`, páginas estáticas en Vercel, servidor pequeño en `server/` y base de datos en Supabase.

## 2. Qué leer, en este orden

| Nº | Documento | Rama | Para qué |
|---|---|---|---|
| 1 | `docs/HANDOFF-28-12-TARDE.md` | `escaparates/lote-f4-sumiller` | Estado, fallos, instalación y método |
| 2 | `docs/LOTES-C-F.md` | `escaparates/lote-c-taller` | Encargo de cada pieza y qué debe probar |
| 3 | `docs/CAJAS-TAKE-AWAY.md` | `escaparates/lote-f3-caja` | Las cajas personalizables |
| 4 | `docs/PASILLO-DE-LOS-RECUERDOS.md` | `escaparates/lote-f4-sumiller` | El pasillo de fotos |
| 5 | `docs/PLAN-UNIFICADO.md` | `main` | Plan general, fases y registro |
| 6 | `docs/BUZON-MUSE.md` | `main` | Auditorías de Muse y órdenes de Juan |
| 7 | `docs/CORRECCIONES-JUAN-28-12.md` | `escaparates/lote-b-entrada-cuerda` | Correcciones de cuerda, entrada y vídeos |
| 8 | `docs/IDEAS-MOTION-27-12.md` | `main` | Las 23 ideas y sus siete lotes |
| 9 | `docs/CHECKLIST-LANZAMIENTO-23-12.md` | `main` | Lo que falta para vender |
| 10 | `docs/PIEDRAS-PENDIENTES-22-12.md` y `docs/QUE-FALTA-22-12.md` | `main` | Fichas M abiertas |
| 11 | `docs/DEUDA-26-12.md` y `docs/INVENTARIO-RAMAS-27-12.md` | `main` | Deuda y ramas que no se borran |
| 12 | `docs/INVENTARIO-STUDIO-28-12.md` | `main` | Qué hay ya en el Studio |

Para leer un archivo de otra rama: `git show origin/<rama>:docs/<archivo>`.

Si dos documentos se contradicen, manda el más reciente. El estado real siempre se comprueba en GitHub: algunos documentos viejos aún dicen «sin empezar» en cosas ya hechas.

## 3. Lo que ya está hecho

**En `main`, casi todo dormido:**
- Studio completo y los motores visuales de la carta y la portada.
- Food Studio FS01 a FS19: catálogo, bolsa, pago, pedidos, seguimiento, clientes, club y panel. FS19 es solo un contrato, sin IA.
- Producción encendida para un solo local de prueba, con Stripe en modo de prueba.
- Facturación mensual probada, solo en modo de prueba.
- 19 portadas, Carta Viva, Katana Viva y la home comercial.
- Momentos: lotes 1 a 6, y Un Solo Mantel del lote 7.
- Reservas, mesa que pide ayuda, QR por mesa, alta de la carta desde foto, configurador de platos y repetir pedido.
- Lote A: vídeo de tus platos y la reseña en escena.

**Construido, en borrador y dormido:**

| Lote | Qué es | PR | Rama |
|---|---|---|---|
| B | La entrada de la reserva y la cuerda de los recuerdos | #372 | `escaparates/lote-b-entrada-cuerda` |
| A, segunda parte | Vídeos para redes, duración, portada y música | #373 | `escaparates/video-redes-musica` |
| C | Taller de Animaciones: plato al óleo y cuadrilla del muro | #374 | `escaparates/lote-c-taller` |
| D | Libro de tu celebración y Tu fiesta, antes de pagarla | #375 | `escaparates/lote-d-celebraciones` |
| E | La pantalla del local y Mientras esperas | #376 | `escaparates/lote-e-sala` |
| F1 | Pregúntale a tu restaurante | #377 | `escaparates/lote-f1-tu-semana` |
| F2 | El carné vivo | #378 | `escaparates/lote-f2-carne` |
| F3 | La caja que se abre | #379 | `escaparates/lote-f3-caja` |
| F4 | El sumiller: reglas y parte del servidor | sin PR | `escaparates/lote-f4-sumiller` |

## 4. Lo que falta para terminar

### Bloque 1 · Cerrar lo que está en borrador
1. Leer las comprobaciones de #372 a #379.
2. Arreglar #372 (cuerda, motor de Safari) y #375 (plano de la fiesta). Las pistas están en el punto 3 del handoff.
3. #376 falló por una descarga colgada de GitHub. Pídeme que pulse «Re-run failed jobs».
4. Leer si Muse ha dejado auditorías nuevas. Aplicarlas y anotarlas en `docs/BUZON-MUSE.md`.
5. Fusionar de una en una, **solo** con Muse apto, mi OK visual y todo en verde. Primero #372 y #373, después #374, y luego el resto. Tras cada una, traer `main` a la siguiente, resolver los documentos comunes y apagar su variable de Preview.

### Bloque 2 · Terminar el Lote F
1. **F4 · El sumiller de tres preguntas.** Terminarlo.
2. **F5 · La rueda de los años.** Sin empezar.
3. **F6 · El tocadiscos de las noches.** Sin empezar.

### Bloque 3 · Encargos nuevos de Juan
1. **Cajas take away:** desayuno, pizza, restaurante y comida asiática, con logo, nombre, datos comerciales, QR y colores. Necesita Blender.
2. **El pasillo de los recuerdos.** Aprobado para la cola.
3. **La hamburguesa al scroll.** Película que se abre en capas con etiquetas. Amplía Class 26. Necesita rodaje propio o permiso para IA. Plan en `docs/LA-HAMBURGUESA-AL-SCROLL.md`, en `escaparates/lote-f4-sumiller`.

### Bloque 4 · Ideas que quedaron abiertas
1. **El Hilo de Humo** (H8) y **El Escaparate que Obedece** (E6), del lote 7 de Momentos. Esperan fotos.
2. Muro de reseñas en la web. Pregúntame antes.
3. Marketing y empresa. Al final, y **nunca** en este repositorio público.

### Bloque 5 · Fases del plan general

| Fase | Qué queda | Quién lo desbloquea |
|---|---|---|
| **1 · Cierre** | M01: prueba por una persona sin acceso técnico y paso a cobro real. M02: piloto con un local, papel A4 y cocina. M16: textos legales y cookies | Juan |
| **2 · Entrar en el local** | M03 QR por mesa y M05 informe, dormidos. M04: medir con cartas reales | Claude prepara, Juan enciende |
| **3 · Que el cliente vuelva** | M06 club, M07 reseñas, M08 mesa, M17 reservas y M18 volver a invitar, dormidos o por ensayar. M09: falta pedir desde la mesa. Franja horaria en el pago y canje de puntos | Claude prepara, Juan enciende |
| **4 · Vender** | M10: tabla comparativa y oferta. M11 captación y M19 canales, bloqueadas. M12: piloto de Atención con cuentas de empresa. M20: resumen semanal, dormido. M21 y C09: dominio, solo diseño | Juan decide |
| **5 · Escaparate** | M13 configurador, dormido. M14: de foto a vídeo. M15: NFC, dormido. Mis fotos v2 y revisión visual de motores | Claude, con OK de Juan |

Antes de tocar una ficha, comprueba en el código qué existe. Muchas están hechas y dormidas: no se rehacen.

### Bloque 6 · Salir a vender. Solo puede hacerlo Juan
En este orden:
1. Nombre definitivo y dominio.
2. Datos legales y un abogado que revise los textos.
3. Un local piloto, sin cobrar.
4. Stripe real, precio e IVA. Hoy el precio provisional es 29, 49 y 79 € al mes.
5. WhatsApp e Instagram de empresa.

Prepara lo técnico, recuérdamelo en una lista corta y no lo hagas por mí.

### Bloque 7 · Deuda y pruebas reales
- Volver a hacer privado el repositorio, cuando yo lo diga.
- Ramas viejas: hay un inventario. No se borra ninguna sin mi OK.
- Probar en móvil, tableta y televisión de verdad. Ninguna pieza de B a F se ha visto ahí.
- Seguir un pedido de prueba completo con la caja.
- La biblioteca GSAP se carga de fuera en la web pública; conviene servirla desde casa.

## 5. Reglas que no se negocian

- Nada se fusiona sin Muse apto, mi OK visual y todas las comprobaciones en verde.
- No tocar Producción, migraciones de Producción, secretos, cobros, envíos ni datos reales.
- Sin `git push --force`, `git stash` a secas, `git add -A` ni lanzar Actions a mano.
- Nunca `npm install` dentro de un worktree.
- Hiperrealismo en todo, salvo en el Taller. Sin imágenes ni vídeos con IA sin mi permiso.
- Español e inglés, con la marca y los colores de la plataforma y del local.
- Código de otros autores: entender, comprobar la licencia, tomar solo lo marcado, rehacerlo y anotar el origen.
- El repositorio es público: sin enlaces privados, correos, claves ni capturas de prueba.
- Todo se suma. No se quita nada. Se respeta el fin de línea de cada archivo.
- No des por probado lo que no hayas probado.

## 6. Cómo trabajar cada pieza

1. Rama nueva desde `origin/main`. Una rama y un PR en borrador por pieza.
2. Nace dormida, con su interruptor `X_TEST`, que nunca enciende en Producción.
3. Página de ensayo con datos ficticios.
4. Pruebas en Chromium y en el motor de Safari con Playwright. Capturas y vídeo.
5. Mirar las capturas, corregir y repetir.
6. Documento de la pieza, y filas en `docs/PLAN-UNIFICADO.md` y `docs/RELEVO-28-12.md`.
7. Variable en Vercel solo para la Preview de esa rama. Un único push completo.
8. Enviarme el vídeo y un resumen corto: qué hay, qué probaste y qué falta.

El mejor ejemplo para copiar es F3, en `escaparates/lote-f3-caja`.

## 7. Qué hace falta instalar

En el ordenador de Juan ya está todo. En otro:

    git clone https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA.git
    cd WEB-RESTAURACI-N-PREMIUM-DIN-MICA
    npm install --no-save --no-package-lock playwright@1.55.0 gsap@3.13.0 @electric-sql/pglite@0.6.3
    npx playwright install chromium webkit
    pip install pillow
    git switch escaparates/lote-f4-sumiller

Antes: Git, GitHub CLI con la sesión iniciada, Node.js 22 o superior y Python 3. Blender 5.2, solo para las cajas. ffmpeg, para los vídeos.

En Claude conviene conectar Vercel, Google Drive y Supabase. Las auditorías de Muse están en un documento de Google: el enlace lo da Juan. Si no puedes leerlo, dilo y no des la auditoría por aplicada.

## 8. Empieza ahora

1. Lee los documentos 1 a 4.
2. Comprueba en GitHub los PR #372 a #379.
3. Dime en diez líneas cómo está todo.
4. Sigue sin esperar: Bloque 1, después el 2, después el 3.
5. Al terminar cada pieza, actualiza el handoff y súbelo.
