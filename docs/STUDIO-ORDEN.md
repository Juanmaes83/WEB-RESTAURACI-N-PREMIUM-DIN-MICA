# El Studio por zonas (C22 y C23, fases 0, 1 y 2)

29/12/2026 · **Fusionado y dormido** (#421, con el sí de Juan). Comprobado después: Producción publicada, sin errores y sin ningún módulo encendido. Lo enciende `STUDIO_ORDEN_TEST` en ensayo y la lista por local en Producción. Necesita `ACCESOS` encendido: es quien separa Pedidos, Reservas y Clientes. Sin él, sale el menú de siempre.

El plan aprobado está en [`PLAN-STUDIO.md`](PLAN-STUDIO.md).

## Qué cambia

- **Seis zonas y Ajustes** en vez de 58 pestañas en fila: Inicio, Día a día, Clientes, Mi carta, Mi web y Efectos.
- **Cada sección dice qué es**: foto, nombre claro, una frase, y si está encendida.
- **Efectos en galería**: 26, en seis grupos, con «Va bien para…».
- **Buscador** arriba. Entiende «cambiar precio», «agotado» o el nombre de antes («Rayos X», «Motion»).
- **Atrás** vuelve a la sección anterior. Cada sección tiene su dirección: `#studio/platos`.
- **En el móvil**, barra abajo con cinco botones. Y el dueño ya puede entrar: hasta ahora, por debajo de 981 px no había ningún botón para abrir el Studio. Sale «Abrir mi Studio» solo a quien ha entrado con su cuenta.
- La vista de al lado dice «Así se ve tu web», «Móvil», «Tableta» y «Ordenador».

## Qué no cambia

El menú **mueve, no reescribe**. La barra de siempre sigue en la página, sin verse, y el menú nuevo pulsa sus mismos botones. Cada panel conserva su código y sus campos. No se guarda nada nuevo del restaurante; en el navegador, solo la última sección visitada.

Una pestaña nueva que nadie coloque sale en **«Sin colocar»**, y la prueba de contrato falla hasta que se le da sitio.

## Cómo sabemos que no falta nada

| Prueba | Resultado (29/12) |
|---|---|
| Censo con cuenta, antes y dos veces después | 58 secciones, 2.575 botones y 594 ajustes: iguales. Casillas: 2.556 antes y 2.555 después. La que baila está en «Proyecto», llega tarde y ya bailaba en el censo de antes |
| Mandos uno a uno, menú de antes contra el nuevo, sin cuenta | 58 secciones y 4.752 mandos (cada botón, enlace y casilla): iguales |
| Recorrido con cuenta por las 62 fichas | Todas abren su panel, y solo el suyo |

`tests/studio-orden-e2e.mjs` lo repite en cada PR, también en el motor de Safari. Las pruebas de menú que ya existían no se han tocado.

## Tres arreglos que no van dormidos

**El cargador** (`class4-runtime-guard.js`). Daba por lista una pieza que otro archivo todavía estaba bajando. Con la red lenta, la pestaña «Vídeo de tus platos» no salía hasta volver a abrir el Studio. Ahora espera a que llegue. La prueba nueva retrasa dos archivos y falla con el cargador de antes.

**Clientes** (`studio-customers.mjs`). Salir mientras se abría dejaba un error sin recoger, y sin conexión «Buscar» y «Exportar» no decían nada.

**Galería y Biblioteca.**

«Galería» y «Biblioteca» se bajan al pulsarlas. Si mientras tanto pulsabas otra sección, al llegar se ponían encima. Arreglado en `class50-studio-gallery.js`.

## Lo que se aparta del plan

- El estado dice **«Encendido»**, no «En tu web»: algo encendido no se ve hasta que se publica, y no se promete lo que no es.
- **Quién ve qué** (punto 6 del plan) espera a un cambio en la base de datos. Está explicado en «Fase 2». El servidor sigue mandando igual que hoy.
- Los efectos **no se ordenan por tipo de local**: el tipo no está guardado de forma fiable. Cada uno dice para quién va bien.

## Fase 2 · juntar (C23, 29/12, fusionada en #423 y dormida con el mismo `STUDIO_ORDEN_TEST`)

Comprobado después de fusionar: Producción publicada, sin errores y sin ningún módulo encendido.

- **Cada parte, sola.** «Traer tu carta», «Alérgenos», «Para montar», «Tu tienda» y «La entrada» ya no salen al fondo de «Pedido» o de «Reservas». Se tapa lo demás; no se mueve ni se borra nada. Si una parte no tiene ficha para ese local, se queda donde estaba, a la vista.
- **Nada se pierde a medias.** La prueba teclea en cada pestaña de cada grupo, se va a otras dos y vuelve. Al hacerla salió un fallo de la fase 1: al volver a «Alérgenos», lo escrito se borraba. Arreglado.
- **«Día a día» y «Clientes», a todo el ancho** en el ordenador. Tu web vuelve con «Ver mi web al lado», y el navegador lo recuerda. Para que el menú no salte, el Studio va a la izquierda y tu web a la derecha.
- **Lo de cada día, primero.** Dentro de «Pedidos» sale antes la bandeja que los cobros, y en «Reservas», el libro. Antes salía primero lo que llegaba antes de la red.
- **Contacto que no cuadra.** Dirección, teléfono y horario se escriben en dos sitios. Si no dicen lo mismo, se avisa en las dos pestañas. No se copia uno sobre otro.
- **De «Vinos» al móvil.** «Escanea tus botellas con el móvil»: un código que abre su bodega en `studio-movil.html`. Se dibuja en el navegador, sin servicios de fuera. Solo sale si ese local tiene la bodega en el móvil (`bodega-movil-status`).
- **Atajos.** Los de «Qué puede hacer tu cliente» van a la parte justa. «La hamburguesa por capas» llevaba a «Pedido» y es de «El plato por capas».

**Lo que no se ha hecho: quién ve qué.** Hoy en el Studio de ordenador solo entra el dueño: la base no deja abrir el proyecto a nadie más. Un filtro por permiso no lo vería nadie. El equipo usa el Studio del móvil, que ya enseña a cada uno lo suyo. Para abrirles el del ordenador hace falta un cambio en la base de datos, con permiso de Juan.

## Lo que sigue pendiente

- Entrada del equipo al Studio de ordenador (ver arriba): cambio en la base, con permiso de Juan.
- La letra pequeña de dentro se arregló en la fase 3 ([`STUDIO-LEGIBLE.md`](STUDIO-LEGIBLE.md)) y los textos, en la fase 4 ([`STUDIO-PALABRAS.md`](STUDIO-PALABRAS.md)).

## Ficheros

`studio-orden.js` (menú) · `studio-orden-datos.js` (zonas, nombres, frases, inglés) · `class4-runtime-guard.js` (cuándo se carga) · `server/commerce-http.mjs` (`studio-orden-status`). El servidor contesta `enabled` y además qué menú toca, `menu: "zonas"` o `"pestanas"`: así una prueba antigua que conteste «encendido» a todo sigue probando el menú de siempre.

## De dónde sale cada foto

Todas son recortes pequeños (354 KB en total) de imágenes que ya eran del proyecto. No se ha generado ni bajado ninguna. Las de efectos se han reconocido comparándolas con las 1.907 del repositorio.

| Foto | Imagen de origen |
|---|---|
| `accesos` | `assets/biblioteca/home-comercial/mano-movil-mesa.webp` |
| `armar` | `assets/carta-viva/autor-lubina.webp` |
| `bebidas` | `assets/biblioteca/bebidas-cocteles/negroni.webp` |
| `caja` | `assets/oven-to-box/diavola-caja.webp` |
| `capas` | `assets/biblioteca/hamburguesa/montada.webp` |
| `cartaviva` | `assets/carta-viva/autor-gamba.webp` |
| `casa` | `assets/biblioteca/casa-abierta/casa-dia-t0-h0.webp` |
| `catedral` | `assets/heroes-wow/miniaturas/catedral.webp` |
| `cinta` | `assets/conveyor/colgado/charcuteria/queso-oveja.webp` |
| `clientela` | `assets/biblioteca/momentos-volver/tabla-diez-marcas.webp` |
| `contacto` | `assets/reservations/marea/terraza.webp` |
| `dentro` | `assets/biblioteca/rayos-x/coulant-dentro.webp` |
| `destapar` | `assets/uncover/nami/lubina-tapado.webp` |
| `ejemplos` | `assets/heroes-wow/miniaturas/banquete.webp` |
| `emplatar` | `assets/staged-plating/lumina/plate.webp` |
| `envases` | `assets/biblioteca/caja-pedido/00.webp` |
| `equipo` | `assets/biblioteca/katana-viva/barra-omakase-maestro.webp` |
| `etiquetas` | `assets/biblioteca/archivo-etiquetas/mesa.webp` |
| `extras` | `assets/biblioteca/momentos-oficio/tortilla-barra.webp` |
| `fiestas` | `assets/reservations/marea/reservado.webp` |
| `fotos` | `assets/biblioteca/tapas/ensaladilla-rusa.webp` |
| `girar` | `assets/carta-viva/autor-vieira.webp` |
| `juegos` | Composición propia: `tapas/croquetas-jamon`, `asiatico/ramen-tonkotsu` y `postres/tarta-queso`, de la biblioteca |
| `horno` | `assets/oven-journey/pan-horneado.webp` |
| `hoy` | `assets/biblioteca/momentos-oficio/barra-hoy.webp` |
| `katana` | `assets/biblioteca/katana-viva/katana-acero.webp` |
| `kebab` | `assets/kebab/asador.webp` |
| `lupa` | `assets/loupe/marea-arroz-de-vieiras.webp` |
| `luz` | `assets/half-orbit/dishes-transparent/ALMEJAS A LA MARINERA.png` |
| `marca` | `assets/m04-cartas/carta-papel-luz.webp` |
| `medidor` | `assets/carta-viva/autor-atun.webp` |
| `momentos` | `assets/momentos/persiana.webp` |
| `movimiento` | `assets/carta-viva/autor-cacao.webp` |
| `muro` | `assets/menu-wall/marea/calamar.webp` |
| `noches` | `assets/biblioteca/momentos-oficio/terraza-olivo.webp` |
| `pantalla` | `assets/biblioteca/carta-pantalla/hamburguesa-se-monta.webp` |
| `paseo` | `assets/immersive-visit/fachada.webp` |
| `pasos` | `assets/process-story/lumina/04-montar.webp` |
| `pedidos` | `assets/biblioteca/caja-pedido/35.webp` |
| `platos` | `assets/biblioteca/pescados/lubina-brasa.webp` |
| `productores` | `assets/heroes-wow/miniaturas/huerta.webp` |
| `recuerdos` | `assets/biblioteca/tocadiscos/base.webp` |
| `reservas` | `assets/reservations/marea/sala.webp` |
| `sabores` | `assets/surface-swap/objects/tub.webp` |
| `sala` | `assets/reservations/lumina/ventana.webp` |
| `sincro` | `assets/half-orbit/dishes-transparent/CROQUETAS.png` |
| `textos` | `assets/m04-cartas/carta-letra-a-mano.webp` |
| `tienda` | `assets/biblioteca/casa-abierta/barra-dia.webp` |
| `turnos` | `assets/biblioteca/casa-abierta/cocina-dia.webp` |
| `videos` | `assets/heroes-wow/miniaturas/bigbang.webp` |
| `vinos` | `assets/biblioteca/bodega/botella-tinto.webp` |
