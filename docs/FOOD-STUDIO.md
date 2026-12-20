# Food Studio · Guía de desarrollo para Restaurant Studio

> **Nota del 20/12/2026.** Esta guía es del 15/12, antes de implementar. Las 19 fichas ya están en `main`. Lo que falta de cada una y el orden de trabajo están en [`PLAN-UNIFICADO.md`](PLAN-UNIFICADO.md). Las secciones 3 y 4 («qué falta», «primera entrega») describen el estado de entonces.

**Auditoría del 15 de diciembre de 2026** · [Base main 328607d](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/328607df64b5df854daa42f7f952ee797bc4336c) · 32 imágenes, 30 contenidos únicos, 2 copias adicionales. Esta entrega es de análisis y planificación. Ninguna tarea FS se considera implementada por aparecer en este documento.

## 1. Decisión de producto

**Empezar por una carta de compra rápida que funcione con el catálogo de cada restaurante.** El usuario que llega con hambre debe poder encontrar un producto, ver sus opciones, montar un menú y entender el precio sin recorrer todas las escenas. Mantener las experiencias de LÚMINA, MAREA, Horno y Kebab como otra forma de llegar a la misma ficha y a la misma bolsa.

El mayor ahorro está en reutilizar la ficha compartida, el pedido y el compositor. El mayor riesgo está en confundir una bolsa local con un pedido aceptado por cocina. Las fotos muestran pantallas. No demuestran integraciones, cobros, IA activa, políticas de permisos, cumplimiento legal ni disponibilidad en tiempo real.

| Prioridad propuesta | Qué ofrecer al restaurante | Qué demostrar para avanzar |
|---|---|---|
| A · Venta visual | Carta rápida, destacados, categorías, ficha, combo y bolsa | Un local configura una oferta en Studio y la prueba en móvil sin proveedor |
| B · Operación | Locales, recogida, reparto, horarios, pedidos, seguimiento y equipo | Un proveedor de prueba acepta una orden una sola vez. Otro local no la ve |
| C · Retención | Perfil, favoritos, puntos, atención, reseñas y panel de negocio | Consentimiento y borrado verificables. Ingresos conciliados con operaciones reales |
| D · Herramientas creativas | Edición de fotografía y asistente con revisión humana | Original intacto, coste acotado y borrador reversible |

**Lo que conservaría de la referencia.** Una acción principal por pantalla, buscador accesible, precio junto a la decisión, imagen grande, combinación visual de productos, progreso del pedido y acceso rápido de cocina. En móvil priorizar la compra con una mano. En Studio priorizar búsqueda, filtros, edición y errores recuperables.

**Lo que descartaría.** Copiar la marca, el rojo fijo, los textos y los activos de la referencia. No imponer una tienda a un restaurante que solo reserva. Evitar pedir registro para leer la carta, recargar la home con nueve secciones obligatorias, mostrar cifras ficticias como ventas o sustituir el TPV del local. Confirmar derechos antes de reutilizar cualquier recurso comercial. Mantener los ejemplos fuera del producto público.

**Cómo leer esta guía.** R identifica una imagen y FS una tarea propuesta. Los números de ficha corresponden al plan de 70 y Class identifica motores del código. Por ejemplo, Class 35 es el compositor y ficha 35 es captura de menú. Los números FS no sustituyen al plan. Leer primero la matriz de la sección 3, después ejecutar FS01 según la sección 4. Las secciones 5–8 contienen el resto de tareas. La sección 9 define el contrato de servidor y la 10 la entrega.

## 2. Inventario visual verificable

Cada R abre el original fijado al commit. La última columna indica la acción propuesta. Se revisaron las capturas y sus textos visibles. Las variantes árabes aportan evidencia de composición de derecha a izquierda. La fidelidad lingüística requiere revisión nativa.

| Ref. | Pantalla y evidencia visible | Aplicación |
|---|---|---|
| [R01](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/046beeb7-5271-4868-93bf-d8167528ede1.jpg) | Categorías de administración. Contadores por estado y lista de grupos.|FS02 · ordenar y archivar sin dejar platos huérfanos. |
| [R02](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/0fcf10f0-bba1-4ba0-a245-e17519dc23b6.jpg) | AI Studio. Original, resultado, fondo, luz, instrucción y guardar borrador.|FS18 · comparación y aprobación, conservar ingredientes. |
| [R03](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/11b688f5-0b3f-49fc-a745-c7af7ef97b9b.jpg) | Editor de inicio. Declara nueve bloques, visibilidad, arrastre y edición. Solo parte de la lista es legible.|FS03 · registro configurable. No inventar los dos bloques fuera de vista. |
| [R04](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/2d30ec70-3c1f-48a6-90d9-7571009a878b.jpg) | Mi cuenta. Puntos, pedidos recientes, guardados, direcciones y perfil.|FS14 y FS15 · cliente y club. |
| [R05](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/4f2ac98a-e019-4fb3-9b84-035be87d2797.jpg) | Resumen de gestión en árabe. Navegación invertida y gráficos.|FS06 y FS16 · RTL en administración. |
| [R06](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/4f697a53-119f-4b11-af7e-1d35532b0d3a.jpg) | Pedido del cliente. Progreso desde pendiente hasta entrega, líneas y costes.|FS13 · seguimiento por modalidad. |
| [R07](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/52bb290a-bc13-4a6b-8f78-90fef8adfb15.jpg) | Acceso del personal. Correo, contraseña y selector de idioma.|FS08 · separar identidad de personal y comensal. |
| [R08](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/58e99d71-1d1e-4b26-89ff-50301f002205.jpg) | Pedidos internos. Filtros de estado, modalidad, fecha y búsqueda.|FS12 · cola operativa con concurrencia. |
| [R09](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/65a19890-bcfb-48d5-944e-683ed57a18e8.jpg) | Checkout. Contacto, recogida o entrega, dirección, resumen y tarjeta.|FS10 y FS11 · confirmar y cobrar con proveedor. |
| [R10](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/746a069c-9c41-494e-8b7c-92a2df299664.jpg) | Historia del restaurante. Titular, fotografía de cocina y relato.|FS03 · sección editorial opcional. |
| [R11](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/897d6c49-4fef-4b08-a5ef-337895297161.jpg) | Contacto. Información y formulario de mensaje.|FS17 · atención con privacidad. |
| [R12](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/89e191e4-ea7e-4de6-b458-fac783bdd64a.jpg) | Carta. Buscador, categorías con iconos, tarjetas, favoritos y precios.|FS01 y FS14 · compra rápida. |
| [R13](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/9ab33a8a-a932-4295-a1f7-6126330a7f30.jpg) | Carta en árabe. Orden visual y controles invertidos.|FS06 · navegación RTL. |
| [R14](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/a58ee402-99c8-42d1-b4dd-70872476e121.jpg) | Locales. Código postal, recogida o reparto, mapa, cocina, horarios y preparación.|FS09 · cobertura y alternativa en lista. |
| [R15](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/bcd1ada9-7b32-4979-a286-4ea79bc29877.jpg) | Edición de producto. Información, extras, publicación y disponibilidad.|FS02 y FS04 · editar sin duplicar la carta. |
| [R16](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/be5e92d2-fe9a-4ea0-96d8-8de059621303.jpg) | Clientes. Búsqueda, verificación, altas, bajas y puntos.|FS14 y FS15 · acceso por rol y minimización. |
| [R17](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/c2bd3667-0e80-41e7-8d4d-fa7b8e9c8d95.jpg) | Portada de escritorio. Producto principal, búsqueda, accesos, selector de tema e idioma.|FS03 y FS06 · entrada de tienda por marca. |
| [R18](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/cd144653-4391-45fa-b3ec-c10d27ecfd41.jpg) | Equipo. Personas, roles y usuarios sin rol.|FS08 · invitación, permisos y baja. |
| [R19](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/cf9c8780-d029-41d2-b37a-31359623a483.jpg) | Carrito. Cantidades, subtotal, cupón, modalidad, dirección y sugerencia.|FS07 y FS10 · desglose y revalidación. |
| [R20](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/de339422-b565-46c8-96a5-247c55d58473.jpg) | Constructor de menú. Principal, acompañamiento y bebida obligatorios con composición visual.|FS05 · extender Class 35. |
| [R21](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/e48bb25f-be87-451e-9c70-4ed16d1d543b.jpg) | Ficha de oferta. Precio conjunto, ahorro y suplemento por elección.|FS05 y FS07 · reglas de promoción. |
| [R22](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/e834d432-dc20-4496-bdbd-d50fd87c64ba.jpg) | Populares y combo destacado. Cuatro tarjetas, favoritos, precio y compra.|FS01 y FS03 · selección editorial hasta disponer de datos. |
| [R23](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/ed754517-18f8-4fb2-9eec-b32b90009db5.jpg) | Detalle de pizza. Ingredientes, alérgenos, reseñas, instrucciones, cantidad y total.|FS04 y FS17 · ficha compartida. |
| [R24](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/ee06ec33-579b-41e1-a569-68a1e5b0effb.jpg) | Administración de carta. Publicados, ocultos, agotados y destacados.|FS02 · filtros y estados independientes. |
| [R25](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/ee1f04b2-e611-40f9-b1a3-40566d9e7bda.jpg) | Ajustes. Perfil, contraseña, cocinas, mapa, horario y minutos de preparación.|FS08 y FS09 · separar cuenta y sede. |
| [R26](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/f2413fb8-7500-4f83-8c98-3f544f0f5519.jpg) | Panel. Ingresos, pedidos, ticket medio, preparación y categorías.|FS16 · indicadores trazables y cola. |
| [R27](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/f727110b-b00c-4cec-86ce-4a70458041bf.jpg) | Inicio en árabe. Hero invertido, navegación y categorías.|FS06 · revisar textos mixtos y botones. |
| [R28](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/570b70bf-5dfa-4a86-947a-18ff10b62af6-mobile.webp) | Detalle móvil. Pestañas y navegación inferior persistente.|FS04 y FS06 · acciones alcanzables sin tapar contenido. |
| [R29](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/6a488763-c7fc-4d3b-8f91-1c946eee9319-mobile.webp) | Inicio móvil. Dirección de entrega, pedido y barra inferior.|FS03 y FS09 · ubicar sin geolocalización forzada. |
| [R30](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/a319bb72-052c-4f3e-9f3a-bd8b084656f7-hero-600-343a6bf5d737%20%281%29.webp) | Montaje vertical. Portada, carta, ficha y panel en temas claros y oscuros.|FS03, FS06 y FS16 · sistema de diseño compartido. |
| [R31](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/a319bb72-052c-4f3e-9f3a-bd8b084656f7-hero-600-343a6bf5d737%20%282%29.webp) | Copia exacta del montaje R30.|Sin tarea adicional. Conservar el original. |
| [R32](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/328607df64b5df854daa42f7f952ee797bc4336c/NUEVAS%20FOTOS%20SAAS/a319bb72-052c-4f3e-9f3a-bd8b084656f7-hero-600-343a6bf5d737.webp) | Copia exacta del montaje R30.|Sin tarea adicional. Conservar el original. |

## 3. Qué existe y qué falta en main

La columna «Falta» delimita lo que esta revisión no encontró operativo en la base indicada. Antes de empezar una rama, comprobar cambios posteriores y PR abiertas. En particular #195 trata el relevo, #196 ensaya publicación, #197 corrige el foco de lectura y #198 desarrolla reservas visuales. No asumir que están fusionadas.

| Base verificable en el repo | Capacidad reutilizable | Falta para la referencia |
|---|---|---|
| `restaurant-reading.js`, `class28-synced-catalog-model.js`, `class38-menu-wall-engine.js` | Lectura por categoría en ensayo, carta sincronizada y muro visual | Búsqueda transversal, rejilla comercial, destacados por local y acceso directo a compra |
| `class21-unified-product-detail.js`, `kitchen-review.mjs`, `restaurant-producers.js` | Ficha y procedencia, revisión de cocina en ensayo | Instrucción por línea, pestañas integradas, reseñas verificadas y publicación de información alimentaria validada |
| `class32-order-model.js`, `class32-order-engine.js`, `class32-order-studio.js` | Bolsa local, variantes, extras, cantidades, agotados, límites de hornada y nota general. Salidas simulated, whatsapp y link | Precio autorizado, cupones, capacidad compartida, pago y orden persistente. Abrir WhatsApp no prueba una venta |
| `class35-composer-model.js`, `class35-composer-engine.js`, `class35-composer-studio.js` | Grupos de menú, caja mixta y composición visual. Suma de platos y alta individual | Identidad conjunta, precio fijo, sustituciones, ahorro real y edición atómica |
| `project-model.js`, `class4-store.js`, `class20-modules-studio.js`, `class51-studio-nav-groups.js` | Proyecto v5, adaptación de módulos y navegación de Studio | Editor de bloques comerciales, estados de catálogo y publicación autorizada por sede |
| `restaurant-special.mjs`, `restaurant-pairing.js`, `restaurant-journey.mjs` | Especiales, sugerencias de bodega y medición de pasos | Vigencia compartida del descuento, atribución de compra confirmada e informe conciliado |
| `class6-product.js`, `menu-english.mjs`, `restaurant-mobile-navigation.js` | ES/EN, inglés de carta en prueba, barra móvil | RTL completo en tienda y administración, formato regional, temas y navegación de cuenta |
| `class16-location-maps.js`, `class43-immersive-visit-engine.js`, `class41-reservations-engine.js` | Mapa, visita y elección de mesa piloto | Directorio de cocinas y cobertura postal. Una mesa disponible no implica capacidad de reparto |
| `class17-social-reputation.js`, `class18-whatsapp-contact.js`, `review-replies.js` | Canales externos y borrador de respuesta | Atención trazable, moderación, vinculación con pedidos y permisos de datos |
| `restaurant-media.js`, `restaurant-media-picker.js`, `restaurant-photo-editor.js` | Selección y edición de fotos | Comparador original/resultado, generación autorizada con coste y trazabilidad |
| `restaurant-cloud-preview.js`, `api/restaurant-preview-config.js`, `supabase/candidates/` | Persistencia privada de ensayo y candidatos de roles e historial | Autorización comercial de personal y cliente, separación entre locales y publicación de revisión aprobada |
| `integrations/pos-ledger.mjs`, `restaurant-operations.js` | Libro de eventos, duplicados y conciliación con datos ficticios. Apertura y cierre de sala | Servidor de pedidos, conector real, cola diaria y panel con fuente verificada |

**Límite importante.** La API del árbol auditado está dedicada a configuración de Preview. No convertirla en API de pagos. La configuración de un proyecto contiene contenido y referencias. Clientes, direcciones, tokens, pedidos y puntos deben vivir fuera del JSON exportable y del código cliente.

## 4. Primera entrega lista para iniciar · FS01

**Objetivo** · R12, R22, R29. Encontrar una pizza desde móvil en un local de prueba y abrir la ficha existente conservando foco, filtros y estado. Prioridad A. Sin dependencia externa para prototipo. Producción espera 05. Fichas 06, 07, 10, 13, 17 y 18.

1. Leer `docs/RELEVO-ACTUAL.md`, `docs/CONTINUIDAD.md`, `docs/FICHA-07-LECTURA.md`, `docs/CLASS-32-ORDER.md` y `docs/CLASS-35-COMPOSER.md`. Comprobar #197 antes de compartir lógica con lectura. Partir del último main limpio y crear `codex/fs01-carta-comercial`.
2. Crear **primero** `tests/fs01-catalog.mjs`. Sembrar dos locales ficticios A y B con el mismo identificador de plato en cada uno. En A, incluir «Pizza de rúcula», «Pizza blanca» agotada, un plato oculto, uno sin precio, uno con variantes y una bebida. En B, un precio distinto. Probar categorías, búsqueda sin tilde, vacíos y aislamiento antes de construir la interfaz.
3. Proponer `commerce/catalog.mjs` con funciones puras `buildCatalog` y `filterCatalog`. Seguir en `restaurant-reading.js` la carga progresiva de Pedido, lectura de platos, pizzas de órbita activa, bebidas de Bodega, traducciones y normalización de `modules.order`. Invocar `RestaurantOrderModel.catalog` y unir con la información descriptiva por id. No mutar el objeto del Studio. Detectar id repetido dentro del local y bloquear su publicación.
4. Filtrar primero por sede, revisión y visibilidad. Indexar nombre, descripción y categoría traducidos con normalización Unicode y búsqueda tolerante a acentos. Las claves estables no son los nombres traducidos. Aplicar texto y categoría conjuntamente. Mantener el orden editorial. La categoría sin nombre se agrupa en «Platos». El precio ausente se muestra «Consultar». Un precio de cero explícito es distinto.
5. Crear `commerce/storefront.mjs` y `styles-commerce.css` bajo una raíz propia. En `class4-runtime-guard.js` cargar solo con `?tienda=ensayo` hasta disponer de bandera por sede. Importación única y limpieza de listeners al desmontar. Con la opción apagada no cargar medios ni sustituir portada, reservas o navegación. El parámetro solo habilita una demo ficticia.
6. Composición propuesta. Buscador con etiqueta, categorías con texto e icono, contador anunciado, tarjetas con relación de imagen estable y botón «Ver opciones» si hay variantes. Una columna a 320 si no caben dos. Hasta cuatro en escritorio. Botón de favoritos separado de la ficha. Reutilizar la navegación móvil sin superponer otra barra. Conservar última búsqueda al regresar desde el detalle.
7. Seguir el patrón de apertura de Class 38 hacia Class 21. El evento `restaurant:dish-detail-open` anuncia la apertura a Pedido. No dispararlo como sustituto de la ficha. Delegar las líneas a Class 32. Si Pedido está desactivado se permite leer la carta sin comprar. Ante `restaurant:config-applied`, actualizar precio, visibilidad y agotados conservando el foco por id o devolviéndolo al encabezado si desaparece.
8. Crear `tests/fs01-storefront-e2e.mjs`. Verificar consulta «rucula», resultado único, limpiar, categoría vacía, teclado, cerrar ficha, actualización de 18 a 19 €, desactivar el plato mientras está abierto, recarga y cambio a B. Confirmar que no hay pedidos, errores de consola ni peticiones de tienda con el módulo apagado. Comprobar las rutas de lectura y home originales.
9. Entregar PR con capturas externas de 390 y 1440, evidencia de ambos modos y recorrido de 30 segundos. Desactivar la bandera revierte la interfaz. Siguiente tarea FS02. Si #197 está cambiando código común avanzar en modelo y fixtures sin modificar esa rama.

**Ejemplo de contrato propuesto para la vista**, una vez normalizado. El importe es entero en céntimos. La adaptación desde Class 32 se hace una sola vez. No alimentar de vuelta al motor con céntimos donde espera euros.

```json
{
  "locationId": "local-a",
  "revision": 7,
  "currency": "EUR",
  "items": [
    {"id":"p1","categoryId":"pizza","name":"Pizza de rúcula","priceMinor":1800,"status":"available"},
    {"id":"p2","categoryId":"pizza","name":"Pizza blanca","priceMinor":1500,"status":"sold_out"}
  ]
}
```

## 5. Experiencia comercial y Studio

Cada FS es una unidad de producto. Si requiere varias PR separar contrato, interfaz, integración y validación. Las rutas bajo `commerce/` son propuestas nuevas. Conservar los adaptadores de los motores existentes. No depender de una pantalla todavía sin construir para probar el modelo.

### FS02 · Catálogo administrable · R01, R15, R24

**Tras FS01 · fichas 02, 06, 07, 10, 11.** Extender los editores de Pedido, no crear otra lista de platos. Modelar categoría con id, etiquetas por idioma, orden y estado. Separar borrador, publicado, destacado, agotado y archivado. Estados de visibilidad y disponibilidad son independientes. Añadir búsqueda, filtro, recuento y vista previa antes de guardar. Normalizar en Project Model v5 y probar exportar, importar, deshacer y recargar.

**Aceptación.** Archivar una categoría usada exige reasignar platos. Un plato agotado conserva su ficha y bloquea compra. Un borrador no llega a la respuesta pública ni al índice de búsqueda. Dos sesiones que editan la misma revisión reciben conflicto recuperable. Cambiar precio no modifica pedidos aceptados.

### FS03 · Portada modular y campañas · R03, R10, R17, R22, R29–32

**Tras FS01 y FS02 · fichas 10, 31 y 34.** Proponer `modules.storefront.blocks` con id, tipo, posición, visible y referencias. Primer catálogo propuesto de nueve bloques: portada, categorías, destacados, oferta, compositor, ingredientes, entrega, historia y contacto. Los últimos dos son elección de producto. Guardar identificadores de plato, nunca duplicar precios. Limitar destacados a ocho como referencia. Llamarlos «Recomendados» si los elige el local. Ránking automático solo tras FS16.

Añadir en Studio el mismo reordenamiento por arrastre y por botones subir/bajar. Enlazar la historia con las secciones existentes, permitir foto o vídeo y mantener el CTA de reserva. Validar enlaces y fechas en el huso de la sede. **Aceptación.** Ocultar una sección impide su descarga. Moverla con teclado persiste tras recarga. Una oferta caducada desaparece y no deja ancla vacía. Sin configuración se restaura la home actual.

### FS04 · Ficha comprable · R15, R23, R28

**Tras FS01 · fichas 11, 12, 17, 18, 32.** En Class 21 añadir pestañas accesibles para ingredientes, alérgenos y opiniones. Cargar opiniones solo tras FS17. La clasificación alimentaria depende de cocina y de la revisión de receta. Si falta o cambia un ingrediente mostrar «Pendiente de confirmar» y facilitar consulta. No deducir seguridad de la foto, IA o texto libre.

Extender el adaptador de Class 32 con cantidad, variantes, extras y nota opcional por línea de hasta 200 caracteres. Mantener la nota general separada. No registrar texto en analítica ni guardarlo en el proyecto. Revisar `lineKey`, `add`, `sanitize`, `totals` y el resumen. **Aceptación.** Dos líneas iguales con instrucciones distintas se pueden editar por separado. Variante obligatoria sin elegir bloquea añadir. Una suma sin precio válido queda «Consultar». Probar extra agotado, tabulación, zoom y teclado virtual.

### FS05 · Menú combinado con identidad propia · R20, R21, R22

**Tras FS02 y FS04 · Class 35 + Class 32.** Añadir un modo optativo a `modules.composer`. Conservar menú por suma y caja mixta. Definir id de oferta, revisión, periodo, importe base, grupos con mínimo y máximo, ids elegibles, variantes y suplementos. Reutilizar la bandeja del compositor para apilar los recortes de principal, guarnición y bebida. Alternativa textual con controles de selección y total anunciado. La ficha y el constructor llaman a la misma función de cálculo.

```json
{
  "id":"menu-1","revision":2,"baseMinor":1990,
  "groups":[
    {"id":"principal","min":1,"max":1,"options":[{"itemId":"p1","deltaMinor":0}]},
    {"id":"lado","min":1,"max":1,"options":[{"itemId":"patata","deltaMinor":0},{"itemId":"especial","deltaMinor":200}]},
    {"id":"bebida","min":1,"max":1,"options":[{"itemId":"agua","deltaMinor":0}]}
  ]
}
```

**Regla de precio.** Una unidad con guarnición especial cuesta 2190 céntimos, dos cuestan 4380. Si por separado cuestan 2450 por unidad, ahorro de 260 por unidad. Omitir ahorro cuando faltan precios comparables o la diferencia no es positiva. Usar las mismas cantidades, variantes e impuestos. No sumar otra vez los platos al precio fijo.

**Contrato de bolsa.** Una línea del tipo combo guarda id de oferta, revisión, cantidad y elecciones ordenadas por grupo con ids de variante y extras. Los importes enviados por navegador no son autoridad. Usar un adaptador versionado que entienda las líneas antiguas. No pasar un id de combo sin soporte por `sanitize`, que podría descartarlo. Editar y retirar el conjunto de una vez. Descontar ingredientes por componente, incluida cualquier unidad repetida. **Aceptación.** Si se agota la bebida no entra medio combo. Mostrar sustituciones y exigir aceptación. Repetir con dos composiciones y verificar que no se fusionan por error.

### FS06 · Móvil, temas e idiomas · R05, R12, R13, R17, R27–32

**En paralelo tras FS01 · fichas 16–18.** Crear tokens de fondo, tinta, contraste, foco, radio y acento por marca. Probar tema claro, oscuro y preferencia del dispositivo. Barra móvil con Inicio, Carta, Pedidos y Cuenta solo si están activos. Mantener acceso a Reserva. Respetar zona segura y que el teclado no tape el CTA.

Usar `lang`, `dir`, propiedades CSS lógicas, `Intl` y `bdi` para referencias mixtas. Invertir flujo y flechas direccionales, conservar logotipos, fotos, importes y teléfonos legibles. Inglés es idioma aprobado, cada texto requiere revisión. Árabe queda como demostración hasta validación nativa. **Aceptación.** Probar cambio de idioma en carrito sin perder cantidades, navegación por teclado en RTL, números y textos largos, lector, contraste AA, movimiento reducido y zoom 200 %.

### FS07 · Bolsa, promociones y sugerencias · R19, R21, R22

**Tras FS04 y FS05 · fichas 06, 10, 26, 42 y 45.** Extender el cajón de Class 32 con edición del combo, sugerencias basadas en ids disponibles y desglose de artículos, descuentos, gastos e impuestos incluidos. Conservar simulación, enlace y WhatsApp. Separar bolsa por local, moneda y versión. Antes de cambiar sede mostrar qué se perdería y pedir confirmación.

Definir promociones por sede, fechas, subtotal mínimo, exclusiones, límite de uso y acumulación. Por defecto un cupón no acumulable, recalcular al cambiar artículos. FS10 valida y consume el cupón de forma transaccional. **Aceptación.** Dos combos de 2190, descuento fijo de 500 y entrega de 299 dan 4179 céntimos. Al elegir recogida quedan 3880. Probar código expirado, mínimo incumplido y doble canje. No sugerir un alérgeno como seguro.

## 6. Operación, locales y pedidos

**Orden de integración.** Los prototipos pueden usar adaptadores en memoria y datos ficticios. El despliegue comercial depende de 05, de las aprobaciones del plan y de los servicios elegidos por el local. Las URL de ensayo no sustituyen al control de acceso.

### FS08 · Identidad y equipo · R07, R18, R25

**Fichas 01–05.** Separar cuentas de personal, administración de plataforma y compradores. Extender los roles de contenido de 02 con permisos operativos distintos. En una copia desechable crear dos organizaciones, dos sedes y perfiles propietario, editor, cocina, atención y cliente. Implementar invitación caducable, revocación, cierre de sesión y auditoría con sujeto, acción, sede y fecha. Segundo factor administrativo obligatorio también al autorizar operaciones sensibles en servidor.

| Actor | Puede | Debe denegarse |
|---|---|---|
| Visitante | Leer proyección publicada y crear presupuesto permitido | Borradores, listado de clientes y pedidos |
| Comprador | Consultar sus pedidos y preferencias | Leer otro pedido cambiando el identificador |
| Cocina | Leer preparación de su sede y cambiar estados permitidos | Exportar clientes, cobros o roles |
| Editor | Preparar carta y medios del local | Concederse permisos o publicar sin aprobación |
| Responsable | Aprobar en su sede y gestionar equipo según permiso | Acceder a otra organización por una URL manipulada |

**Prueba.** La revocación corta lectura y escritura con la sesión anterior. Un usuario de Auth anónimo no hereda privilegios por tener identificador. Usar permisos por fila y pruebas de API con dos cuentas. Ocultar un botón no basta.

### FS09 · Localizador y capacidad · R14, R25, R29

**Tras FS08 · fichas 04, 21, 39 y 54.** Crear sedes con huso IANA, moneda, horario semanal, excepciones, tiempo de preparación, modalidades, capacidad por franja y zonas de reparto. Primera entrega por código postal con lista de resultados, abierta/cerrada, próxima hora y motivo de rechazo. Separar recogida y reparto. Pedir ubicación precisa solo por acción del visitante. Reutilizar consentimiento y retirada de Class 16 antes del mapa. Mantener la lista al rechazarlo.

**Prueba.** Dos sedes comparten código postal. Una cerrada y otra sin plazas. No prometer entrega. Probar medianoche, festivo, cambio de hora, código no cubierto y geolocalización denegada. La ficha 54 de consola multisede sigue dependiendo de 02 y 21.

### FS10 · Resumen y presupuesto · R09, R19

**Tras FS07 y FS09 · ficha 45 tras 06 y 41.** Priorizar recogida. Reservar reparto para una sede con cobertura, tarifas y responsable definidos. Crear pasos contacto, modalidad, franja, dirección condicional, resumen y confirmación. Permitir invitado con acceso acotado al pedido. Validar también en servidor. Solicitar solo datos necesarios. El estado del formulario no viaja en URL, telemetría ni almacenamiento público.

El servidor crea un presupuesto con caducidad, moneda, revisión, aplicación de cupón y desglose. Ante precio o franja cambiados responder conflicto, mostrar diferencias y pedir aceptación. **Prueba.** Cambiar entrega a recogida elimina tarifa y dirección de la solicitud. Una tarifa desconocida bloquea la confirmación. Simular pérdida de conexión sin vaciar la bolsa.

### FS11 · Pago y alta de la orden · R09

**Tras FS10 · fichas 41, 45, 56 y 60.** 41 depende de 21 y 22. Primero validar el flujo con proveedor de prueba elegido por el local. Usar una pantalla de pago alojada y asociar intento, moneda, importe y presupuesto al pedido provisional. No capturar números de tarjeta. Registrar la notificación firmada del proveedor, reconciliar con la orden y emitir un solo evento de preparación. La vuelta del navegador a una página de éxito no acredita pago.

**Prueba.** Última unidad solicitada en paralelo por dos clientes, doble pulsación, aviso duplicado, aviso tardío tras caducidad, firma inválida, pago rechazado y devolución parcial. Si hay cobro sin plaza, impedir envío a cocina y abrir conciliación o reembolso controlado. Conservar evidencia de cada transición. No cobrar ni reembolsar dinero real durante QA.

### FS12 · Bandeja de pedidos · R08, R26

**Tras FS08 y contrato de FS11 · fichas 39, 45, 56.** Panel por sede con búsqueda, fecha comercial, modalidad, estado, tiempo prometido y avisos de retraso. Desglosar combos para preparación sin multiplicar el importe. Usar versión de orden, transiciones permitidas y registro de actor. Si falla la actualización en vivo, recuperar cambios desde el último evento confirmado y mostrar hora de sincronización.

**Prueba.** Dos personas aceptan la misma orden. Solo una transición persiste. Cocina no ve correo ni dirección completa. Un fallo de TPV genera cola de reintento sin segunda venta. Evaluar primero integración con el TPV contratado. La ficha 69 sigue condicionada a 45 y la 70 queda fuera.

### FS13 · Seguimiento del cliente · R04, R06

**Tras FS12.** Mostrar identificador legible, hora, resumen histórico, importe y progreso. Recogida termina en «Recogido» y omite reparto. Para invitados usar acceso firmado y revocable de corta duración sin exponer datos en registros. Para autenticados comprobar propiedad en cada petición. Mostrar reintento y última actualización en desconexión. Notificaciones externas requieren canal y consentimiento aplicable.

**Prueba.** Recargar mantiene progreso. Si cambia la carta, el pedido histórico conserva el nombre y precio contratados. El cliente B no consulta la orden de A. Dos eventos fuera de orden no hacen retroceder un pedido entregado.

## 7. Cuenta, retención y datos

### FS14 · Perfil, guardados y clientes · R04, R16, R22

**Tras FS08 y FS13 · ficha 48 tras 04 y 23.** Primero favoritos locales opcionales sin datos sensibles, por sede y con opción de borrar. Después cuenta con pedidos, direcciones y preferencias. Sincronizar guardados solo tras consentimiento del usuario para vincularlos. Repetir pedido construye una bolsa nueva, valida cambios y pide confirmación. En Studio limitar búsqueda y exportación por permiso. Separar comunicaciones operativas y marketing.

**Prueba.** Un artículo retirado no vuelve al carrito. Al cerrar sesión no queda la dirección en pantalla ni en el siguiente perfil. Probar acceso, rectificación, retirada de consentimiento, borrado y conservación mínima exigible. No derivar perfiles médicos de notas alimentarias.

### FS15 · Club y recompensas · R04, R16

**Tras FS14 y FS11 · ficha 52 tras 48.** Definir reglas versionadas por programa, céntimos elegibles, redondeo, caducidad y límites. Libro de movimientos de puntos con alta, canje, caducidad y compensación por reembolso. Una entrada por evento de negocio y programa. El saldo se calcula desde el libro. No mezclar puntos con bonos monetarios de 43 ni activar captación de 49, 51 o 53 antes de sus dependencias.

**Prueba.** Una venta finalizada genera puntos una vez. Una anulación compensa una vez. Dos canjes concurrentes no producen saldo negativo. El panel del cliente y el del local coinciden.

### FS16 · Panel del propietario · R05, R26, R30

**Tras FS12 y FS11 · fichas 13, 24, 40 y 56.** Reutilizar `integrations/pos-ledger.mjs`, en particular ingest, dayTotals y reconcile. Crear un resumen por sede, moneda y fecha comercial. Identificar fuentes y fecha de corte. Separar ventas y devoluciones de clics, presupuestos y simulaciones. Mostrar pedidos en preparación, ticket medio, serie temporal, mezcla por categoría y tabla accesible. Tratar «sin datos» de forma distinta a cero.

**Caso de aceptación.** Dos ventas cerradas de 2000 y 3000, devolución parcial de 500, un pago fallido y una notificación repetida. Con la política propuesta de contar órdenes cobradas y descontar devoluciones parciales, neto 4500 y media 2250. Mostrar devoluciones aparte. Acordar con el local impuestos, gastos, cancelaciones completas y cierres nocturnos. No sumar la venta del proveedor y su reflejo en TPV dos veces.

### FS17 · Contacto y reputación · R11, R23, R28

**Tras FS04 y FS08 · fichas 28, 29, 46, 47, 50.** Crear primero un formulario de ensayo sin envío con asunto, mensaje, consentimiento informado y estado accesible. En servidor añadir validación, límite de solicitudes, entrega a canal autorizado y seguimiento. Asociar una reseña verificada a una visita o compra comprobable. Moderar y escapar contenido. Usar los borradores de 29 para responder con aprobación humana.

**Prueba.** Un fallo del canal no muestra «Enviado». Las reseñas pendientes no se incluyen en el promedio. Un perfil sin compra no obtiene insignia. Probar texto potencialmente malicioso como texto literal. No importar reseñas ni enviar mensajes desde la demo.

## 8. Fotografía y asistencia de IA

### FS18 · Estudio de imágenes · R02, R15

**Tras FS02 · fichas 31, 33 y 35.** Implementar primero el comparador con dos recursos ficticios y controles para fondo e iluminación. Conservar referencia original, propuesta derivada, autor, licencia, fecha y versión. Guardar resultado como borrador en la biblioteca de medios. Si se autoriza un proveedor después, invocarlo desde servidor con cuota por sede, límites de tamaño y coste, cancelación, reducción de metadatos y registro de uso. No enviar imágenes de personas o material privado sin base adecuada.

**Prueba.** Cancelar y recuperar el original conserva sus bytes. Error o cuota agotada deja el proyecto intacto. Cocina revisa aspecto, ingredientes y porción antes de publicar. Una imagen no acredita composición ni seguridad alimentaria.

### FS19 · Asistente del equipo · R02, R03, R18

**Propuesta inferida del enlace de navegación «AI assistant».** Las capturas no muestran su flujo. Priorizar explicaciones y borradores de texto para un plato con fuentes del local. Generar propuestas de cambios con vista previa y diferencias. Requerir aprobación, revisión vigente y permiso de edición al aplicar. No permitir SQL arbitrario, publicación, modificación de precios, cobros ni lectura entre sedes.

**Prueba.** Rechazar una sugerencia deja la revisión intacta. Un texto incrustado en un plato no puede ordenar acciones. Sin ficha validada, el asistente pide consultar a cocina. El asistente gastronómico para visitantes de ficha 64 sigue tras 11 y 56. La ficha 55 permanece aplazada y fuera de este trabajo.

## 9. Contrato técnico transversal propuesto

**Separación de datos.** Mantener el proyecto v5 como fuente editorial. En la primera iteración utilizar datos ficticios en memoria. Antes de persistir un campo nuevo probar ida y vuelta en `project-model.js` y `class4-store.js`, importación de proyectos antiguos y restauración en copia aislada. Un parámetro de URL nunca concede permisos. Producción solo recibe una proyección explícita de la revisión aprobada, con propiedades permitidas. No devolver el snapshot privado ni rutas de borradores.

**Arquitectura de referencia.** Vista → adaptador de catálogo y bolsa → servicio de presupuesto → orden y pago → eventos operativos → seguimiento y métricas. El backend se diseña detrás de interfaces sustituibles. No existe aún este conjunto de rutas en main. El siguiente esquema es un contrato para discutir y probar antes de crear tablas o integrar proveedores.

| Entidad propuesta | Claves e invariantes |
|---|---|
| organization, location, membership | Una organización tiene sedes. Permiso por usuario, sede y acción. Validar todas las claves relacionadas dentro de la misma organización |
| catalog_release, category, item, offer | Identidad estable más revisión inmutable. Una revisión pública activa por sede e idioma. Activación y retirada auditadas |
| service_slot, coverage, quote | Franja, aforo, hora límite, caducidad, moneda, revisión, digest de selección y totales. Zona horaria de sede y almacenamiento temporal en UTC |
| order, order_line, order_component | Id interno y referencia pública opaca. Copia histórica de precio, nombre, impuestos, cantidades, opciones y composición. Una moneda por orden |
| payment_attempt, provider_event, outbox | Identidad única del evento por proveedor y cuenta. Registrar estado y mensaje operativo en una transacción. Reintento seguro, sin datos de tarjeta |
| customer, address, favorite, consent | Acceso privado por propietario y organización. Finalidad, fecha, revocación y plazo de conservación. No inferir consentimiento por comprar |
| reward_entry, review, support_case, media_draft | Vínculo a evento u original, estado de revisión y trazabilidad. Sin información personal en métricas públicas |

### Rutas objetivo y pruebas de contrato

| Operación lógica propuesta | Entradas y resultado esperado |
|---|---|
| GET /api/storefront/{slug} | Sede activa e idioma. Solo carta publicada, versión y banderas permitidas. 404 si no está activada |
| POST /api/coverage | Código postal y modalidad. Devuelve sedes y franjas posibles. No guardar la consulta en analítica |
| POST /api/quotes | Sede, revisión, modalidad, franja, líneas, cantidades y cupón. Calcula precios del catálogo y devuelve id opaco, caducidad y desglose |
| POST /api/orders | Presupuesto y datos mínimos, cabecera Idempotency-Key. Misma clave y cuerpo devuelve misma orden. Clave repetida con otro cuerpo da conflicto |
| POST /api/payments/events | Verificar cuerpo original, firma, fecha y cuenta antes de conciliar. Repetir evento válido no duplica el efecto |
| GET /api/orders/{id} | Proyección por propietario o acceso de invitado vigente. No revelar existencia a terceros |
| PATCH /api/staff/orders/{id} | Versión esperada y transición. Comprobar rol y sede. 409 si la versión cambió. Guardar evento de auditoría |

Ejemplo de prueba ficticia para FS10. El servidor obtiene la identidad desde la sesión y valida la sede. No confiar en tarifas remitidas por el visitante.

```json
{
  "locationId":"local-a","revision":7,"method":"pickup","slotId":"tarde-1",
  "lines":[{"kind":"combo","offerId":"menu-1","offerRevision":2,"qty":2,
    "choices":{"principal":"p1","lado":"especial","bebida":"agua"}}],
  "coupon":"PRUEBA5"
}
```

Resultado esperado de FS07 para recogida en céntimos de euro, con impuestos incluidos en el ejemplo.

```json
{"subtotalMinor":4380,"discountMinor":500,"deliveryMinor":0,"totalMinor":3880,"currency":"EUR"}
```

- **Cálculo.** Validar ids, pertenencia, cantidades enteras positivas, máximos, vigencia, moneda, extras y stock antes de sumar. Revalidar al confirmar dentro de transacción con control de concurrencia. 422 para elección imposible, 409 para revisión o aforo cambiado, 429 para límite y 503 para proveedor no disponible. Ante incertidumbre consultar estado antes de reintentar.
- **Estados separados.** Pago pendiente → autorizado → cobrado → devolución parcial o total, con salidas de fallo o cancelación. Preparación pendiente → aceptado → preparando → listo → recogido, o listo → en reparto → entregado. Una cancelación no implica reembolso completado. Si el canal es externo y no confirma, mostrar únicamente derivación.
- **Seguridad.** Permisos mínimos por tabla y API, aislamiento por sede, protección de sesiones y solicitudes, caducidad, límites por ruta y alertas. Validar en dos organizaciones y con visitante. Revisar logs para excluir credenciales, correos, direcciones y notas. En entornos de prueba solo datos ficticios. TLS activo.
- **Paso a servicio real.** Acordar primero sede piloto, proveedor, costes, impuestos, política de cancelación, derechos y responsable de incidencias. Copia verificada, comprobación de migraciones ya aplicadas, plan de reversión en PR, pruebas en base desechable y Preview. No modificar servicios reales a partir de este documento. Mantener el proyecto de Restauración separado de cualquier otro.
- **Vuelta atrás.** Apagar por sede, servir la revisión aprobada anterior, detener nuevas órdenes y conservar la cola y la reconciliación de las ya aceptadas. No borrar pedidos, pagos ni movimientos. Probar fallo, alerta al responsable y restauración en Preview antes de producción.

## 10. Cómo ejecutar, probar y entregar

### Secuencia de trabajo para otra cuenta

1. Leer el relevo y esta guía en su última revisión de GitHub. Revisar main, PR abiertas y cambios locales antes de editar. Si esta guía solo existe en la rama documental, leerla allí y desarrollar desde main. Comprobar conflicto con otras cuentas.
2. FS01 → FS02 → FS03 → FS04 → FS05 → FS06 → FS07. Si 11 está pendiente, avanzar con información alimentaria señalada como pendiente, sin afirmar aptitud. Si 05 sigue abierta trabajar en ensayos aislados. No activar 19, 20 ni 55.
3. Definir los contratos de la sección 9 antes de FS08. Implementar FS08 → FS09 → FS10 → FS11 → FS12 → FS13 con adaptadores de prueba. Si faltan pagos se puede ensayar la cola con eventos sintéticos y deduplicación. Bloquear la venta real.
4. FS14 → FS15 → FS16 → FS17. Es posible adelantar tramos de FS16 con el libro de 56 y FS18 con fotografías autorizadas. FS19 espera permisos y límites. No levantar bloqueos anteriores por tener una maqueta.
5. Una PR por cambio acotado, base main. Documentar SHA, alcance, decisiones, comandos, resultados, evidencias fuera de Git, riesgos, reversión y siguiente tarea en `docs/RELEVO-ACTUAL.md`. Registrar también bloqueos. No fusionar si falta una comprobación o la aprobación visual requerida. No lanzar Actions manualmente.

### Entorno mínimo y comandos

En un entorno desechable usar Node 24, Playwright 1.55.0, GSAP 3.13.0 y Chromium. Comprobar si ya están instalados antes de instalar nada. En el ordenador del propietario usar las dependencias presentes. Los e2e que arrancan su propio servidor se ejecutan desde la raíz. Consultar el YAML que afecta al cambio y repetir su batería. Ejecutar en serie.

```sh
git status --short --branch
git fetch origin main
git log -1 --oneline origin/main
gh pr list --state open
# Solo al iniciar FS01 desde un árbol limpio
git switch -c codex/fs01-carta-comercial origin/main
node scripts/class4-static-check.mjs
node tests/project-model.mjs
node tests/kitchen-review.mjs
node tests/pos-ledger-56.mjs
# Ejemplo de los dos modos para un mismo escenario
node tests/reading-menu-e2e.mjs
node --import ./tests/support/local-resources.mjs tests/reading-menu-e2e.mjs
```

| Cambio | Regresiones existentes a repetir además del test nuevo |
|---|---|
| Carta y precio | reading-menu-e2e, special-hours-e2e, class21-unified-product-detail-e2e, class32-order-e2e |
| Combinación | class35-composer-e2e, class32-order-e2e, variant-order-experiences-e2e, variant-order-pizza-e2e |
| Studio y proyecto | project-model, class20-modules-studio-integration-e2e, class51-studio-nav-groups-e2e, studio-real-preview-e2e |
| Idioma, acceso y privacidad | menu-english-e2e, large-reading-e2e, kitchen-review-e2e, location-maps-privacy-e2e |
| Negocio y medios | pos-ledger-56, journey-e2e, photo-editor-33-e2e, operations-37-e2e, review-replies-29-e2e |

Los nombres de la tabla corresponden a `tests/NOMBRE.mjs`. Para cada FS crear pruebas unitarias de su modelo y un e2e de éxito y rechazo. En servidor añadir concurrencia, aislamiento, reintentos y recuperación. Testear con bandera apagada y activa. No modificar los archivos generados a mano, no subir capturas, salidas ni dependencias. Revisar el diff antes de cada commit.

### Evidencia de esta auditoría

Base 328607d, Chromium local, ejecución en serie. Se verificaron los módulos de origen. Estas pruebas no validan las nuevas propuestas FS ni sustituyen un ensayo de compra real.

| Prueba | Con red | Recursos locales |
|---|---|---|
| reading-menu-e2e | Pasa, 6 platos | Pasa, 6 platos |
| class35-composer-e2e | 58/58 | 58/58 |
| class32-order-e2e | 60/68 y único reintento 61/68 | 68/68 |

También pasaron project-model, kitchen-review y pos-ledger-56 (9/9) como pruebas locales de modelo. No se modificó el código de la aplicación para la auditoría.

**Incidencia abierta antes de tocar Pedido.** La primera ejecución con red registró errores de túnel y certificado y falló la comprobación de Escape. Al repetir, Escape pasó y los siete fallos restantes registraron ERR_TUNNEL_CONNECTION_FAILED. En `tests/class32-order-e2e.mjs` alrededor de las líneas 209–211 hay una espera fija de 300 ms. Reproducir con red de confianza, inspeccionar el foco y el estado de bolsa y ficha. Si se demuestra un problema temporal esperar la condición de cierre y conservar la aserción de ficha abierta. No silenciar errores ni desactivar TLS. Falta una ejecución con red completamente verde.

### Criterio de aceptación y relevo

- Probar 320, 390, 768 y 1440 px, 200 % de zoom, teclado, foco visible, Escape, movimiento reducido, imagen rota, sin resultados, sin red y traducciones largas. Registrar qué se probó en máquina real y qué se emuló.
- Revisar con Juanma la portada comercial frente a la gastronómica, composición del combo y barra móvil. Cocina valida ingredientes y alérgenos. Responsable de negocio valida precios, capacidad, impuestos, cobros y conciliación. Documentar nombre del rol y resultado sin datos personales.
- Plantilla de cierre por tarea. Copiar en el relevo y rellenar cada campo. **FS / rama / SHA / PR / base / qué cambió / prueba con red / prueba local / pruebas negativas / captura o vídeo externo / revisión humana / bloqueo y responsable / reversión / siguiente acción**.
- Indicador de éxito inicial: desde la carta un cliente encuentra el producto y entiende el importe. Medir búsquedas sin resultado, aperturas de ficha, combos completados y abandono por paso sin almacenar búsquedas ni notas. Solo contar compra cuando el servidor la confirme. Comparar por sede y periodo, sin atribuir ingresos a una mera interacción.

## 11. Miniprompt de continuidad

> Trabaja en Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. Lee docs/FOOD-STUDIO.md en codex/auditoria-food-studio si aún no está en main, el relevo y las PR abiertas. Empieza por FS01 desde main en rama propia. Reutiliza Class 21, 32 y 35. Ensayo aislado, datos ficticios, sin producción ni cobros. Ejecuta Playwright en serie en ambos modos. Documenta resultados, bloqueos y siguiente paso en GitHub. Si algo bloquea, pasa a la siguiente tarea independiente. Mantén 05 como requisito de publicación y 55 aplazada.
