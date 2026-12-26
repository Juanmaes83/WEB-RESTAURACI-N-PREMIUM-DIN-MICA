# Heroes WOW · Portal QR, Levitating Banquet y Pizza Cyclone

Encargo: OK de Juan 24/12/2026 18:03 («priorizar hero WOW Portal QR, Levitating Banquet y Pizza Cyclone, Preview dormidos, OK visual antes de fusionar») y 23:07 («construir … Preview dormidos»).

**Estado:** fusionada en `main` el 25/12 (#324, `fb43899`) tras la auditoría de Muse (25/12 14:20) y el OK visual de Juan (25/12 14:22). Sigue **dormida**: en Producción la página se sirve pero solo muestra el aviso de «no disponible». No toca la portada, el Studio, los cobros ni los datos.

## Dónde se ve

- Página de ensayo `heroes-wow.html`, con `noindex`. Muestra las tres escenas una detrás de otra, con un menú para saltar entre ellas.
- `?hero=portal|banquete|ciclon` enseña una sola escena. `?nombre=…` cambia el nombre del local que sale en el cierre (máximo 40 caracteres).

## Interruptor

- La página pregunta a `/api/quotes` por `action:'heroes-status'`. Esa acción vive en la función que ya existía, `server/commerce-http.mjs`: no hay función nueva.
- Solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción: `heroesEnabled = HEROES_WOW_TEST==='1' && VERCEL_ENV!=='production'`.
- Encendido solo en la Preview de la rama `hero/wow-portal-banquet-cyclone`: variable de Vercel `HEROES_WOW_TEST=1`, de tipo Preview y limitada a esa rama, creada el 24/12 y **borrada el 25/12** al fusionar #324. Ahora no está encendida en ningún entorno; para volver a verla hay que crear de nuevo la variable para una rama de Preview. Producción nunca la ha tenido.
- Si la respuesta es `enabled:false`, un error o algo dudoso, la página se queda apagada: «Ensayo interno: no disponible en este entorno».

## Las tres escenas

Las tres comparten el mismo esquema:
- una sección sticky de 360–380 vh que avanza con el **scroll nativo**;
- un único progreso `p ∈ [0,1]` y un reloj suave `t`;
- el reloj solo corre con la sección a la vista, la pestaña activa y sin movimiento reducido;
- tres textos por escena, el último con dos llamadas a la acción.

| Escena | Qué pasa al bajar |
|---|---|
| **Portal QR** | Un QR dorado y real (codifica `/?carta=lectura` del propio dominio) se ensambla. Al bajar, sus módulos se separan en profundidad y la cámara los atraviesa: detrás aparece la fachada y la cámara entra por la puerta. Un destello cálido da paso a la sala. Los tres «ojos» del QR viajan a las esquinas y quedan como marco. |
| **Levitating Banquet** | La mesa está puesta, con mantel y velas. Los platos se elevan con un arco y su sombra se encoge y difumina. Después giran en una constelación elíptica y vuelven a posarse, **cada uno en otro sitio**: servidos. Al final las velas suben de intensidad. |
| **Pizza Cyclone** | Ocho porciones de ocho sabores forman una pizza entera sobre la brasa. Al bajar se separan y forman un ciclón en hélice, con estela, harina, albahaca, tomate y queso. El nombre del sabor que pasa por delante aparece escrito. Al final la pizza se cierra con un golpe de harina. |

- **Móvil:** el Banquet usa cinco platos y el ciclón se mantiene dentro de la pantalla.
- **Movimiento reducido:** se pinta la composición final, quieta, con su llamada a la acción.

## Medios (todos ya estaban en el repo, con procedencia)

No se ha generado ni comprado nada nuevo para estos heroes.

- **Fachada y sala:** `assets/immersive-visit/fachada.webp` y `sala.webp`. Son demo generada, registrada en `assets/immersive-visit/PROVENANCE.json`.
- **Platos y vino:** recortes de `assets/biblioteca/`:
  - `carnes/chuleton-brasa`, `tapas/pulpo-gallega`, `ensaladas/burrata-tomate`, `pescados/lubina-brasa`;
  - `internacional/risotto-setas`, `postres/pavlova`;
  - `bebidas-vinos/copa-tinto`, `bodega/botella-tinto`.

  Son demo generada; cada carpeta lleva su `PROVENANCE.md`.
- **Porciones:** `assets/pizza-motion/runtime/slices/*.webp`. Son las del motor de pizza (Class 11/12). El vértice y el largo de cada porción se midieron en su canal alfa y van en `heroes-wow.html`.
- **QR:** lo dibuja `vendor/qrcode-generator.js` (MIT, Kazuhiko Arase), que ya usaba M03.
- **Harina, albahaca, tomate, queso y brasas:** formas dibujadas en canvas, sin fotos.

## Pruebas

`node tests/heroes-wow-e2e.mjs`: 10 comprobaciones. El workflow `heroes-wow.yml` las ejecuta y sube las capturas como artefacto.

1. El interruptor solo se enciende con `HEROES_WOW_TEST=1` fuera de Producción.
2. Con `enabled:false` y con error del servidor, la página queda apagada.
3. **Portal:** cada etapa tiene contraste, el final es más luminoso que el inicio y la llamada a la acción aparece solo al final.
4. **Banquet:** los platos suben al menos 120 px, vuelven a la mesa y cambian de sitio.
5. **Ciclón:** cada etapa tiene contraste, hay un sabor al frente durante el ciclón y ninguno al cerrar.
6. **Scroll real:** el progreso sigue a la página, la sección queda fija y la escena fuera de pantalla no se repinta.
7. No hay errores de consola.
8. **Móvil (390 px):** sin desbordes, con cinco platos y los textos dentro de pantalla.
9. **Movimiento reducido:** composición final con su llamada a la acción.

Las capturas deterministas por progreso salen en `tests/screenshots/heroes-wow/`, con `paintAt(p,t)`.

## Pendiente (no hecho a propósito)

- **OK visual de Juan:** dado el 25/12 14:22 y fusionada. Todavía no se ha llevado al Studio (`modules.*`) ni a la portada, ni hay presets por vertical: eso necesita un encargo nuevo.
- **Siguientes de la lista de Muse:** Burger Big Bang, Fire Cathedral y Ocean in the Room.
