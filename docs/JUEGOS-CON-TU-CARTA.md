# Juegos con tu carta (C35)

**Qué es.** El cliente juega un minuto y acaba en un plato de verdad del local. Las piezas las ha hecho Codex (`labs/`, PR #457 a #471). Aquí se conectan a la carta, al QR de la mesa y al Studio.

**Dormido** con `EXPERIENCIAS_TEST` (`experiencias` en la lista de un local). Apagado, el Studio, la mesa y la web son los de siempre y no se descarga nada. Además, cada local nace sin ningún juego encendido.

## Los juegos

| Juego | Pieza | Qué necesita |
|---|---|---|
| El chef te lee la mente | EX01 | 8 platos |
| El oráculo | EX02 | 4 platos |
| El número imposible | EX03 | 1 plato elegido por el local |
| El cuadrado mágico | EX04 | Nada. **No lleva a un plato** |
| Tu plato ideal | EX05 | Decir cómo son 6 platos |
| El ingrediente secreto | EX07 | Un plato, su ingrediente y la confirmación de la cocina |
| Tu menú sorpresa | EX02 | 3 categorías |
| Tu número es tu menú | EX03 | 3 categorías |
| Diez menús en un cuadrado | EX04 | 4 categorías con 4 platos cada una |
| La portada de tu noche | EX13 | El nombre del local. **No usa la carta** |

**Todos con la marca de la casa.** Los juegos llevan el nombre, los colores, la letra y el papel **publicados** del local (`experiencias-marca.mjs`). Las escenas de los juegos son siempre de noche; la lista va en el tono del local. Las piezas de `labs/` no se tocan: es una hoja encima. Una prueba mide que todo el texto se lee a 4,5:1 con cinco marcas, tres de ellas difíciles a propósito.

**La portada de tu noche.** El cliente pone una foto de su mesa y se lleva la portada de la revista del local. Usa el nombre, los colores, la letra, el tono y el logotipo **publicados**. La foto no sale de su móvil: ni se sube ni se guarda. Sin nombre, el servidor no la ofrece y el Studio dice «Falta el nombre de tu local», con un botón para ponerlo. Al terminar va a la carta, o vuelve a su mesa.

## Cómo se usa

- **El dueño:** Studio, «Mi carta», «Juegos con tu carta». Enciende, y la pantalla le dice qué falta. Cuenta cuando publica la web.
- **El cliente:** desde «Servicios» de la web o desde el QR de su mesa (`experiencias.html`). Al terminar elige «Ver en la carta» y se abre la ficha de ese plato. Con la tienda abierta sale también «Pedirlo ahora», que lleva a la tienda. **No añade el plato al pedido por él.**
- **Ensayo:** `experiencias.html?ensayo=1`, con una carta inventada.

## Reglas

- Los platos, los precios y los agotados salen de la carta **publicada**, con las mismas cuentas del Pedido (`class32-order-model.js`).
- Un plato agotado, oculto, sin nombre o repetido no entra. El Studio dice cuál y por qué.
- Con tamaños se enseña del más barato al más caro. Sin un precio claro no se enseña ninguno.
- Alérgenos: tal como los escribe el local. Si no hay nada, «pregunta al equipo». Nunca se dice «ninguno».
- Antes de salir hacia un plato se pregunta otra vez al servidor. Si se ha agotado mientras jugaba, se dice.
- No guarda datos del cliente, no pide y no cobra.

## Dónde está

`commerce/experiencias.mjs` (cuentas), `server/experiencias.mjs` (carta publicada), `experiencias.html/.mjs/.css` (cliente), `studio-experiencias.mjs` (dueño). La configuración vive en `modules.experiencias`. Sin tablas nuevas y sin funciones nuevas de Vercel. Contrato de las piezas: [`EXPERIENCIAS-EX01-EX12.md`](EXPERIENCIAS-EX01-EX12.md).

En las piezas de Codex se ha tocado una sola cosa: en EX11, la imagen de la dedicatoria cortaba palabras por la mitad y ahora corta entre palabras.

## Pruebas

`tests/experiencias.mjs` y `tests/experiencias-e2e.mjs`, más las de cada pieza. En GitHub, con Chromium y con el motor de Safari. **Sin probar:** un móvil de verdad y un lector de pantalla.

## Segunda parte (sin conectar)

EX06 cartas y premios (con los juegos del club), EX08 muro de fotos (con las aprobadas), EX09 paisajes sonoros (falta aclarar el origen de la música y qué hacer con el tocadiscos propio), EX10 recuerdos sonoros, EX11 dedicatorias (con el libro de la celebración) y EX12 campañas y eventos (con las invitaciones).
