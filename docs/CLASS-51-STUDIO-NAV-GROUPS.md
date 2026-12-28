# Class 51 · Secciones del Studio agrupadas

**Problema (visto el 13/12/2026).** El Studio tiene 33 pestañas.

| | Filas | Alto de la barra | Pantalla |
|---|---|---|---|
| Móvil (iPhone 13) | 8 | 345 px | 664 px de alto |
| Escritorio | 5 | 230 px | Studio de 560 px de ancho |

En móvil, el panel que se edita empezaba por debajo de la mitad de la pantalla.

**Qué cambia.** Sólo la presentación. Las pestañas siguen siendo los mismos botones, con el mismo `data-panel`, en el mismo orden y con el mismo manejador.
- **Una sola fila** que se desliza en horizontal: 58 px en móvil y en escritorio. Al cambiar de sección, la pestaña activa se desliza a la vista.
- **«Secciones»**, a la derecha, con el número de pestañas visibles. Abre una hoja con todas las pestañas agrupadas:

  | Grupo | Pestañas |
  |---|---|
  | Empezar | Galería, Biblioteca, Proyecto |
  | Efectos para tu web | Hero de portada, Momentos, Carta Viva y Katana Viva (solo si están despiertos) y Motion |
  | Tu restaurante | Marca, Contenido, Media, Platos, Visita, Idiomas & Story, SEO · GEO |
  | Servicio | Reservas, Pedido, Bebidas |
  | Escaparates de la carta | Los 18 motores visuales |
  | Ajustes | Módulos, Servicios |

- **Buscador** que no distingue acentos. Intro va a la primera coincidencia.
- **Pestaña nueva sin grupo:** sale en «Más», así que nunca se pierde.
- **Pestaña oculta** (por ejemplo, «Motion» con la gobernanza apagada): no sale en la hoja.

**Accesibilidad.**
- La hoja es un diálogo modal con el foco atrapado.
- Escape cierra sólo la hoja, no el Studio, y devuelve el foco a «Secciones».
  - El Studio escucha Escape en la fase de captura de `document` (`class4-store.js`). Por eso la hoja escucha antes, en la captura de `window`.
- Los botones miden 44 px.
- Con movimiento reducido, el desplazamiento no se anima.

**Archivos.**
- `class51-studio-nav-groups.js`: módulo nuevo, con su CSS incluido.
- `class4-runtime-guard.js`: lo carga con el resto de capacidades del Studio, sólo con el Studio abierto.

**Pruebas.**
- `tests/class51-studio-nav-groups-e2e.mjs`: 36/36 en los dos modos, en móvil táctil y en escritorio.
- Regresión en local:
  - Galería (Class 50): 23/23;
  - gobernanza de Motion (Class 24): 22/22;
  - Anatomía (Class 26) 48/48, Destapar (Class 48) 63/63, Módulos (Class 20) y Preview real del Studio en verde.
- Workflow: `.github/workflows/class51-studio-nav-groups.yml`.

**Cambio del 27/12/2026, pedido por Juan.** Hero de portada y Momentos salían al final, en «Más», y Juan no los encontraba.
- Grupo nuevo, «Efectos para tu web», justo después de «Empezar». «Servicios» pasa a «Ajustes». Con todo encendido, «Más» ya no sale.
- Dentro de cada grupo, el orden es fijo. Antes dependía de qué motor cargaba primero.
- Si llega una pestaña con la hoja abierta, el foco del teclado no se pierde.
- Probado también en WebKit: 32/32, sin la parte de los efectos despiertos.

**Sin hacer.** El orden de las pestañas en la fila no se ha cambiado; sigue el de carga de los motores. Agruparlas también en la fila, con separadores, es posible, pero no se ha hecho para no tocar ese orden.

**28/12.** Con los efectos despiertos, «Hero de portada», «Momentos», «Carta Viva», «Katana Viva» y «Motion» son las primeras pestañas de la barra. «Motion» pasa de «Ajustes» a «Efectos para tu web». Cada efecto lleva una frase que dice qué es. Dormidos, el orden de la barra no cambia.
