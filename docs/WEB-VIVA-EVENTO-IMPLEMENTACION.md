# Web del evento · guía técnica de ejecución para Claude

[Producto, flujo visual y mapa de las 86 ideas](WEB-VIVA-EVENTO.md) · [Inventario de origen C34](GRUPOS-Y-EVENTOS.md) · [Registro de módulos](ENCENDIDO-POR-LOCAL.md)

## 1. Antes de tocar código

Auditoría estática. Se leyeron los archivos de Git y los ensayos existentes. No se ejecutó el proyecto, no se consultaron datos de invitados ni se comprobó el despliegue. Los nombres bajo **Propuesta** son nuevos. Las referencias de código sin otro prefijo pertenecen a la raíz del repositorio.

| Corte revisado | Evidencia y decisión |
|---|---|
| [main 43f4173a](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/43f4173a815e3e7ccf47959684adfd06f549f70c) | Incluye #480 pedidos, #481–482 experiencias, #483 organización, #487 familias/programa y #489 mesas. Arrancar del último main verificado. Las PR #475, #476, #477 y #479 son antecedentes. No apilarlas otra vez |
| [studio/fiesta-premium acf6cb2a](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/acf6cb2a1c8b471d3400b4ca45efbd1611ac915e) | Corte paralelo acumulado. Incluye studio/bodas-invitacion → bodas-hoja → bodas-llegada → camara-fiesta → fotos-descarga → fotos-sala → voz-fiesta → fiesta-premium. Los nombres abreviados conservan el prefijo studio/. Respecto a bbaad5ab, la revisión posterior cambió solo tests/invitaciones-e2e.mjs. No integrar toda la cadena para mostrar una portada |
| [docs/bodas-86 fdcb4721](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/fdcb4721ac5b97b417777fbf3e4469718e76b81d/docs/BODAS-86.md) | Intención y criterios. El relevo antiguo de #479 ya no es la base de desarrollo. Comparar con [DOCUMENTO-UNICO §12](DOCUMENTO-UNICO.md) y el código, incluso cuando una ficha diga «sin construir» |
| [Registro del piloto](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/acf6cb2a1c8b471d3400b4ca45efbd1611ac915e/docs/PRODUCCION-31-12.md) | Documenta tablas de celebraciones e invitaciones y la candidata de cámara para Casa Prueba M01. Distingue migración, variable por local, código desplegado y prueba de uso. No extrapolar a otros locales ni asumir activa la voz. Acciones tiene restricciones propias |

Actualizar el inventario antes de programar. Si desaparece una rama, buscar los archivos en main y consultar el corte fijo. Comprobar equivalencia de archivos cuando haya una fusión por squash.

```bash
git status --short --branch
git fetch origin main
git rev-parse origin/main
git ls-remote --heads origin 'studio/bodas-*' 'studio/*fiesta*' 'studio/fotos-*'
git fetch origin studio/fiesta-premium
git diff --name-status origin/main...FETCH_HEAD -- '*invitacion*' '*evento*' '*camara*' '*voz*' server/ docs/ tests/
git grep -n -E 'inviteUrl|invitacionService|restaurant_invitation_get|restaurant_invitation_link|site_publication|moduleOn' origin/main -- studio-invitaciones.mjs server/ supabase/candidates/
```

El segundo fetch y su diff requieren que la rama siga existiendo. Registrar en la ficha previa el SHA real, diferencias, permisos, dependencias ausentes, activos, riesgos, pruebas y reversión. Conservar las ediciones ajenas. Coordinar con quien mantenga el taller, el servidor y la invitación antes de modificar los mismos archivos.

## 2. Plano de reutilización

**M** indica presencia en main al corte. **P** indica aportación del corte paralelo. **Δ** identifica trabajo propuesto. La presencia de un módulo no confirma que esté encendido.

| Pieza | Código y comportamiento observado | Δ exacto |
|---|---|---|
| Web del restaurante · M | [restaurant-cloud-preview.js](../restaurant-cloud-preview.js) en `bootSite`, [server/site.mjs](../server/site.mjs) en `siteService`, [project-model.js](../project-model.js), [server/site-page.mjs](../server/site-page.mjs) y [server/site-host.mjs](../server/site-host.mjs). La acción `site` lee `site_publication` por local. Usa `sinInternos`, versión, snapshot y recursos firmados. El HTML público tiene tratamiento de SEO y dominio | Tomar patrón de edición, proyección y recursos. No crear un segundo snapshot de restaurante, usar el dominio como autorización ni enviar datos de boda a SEO. Reutilizar marca por lista blanca y referencias verificadas del local, nunca URLs firmadas persistidas |
| Descubrimiento · M | [server/accesos.mjs](../server/accesos.mjs) en `accesos` y `SERVICES`, [accesos-datos.js](../accesos-datos.js), `accesos-web.js`, `accesos-studio.js`, `accesos-volver.js`. «Celebrar algo aquí» ya abre `tu-fiesta.html?r={r}&web=1` | Mantener el presupuesto. Ofrecer demo ficticia como salida secundaria en `tu-fiesta.mjs`. Reutilizar comprobaciones de disponibilidad y botón de retorno. Ningún enlace real a invitados en el catálogo público |
| Editor · M | [studio-invitaciones.mjs](../studio-invitaciones.mjs) en `mount`, `fila`, `save` e `inviteUrl`. [studio-invitacion-taller.mjs](../studio-invitacion-taller.mjs) en `taller`, `PESTANA`, vista previa y comunicación con el marco. `studio-real-preview.js` es el patrón general del Studio | Añadir control «Web del evento» en la ficha y panel dentro del taller. Un solo estado editor. Reutilizar el marco de invitación, no anidar el renderizador de index.html. Validar origen, ventana y sesión de vista previa |
| Invitado · M | [invitacion.html](../invitacion.html) incluye noindex y no-referrer. [invitacion-pagina.mjs](../invitacion-pagina.mjs) en `pagina`, `draw`, `portada`, `form`, `hecho` y `tuMesa`. `commerce/invitacion.mjs` en `contentFrom`, `replyFrom`, `summary` y `tally`. `invitacion-tarjeta.mjs` para papel | Componer alrededor de esos nodos y conservar el formulario vivo. No montar otra copia al navegar entre momentos. Preservar todos los estilos y QR anteriores |
| Programa · M y guía · P | [commerce/programa-evento.mjs](../commerce/programa-evento.mjs) en `horario` y `fase`, `invitacion-programa.mjs` en `programaInvitado`. Hasta 12 actos, día siguiente y FAQ. P añade [commerce/invitacion-guia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/acf6cb2a1c8b471d3400b4ca45efbd1611ac915e/commerce/invitacion-guia.mjs), `studio-invitacion-guia.mjs`, `invitacion-guia.mjs` | Usar `soloFecha`, `soloMesas`, `enIngles`, `repaso` cuando estén integrados. Incluir pruebas de traducciones ocultas. Si falta P, omitir esos bloques y no escribir nuevas versiones |
| Familias · M | [studio-familias.mjs](../studio-familias.mjs), `restaurant_invitation_unit` y `restaurant_invitation_manage` en [restaurant_invitations.sql](../supabase/candidates/restaurant_invitations.sql). Hay reemisión sobre la misma unidad, plazas y modo personal. Respuesta con acompañantes, platos, alergias, necesidades, transporte y canción | Reusar la unidad y su alcance. Separar lectura privada, permiso de responder y acreditación de presencia. No transportar dieta, edad, canción ni notas a la nueva composición |
| Mesas y puerta · M/P | `studio-mesas.mjs`, `commerce/evento-mesas.mjs`, `evento-pagina.mjs` y [commerce/evento.mjs](../commerce/evento.mjs) en `boardFrom`, `arrivals`, `enqueue`. P añade `studio-hoja.mjs`, `commerce/evento-hoja.mjs`, cartel, búsqueda asistida y `miraMesa` | Consumir solo mesa propia publicada y su indicación. Nunca incrustar la lista de puerta ni reutilizar su consulta de nombres en la web. Escanear el QR general no registra asistencia. Un lector de pases es trabajo aparte |
| Servicios y vínculos · M | [server/celebraciones.mjs](../server/celebraciones.mjs) en `invitacionService`, `eventoService`, `libroService`. [restaurant_invitation_day.sql](../supabase/candidates/restaurant_invitation_day.sql) en `restaurant_invitation_link` solo acepta `quote`, `book` y `screen`. [studio-evento.mjs](../studio-evento.mjs) ya enlaza presupuesto, libro, pantalla y prepara Recuerdos apagado | Resolver relaciones en servidor por local e invitación. El identificador de un libro no concede acceso. No sobrecargar `links` con secretos o campos inventados. El presupuesto se queda en gestión |
| Pantalla · M/P | `studio-sala.mjs`, `pantalla.html`, `pantalla-local.mjs`, `server/sala.mjs` y `restaurant_invitation_screen` para bienvenida. P añade `camara-sala.mjs` con pase de fotos y retirada | Mantener proyección independiente y moderada. La consulta de bienvenida puede devolver varios eventos del local el mismo día. Seleccionar explícitamente sala y evento antes de unificar una rotación. Si hay duda, bienvenida neutra |
| Cámara y álbum · P | [CAMARA-DE-LA-FIESTA.md](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/acf6cb2a1c8b471d3400b4ca45efbd1611ac915e/docs/CAMARA-DE-LA-FIESTA.md), `studio-camara.mjs`, `camara-pagina.mjs`, `camara-cola.mjs`, `camara-rollo.mjs`, `server/camara-fiesta.mjs`, `supabase/candidates/restaurant_party_camera.sql`. Carrete por móvil, moderación, revelado, retirada y ZIP de revisión | Reutilizar carga, cuotas, cola y álbum. Resolver acceso de invitado sin revelar la llave de revisión. No vender cuota por persona ni descarga masiva para cada invitado. El QR de cámara actual sigue siendo alternativa |
| Voz · P | [VOZ-DE-LA-FIESTA.md](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/acf6cb2a1c8b471d3400b4ca45efbd1611ac915e/docs/VOZ-DE-LA-FIESTA.md), `voz-pagina.mjs`, `voz-grabadora.mjs`, `voz-disco.mjs`, `server/voz-fiesta.mjs`, `supabase/candidates/restaurant_party_voices.sql`. Usa claves de cámara y su pausa | Solo «Dejar mensaje» para invitado autorizado. No ofrecer escuchar el conjunto. Una voz privada no pasa automáticamente al libro, pantalla ni redes |
| Recuerdo · M | `libro.html`, `libro-pagina.mjs`, `studio-celebraciones.mjs`, `restaurant_celebrations.sql` y `restaurant_celebration_notes.sql` en `supabase/candidates/`. Código aparte, pase temporal y dedicatorias moderadas | Mostrar el acceso a un libro vinculado y permitido. Mantener el código separado. La composición automática de B80, el montaje B82 y los permisos para compartir siguen siendo proyectos propios |
| Sala, venta y vuelta · M | `experiencias.html`, `server/experiencias.mjs`, `mientras-esperas.html`, `mesa-pedir.html`, `studio-acciones.mjs`, `server/acciones.mjs`, `server/acciones-sorteo.mjs`, `studio-cupones.mjs` y `reservar.html` | Reutilizar un servicio genérico solo cuando se identifique como tal. Votación o sorteo por asistentes exige elegibilidad, unicidad, bases y permiso de evento. Un enlace de familia no sirve como sesión de pedido, pago, club o canje |

## 3. Propuesta de arquitectura

### Qué tomar del creador de webs y qué mantener separado

1. **Edición y vista previa**. En `restaurant-cloud-preview.js`, seguir `save`, `installProjectActions`, el botón `[data-cloud-publish]` y la RPC `restaurant_publish_preview`. Ese botón publica el proyecto del restaurante. La boda requiere su propio botón y revisión. Si se edita una boda, el contador de versión del sitio público y sus fotos deben permanecer idénticos. En `studio-invitacion-taller.mjs`, ampliar el selector de pestañas y el mensaje de vista previa con momento y perfil ficticios. El marco solo representa lo que el editor le pasa. No aceptar una orden de publicar por postMessage.
2. **Temas**. `commerce/invitacion.mjs` ya enumera papel, noche, cartel, jardin y mantel. Sus aperturas son caja, carta, sobre, campana y entrada directa. El primer corte no necesita nuevos temas. Mantener el tema elegido al pasar de invitación a recuerdos. En módulos externos aplicar solo variables visuales validadas, nunca insertar CSS del usuario. La imagen de portada no puede impedir llegar a «Mi mesa».
3. **La foto de la pareja requiere un adaptador**. `photoFrom` acepta rutas locales bajo `assets/` de hasta 140 caracteres con extensión webp, jpg o png. El taller ofrece fotos de sitios y platos. No dar por resuelta una subida privada porque exista el selector de biblioteca. Examinar [restaurant-media-picker.js](../restaurant-media-picker.js) en `RestaurantMediaPicker.open`, `renderOwn` e `importFromLibrary`. Reutilizar la interacción. Para un original privado guardar una referencia de medio autorizada por local, evento, titular y finalidad. Pedir la URL temporal después de autorizar la vista. No relajar la expresión de `photoFrom`, no convertir la foto en activo público ni incluirla en la biblioteca de otro evento. Al retirarla, invalidar cachés, limitar la duración de firmas y volver al fondo autorizado. Si el almacenamiento no ofrece aislamiento por evento, lanzar primero con biblioteca existente.
4. **Servicios preparados**. Copiar el criterio de `server/accesos.mjs` al resolver capacidades. El interruptor global, el local, la invitación, el rol y la acción deben permitir el uso. Una página que existe en disco o responde en demo no basta. Usar un registro de códigos a componentes locales. Nunca aceptar desde la base un nombre arbitrario de módulo para importarlo.
5. **Regreso y privacidad**. Mantener `noindex,nofollow,noarchive` y `no-referrer`. Respuestas con datos de persona o medios bajo `Cache-Control: private, no-store`. Evitar nombres y fotos en metadatos de WhatsApp o buscadores. Probar limpiar la vista al restaurar la pestaña desde la caché del navegador hasta revalidar. Accesibilidad y textos en `dos-idiomas.js` según el patrón actual.

### Invariantes

1. **Identidad**. `restaurantId = project_id = r` en el contexto de la invitación. El `eventId` lógico es `restaurant_invitations.id = i`. Buscar siempre por ambos. Dos celebraciones simultáneas del mismo local no comparten menú privado, sala ni recuerdos. Nunca elegir «el evento de hoy» como sustituto de un ID.
2. **Dirección**. Mantener `inviteUrl` como entrada. Nada de una nueva ruta `evento.html` para invitados, ya está ocupada por operaciones. Un enlace estable significa una dirección reconocible y una experiencia continua. No significa una credencial universal. Si el QR general se filtra y se requiere invalidación individual de ese QR, la URL con r/i no basta. Añadir alias opaco revocable para nuevas impresiones y modo restringido que cierre el acceso antiguo.
3. **Datos vivos**. Horarios, respuestas, mesa, aforo, permisos y decisión de moderación proceden de su servicio propietario. La configuración de la web solo ordena bloques y define visibilidad adicional. Nunca guardar una copia de invitados o de medios dentro de `content`, `site_publication` o un documento de analítica.
4. **Compatibilidad**. Mantener E1 cuando no hay configuración o la mejora está apagada. La restricción de lectura de un evento privado, su retirada o su caducidad siguen aplicándose incluso al apagar la mejora. Evitar que el regreso a la interfaz antigua eluda la política.

### Archivos nuevos propuestos

| Archivo | Responsabilidad verificable |
|---|---|
| `commerce/web-evento.mjs` | Registro cerrado de bloques, validación de configuración, reglas puras de fase y prioridad. Recibe instante y capacidades ya autorizadas. Sin DOM ni SQL |
| `server/web-evento.mjs` | Resolver política, estado del evento, reloj y disponibilidad por operación. Devolver una proyección mínima para este visitante. No enviar el registro interno de módulos |
| `web-evento-vista.mjs` y `web-evento.css` | Cabecera de fase, navegación, acción principal, avisos y puntos de montaje. Prefijo propio. Los componentes de E1 siguen renderizando contenido y formulario |
| `studio-web-evento.mjs` | Selector de bloques, vista previa en tres momentos, diagnóstico, borrador, publicación y retirada. Integrar en taller y ficha, no en otra página del Studio |
| `supabase/candidates/restaurant_event_web.sql` | Solo en el corte persistente. Configuración separada, RPC de dueño, publicación atómica, proyección mínima y comprobación de ámbito. Probar primero en base desechable |

### Configuración y contrato

No ampliar sin límite el JSON de invitación. La candidata rechaza `pg_column_size(content) >= 16000` y el taller paralelo ya vigila el tamaño. Proponer una fila por invitación con clave foránea, comprobación del local desde la invitación, versión de esquema, revisión, borrador, configuración publicada, estado, fechas y actor de última publicación. RLS y revocación del acceso directo de anon y authenticated. Mutaciones solo por RPC con dueño autenticado no anónimo y comprobación del proyecto. Lectura pública mediante el servicio, sin SELECT de tablas. Para publicar, bloquear fila, verificar revisión esperada y relación de cada recurso. Ante edición concurrente devolver conflicto y conservar el borrador local.

Ejemplo ficticio de **configuración del dueño**, no de respuesta al navegador. Todos los identificadores de bloque son constantes admitidas. Rechazar HTML, URLs libres, duplicados, fechas ambiguas, zonas desconocidas y combinaciones prohibidas.

```json
{
  "schema": 1,
  "audience": "family",
  "zone": "Europe/Madrid",
  "startsAt": "2027-06-05T16:00:00Z",
  "endsAt": "2027-06-06T01:00:00Z",
  "expiresAt": "2027-06-25T22:00:00Z",
  "before": ["rsvp", "program", "guide"],
  "during": ["myTable", "program", "camera", "voice"],
  "after": ["thanks", "album", "book"]
}
```

Mantener `POST /api/quotes`, acción `invitacionVer`, con `restaurantId`, `invitation` y la clave existente si procede. Pasar desde `server/commerce-http.mjs` la disponibilidad por local al servicio de celebraciones. Aplicar primero la política de lectura y los filtros de contenido, incluidos campos traducidos. Añadir `web` opcional al contrato actual. No serializar enlaces privados en el objeto. Ejemplo de **único campo adicional** para la familia confirmada sin capacidad de cámara.

```json
{
  "web": {
    "revision": 7,
    "phase": "during",
    "serverNow": "2027-06-05T17:00:00Z",
    "nextChangeAt": "2027-06-06T01:00:00Z",
    "primary": "myTable",
    "blocks": ["myTable", "program"]
  }
}
```

Resolver `myTable` con la asignación propia filtrada existente. Si no hay mesa, eliminar el botón y elegir el siguiente bloque válido. Para acciones sensibles, revalidar todo en el servicio de destino. El cliente no decide si puede leer o escribir. El servidor puede denegar aunque el botón siga en una pestaña abierta.

**Separar publicar diseño y guardar datos**. E1 guarda en la misma invitación. La primera versión publica solo la disposición y reglas de la web. Avisar al dueño de que una corrección de datos de E1 puede verse al guardar. Si se promete aprobar todos los textos antes de mostrarlos, versionar aparte el contenido editorial y apuntar a una revisión mediante transacción. Nunca restaurar una versión antigua de aforo, respuestas, permisos o consentimientos.

### Decisión de fase y acción

Usar hora del servidor e instantes UTC calculados desde zona IANA. Inicio incluido, fin excluido. No usar la medianoche como final del banquete. `horario` y `fase` marcan los actos. La fase del evento tiene inicio y fin propios. Hoy `restaurant_invitation_today()` usa Madrid y la rama paralela también lo fija en `esHoy`. Antes de soportar otras zonas de extremo a extremo, alinear cierre, puerta, pantalla, programa, calendario y retención. Para el piloto operativo limitar a Madrid y señalarlo en el editor. Rechazar horas ambiguas o inexistentes.

| Prioridad | Condición de servidor | Resultado |
|---|---|---|
| 1 | Proyecto incorrecto, retirada, clave personal inválida o vencimiento | Respuesta neutra sin detalles. No reintentar como invitado general |
| 2 | Solo familia y sin permiso de lectura | Portada neutra «Abre tu enlace personal». No enviar título, ubicación, foto, traducciones ni agenda privada |
| 3 | Sin publicación de la mejora | E1 de siempre si es invitación heredada. Borrador privado nuevo queda cerrado. Distinguir ambos estados explícitamente |
| 4 | `avance` permitido, antes de inicio | Solo reservar fecha. No habilitar respuesta por API. Impedir publicar un avance incompatible con el comienzo |
| 5 | Antes del inicio | Si puede responder y está pendiente, RSVP. Si respondió, resumen y programa. Si cerró, guía o programa. Si declinó, agradecimiento y rectificación solo cuando proceda |
| 6 | Inicio ≤ ahora < fin | Para asistentes, mesa al llegar y actividad vigente después. Programa si falta asignación. Si no consta llegada individual permitida, usar elección «Ya estoy en la fiesta» solo como preferencia visual, sin marcar asistencia |
| 7 | Fin ≤ ahora < caducidad | Agradecimiento. Galería únicamente tras revelado y aprobación. Si no hay fotos, libro permitido o despedida simple. Una hora de revelado por sí sola no publica contenido |

Para cada bloque intersectar selección del dueño, fase, módulo del local, configuración válida, audiencia, consentimiento y estado actual del recurso. Un bloque ausente o desconocido se omite. Si no queda acción, mostrar información útil sin botón ficticio. Ningún cambio de fase inscribe, cobra, envía o publica automáticamente.

Reevaluar al recuperar foco, volver del módulo, cruzar `nextChangeAt` o recibir un cambio de revisión. Unificar con el sondeo de mesa de P, sin duplicar intervalos al redibujar. Si se está escribiendo, preservar campos y mostrar aviso de cambio. Revalidar al enviar. Detener timers y capturas al salir. Sin red, mantener solo información no sensible permitida y hora de última comprobación. Ocultar medios y contenido restringido cuando no pueda renovarse el permiso. No interferir con las colas existentes de cámara o puerta.

## 4. El punto crítico del enlace único

### Qué se puede abrir hoy

| Entrada observada | Alcance que debe conservar |
|---|---|
| `invitacion.html?r=…&i=…` | Contenido compartido y, cuando corresponda, respuesta de ese navegador. No demuestra pertenencia a una familia |
| Misma URL con `#unidad=…` | Credencial familiar de 43 caracteres. El cliente limpia el fragmento. Revisar la recuperación de sesión de `invitacion-pagina.mjs` al navegar atrás, recargar y compartir dispositivo. Al revocar, limpiar estado y no caer en la respuesta genérica |
| `evento.html` con `#o=`, `#s=` o `#c=` | Organización, puerta o cocina, respectivamente. Usar `eventUrl` de `studio-evento.mjs` y los filtros de `boardFrom`. Organizador sin alergias, puerta con aviso operativo, cocina con información estrictamente necesaria. Nunca insertar estos enlaces en la portada |
| `camara.html` con `#f=` o `#m=` en P | Participación o mesa de revisión, respectivamente. `&vista=sala` es presentación con el acceso de invitados, no una credencial. No confundir la mesa de revisión con la mesa del banquete |
| `voz.html` en P | Comparte las llaves de cámara. Dejar voz y escuchar el conjunto son operaciones diferentes. Que el invitado pueda aportar no permite escuchar a los demás |
| `libro.html` | El vínculo a un libro no basta. Mantener `libroAbrir` con código y el pase temporal para `libroFoto` y `libroDedicar`. No incluir código o pase en el QR general |

**Por qué no basta una lista de botones.** El dueño genera las llaves de los medios en su navegador. La base guarda huellas. No se pueden recuperar desde una invitación. Además, repetir una llave de cámara compartida en el HTML convertiría el acceso de una familia en un acceso reenviable sin revocación individual. Un parámetro `i` tampoco acredita que se pueda pedir a mesa o participar en un sorteo.

### Dos entregas para conectar cámara y voz

1. **Sin puente de permisos**. Mostrar la experiencia en la demo con datos ficticios. En eventos reales, si el dueño indicó que existe un QR en sala, explicar dónde encontrarlo. Si no está disponible, ocultar el bloque. Mantener abiertos los enlaces heredados en su flujo actual. No anunciar «un toque desde la invitación» hasta la segunda entrega.
2. **Con puente de permisos**. Proponer una acción `eventoAcceso` en el mismo servidor. Recibe identidad actual, local, invitación y un destino enumerado. Solo emitir para una unidad habilitada por el dueño y validar estado en base. No conceder acceso por conocer r/i. Para un invitado sin identidad, conservar el acceso independiente por QR autorizado.
3. **Canje**. Crear ticket opaco aleatorio de un solo uso, vigencia propuesta 60 segundos, huella almacenada, vinculado a proyecto, invitación, unidad, recurso, operación y generación de acceso. Transmitir por POST y canjear de forma atómica en el mismo origen. Una opción es preparar una sesión de medio acotada mediante cookie Secure, HttpOnly y SameSite, con comprobación de origen en escrituras y ámbito por evento y pestaña. Evitar que una segunda boda del mismo navegador herede la primera. No pasar jamás la clave familiar a la página de medios ni usar parámetros de consulta para secretos.
4. **Adaptadores de P**. En `server/camara-fiesta.mjs` y `server/voz-fiesta.mjs` distinguir la ruta heredada por clave de la nueva sesión validada. Las funciones actuales esperan la huella de su propia llave. Añadir comprobación de concesión en la capa SQL compartida por lectura, reserva, finalización, listado y retirada. No aceptar una huella calculada por el cliente como prueba ni inventar una clave compartida. Conservar `roll`, cuota por móvil, moderación, idempotencia, archivo privado y limpieza de metadatos. Para voz permitir aportar y retirar lo propio. Denegar siempre revisión, escucha general, ZIP y publicación por esta vía.
5. **Salida**. «Volver a la boda» se deriva del mismo par r/i validado. Sin `returnUrl` arbitraria. Restaurar la vista familiar solo si sigue autorizada, especialmente con navegación de tipo navigate. Si no puede recuperarse, pedir volver al enlace personal. Revocación, reemisión, pausa, baja o caducidad invalidan concesiones. Cancelar subida pendiente no autorizada y exigir permiso válido antes de reintentar. Mantener una vía privada de retirada para el autor.

### Qué significa «después»

- **Primera entrega**. Terminar la portada dentro del plazo de lectura actual. `restaurant_invitation_get` rechaza fechas anteriores a hoy menos 30 días. `restaurant_invitation_purge` retira unidades y respuestas al invocarse. No prometer borrado puntual ni prolongar datos de salud para que siga viva la galería.
- **Rama P**. Cámara y voz tienen sus propias ventanas. La documentación describe aportaciones hasta tres días después y conservación de medios de hasta 90 días. Revelar depende de la base y de la revisión. El día 31 no se puede asumir que siga disponible la unidad de RSVP aunque el álbum aún exista.
- **Segunda entrega opcional**. Si se vende una duración mayor, crear antes de la purga una autorización de recuerdo separada, voluntaria, revocable y con vencimiento. Misma ruta, proyección mínima independiente del RSVP. Conservar solo referencia seudónima, alcance, evidencia de permiso y fechas. No reciclar la unidad borrada ni volver a exponer ubicación privada, mesas o alergias. Sin concesión vigente, fin neutro. Una cápsula anual requiere una política diferente y aceptación expresa.

## 5. Secuencia de PR y criterios de salida

| Corte | Entrega concreta | Prueba decisiva |
|---|---|---|
| 1 · Relato navegable | Sobre main, añadir reglas puras, vista y demo en `invitacion-demo.mjs`. Selector visible de Antes / Durante / Después solo en ensayo sin local real. Reutilizar portada, guía disponible, programa, RSVP, mesa y despedida. Foto y voz simuladas y rotuladas si P no está integrada | Misma dirección y familia en los tres momentos. Cambia la acción sin perder el formulario. E1 fuera de la demo sigue igual |
| 2 · Web configurable | Configuración, política de lectura, revisión, publicación y retirada. Taller con simulador. Servidor filtra desde la primera respuesta y protege los endpoints heredados. Añadir `WEB_EVENTO_TEST` a `FLAGS` en `server/encendido.mjs`, registrar módulo `web-evento`, documentarlo y probarlo junto con `CELEBRACIONES_TEST` | Publicar A no afecta a B del mismo local. Otro local no puede leer ni cambiar A. Una edición vieja no pisa la nueva. Apagar la mejora no filtra datos privados |
| 3 · Llegada y sala | Verificar antes las ramas de guía y llegada. Unificar aviso de mesa, horario y guía. Integrar Pantalla únicamente con `SALA_TEST`, autorización y selección inequívoca. Servicios de local por disponibilidad real | Dos eventos el mismo día en el mismo local. Cambio de mesa correcto sin recarga destructiva. Pantalla sin agenda privada ni nombres no permitidos |
| 4 · Medios | Solo después de validar P y sus tablas. Puente de acceso, navegación y retorno. Comprobar `CAMARA_FIESTA_TEST` y `VOZ_FIESTA_TEST` por separado. Desactivar cámara o voz no debe romper la invitación | Ticket consumible una vez, alcance por unidad, intento cruzado denegado, revocación con pestaña abierta, foto no aprobada ausente, voz privada |
| 5 · Recuerdo y oferta | Agradecimiento, álbum aprobado y acceso al libro. Diseñar extensión de plazos si se necesita. Añadir demo comercial bajo `ACCESOS_TEST` sin nombres reales | Probar días 29, 30, 31, 90 y 91 con reloj de base. Portada pública sin datos privados. No cobrar ni enviar mensajes |
| 6 · Opcionales | Delegación del anfitrión, juegos, retos, acciones, menú por pases, pedidos por rondas y vuelta. Una ficha por integración con su responsable y permiso | Ningún premio, alta, pedido, publicación social o pago automático. Sin autorización o integración, omitir |

**Reversión**. Primero retirar la composición o restaurar la última revisión de diseño válida. Apagar el módulo del local y detener nuevas concesiones. Invalidar sesiones de la revisión retirada. Confirmar que no cambia la respuesta guardada, la asignación ni la moderación. Si el servicio de permisos falla, cerrar acceso a eventos restringidos. No eliminar datos ni ejecutar una candidata de creación sobre tablas existentes.

## 6. Validación para la persona que implemente

Ensayo local con el patrón de [tests/invitaciones-familias-e2e.mjs](../tests/invitaciones-familias-e2e.mjs), PGlite, recursos locales y almacenamiento ficticio. Leer las cabeceras de test y los workflows del corte elegido. Estos comandos son una receta para desarrollo futuro. Esta revisión documental no los ejecutó.

```bash
node tests/invitaciones-pg.mjs
node tests/evento-pg.mjs
node tests/celebraciones-pg.mjs
node --import ./tests/support/local-resources.mjs tests/encendido-por-local.mjs
FOTOS=../evidencia/familias MOTOR=chromium node --import ./tests/support/local-resources.mjs tests/invitaciones-familias-e2e.mjs
FOTOS=../evidencia/mesas MOTOR=chromium node --import ./tests/support/local-resources.mjs tests/evento-mesas-e2e.mjs
```

Al llegar a P, comprobar los archivos presentes antes de ejecutar.

```bash
node tests/camara-fiesta.mjs
node tests/voz-fiesta.mjs
FOTOS=../evidencia/camara MOTOR=chromium node --import ./tests/support/local-resources.mjs tests/camara-fiesta-studio-e2e.mjs
FOTOS=../evidencia/voz MOTOR=chromium node --import ./tests/support/local-resources.mjs tests/voz-fiesta-e2e.mjs
```

Crear `tests/web-evento.mjs` para reglas, `tests/web-evento-pg.mjs` para aislamiento y `tests/web-evento-e2e.mjs` para el recorrido. Añadirlos a los filtros y matriz de CI aplicables, empezando por `.github/workflows/celebraciones.yml`. Hacer que el nuevo recorrido acepte Chromium, WebKit y Firefox. No dar por supuesto que los scripts históricos admiten todos los motores.

| Escenario de ensayo | Evidencia obligatoria |
|---|---|
| Dos locales, dos bodas en uno, dos familias homónimas, una rechazada y una sin mesa | Comparar HTML, JSON, peticiones, almacenamiento, impresos y cabecera social. No aparecen datos ajenos ni secretos en logs, trazas compartidas o URL de retorno |
| Fecha reservada → abierta → cerrada → entrada → banquete tras medianoche → recuerdo | Reloj de servidor simulado y móvil en otra zona. Probar límites exactos, retraso, hora repetida, actualización durante respuesta y regreso desde módulo |
| QR genérico, clave revocada, solo familia, organizador, cocina, puerta, pantalla y otro local | Matriz de lectura y escritura por rol. Comprobar denegación directa en servidor además de ausencia de botones. Ninguna clave de gestión en el navegador de invitados |
| Guardado simultáneo, doble toque, cupo agotado, desconexión y cierre | Sin duplicados ni pérdida silenciosa. Añadir una prueba de concurrencia con dos conexiones reales a PostgreSQL desechable antes de declarar resuelto el aforo |
| Foto pendiente, retirada, cola sin red, micrófono denegado, ausencia de galería, libro sin código | No cargar medios antes de tiempo. Comprobar retirada en sala, tarjeta de espera sin miniatura y acceso alternativo. No reutilizar contenido en marketing |
| Diseño y accesibilidad | 320 px, 390×844, 1440×900 y 1920×1080 para sala. ES/EN, nombres largos, sin foto, carga, error, foco, teclado y movimiento reducido. Revisar visualmente las capturas y aplicar `tests/support/textos.mjs` si está disponible |
| Paso a piloto | Verificar móvil iOS y Android, cámara y micro reales, QR impreso, tele y recuperación de cobertura. Revisión legal para menores, alergias, voz, imagen, promoción y conservación |

**Entrega por corte**. Registrar SHA, lista de archivos, estado de módulos y dependencias, comandos, resultados reales, incidencias y pasos de reversión. Adjuntar capturas con patrón `fase-rol-estado-ancho-motor`, vídeo o trace de transición con datos ficticios, consola y red depuradas. Distinguir demostrado en local, CI, dispositivo y despliegue. Ningún verde local autoriza abrir producción.

## 7. Primera tarea lista para copiar

> Revisa el último main y compáralo con el inventario de esta guía. Haz solo el corte 1. Conserva invitacion.html y sus contratos. En la demo sin r, muestra un selector ficticio de momento y tres visitas consecutivas de la misma unidad. Reutiliza programaInvitado, tuMesa y los nodos de respuesta existentes donde estén disponibles. En datos reales ignora cualquier simulación. Escribe y ejecuta las pruebas de fase, privacidad y regresión de E1. Entrega una PR en borrador con capturas móvil y escritorio, evidencias y diferencias respecto al corte auditado. No modifiques bases compartidas ni actives servicios.
