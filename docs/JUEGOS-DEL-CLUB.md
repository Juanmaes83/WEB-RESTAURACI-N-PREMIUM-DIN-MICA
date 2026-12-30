# Juegos del club: ruleta, rasca y gana, carta del premio y sorteo (C6)

29/12/2026. **Dormidos**: necesitan `JUEGOS_TEST` y no se encienden en Producción. **No se encienden en ningún local sin que lo vea la gestoría.** Dormidos, «Mi cuenta» y el panel de clientes hacen una sola pregunta al servidor («¿están encendidos?») y no descargan nada más.

No es lo mismo que «Juegos para la espera» (los del QR de la mesa): aquellos no dan premios.

## Qué hacen

- **El cliente**, en «Mi cuenta», gira una ruleta, rasca una tarjeta, da la vuelta a una carta o recibe una papeleta. Antes de jugar ve los premios, la probabilidad de cada uno, cuántos quedan y las bases. Marca que tiene 18 años o más y que acepta las bases.
- Si gana, el premio queda en «Tus premios» con su fecha límite. Pulsa «Enseñar mi código» y sale un QR, el mismo de la tarjeta de sellos.
- **El local**, en Clientes, puntos y sellos (ordenador o móvil), lee ese código, ve los premios y los entrega con confirmación. También ve cuánta gente ha jugado, qué ha salido y cuánto valen los premios entregados.
- **Los ajustes** están en el Studio del ordenador: qué juego, quién puede jugar, fechas, hasta 6 premios y las bases, con un borrador que se rellena solo. Se ven al publicar la web.

## Las reglas

- Jugar es gratis.
- Ruleta, rasca y carta: una jugada por cada día de visita o pedido, o una al día para cualquiera del club. Lo elige el local.
- Sorteo: una papeleta por persona. El local sortea cuando acaba el plazo, una sola vez.
- **Con la primera jugada, las reglas quedan cerradas.** Lo que el local cambie después vale para un juego nuevo. Apagarlo sí se puede; los premios ganados se siguen viendo y entregando.
- Si un premio se agota, deja de salir y desaparece de la ruleta. Su hueco pasa a «sin premio»: no sube la probabilidad de los demás.
- El premio se recoge en el plazo que ponga el local, de 7 a 180 días.

## Por qué es limpio

- El azar lo pone el servidor y se guarda en la base **antes** de contestar. El navegador recibe el resultado y lo dibuja. Recargar, repetir la llamada o jugar desde dos móviles da la misma jugada.
- En la ruleta, lo que ocupa cada premio **es** su probabilidad. Hay una prueba que lo mide. No hay «casi te toca» puesto a propósito: la aguja para en cualquier punto de su porción.
- En el sorteo, la base guarda un número secreto y enseña su huella desde la primera papeleta. Al sortear se enseña el número, y cualquiera puede repetir la cuenta con el botón «Repetir la cuenta aquí».
- Sortear y ver el resumen: solo dueño y encargado. Leer y entregar: los mismos que ponen sellos.
- Las papeletas no llevan nombre. El local no ve quién ha jugado, solo a quien viene a recoger.

## Para la gestoría

Esto no es un consejo legal. Es lo que hemos leído, para que ella lo confirme.

- La [Ley 13/2011](https://www.boe.es/buscar/act.php?id=BOE-A-2011-9280), artículo 2.2.c, deja fuera de la ley del juego las «combinaciones aleatorias con fines publicitarios o promocionales», **salvo en los impuestos** (Título VII). El artículo 3.i exige que participar no cueste más que consumir el producto o servicio.
- Hay una tasa sobre el valor de los premios. En la ley estatal es el 10 %. Para un local de una sola comunidad puede tocar la norma de su comunidad.
- Preguntas: ¿qué tasa toca y cuándo se paga?, ¿hay que comunicarlo antes?, ¿hacen falta bases ante notario?, ¿hay retención en premios grandes?, ¿vale el borrador de bases?
- No se han podido leer las preguntas frecuentes de Ordenación del Juego ni el decreto antiguo de rifas.

## Archivos

`commerce/juegos.mjs` (reglas) · `server/juegos.mjs` (servidor) · `supabase/candidates/club_games.sql` (tablas, sin aplicar en ningún sitio) · `juegos.mjs` y `juegos-dibujo.mjs` (cliente) · `studio-juegos.mjs` (local) · `juegos-ensayo.html` (página de ensayo con datos inventados).

## Antes de encenderlos en un local de verdad

1. El sí de la gestoría y las bases revisadas.
2. Aplicar `supabase/candidates/club_games.sql`, primero en la base de ensayo.
3. Tener puesta la clave `TRACKING_SECRET`.
4. Ajustes guardados y la web publicada.

## Lo que no hacen, o no está probado

- La edad la declara el cliente. No se comprueba.
- Quien entró al club por QR sin crear cuenta no puede jugar: hace falta «Mi cuenta». Una persona con dos correos puede jugar dos veces.
- **No avisan al ganador.** Lo ve al entrar en «Mi cuenta». Avisar es un envío y necesita permiso aparte.
- La prueba de dos personas a la vez usa PGlite, que las atiende en fila. En una base real no se ha probado.
- Si alguien borra su cuenta, su jugada queda sin nombre: hace falta para contar los premios.

## Pruebas

```bash
node --import ./tests/support/local-resources.mjs tests/juegos.mjs
```

```bash
node --import ./tests/support/local-resources.mjs tests/juegos-e2e.mjs
```

Página de ensayo: `juegos-ensayo.html`. Admite `?juego=ruleta`, `rasca`, `carta` o `sorteo`; `?toca=p1` o `nada`; `?dias=3`; `?ganado=1`; `?hecho=1` (sorteo ya hecho); `?sellos=1`; `?vacio=1`; `?color=1f6b4a` y `?local=Nombre`.
