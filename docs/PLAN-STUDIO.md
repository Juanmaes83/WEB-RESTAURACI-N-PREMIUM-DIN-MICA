# Plan para ordenar el Studio (C22)

29/12/2026. Lo pide Juan: «ahora es ruido, dispersión, no sabemos quién hace qué y dónde». **Aprobado por Juan el 29/12.** Fases 0 y 1 construidas y dormidas: [`STUDIO-ORDEN.md`](STUDIO-ORDEN.md).

Las 59 secciones de hoy quedan en **6 zonas con 28 secciones, y una galería con los 26 efectos**. No se borra ninguna función. Ajustes va aparte.

## 1. Qué pasa hoy

- Lo importante y lo decorativo pesan igual: «Platos» está al lado de «Cinta».
- Llevar el servicio y preparar la web comparten una columna estrecha.
- Parejas que se confunden: «Pedido» y «Pedidos y cobros»; «Reservas» y «Reservas y espera»; «Visita» y «Visita 2.5D»; «Reseñas» y «Mensajes y opiniones».
- 27 secciones se presentan con un número de obra («CLASS 52», «FICHA 37»).
- Nada dice qué está encendido.
- Piezas grandes escondidas en «Pedido»: traer la carta con una foto, platos para montar, firma de alérgenos y la tienda.
- Dirección, teléfono y horario se guardan en dos sitios distintos (`visit.*` y `modules.location.*`). Pueden no coincidir.
- El cursor de adorno de la web tapa botones del Studio.

## 2. De qué repositorio sale cada regla

Se usa la regla, no el código. Las licencias están en [`AUDITORIA-REPOS-DISENO.md`](AUDITORIA-REPOS-DISENO.md).

| Repositorio | Regla | Qué hacemos |
|---|---|---|
| designer-skills, navegación | Más de 7 destinos paraliza. Menú lateral en ordenador; en móvil, de 3 a 5 botones abajo | 6 zonas y Ajustes. En móvil, 5 botones |
| designer-skills, arquitectura | Todo a menos de 3 pulsaciones, por tareas. El buscador no sustituye al orden | Zona, sección y listo. El buscador entiende los nombres viejos |
| impeccable, simplificar | Simplificar no es quitar funciones. Lo parecido se junta y lo secundario se guarda | Seis parejas en una sección con dos pestañas. Los efectos, a su galería |
| impeccable, herramienta de trabajo | Una familia de letra, pocos tamaños, un mismo botón | C16 |
| impeccable y designer-skills, textos | Palabras del usuario. Primero el texto y luego la pantalla | Nombre y frase nuevos para las 59 |
| interface-design | Quién es, qué viene a hacer, cómo se tiene que sentir | Un dueño cansado, entre servicios: lo del día, primero |
| ui-skill (scrolltide, MIT) | Un solo marco que se adapta al ancho | Un menú, no tres |
| skills-for-design-engineers | Lo que se usa cien veces al día no se anima | Cambio inmediato |
| brand-identity-skill, design-dna, design.md | De una marca sale un sistema con contraste medido | C17 y C19 |

## 3. Dónde va cada cosa

### Inicio

Cómo va hoy y qué falta.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Hoy | Hoy | `negocio-hoy` | Resumen del día; Tu semana (`WEEK_SUMMARY_TEST`); Pregúntale a tu restaurante (`INSIGHTS_TEST`) |
| Qué puede hacer tu cliente | Tu web, conectada | `accesos` | Servicios de tu web y qué falta (`ACCESOS_TEST`); El Studio en el móvil (`STUDIO_MOVIL_TEST`) |

### Día a día

Pedidos, reservas y sala: lo de cada servicio. A todo el ancho. La vista previa se aparta, no se quita.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Pedidos y cobros | Pedidos y cobros | `negocio-pedidos` | Bandeja de pedidos, con el ritmo de la cocina y el freno a la entrada (`RITMO_COCINA_TEST`); Cobros; Repetir el último pedido (`M09_TEST`); Pagar con hora, entrega y puntos (`PAGO_COMPLETO_TEST`, en la web; su pantalla del Studio está por hacer); Parejas de productos con tu TPV (`TPV_PAREJAS_TEST`); Envío al TPV (`TPV_ENVIO_TEST`) |
| Recogida y entrega | — (nueva, C48) | `entrega` | Locales, horario, zonas y tarifa (`ENTREGA_TEST`) |
| Reservas · «Libro» | Reservas y espera | `negocio-reservas` | Libro de reservas (`RESERVATIONS_BOOK_TEST`); Reservas desde la web (`RESERVAS_PUBLICAS_TEST`), con el recordatorio (`RECORDATORIO_TEST`); Extras de las reservas (`EXTRAS_RESERVA_TEST`), también en el móvil; Lista de espera (`WAITLIST_TEST`) |
| Reservas · Mesa al llegar | Mesa al llegar | `negocio-llegada` | La sala desde arriba: quién llega, qué mesa está libre, sentar, cambiar de mesa y liberar. Dueño y encargado; en el móvil, también atención (`MESA_AL_LLEGAR_TEST`) |
| Reservas · Cuánta gente | Cuánta gente se espera | `negocio-prevision` | Los próximos siete días: lo reservado, lo que suele llegar después y de dónde sale. Dueño, encargado, cocina y atención. Dormida (`PREVISION_TEST`) |
| Reservas · Terraza y tiempo | Terraza y tiempo | `negocio-terraza` | Las reservas de terraza con el tiempo de su hora, y pasarlas a una mesa libre de dentro. Dueño, encargado y atención. Dormida (`TERRAZA_TEST`) |
| Reservas · «Plano y horarios» | Reservas | `reservations` | Zonas, mesas y tiempos |
| Reservas · «La entrada» | Reservas, al final | `reservations, una parte` | La entrada de la reserva (`ENTRADA_CUERDA_TEST`) |
| Sala | Mesa y sala | `negocio-mesa` | QR de cada mesa y sus avisos (`RESTAURANT_QR_TEST`); Pedir desde la mesa, si está listo (`PEDIR_MESA_TEST`); Rondas de mesa, con el máximo de bebidas de barra por persona (`RONDAS_MESA_TEST`); Dividir la cuenta, un botón en la pantalla de la mesa, sin nada que ajustar (`CUENTA_CLARA_TEST`); Pantalla del local y juegos para la espera (`SALA_TEST`) |
| Fiestas | Fiestas | `negocio-fiestas` | Invitación en un enlace, libro de la celebración y presupuesto (`CELEBRACIONES_TEST`) |
| Turnos y averías | Turnos | `operations` | — |
| Turnos y averías · Cerrar el turno | Cerrar el turno | `negocio-turno` | Pedidos, reservas, avisos, espera y tareas que siguen abiertos, decididos de una vez. Dueño y encargado; también en el móvil (`CIERRE_TURNO_TEST`) |

### Clientes

Quién viene, qué escribe y cómo vuelve. A todo el ancho. La vista previa se aparta, no se quita.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Clientes, puntos y sellos | Clientes y club | `negocio-clientes` | Carné del club (`CARNE_TEST`); Alta en el club con el QR (`CLUB_ALTA_QR_TEST`); Clientes que repiten (`CLUB_REPEAT_TEST`); Volver a invitar (`REACTIVATION_TEST`); Tarjeta de sellos (`SELLOS_TEST`); Juegos del club: ruleta, rasca y gana y sorteo (`JUEGOS_TEST`) |
| Cupones | — (nueva, C25) | `cupones` | Cupones (`CUPONES_TEST`) |
| Mensajes y opiniones · «Mensajes» | Mensajes y opiniones | `negocio-mensajes` | Mensajes; Caritas en la opinión (`M07_TEST`); Probar respuestas automáticas (`ATENCION_RESPUESTAS_TEST`); Conseguir más reseñas |
| Mensajes y opiniones · «Contestar reseñas» | Reseñas | `reviews` | — |
| Vídeos para tus redes · «Con tus fotos» (dentro de «Publicar en redes» si el local la tiene) | Vídeo de tus platos | `video-platos` | Vídeo de tus platos (`VIDEO_PLATOS_TEST`) |
| Vídeos para tus redes · «Pintados» | Taller de Animaciones | `taller` | — |

### Mi carta

Platos, precios, vinos y bebidas.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Platos y precios · «Platos» | Platos | `dishes` | — |
| Juegos con tu carta | — (nueva, C35) | `experiencias` | Juegos con tu carta (`EXPERIENCIAS_TEST`) |
| Platos y precios · «Traer tu carta» | Pedido, abajo del todo | `order, una parte` | Alta desde la carta (`M04_TEST`) |
| Platos y precios · «Alérgenos» | Pedido, arriba | `order, una parte` | Firma de alérgenos (`RESTAURANT_KITCHEN_REVIEW_TEST`) |
| Extras y agotados · «Agotados y extras» | Pedido | `order` | Disponibilidad rápida; Extras para toda la carta y plato a plato; La bolsa del pedido |
| Extras y agotados · «Para montar» | Pedido, abajo del todo | `order, una parte` | Platos para montar (`CONFIGURADOR_TEST`); Monta tu bol (`BOL_TEST`) |
| Tu tienda | Pedido, solo con la tienda abierta | `order, una parte` | Portada, carta comercial, menú combinado y tema (`TIENDA_TEST`) |
| Bebidas | Bebidas | `beverages` | — |
| Vinos | Bodega | `cellar` | La pared, las baldas y los vinos; El sumiller (`SUMILLER_TEST`); Tu bodega desde el móvil (`BODEGA_MOVIL_TEST`) |
| Platos y precios · Lo que cuenta tu equipo | Guía de servicio | `negocio-guia` | Cómo se sirve cada plato, qué contar y el repaso de antes del turno. Privada: dueño, encargado y editor escriben; cocina y atención leen, en el móvil (`GUIA_SERVICIO_TEST`) |
| Platos y precios · Lo que te deja | Costes | `negocio-costes` | Coste, receta y margen de cada plato, y la despensa. Solo el dueño (`COSTES_TEST`) |
| Turnos y averías · Temperaturas y limpieza | Temperaturas y limpieza | `negocio-higiene` | Cada cámara con su medida, lo que toca limpiar, el mes y su hoja para imprimir. Dueño, encargado y cocina. Dormida (`HIGIENE_TEST`) |
| Platos y precios · Lo que entra y se tira | Compras y mermas | `negocio-compras` | La compra que llega, lo que se tira y por qué, por semanas. Apuntan dueño, encargado y cocina; los euros, solo el dueño (`COMPRAS_TEST`) |
| Envases para llevar | Envases | `negocio-envases` | Tipo, color y logotipo del envase (`CAJA_TEST`) |

### Mi web

Tu nombre, tus textos, tus fotos y tu contacto.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Nombre, logo y colores | Marca | `brand` | — |
| Textos · «Textos» | Contenido | `content` | — |
| Textos · «Español e inglés» | Idiomas & Story | `class6` | — |
| Fotos y vídeos · «En tu web» | Media | `media` | Mis fotos en todos tus aparatos (`FOTOS_NUBE_TEST`) |
| Fotos y vídeos · «Biblioteca» | Biblioteca | `library` | — |
| Contacto, horario y mapa · «Contacto y horario» | Visita | `visit` | — |
| Productores | Productores | `producers` | — |
| Recuerdos de la casa | Memorias | `memories` | La cuerda de los recuerdos (`ENTRADA_CUERDA_TEST`); El tocadiscos (`TOCADISCOS_TEST`); El pasillo (`PASILLO_TEST`); La rueda de los años (`RUEDA_TEST`) |
| Contacto, horario y mapa · «Mapa, redes y WhatsApp» | Módulos | `modules` | — |
| Salir en Google | SEO · GEO | `seo-geo` | — |

### Efectos

Adornos para tu web. Con dos o tres basta.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Portadas de cine (abrir con impacto) | Hero de portada | `hero-portada` | Las 19 portadas (`HEROES_WOW_TEST`) |
| Corte de katana (abrir con impacto) | Katana Viva | `katana` | Katana Viva (`KATANA_TEST`) |
| Carta que se toca (enseñar toda la carta) | Carta Viva | `carta-pop` | Carta Viva (`CARTA_POP_TEST`) |
| Un plato por pantalla (enseñar toda la carta) | Carta a pantalla completa | `carta-pantalla` | Carta a pantalla completa (`CARTA_PANTALLA_TEST`) |
| Cajón de etiquetas de vino (enseñar toda la carta) | El archivo de etiquetas | `archivo-etiquetas` | El archivo de etiquetas (`ARCHIVO_ETIQUETAS_TEST`) |
| Lista y foto a la vez (enseñar toda la carta) | Carta sincronizada | `synced-catalog` | — |
| Muro de platos (enseñar toda la carta) | Muro | `menuWall` | — |
| Cinta de platos (enseñar toda la carta) | Cinta | `conveyor` | — |
| Mesa que gira (enseñar toda la carta) | Mesa giratoria | `turntable` | — |
| Arma tu menú (enseñar toda la carta) | Arma tu plato | `composer` | — |
| Medidor de picante (enseñar toda la carta) | Medidor | `meter` | — |
| El plato por capas (lucir un plato) | Anatomía | `anatomy` | La hamburguesa al bajar (`HAMBURGUESA_TEST`) |
| Ver por dentro (lucir un plato) | Rayos X | `xray` | — |
| Lupa (lucir un plato) | Lupa | `loupe` | — |
| Destapar el plato (lucir un plato) | Destapar | `uncover` | — |
| Se emplata solo (lucir un plato) | Emplatado | `staged-plating` | — |
| Luz sobre el plato (lucir un plato) | Luz | `relight` | — |
| Cambio de sabor (lucir un plato) | Superficie | `surface-swap` | — |
| Cómo se hace, paso a paso (contar cómo lo haces) | Proceso | `process-story` | — |
| Pizza: de la masa a la caja (contar cómo lo haces) | Obrador | `oven-to-box` | — |
| Del crudo al horneado (contar cómo lo haces) | Horno | `oven-journey` | — |
| Kebab: del asador al pan (contar cómo lo haces) | Kebab | `doner-journey` | — |
| Tu local desde arriba (enseñar tu local) | La casa abierta | `casa-abierta` | La casa abierta (`CASA_ABIERTA_TEST`), con «Siéntate y mira» en las salas que tienen mesas con foto (`VISTA_MESA_TEST`) |
| Paseo por el local (enseñar tu local) | Visita 2.5D | `immersive-visit` | — |
| Escenas de tu casa (dar ambiente) | Momentos | `momentos` | Las 20 escenas y la pizarra desde el móvil |
| Cómo se mueve tu carta (dar ambiente) | Motion | `motion` | Carta apilada y comparar dos platos |

### Ajustes

Publicar, copias, equipo y plan.

| Nombre nuevo | Hoy | Clave | Lleva dentro (módulo) |
|---|---|---|---|
| Publicar y copias | Proyecto | `project` | Mis restaurantes, publicar y ver la publicada; Deshacer, rehacer e historial; Descargar, traer y restaurar una copia; Letra legible en todo el Studio (`STUDIO_LEGIBLE_TEST`); Textos claros en español e inglés (`STUDIO_PALABRAS_TEST`) |
| Equipo y plan | Equipo y plan | `negocio-equipo` | Equipo y permisos (`EQUIPO_TEST`); «Quién ve qué» (`EQUIPO_STUDIO_TEST`); La hoja de tu local, `hoja-local.html` (`HOJA_LOCAL_TEST`); «¿Se ha acabado algo?» en la bandeja y en «Hoy» del móvil (`AGOTADO_YA_TEST`); Plan del restaurante |
| Empezar desde un ejemplo | Galería | `gallery` | — |
| Lo próximo | Servicios | `services` | — |
| Herramientas comerciales | Herramientas comerciales | `sales-tools` | — |

### Las 55 páginas

El orden nuevo no toca ninguna.

| Grupo | Desde dónde se abren | Páginas |
|---|---|---|
| Las que ve tu cliente | Tu web, un QR o un mensaje | `index.html`, `reservar.html`, `espera.html`, `cuenta.html`, `q.html`, `mesa.html`, `mesa-pedir.html`, `cuenta-mesa.html`, `opinion.html`, `sumiller.html`, `tu-fiesta.html`, `configurador.html`, `seguimiento.html`, `mientras-esperas.html`, `libro.html`, `invitacion.html`, `evento.html`, `camara.html`, `voz.html`, `accion.html`, `experiencias.html`, `noches.html`, `plato.html` |
| Las de tu equipo | Inicio, Sala y Efectos | `pantalla.html`, `pizarra.html`, `studio-movil.html`, `tu-semana.html`, `costes-ensayo.html`, `compras-ensayo.html`, `prevision-ensayo.html`, `higiene-ensayo.html`, `locales-ensayo.html`, `cierre-ensayo.html`, `llegada-ensayo.html`, `terraza-ensayo.html`, `ritmo-ensayo.html`, `extras-ensayo.html`, `guia-ensayo.html` |
| El recuerdo de lo que han probado | La página del QR de la mesa | `recuerdo.html`; muestra: `recuerdo-ensayo.html` (`RECUERDO_TEST`) |
| Muestras para probar | El botón «Probar» de cada sección | `archivo-etiquetas-ensayo.html`, `versiones-ensayo.html`, `vista-mesa-ensayo.html`, `bol-ensayo.html`, `caja-ensayo.html`, `carne-ensayo.html`, `carta-pantalla-ensayo.html`, `carta-pop.html`, `casa-abierta-ensayo.html`, `entrada-cuerda.html`, `espera-ensayo.html`, `hamburguesa-ensayo.html`, `hero-portada.html`, `juegos-ensayo.html`, `katana-viva.html`, `momentos.html`, `pasillo-ensayo.html`, `rueda-anos.html`, `sellos-ensayo.html`, `sumiller-ensayo.html`, `taller-animaciones.html`, `tocadiscos-noches.html`, `video-platos.html`, `qr-plato-ensayo.html` |
| Catálogos de portadas y escenas | Su contenido está en Portadas de cine y en Escenas de tu casa | `heroes-wow.html`, `heroes-wow-lote2.html`, `heroes-wow-lote3.html`, `heroes-wow-lote4.html`, `heroes-wow-lote5.html`, `heroes-wow-lote6.html`, `momentos-antojo.html`, `momentos-cena.html`, `momentos-horas.html`, `momentos-mantel.html`, `momentos-oficio.html`, `momentos-vista.html`, `momentos-volver.html` |
| Las de Food Studio | Herramientas comerciales y nuestras pruebas | `home-comercial.html`, `legal.html`, `visita.html`, `prepago.html`, `reservas.html` |

## 4. Garantías

Contado el 29/12 abriendo el Studio sección por sección: 2.575 botones, 2.556 casillas y 594 ajustes. Está en [`STUDIO-CENSO-29-12.json`](STUDIO-CENSO-29-12.json). No incluye «Herramientas comerciales» ni «Tu tienda», que no estaban abiertas: se cuentan en la fase 0.

1. **Se mueve, no se reescribe.** Cada sección conserva su `data-panel`, su código y sus campos.
2. **La barra `.studio-nav` sigue en la página.** 48 archivos dependen de ella y muchos se colocan delante de «Proyecto». El menú nuevo la maneja; no la sustituye.
3. **No cambia ningún dato guardado.** Lo hecho con un menú se abre igual con el otro.
4. **Dormido y con vuelta atrás.** Un interruptor por local.
5. **Lo que llegue sin zona sale en «Sin colocar»** y la prueba da rojo.
6. Partes de una sección en sitios distintos (`order`, `project`): se filtran, como ya hace `accesos-studio.js` con `data-negocio`. No se copian.

**Para poder fusionar:**

| Prueba | Qué la pone en rojo |
|---|---|
| El censo, antes y después | Que falte un botón, una casilla o un ajuste, o que una sección salga dos veces |
| Las 119 pruebas que ya usan el menú (99 en GitHub, 20 a mano) | Que falle una que hoy pasa. No se retocan para que pasen |
| Los trabajos de verdad, con el menú de hoy y con el nuevo | Que uno no se termine o deje un dato distinto |
| Las 55 páginas, antes y después | Un error nuevo o un enlace roto |
| Direcciones directas: `?herramientas=1`, `?review=…`, `?tienda=…`, `?cloud=1` | Que alguna no llegue a su sitio |
| Móvil, teclado, español e inglés, Chromium y motor de Safari | Menos de 44 px, algo cortado o sin traducir |

**Trabajos que se recorren enteros:** entrar y recuperar la contraseña; cambiar un plato y verlo; publicar y volver atrás; descargar y traer una copia; dos personas a la vez; pedido, cobro de prueba y cocina; reserva y espera; QR de mesa y avisos; club, puntos y sellos; carta desde una foto; vinos desde el móvil; fotos en todos los aparatos; equipo; cambiar de restaurante; encender y quitar un efecto.

**Repetidos de hoy:** dirección, teléfono y horario en `visit.*` y `modules.location.*` (datos distintos: se juntan en dos pestañas y se avisa si no coinciden). Nueve ajustes salen también en `seo-geo` (mismo dato: se quedan y se dice).

## 5. Cómo es cada sección por dentro

1. **Dónde estoy:** nombre, frase, imagen y si está en tu web.
2. **Lo que más se usa,** a la vista y con un solo botón principal.
3. **Lo demás,** plegado en «Más opciones», con su nombre.
4. **Ver en tu web,** siempre igual y en el mismo sitio.

- **Imágenes:** de nuestra biblioteca y que digan de qué va la sección. Si una foto no aclara, un dibujo. Sin relleno.
- **Botones:** «Ver en tu web» (hoy hay 29 formas), «Probar», «Deshacer», «Rehacer», «Descargar una copia», «Elegir una foto», «Quitar» (se recupera) y «Borrar» (pregunta antes). Flechas y aspas, a 44 px y con nombre.
- **Navegación:** se ve la zona; el botón de atrás vuelve a la sección anterior; cada sección tiene su dirección; al entrar sigues donde estabas; avisa si hay algo sin guardar; teclado y 320 px.

## 6. Quién ve qué

Lo que cada uno puede tocar lo sigue mandando el servidor ([`FS08-IDENTIDAD-EQUIPO.md`](FS08-IDENTIDAD-EQUIPO.md)). Esto es solo lo que enseña el menú.

| Persona | Ve |
|---|---|
| Dueño | Todo |
| Responsable | Todo, menos el plan y sus pagos |
| Quien prepara la carta | Mi carta, Mi web y Efectos. No publica |
| Sala | Día a día y Clientes |
| Cocina | Solo Pedidos |

## 7. Fases

Cada una va dormida, con pruebas y con capturas de antes y después. La siguiente no empieza hasta que Juan vea la anterior.

| Fase | Qué | Terminada cuando |
|---|---|---|
| 0 · C22 · **hecha** | La foto de antes: el censo y la prueba que lo compara | Se pasa dos veces y sale igual |
| 1 · C22 · **hecha y fusionada, dormida (#421)** | Orden y nombres: zonas, Inicio, galería de efectos, imágenes, estado, fuera el cursor de adorno | Las 59 a 3 pulsaciones o menos, el censo cuadra y no hay jerga en menús ni títulos |
| 2 · C23 (fusionada y dormida el 29/12, #423, menos «quién ve qué»: necesita un cambio en la base) | Las seis parejas y las piezas de «Pedido», con pestañas. Quién ve qué, según su permiso. Día a día y Clientes a todo el ancho. En «Vinos», un paso claro al móvil para escanear botellas | No se pierde nada a medias al cambiar de pestaña |
| 3 · C16 · **aprobada por Juan, fusionada y dormida (29/12, #424)** | Letra legible: ni un texto por debajo de 12 px (eran 5.661). Ver [`STUDIO-LEGIBLE.md`](STUDIO-LEGIBLE.md) | Cero por debajo de 12 px y de 4,5 de contraste |
| 4 · C24 · **aprobada por Juan, fusionada y dormida (29/12, #433)**. Ver [`STUDIO-PALABRAS.md`](STUDIO-PALABRAS.md) | Textos por dentro: ayudas, avisos, botones y las 80 casillas sin etiqueta | Alguien de fuera lo entiende sin preguntar |
| 5 · C17 y C19 · **aprobada por Juan y dormida (29/12)**. Ver [`TU-MARCA.md`](TU-MARCA.md) | Tu marca en todas partes y manual A4 | Se distinguen tres locales sin leer el nombre |
| 6 · C18 · **hecha (29/12)**. Ver [`REGLAS-DE-LA-CASA.md`](REGLAS-DE-LA-CASA.md) | Habilidad propia con todas las reglas y prueba automática | Una pieza sin zona, con jerga o con letra pequeña no pasa |

## Publicar en redes (C26, pedido por Juan el 29/12)

«Aquí el profesional tiene que tener fácil calendario para publicaciones y botones para publicar en sus redes, y también WhatsApp para sus clientes. Y que desde aquí pueda subir fotos y vídeos propios y añadirles texto.»

Sustituye a «Vídeos para tus redes» en la zona Clientes. No quita nada: los vídeos con tus fotos y los pintados siguen dentro.

| Pieza | Qué hace | Qué hay ya | Necesita permiso de fuera |
|---|---|---|---|
| **A · Tu material** | Subir fotos y vídeos propios, o cogerlos de «Fotos y vídeos» y de la Biblioteca. Ponerles texto encima y escribir el texto de la publicación | Subir una foto suelta para el vídeo. No se puede subir un vídeo | No |
| **B · Botones** | Uno por red, con su formato. En el móvil abre la hoja de compartir con el archivo dentro. En el ordenador descarga el archivo, copia el texto y abre la red | «Descargar» y «Compartir» en los dos creadores de vídeo | No |
| **C · Calendario** | Mes y semana, arrastrar una publicación a otro día, ideas de su carta y sus fechas, y un aviso cuando toca | Nada | El calendario no. El aviso por correo es un envío: pide el sí de Juan |
| **D · Publicar solo** | A su hora, sin tocar nada | Nada | Sí: cuentas de empresa y la autorización de cada red (J5) |

**WhatsApp a sus clientes.** Hay dos cosas distintas:
- *Uno a uno o en su Estado:* mensaje preparado que el dueño envía desde su propio WhatsApp. Va con la pieza B.
- *A todos a la vez:* pide cuenta de empresa y el permiso de cada cliente, guardado con su fecha, y una forma de darse de baja. Va con la pieza D. Antes, el visto bueno del abogado (V3).

**Reglas.** El Studio no dice «publicado» si solo ha abierto la red: dice «preparado», y el dueño lo marca. Sin fecha límite inventada ni horas «mejores» sin datos suyos. Las condiciones y límites de cada red se comprueban en su documentación oficial antes de construir la pieza D.

**Orden propuesto:** C27, A, B, C. La D, cuando haya cuentas.

**Hecho y fusionado el 29/12 (#422), dormido:** C27, A, B y C. Ver [`PUBLICAR-EN-REDES.md`](PUBLICAR-EN-REDES.md).

## 8. Lo que decide Juan

1. El reparto en 6 zonas.
2. «Vinos» en Mi carta. Recomendado: sí.
3. «Vídeos para tus redes» en Clientes. Es la más dudosa.
4. ¿Ocultar los efectos que no van con el tipo de local? Recomendado: no; primero los que le van bien.

**Prueba antes de construir:** 14 encargos en una maqueta que se pulsa. Si alguien de un restaurante acierta 12 de 14, el orden vale. Si no, se cambia la maqueta.

**Sin probar todavía:** con gente de un restaurante, y en móvil, tableta y caja de verdad.
