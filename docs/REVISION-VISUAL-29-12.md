# Revisión visual de los motores · 29/12/2026

Punto 12 de la lista A. Se abrió cada pieza en ordenador (1440 × 900) y en móvil (390 × 844), se hizo una captura por sección y se miraron todas.

**Cómo:** 172 recorridos: los ejemplos MAREA, DEMO y CINTA cargados en el Studio, y todas las páginas de ensayo con el permiso encendido solo dentro de la prueba. En Chrome. La primera pasada tenía las páginas de ensayo apagadas y no contaba: se repitió encendida.

**Lo que midió la máquina:** ningún error de página, ninguna foto rota y ningún desbordamiento a lo ancho. Lo demás se vio mirando.

## Defectos encontrados

Están arreglados en #395, **en la web pública** desde el 29/12 (`eff90292`), con el OK de Juan. Cada uno tiene su prueba en `tests/repaso-visual-e2e.mjs`: con el código de antes fallan 15 de 16; con el nuevo pasan las 16, en Chrome y en Safari.

| | Qué pasaba | Qué se ha hecho |
|---|---|---|
| 1 | Un nombre largo («Hamburguesería») aplastaba el texto de la portada hasta 75 px, y a 320 px se salía de la pantalla | El título mide su palabra más larga y baja hasta caber. Los nombres cortos no cambian de tamaño |
| 2 | Los títulos grandes salían con la g, la p y la j cortadas por abajo. Se ve en Producción, con su letra de verdad: «lugar», «después» | La máscara de entrada termina por fuera de la letra |
| 3 | En «Compara antes de elegir», el nombre y el precio caían encima del plato | El plato deja sitio al texto en todo el recorrido |
| 4 | En móvil, la barra de abajo tapaba el botón del segundo plato | La pieza acaba por encima de la barra |
| 5 | «Ver la ficha» medía 21 px de alto en móvil | 44 px |
| 6 | Sobre fondo claro, el menú de arriba se leía mal: contraste 2,2 a 1 | Más de 4,5 a 1 |
| 7 | La página de opinión, con un enlace incompleto, escribía «null» | Dice que el enlace no es válido |
| 8 | En el aviso del sumiller, el botón «EN» era negro sobre negro | Se ve |
| 9 | En «Tu bodega», el nombre de la etiqueta se leía mal sobre colores medios: 2,3 a 1 en el peor caso | De las dos tintas se usa la que más se lee. Nunca baja de 4 a 1. Si el local eligió su tinta, se respeta |

**Dos efectos secundarios de estos arreglos, corregidos en #397, ya en la web pública (`aa6e86dd`):**

- La tilde de «LÚMINA», ya entera, pisaba la línea pequeña de arriba. Ahora hay entre 7,6 y 8,8 px de aire, medido con la letra real de 320 a 1440 px.
- En móvil, el comparador medía el sitio del texto una sola vez. Si la letra llegaba tarde, el plato pisaba el nombre. Lo cazó GitHub en el motor de Safari. Ahora se mide de nuevo cada vez que cambia un tamaño.

## Falsas alarmas

- Los finales de las portadas de ensayo parecían a medio aparecer: la captura se hizo demasiado pronto. Con 3,5 segundos de espera, los 21 finales medidos están enteros.
- El título de Rayos X, igual.

## Pendiente de fotos, no de código

- Los ejemplos DEMO comparten las gambas, la terraza y el cocinero de MAREA. Una barra de sushi con ese cocinero no convence. Hacen falta fotos por tipo de local.
- En la coctelería, el carrusel redondo corta las copas altas. Pide fotos con más aire, o el carrusel de copas.

## Lo que esta revisión no cubre

- ~~Páginas que sin datos o sin sesión solo enseñan un aviso~~. **Miradas el 31/12 con datos dentro**, en Chromium y a 390 px, con sus propias pruebas. Se corrigió:
  - Reservar: ya no queda un hueco grande entre el idioma y el título al confirmar.
  - Configurador: los alérgenos y las notas suben a 14 px, y la barra del precio ya no deja ver el texto de debajo.
  - Mesa: «Dejar tu opinión» se toca bien (48 px). Cuenta: las tres casillas miden igual. Espera y visita: letra de 14 y botones de 44.
  - Sin tocar: la demo del prepago (`prepago.html`), que es una simulación antigua con letra pequeña, y el cajón del pedido de la web, con botones de 32 px: es web pública y pide el sí de Juan.
  - En la lista de espera y en la mesa, el inglés solo aparece con «Sala» encendida.
- Teléfonos, tabletas y televisores de verdad, Firefox y lectores de pantalla.

## Firefox (R9, 31/12)

Un flujo nuevo, `firefox.yml`, repite 17 pruebas que ya existían con el motor de Firefox: lo del cliente en la mesa, los eventos y el Studio. No entran las pruebas que imitan un móvil, porque Firefox no tiene esa opción. También se han pasado con el Firefox 162 de verdad.

Defectos reales encontrados y corregidos:

- **Fiestas del Studio a 320 px:** el enlace del libro no partía la línea y el panel medía 630 px.
- **Campos de números del Studio** (plano de mesas y paseo por el local): Firefox enseña siempre las flechitas y tapaban la cifra. Se quitan solo en Firefox; con el teclado siguen subiendo y bajando.

No es defecto de la web: con `reload()`, el Firefox de Playwright olvida el paso en que estabas del sumiller. El de verdad lo recuerda (25 de 25).
