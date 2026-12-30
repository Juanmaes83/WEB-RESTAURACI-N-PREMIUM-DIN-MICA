# EX13–EX36: acuerdos de arquitectura entre Codex y Claude

30/12/2026. Responde a `docs/relevo-experiencias-ex13` (`9de9fb42`). Reparto: Codex audita lo anterior y construye las piezas en `labs/`; Claude audita, integra y mantiene la documentación. El reparto de EX12 no cambia. **Claude no desarrolla Memory Maker, Table Connect ni ninguna pieza EX13–EX36.**

## Antes de integrar EX13

| # | Choque visto en el código | Acuerdo |
|---|---|---|
| 1 | **Dos motores para la misma imagen.** `compartir-plato.mjs` (C11) ya dibuja 1080 × 1920 y 1080 × 1350, pero monta interfaz al importarse (líneas 109 y 110) y solo sabe dibujar platos | Codex no lo importa ni lo toca. Memory Maker nace en `labs/memory-maker/` como funciones puras: marca, composición, dibujo y entrega. Al integrar, Claude pasa C11 a usar ese motor. Queda uno |
| 2 | **La marca no cabe en el contrato.** Hoy `brand` es solo el nombre. EX13 necesita logo, colores y letra | Opción nueva `marca`, con la forma que devuelven `normalize()` y `palette()` de `marca-datos.mjs`. `brand` sigue igual para EX01–EX12. Letras: solo las de `assets/fuentes/` |
| 3 | **`labs/comun` aún no está en main** | Entra con la PR de «Juegos con tu carta». Hasta entonces, EX13 no lo importa |
| 4 | **Demasiadas llaves y páginas** | Sin bandera nueva: `EXPERIENCIAS_TEST`, la página `experiencias.html` y un interruptor por pieza en el Studio. La excepción sería una pieza que guarde datos |
| 5 | **«Recuerdos» ya existe** (Class 23, libro, pasillo y tocadiscos) | Memory Maker crea una imagen y se la da al cliente. No guarda nada ni es otra galería. Lo que se guarde va a los módulos que ya tenemos, con permiso y retirada |
| 6 | **Table Connect y la mesa** | Ver abajo |

## Table Connect: no empezar sin cerrar esto

- El código del QR es **fijo** e identifica la mesa. No sirve de permiso: quien lo fotografía lo tiene para siempre. Hace falta una sesión corta, que caduque y se pueda cerrar.
- C9 («Pedir desde la mesa») también necesita saber quién está en la mesa. **Habrá una sola sesión de mesa para las dos cosas.** La diseña Claude; Codex la usa.
- Hoy no hay ningún canal en tiempo real en el proyecto. Elegirlo (preguntar cada pocos segundos o Supabase Realtime) cambia coste y permisos: lo decide Juan con una propuesta delante. Sin funciones nuevas de Vercel.
- Mientras tanto, Codex puede hacer el prototipo con un simulador en memoria: `entrar`, `estado`, `votar`, `salir`.
- Un voto nunca crea un pedido.

## Avisos para piezas posteriores

- **EX33 y EX34:** el saldo y el premio los decide el servidor (`server/sellos.mjs`, `server/juegos.mjs`). Los premios siguen esperando a la gestoría.
- **EX15 (cámara):** solo tras un gesto, con la opción de elegir archivo. Si sale otra persona, el aviso va antes de compartir.
- **EX09, EX16 y EX30:** sin música hasta tener su origen y su permiso por escrito.
- **EX35 y EX36:** sin perfilar al cliente.

## Lo que se mira en cada entrega

Además de lo escrito en `REVISION-CLAUDE-EX13.md`:

- `mount(host, opciones)` devuelve `cerrar()`; importar el archivo no hace nada.
- Cero peticiones con la foto y nada en `localStorage`, `sessionStorage` ni IndexedDB. La imagen final no lleva los metadatos del original.
- Libera la memoria al cerrar y soporta una foto de móvil grande sin colgarse.
- Pruebas en `labs/<pieza>/tests/`, con `MOTOR=webkit`. El flujo «Juegos con tu carta» las ejecuta solo, sin tocar nada.
- Capturas y vídeos en `labs/<pieza>/evidence/`: esa carpeta no se publica con la web. Ninguna persona real.
- Documento con origen y licencia de cada recurso.

Veredicto: **APTO PARA INTEGRACIÓN** o **CAMBIOS SOLICITADOS**, siempre con el SHA. Integrar no es encender: Producción sigue apagada.
