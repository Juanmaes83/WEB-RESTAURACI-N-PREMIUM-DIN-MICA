# El Studio por zonas (C22, fases 0 y 1)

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
- **Quién ve qué** (punto 6 del plan) pasa a la fase 2: hoy el Studio no sabe en el navegador qué permiso tiene cada persona. El servidor sigue mandando igual que hoy.
- Los efectos **no se ordenan por tipo de local**: el tipo no está guardado de forma fiable. Cada uno dice para quién va bien.

## Lo que sigue pendiente

- Fase 2: «Traer tu carta», «Alérgenos» y «Para montar» se abren en su sitio, pero viven dentro de «Pedido». Se separan entonces.
- Fase 3: dentro de cada sección la letra sigue siendo pequeña.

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
