# Plan para ordenar el Studio (C22)

29/12/2026. Lo pide Juan: «ahora es ruido, dispersión, no sabemos quién hace qué y dónde». **Es una propuesta. No se construye hasta su visto bueno.**

Las 58 secciones de hoy quedan en **6 zonas con 27 secciones, y una galería con los 26 efectos**. No se borra ninguna función. Ajustes va aparte.

## 1. Qué pasa hoy

- Lo importante y lo decorativo pesan igual: «Platos» está al lado de «Cinta».
- Llevar el servicio y preparar la web comparten una columna estrecha.
- Parejas que se confunden: «Pedido» y «Pedidos y cobros»; «Reservas» y «Reservas y espera»; «Visita» y «Visita 2.5D»; «Reseñas» y «Mensajes y opiniones».
- 27 secciones se presentan con un número de obra («CLASS 52», «FICHA 37»).
- Nada dice qué está encendido.
- El cursor de adorno de la web tapa botones del Studio.

## 2. De qué repositorio sale cada regla

Se usa la regla, no el código. Las licencias están en [`AUDITORIA-REPOS-DISENO.md`](AUDITORIA-REPOS-DISENO.md).

| Repositorio | Regla | Qué hacemos |
|---|---|---|
| designer-skills, navegación | Más de 7 destinos paraliza. Menú lateral en ordenador; en móvil, de 3 a 5 botones abajo | 6 zonas y Ajustes. En móvil, 5 botones |
| designer-skills, arquitectura | Todo a menos de 3 pulsaciones, por tareas. El buscador no sustituye al orden | Zona, sección y listo. El buscador entiende los nombres viejos |
| impeccable, simplificar | Simplificar no es quitar funciones. Lo parecido se junta y lo secundario se guarda | Cinco parejas en una sección con dos pestañas. Los efectos, a su galería |
| impeccable, herramienta de trabajo | Una familia de letra, pocos tamaños, un mismo botón | C16 |
| impeccable y designer-skills, textos | Palabras del usuario. Primero el texto y luego la pantalla | Nombre y frase nuevos para las 58 |
| interface-design | Quién es, qué viene a hacer, cómo se tiene que sentir | Un dueño cansado, entre servicios: lo del día, primero |
| ui-skill (scrolltide, MIT) | Un solo marco que se adapta al ancho | Un menú, no tres |
| skills-for-design-engineers | Lo que se usa cien veces al día no se anima | Cambio inmediato |
| brand-identity-skill, design-dna, design.md | De una marca sale un sistema con contraste medido | C17 y C19 |

## 3. Dónde va cada cosa

### Inicio

Cómo va hoy y qué falta.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Hoy | Hoy | `negocio-hoy` |
| Qué puede hacer tu cliente | Tu web, conectada | `accesos` |

### Día a día

Pedidos, reservas y sala: lo de cada servicio. A todo el ancho, sin vista previa.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Pedidos y cobros | Pedidos y cobros | `negocio-pedidos` |
| Reservas · pestaña «Libro» | Reservas y espera | `negocio-reservas` |
| Reservas · pestaña «Plano y horarios» | Reservas | `reservations` |
| Sala | Mesa y sala | `negocio-mesa` |
| Fiestas | Fiestas | `negocio-fiestas` |
| Turnos y averías | Turnos | `operations` |

### Clientes

Quién viene, qué escribe y cómo vuelve. A todo el ancho, sin vista previa.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Clientes, puntos y sellos | Clientes y club | `negocio-clientes` |
| Mensajes y opiniones · pestaña «Mensajes» | Mensajes y opiniones | `negocio-mensajes` |
| Mensajes y opiniones · pestaña «Contestar reseñas» | Reseñas | `reviews` |
| Vídeos para tus redes · pestaña «Con tus fotos» | Vídeo de tus platos | `video-platos` |
| Vídeos para tus redes · pestaña «Pintados» | Taller de Animaciones | `taller` |

### Mi carta

Platos, precios, vinos y bebidas.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Platos y precios | Platos | `dishes` |
| Extras y agotados | Pedido | `order` |
| Bebidas | Bebidas | `beverages` |
| Vinos | Bodega | `cellar` |
| Envases para llevar | Envases | `negocio-envases` |

### Mi web

Tu nombre, tus textos, tus fotos y tu contacto.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Nombre, logo y colores | Marca | `brand` |
| Textos · pestaña «Textos» | Contenido | `content` |
| Textos · pestaña «Español e inglés» | Idiomas & Story | `class6` |
| Fotos y vídeos · pestaña «En tu web» | Media | `media` |
| Fotos y vídeos · pestaña «Biblioteca» | Biblioteca | `library` |
| Contacto y horario | Visita | `visit` |
| Productores | Productores | `producers` |
| Recuerdos de la casa | Memorias | `memories` |
| Mapa, redes y WhatsApp | Módulos | `modules` |
| Salir en Google | SEO · GEO | `seo-geo` |

### Efectos

Adornos para tu web. Con dos o tres basta.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Portadas de cine (abrir con impacto) | Hero de portada | `hero-portada` |
| Corte de katana (abrir con impacto) | Katana Viva | `katana` |
| Carta que se toca (enseñar toda la carta) | Carta Viva | `carta-pop` |
| Un plato por pantalla (enseñar toda la carta) | Carta a pantalla completa | `carta-pantalla` |
| Cajón de etiquetas de vino (enseñar toda la carta) | El archivo de etiquetas | `archivo-etiquetas` |
| Lista y foto a la vez (enseñar toda la carta) | Carta sincronizada | `synced-catalog` |
| Muro de platos (enseñar toda la carta) | Muro | `menuWall` |
| Cinta de platos (enseñar toda la carta) | Cinta | `conveyor` |
| Mesa que gira (enseñar toda la carta) | Mesa giratoria | `turntable` |
| Arma tu menú (enseñar toda la carta) | Arma tu plato | `composer` |
| Medidor de picante (enseñar toda la carta) | Medidor | `meter` |
| El plato por capas (lucir un plato) | Anatomía | `anatomy` |
| Ver por dentro (lucir un plato) | Rayos X | `xray` |
| Lupa (lucir un plato) | Lupa | `loupe` |
| Destapar el plato (lucir un plato) | Destapar | `uncover` |
| Se emplata solo (lucir un plato) | Emplatado | `staged-plating` |
| Luz sobre el plato (lucir un plato) | Luz | `relight` |
| Cambio de sabor (lucir un plato) | Superficie | `surface-swap` |
| Cómo se hace, paso a paso (contar cómo lo haces) | Proceso | `process-story` |
| Pizza: de la masa a la caja (contar cómo lo haces) | Obrador | `oven-to-box` |
| Del crudo al horneado (contar cómo lo haces) | Horno | `oven-journey` |
| Kebab: del asador al pan (contar cómo lo haces) | Kebab | `doner-journey` |
| Tu local desde arriba (enseñar tu local) | La casa abierta | `casa-abierta` |
| Paseo por el local (enseñar tu local) | Visita 2.5D | `immersive-visit` |
| Escenas de tu casa (dar ambiente) | Momentos | `momentos` |
| Cómo se mueve tu carta (dar ambiente) | Motion | `motion` |

### Ajustes

Publicar, copias, equipo y plan.

| Nombre nuevo | Hoy se llama | Clave |
|---|---|---|
| Publicar y copias | Proyecto | `project` |
| Equipo y plan | Equipo y plan | `negocio-equipo` |
| Empezar desde un ejemplo | Galería | `gallery` |
| Lo próximo | Servicios | `services` |

## 4. Quién ve qué

Lo que cada uno puede tocar lo sigue mandando el servidor ([`FS08-IDENTIDAD-EQUIPO.md`](FS08-IDENTIDAD-EQUIPO.md)). Esto es solo lo que enseña el menú.

| Persona | Ve |
|---|---|
| Dueño | Todo |
| Responsable | Todo, menos el plan y sus pagos |
| Quien prepara la carta | Mi carta, Mi web y Efectos. No publica |
| Sala | Día a día y Clientes |
| Cocina | Solo Pedidos |

## 5. Fases

Cada una va dormida, con pruebas y con capturas de antes y después. La siguiente no empieza hasta que Juan vea la anterior.

| Fase | Qué | Terminada cuando |
|---|---|---|
| 1 · C22 | Orden y nombres: zonas, Inicio, galería de efectos, estado «en tu web», fuera el cursor de adorno | Las 58 a 3 pulsaciones o menos, ninguna dos veces y sin jerga en menús ni títulos |
| 2 · C23 | Las cinco parejas con pestañas. Día a día y Clientes a todo el ancho | No se pierde nada a medias al cambiar de pestaña |
| 3 · C16 | Letra legible. Prototipo en la rama `studio/legible`: de 6.421 textos pequeños a 66 | Cero por debajo de 12 px y de 4,5 de contraste |
| 4 · C24 | Textos por dentro: ayudas, avisos y etiquetas | Alguien de fuera lo entiende sin preguntar |
| 5 · C17 y C19 | Tu marca en todas partes y manual A4 | Se distinguen tres locales sin leer el nombre |
| 6 · C18 | Habilidad propia con todas las reglas y prueba automática | Una pieza sin zona, con jerga o con letra pequeña no pasa |

## 6. Lo que decide Juan

1. El reparto en 6 zonas.
2. «Vinos» en Mi carta. Recomendado: sí.
3. «Vídeos para tus redes» en Clientes. Es la más dudosa.
4. ¿Ocultar los efectos que no van con el tipo de local? Recomendado: no; primero los que le van bien.

**Prueba antes de construir:** 12 encargos en una maqueta que se pulsa. Si alguien de un restaurante acierta 10 de 12, el orden vale. Si no, se cambia la maqueta.
