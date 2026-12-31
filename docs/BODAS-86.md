# MásPorMesa · Bodas y celebraciones
**La casa llena · 30/12/2026 · 86 fichas de producto y desarrollo**

Una pareja prepara un enlace. Cada invitado confirma desde el móvil, encuentra su mesa y, si quiere, aporta un recuerdo. El restaurante organiza el servicio con datos autorizados. Después, volver a la casa es una elección independiente.

[Matriz de las 86 ideas](#matriz-de-ejecución) · [Cantera REA](#cantera-rea-y-sculpt) · [Evidencia](#evidencia-del-ensayo-de-b02) · [Siguiente lote](#próximo-lote-recomendado)

## Cómo continuar en desarrollo

### Relevo para Claude · web del evento

**Leer primero** [la propuesta antes, durante y después](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5a475c1238266536fc7b42c945ce629e775749ca/docs/WEB-VIVA-EVENTO.md) y [el mapa técnico con pruebas y tareas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5a475c1238266536fc7b42c945ce629e775749ca/docs/WEB-VIVA-EVENTO-IMPLEMENTACION.md) de la [PR documental #504](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/504). Rama `docs/web-viva-evento`.

El corte de main `43f4173a` ya incluye organización (#483), programa y familias (#487) y mesas (#489). Para la web de la boda, comprobar el main más reciente y la rama `studio/fiesta-premium`. No partir otra vez de #479. El primer trabajo propuesto es la demo de tres momentos en la misma invitación. La web completa aún no está integrada.

### Relevo histórico · ideas 9, 10 y 11

El trabajo anterior quedó en [PR #479](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/479) sobre #477. Leer primero [BODAS-RSVP.md](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/06e70736b0813873e46daecb59e9fd6276325954/docs/BODAS-RSVP.md). La rama `clientes/bodas-rsvp` incluye el programa anterior. Ensayo parcial sin despliegue. El dueño puede emitir y revocar enlaces personales, contar familias pendientes, consultar acompañantes y alergias y activar una actualización de 30 segundos.

[Invitado móvil](bodas/rsvp/chromium-familia.png) · [Panel](bodas/rsvp/chromium-unidades.png) · [17 pruebas PGlite y dos recorridos Chromium](bodas/rsvp/pruebas.txt). API simulada en navegador. La prueba móvil y la del panel se verificaron por separado.

**Pendientes de aquel corte**. Resolver reemisión y evitar doble conteo entre enlace general y personal. Después separar permisos de pareja y cocina, completar el formulario y probar aislamiento. El resto de la matriz conserva la línea de partida.

### Programa del día · corte de revisión

**Base anterior [PR #477](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/477)** en `clientes/bodas-programa`, [corte eabc6d6c](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/eabc6d6c10280af82818231d754e9926e53c5c1c). Destino de revisión `clientes/evento-un-enlace`. [Ficha, reglas y comandos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/eabc6d6c10280af82818231d754e9926e53c5c1c/docs/BODAS-PROGRAMA.md). Ensayo aislado. Pendientes revisión, CI, otros motores, dispositivo físico y activación.

1. Abre **Studio → Fiestas → Preparar una invitación → Día y sitio**. En [el taller](bodas/programa/chromium-programa-taller.png) el dueño añade hasta doce momentos del día o del siguiente. [Ejemplo de error](bodas/programa/chromium-programa-error.png). No incluyas notas privadas.
2. Mira la [portada](bodas/programa/portada-390.png), el [móvil](bodas/programa/ahora-390.png) y el [escritorio](bodas/programa/ahora-1440.png). El reloj cambia el momento destacado sin borrar la respuesta. Las correcciones guardadas se leen al reabrir el enlace. El aviso de cambio se marca a mano.
3. Sigue [las reglas horarias](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/eabc6d6c10280af82818231d754e9926e53c5c1c/commerce/programa-evento.mjs), [los componentes](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/eabc6d6c10280af82818231d754e9926e53c5c1c/invitacion-programa.mjs) y [la candidata SQL](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/eabc6d6c10280af82818231d754e9926e53c5c1c/supabase/candidates/restaurant_invitations.sql). Anota la diferencia entre programa público y gestión de sala. Solo existe aquí el primero. [Registro local](bodas/programa/pruebas.txt).
4. Los apartados históricos que siguen documentan #475 y #476. No encadenar esas ramas sobre el nuevo taller. #477 recupera la guía y el salto al RSVP y conserva las aperturas de E1. Sigue pendiente comparar las variantes y la repetición del lacre de B02.

### Antecedentes de B01 y B02

**Leer antes de abrir otra rama.** La matriz conserva el diagnóstico de partida. Este registro distingue lo añadido en ensayo de las partes de la idea que siguen abiertas. La numeración B01–B02 sigue las ideas 1 y 2 de Juan y no cambia la numeración C33, C34 ni E1–E5 del plan general.

|Revisión|Qué se ha cambiado|Qué queda abierto|
|---|---|---|
|[B01 · PR #475](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/475) sobre E1|El dueño puede guardar dos bloques opcionales de 600 caracteres. En el enlace se despliegan el programa y las preguntas. Un botón lleva al primer control de asistencia y respeta el cierre.|La agenda es texto común. Faltan hora actual y retrasos, mapa protegido, cuenta atrás, fecha de actualización, portada personal y delegación de pareja.|
|[B02 · PR #476](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/476) sobre B01|Apertura directa por defecto. Opciones de lacre burdeos y oliva, iniciales editables, apertura por teclado o toque, salto y repetición. Movimiento reducido abre la invitación directamente.|El lacre es una simulación CSS con papel de algodón de biblioteca. No hay sonido, nombre individual en el sobre ni selector de texturas. Requiere revisión de acabado y prueba física.|

### Del editor al móvil

1. Abrir **Studio → Fiestas → Preparar una invitación** con el dueño ficticio. [studio-invitaciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/studio-invitaciones.mjs) carga el borrador con `start`, crea los campos con `form` y llama a la RPC de guardado de E1. Programa y preguntas son visibles para cualquiera con el enlace. No escribir allí alergias, teléfonos ni nombres privados.
2. En [commerce/invitacion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/commerce/invitacion.mjs) revisar `publicLines` y `contentFrom`. El contenido se guarda en el JSON de [restaurant_invitation_save](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/supabase/candidates/restaurant_invitations.sql). El límite total sigue siendo inferior a 16 000 bytes. Al añadir más campos, probar el menú máximo y el texto multibyte. No se modificó el esquema ni se aplicó la candidata a ningún servidor remoto.
3. [server/celebraciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/server/celebraciones.mjs) proyecta los campos al leer `invitacionVer`. [invitacion-pagina.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/invitacion-pagina.mjs) usa texto mediante `h`, conserva `invitacionResponder` y `invitacionBorrar`, y no crea otra URL. Sin programa ni preguntas se conserva el flujo previo. Los controles se traducen con RestaurantIdiomas. Los textos del anfitrión se mantienen en el idioma escrito.
4. [invitacion-sobre.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/invitacion-sobre.mjs) se carga después de validar la invitación y solo si está abierta, con lacre y sin respuesta guardada. El navegador conserva una marca de apertura, independiente de la respuesta. Si el almacenamiento está bloqueado, la primera visita puede repetirse. El efecto se define en [invitacion.css](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/invitacion.css). Para desactivarlo en una invitación elegir «Directa». Para apagar el conjunto comprobar tanto CELEBRACIONES_TEST como la lista del local. No desactivar otros módulos para probar.
5. La demostración usa la [terraza de la biblioteca](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/assets/biblioteca/momentos-oficio/PROVENANCE.json#L60) con rótulo orientativo y [hoja.webp](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/assets/biblioteca/celebraciones/PROVENANCE.md). No se ha incorporado ninguna fotografía externa ni imagen de personas. El relieve, las dos mitades de cera y la solapa son estilos propios.

### Reproducción histórica de B02

El corte antiguo de B02 incluye ambas piezas. Para revisarlo antes de integrar, desde un directorio de ensayo vacío instalar dependencias en el padre del clon. Mantener el proyecto sin credenciales. Para repetir después de una integración, usar el commit fijado en los enlaces anteriores.

```bash
npm install --ignore-scripts --no-audit --no-fund playwright@1.55.0 gsap@3.13.0 @electric-sql/pglite@0.6.3
./node_modules/.bin/playwright install chromium
git clone --branch clientes/bodas-b02 https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA.git food
cd food
node tests/invitaciones-pg.mjs
node --import ./tests/support/local-resources.mjs tests/invitaciones-e2e.mjs invitado panel
FOTOS=../evidencia node --import ./tests/support/local-resources.mjs tests/bodas-e2e.mjs
../node_modules/.bin/playwright show-trace ../evidencia/recorrido-390.zip
```

[El ensayo nuevo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/tests/bodas-e2e.mjs) usa servidor estático local, intercepta la consulta de disponibilidad y llama a [invitacion-demo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/invitacion-demo.mjs) con datos ficticios. Dentro de esa prueba `/invitacion.html?guia&sobre` muestra ambos cambios. Quitar `sobre` prueba la variante directa. Añadir `&estado=cerrada` cierra la respuesta. Esos parámetros sin la puerta de ensayo no habilitan nada. [El panel](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/tests/invitaciones-e2e.mjs) usa una RPC simulada. [La candidata SQL](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/24b915dd4fcc26b65b29af4438ae639596f36acd/tests/invitaciones-pg.mjs) se prueba aparte con PGlite. Ningún ensayo equivale a una boda real.

### Próximo lote recomendado

Para el trabajo actual consultar la [guía de ejecución de la web del evento](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5a475c1238266536fc7b42c945ce629e775749ca/docs/WEB-VIVA-EVENTO-IMPLEMENTACION.md). El listado siguiente corresponde al plan histórico de #477 y #479.

1. Revisar #477 contra la última E1 y reproducir los ensayos de la ficha. Para cerrar la idea 6 faltan la propuesta del local, la aprobación de la pareja, notas internas separadas y salida a Pantalla.
2. Leer `docs/INVITACIONES.md` y `docs/PROMPT-CONTINUAR-30-12.md` de la base. La ficha de RSVP ya está en #479. Retomar su apartado «Siguiente corte».
3. Para **9–11 y 30**, construir la delegación E2 sobre la candidata. Vincular cada unidad al evento y separar el permiso de contestar del permiso de consultar datos operativos. Probar dos unidades con igual nombre, dos locales, un acceso revocado en mitad de la sesión y una autorización retirada para cocina. Solo entonces asignar puestos y registrar llegadas.
4. Antes de vender, resolver la retención de datos, la revisión de bases de premios, las reglas sobre menores y los permisos de contenidos. No emitir pagos, notificaciones ni campañas desde el entorno de ensayo.

## Evidencia del ensayo de B02

|Prueba local|Resultado observado|
|---|---|
|[PostgreSQL en memoria](bodas/postgres.txt)|15 comprobaciones. Acceso por local, capacidad, consentimiento, cierre, contenido y borrado.|
|[Regresión de invitaciones](bodas/regresion.txt) y [panel ampliado](bodas/studio.txt)|14 comprobaciones en Chromium. Se repitieron 8 del panel con aserciones para los cuatro campos nuevos. No sumar los dos recuentos.|
|[Recorrido nuevo](bodas/recorrido.txt)|Chromium de sistema con Playwright 1.55.0. Pasaron 390×844, 1440×900 y 320×720. Ocho capturas y una traza por tamaño, con red y consola. Sin errores de página en esos recorridos.|

**Selección revisada.** [Sobre móvil](bodas/02-sobre-390.png) · [320 px](bodas/02-sobre-320.png) · [Invitación móvil](bodas/01-invitacion-390.png) · [Escritorio tras abrir con teclado](bodas/02-abierta-1440.png) · [Confirmación](bodas/01-confirmada-390.png). El contorno de teclado señala el sello y después el título. En el caso móvil de 390 px se ve la hora y el botón sin desplazar.

**Otros estados y registros.** [Cierre](bodas/01-cerrada-390.png) · [Error](bodas/01-error-390.png) · [Movimiento reducido](bodas/02-reducido-390.png) · [Red 320](bodas/registro-320.txt) · [390](bodas/registro-390.txt) · [1440](bodas/registro-1440.txt). Las trazas completas se regeneran con el comando anterior y se conservan en el paquete local. No subir trazas de eventos reales.

**Pendiente.** El CDN rechazó las descargas de Firefox y WebKit con HTTP 403. Repetir el comando de bodas con MOTOR=firefox y MOTOR=webkit en equipos con esos motores. Quedan la prueba de fallo de textura, medición de carga en red móvil, dispositivos e impresión reales, comprobación oficial de integración y revisión del acabado del lacre. La simulación gráfica no equivale a cera fotografiada. No se conectaron cuentas sociales, cobros, envíos ni bases remotas.

## Punto de partida
Auditoría estática de main cec0be6e (#472) y de [E1](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/docs/GRUPOS-Y-EVENTOS.md) en clientes/evento-un-enlace 4722a716. [Documento madre, C33 y C34](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/docs/DOCUMENTO-UNICO.md#L114-L115). El documento madre adelanta E1 respecto del código de main. Verificar de nuevo antes de integrar. Nada de este inventario certifica venta, encendido ni despliegue.

En main C33 guarda invitaciones, respuestas, acompañantes, alergias con consentimiento, aforo y cierre. E1 añade QR, tipos y elección de platos. El vínculo común permite contestar desde otro navegador. La clave personal de respuesta se guarda en el dispositivo. Este mecanismo no identifica a una familia preinvitada ni autoriza a un planner. El Libro tiene código aparte y pase temporal, hasta 12 fotos y 12 dedicatorias. El plano de presupuesto dibuja plazas, no asigna personas. Ver [invitaciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/docs/INVITACIONES.md) y [celebraciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/docs/CELEBRACIONES.md).

## Contrato de integración
Conservar el ID de invitación como referencia del evento inicial dentro de su proyecto. No inventar otro ID público para cada pantalla. Al ampliar, relacionar proyecto, evento, unidad, persona, puesto y pase mediante claves compuestas. Un QR general abre información compartible. Para responder por una unidad, obtener mesa o descargar fotos exigir credencial acotada, revocable y caducable. Guardar solo la huella en servidor. No incluir nombres ni teléfonos en el QR. Las visitas nunca confirman asistencia por sí solas.

Separar publicación (borrador, publicada, revocada), plazo de respuesta, operación en sala y archivo. Aplicar los cortes en servidor con zona de la sede. Una modificación lleva revisión y cada operación repetible lleva clave. Al reabrir el plano, marcar impresos anteriores como sustituidos. Sin red, mantener pendiente hasta recibir confirmación. Registrar actor y acción sin copiar campos sensibles.

Hoy edita el dueño del local. Incorporar después al anfitrión y al planner por delegación revocable. Puerta ve pase y destino. Cocina recibe mínimos por puesto con autorización. Pantalla recibe una proyección independiente sin contactos, salud, menores identificables ni consumo. La pareja tampoco recibe salud nominal sin información y permiso específico. Consentimientos independientes para captura, galería, proyección, impresión, publicidad y comunicaciones. Revocar retira derivados. El borrado actual de respuestas a 30 días depende de una visita posterior. Definir purga programada antes de abrir nuevas categorías.

## Rutas y fases
Cada letra de la matriz remite a archivos existentes en E1. El archivo a crear es una propuesta para el trabajo futuro. Buscar equivalentes antes de empezar. En cada fila el estado mide la idea completa en ese corte. «Base» significa que hay una pieza relacionada. «Falta» significa que no se localizó el flujo del evento.

|Clave|Reutilizar|Intervención prevista|
|---|---|---|
|I|[studio-invitaciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/studio-invitaciones.mjs) · [invitacion-pagina.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/invitacion-pagina.mjs) · [commerce/invitacion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/commerce/invitacion.mjs) · [invitacion.css](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/invitacion.css) · [carta-viva-premium.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/carta-viva-premium.js)|Ampliar el contenido público admitido por contentFrom y las vistas de Studio e invitado|
|R|[server/celebraciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/celebraciones.mjs) · [supabase/candidates/restaurant_invitations.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/supabase/candidates/restaurant_invitations.sql) · [tests/invitaciones-pg.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/tests/invitaciones-pg.mjs)|Extender el contrato de respuestas con unidades y vistas por rol en server/evento-equipo.mjs|
|Q|[studio-invitaciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/studio-invitaciones.mjs) · [studio-qr.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/studio-qr.mjs) · [server/qr.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/qr.mjs) · [la-entrada.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/la-entrada.js)|Separar acceso general y pase personal en server/evento-pases.mjs. Entrada aporta presentación|
|S|[fiesta-plano.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/fiesta-plano.mjs) · [commerce/fiesta.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/commerce/fiesta.mjs) · [studio-celebraciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/studio-celebraciones.mjs)|Añadir ocupación nominal en commerce/evento-mesas.mjs y editar desde Studio|
|F|[libro-pagina.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/libro-pagina.mjs) · [libro-celebracion.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/libro-celebracion.js) · [server/celebraciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/celebraciones.mjs) · [video-platos.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/video-platos.js)|Añadir server/evento-recuerdos.mjs y almacenamiento privado por evento. Vídeo de platos es referencia de montaje|
|P|[carta-pantalla-web.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/carta-pantalla-web.js) · [tocadiscos.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/tocadiscos.js) · [caja.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/caja.mjs) · [mientras-esperas.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/mientras-esperas.mjs)|Crear proyección filtrada en server/evento-pantalla.mjs. No confundir caja visual y cobro|
|J|[commerce/sellos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/commerce/sellos.mjs) · [server/sellos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/sellos.mjs) · [commerce/promotions.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/commerce/promotions.mjs)|Adaptar acciones por asistentes en server/evento-juegos.mjs tras comprobar [rama de integración de Acciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/cc469dbeb6c23f1e143c055ac47c4fbdfb9886ed). No asumirla en main|
|M|[server/sala.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/sala.mjs) · [server/pos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/pos.mjs) · [sumiller.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/sumiller.mjs) · [archivo-etiquetas.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/archivo-etiquetas.js) · [carta-reacciona.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/carta-reacciona.mjs)|Vincular ronda con pase y mesa en commerce/evento-rondas.mjs. Esperar contrato C9 para cobrar|
|V|[server/quotes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/quotes.mjs) · [commerce/promotions.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/commerce/promotions.mjs) · [server/notify.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/server/notify.mjs) · [reservar.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/reservar.mjs)|Crear server/evento-vuelta.mjs sobre oferta y reserva comprobadas. Mantener proveedores simulados|

1. **Núcleo.** 1 y 2 sobre E1. Luego 6–11, 36–38, 45, 27–30, 43–48, 51, 61 y 63. Antes de registrar llegadas resolver delegación, identidad y caducidad de E2. Las aperturas 3, 34 y 60 son variantes opcionales.
2. **Recuerdos.** Un solo motor de cámara para 17–19, 39, 42 y 66. Modo inmediato o diferido. En diferido, recibo sin miniatura para retirar sin revelar. Moderación antes de proyectar. Tratar 54 y 56 como entradas del Libro 55. Continuar con álbum, impresión, cápsula y vídeo.
3. **Sala.** Conectar E3 antes de la parrilla y E4 antes de los premios. Compartir 25 con 70 y 41 con 67. El aforo impide cerrar una mesa llena aunque se conserve una propuesta pendiente. La rueda de años no acredita una ruleta con premios.
4. **Retorno.** 83–86 y ofertas 16 y 33. Separar recordatorio privado y campaña comercial. Prototipos de NFC, impresión, cabina y 3D esperan ensayos físicos y costes. No vender sin derechos, precios reales y revisión legal.

## Matriz de ejecución
Síntesis operativa de la especificación de Juan. Cada fila indica el cambio, quién lo controla, el material y la prueba que debe poder verse. El número conserva la referencia original.


### Guardados de Juan

|ID e idea|Estado y ruta|Cambio|Datos y permisos|Activos|Aceptación|
|---|---|---|---|---|---|
|01 · Invitación web|Base · I|Unir hora, programa, FAQ y salto a confirmar en el enlace existente|Anfitrión publica texto general|Portada E1|Cambiar hora y volver sin perder RSVP|
|02 · Sobre y lacre|Falta · I|Abrir, recordar visita y repetir sin alterar permisos|Iniciales públicas opcionales, estado local|Papel propio y cera|Teclado, segunda visita y movimiento reducido|
|03 · Llave temática|Falta · I|Elegir puerta y abrir por arco o botón|Tema y placa del anfitrión|Metal y puerta|Gesto cortado permite continuar|
|04 · Reserva la fecha|Falta · I|Emitir ICS con ciudad y convertir el mismo vínculo en invitación|Interés distinto de asistencia|Portada|Importar fecha sin revelar calle|
|05 · Cuenta atrás|Base · I|Calcular fases con hora y zona del lugar|Instante, permiso para nombres en sala|Tipografía|Medianoche local desde otra zona|
|06 · Programa vivo|Ensayo #477 · I|Ya ordena por entrada y destaca el actual. Falta aprobación de cambios|Pareja aprueba, cocina conserva notas internas|Horas|Rechazar solapes y avanzar reloj|
|07 · Cómo llegar|Base · I|Mostrar uno o dos trayectos y acceso alternativo|Retener dirección hasta confirmar si se exige|Foto verificada|Sin coordenadas hay texto, sin permiso no hay dirección en JSON|
|08 · Vestimenta|Falta · I|Aplicar paleta, terreno y tarjeta descargable|Pareja aprueba referencias|3–6 fotos licenciadas|Sin fotos conservar texto, impedir uso sin licencia|
|09 · RSVP personal|Base · R|Emitir invitación revocable por unidad y permitir duda hasta cierre|Titular y acompañantes, sin alta comercial|Portada|Dos navegadores no duplican unidad|
|10 · RSVP completo|Base · R|Añadir progreso, edades, transporte, acceso y canción por persona|Salud restringida y permiso de tutor|Sin foto nueva|Reanudar parcial y comprobar resumen de cocina|
|11 · Panel vivo|Base · R|Separar vistas de pareja, sala y planner con actualización incremental|Totales y permisos por sección|Cifras|Sala no recibe contactos ni canciones|
|12 · Recordatorio|Falta · R|Programar máximo de intentos y cancelar al contestar|Contacto autorizado y baja|Plantilla de aviso|Responder entre dos tandas cancela la segunda|
|13 · Quiz de acceso|Falta · I|Preguntas opcionales con entrada directa|Resultado privado del anfitrión|Fotos consentidas|Fallar o saltar abre RSVP|
|14 · Plantilla Canva|Falta · Q|Entregar plantilla duplicable y guía de imprenta|QR general sin datos privados|Arte con derechos de edición|Probar copia manual y lectura del PDF|
|15 · Estilos|Base · I|Previsualizar y aplicar tipografía, portada y apertura|Estilo separado del contenido|Colecciones con licencia|Cambiar dos veces conserva fecha y respuestas|
|16 · Venta de invitaciones|Falta · V|Demo señalada y oferta vinculada al precio real|Comprador acepta total|Capturas propias|Pago simulado rechazado conserva selección|
|17 · Cámara QR|Falta · F|Permitir captura o galería con pausa y cola local|Autor, mesa, permiso por uso|Visor|Negar cámara, reconectar sin duplicar|
|18 · Carrete limitado|Falta · F|Reservar cupo por entrada y descontar al confirmar subida|Contador en servidor|Negativo|Doble toque y segundo móvil conservan saldo|
|19 · Revelado diferido|Falta · F|Separar hora de publicación y moderación por foto|Aviso consentido|Portada|Pendientes siguen ocultas tras apertura|
|20 · Álbum de invitados|Base · F|Capítulos por momento, mesa y autor|Pareja comparte selección revocable|Fotos aprobadas|Retirar foto corta acceso anterior|
|21 · Descarga segmentada|Falta · F|Preparar ZIP temporales según filtro autorizado|Titular o mesa autorizada|Originales|Auditar contenido, vencimiento y revocación|
|22 · Selección de álbum|Base · F|Ordenar pliegos y limitar selección|Pareja aprueba impresión|Fotos autorizadas|Bloquear exportación sin licencia|
|23 · Videopodcast|Falta · F|Capturar clips de 60 s por pregunta y montar capítulos|Grabar y publicar por separado|Clips propios|Corte de subida reanudable y micrófono denegado|
|24 · Fotomatón|Falta · F|Cuenta atrás, tira y entrega temporal|Imprimir no implica guardar|Marcos propios|Sin papel entregar digital sin alta|
|25 · Rasca de pareja|Falta · J|Personalizar la misma tarjeta de 70 y validar en barra|Entrada única y edad acreditada|Retratos autorizados|Doble canje rechazado|
|26 · Marcasitios luminoso|Falta · Q|Imprimir puesto y sincronizar señal de sala|QR personal, sin salud visible|Bengala fotográfica|Dos navegadores y un solo registro de llegada|
|27 · Plano de mesas|Base · S|Distribuir confirmados por arrastre o toque y deshacer|Pareja y planner delegado editan|Plano cenital|Cerrar sin duplicados ni sobreaforo|
|28 · Conflictos|Falta · S|Avisar de familias separadas, menores y restricciones|Incompatibilidades privadas|Texto y señales|Sala solo recibe alertas operativas|
|29 · Plano imprimible|Base · S|Separar montaje, cocina y cartel con revisión|Salud solo en cocina autorizada|PDF|Reabrir invalida revisión y cartel excluye salud|
|30 · Enlace del local|Falta · R|Proyectar secciones elegidas con caducidad|Solo lectura por evento|Cabecera|Rechazar escritura y revocación inmediata|
|31 · Panel planner|Falta · R|Cartera, tareas y delegación por boda|Acceso auditado sin pagos|Avatar opcional|Revocar una boda conserva las otras|
|32 · Salón 3D|Falta · S|Escalar sala, obstáculos, giros y salida 2D|Local controla estructura|Materiales y medidas reales|Bloquear salidas y marcar plano sin escala|
|33 · Propuestas Canva|Falta · V|Versionar oferta, extras, vigencia y aceptación|Solo proveedor y pareja|Fotos del proveedor|Vencida no se acepta, aceptar no cobra|

### Referencias sociales aportadas

|ID e idea|Estado y ruta|Cambio|Datos y permisos|Activos|Aceptación|
|---|---|---|---|---|---|
|34 · [Telón](https://www.instagram.com/reel/DW_QPCxiKQG/)|Falta · I|Variante opcional y saltable de apertura|Analítica solo consentida|Terciopelo|Al fallar textura mostrar contenido|
|35 · [RSVP con sellos](https://www.instagram.com/reel/DW_QPCxiKQG/)|Base · R|Marcar pasos completos sin alterar confirmación|Progreso privado|Sellos|Rechazo digno y cero preguntas opcionales|
|36 · [Invitación bilingüe](https://www.instagram.com/reel/DGN4qbFNLar/)|Base · I|Editar traducciones por bloque y conservar idioma base|Revisión humana|Imagen sin texto|Cambiar idioma conserva datos|
|37 · Guía del invitado|Base · I|Agrupar acceso, transporte, horarios y ayuda|Contacto con permiso|Fotos del local|Mapa caído conserva dirección autorizada|
|38 · [Asistente](https://www.instagram.com/reel/DIupWm6u7ev/)|Base · I|Guardar borrador por pasos y revisar antes de compartir|Solo autores invitados|Vista previa|Fecha pasada bloquea publicación sin perder texto|
|39 · [Cámara de 25](https://www.instagram.com/reel/DY7ysUCxYYr/)|Falta · F|Configurar límite y medir participación agregada|Sin seguimiento facial|Visor de 17|Subida fallida no consume la foto 25|
|40 · [Galería en vivo](https://www.instagram.com/reel/DLlDoAzSm1P/)|Falta · F|Sincronizar aprobaciones y retiradas con pantalla|Consentimiento de proyección|Copias sin ubicación|Reconectar y retirar en ambos clientes|
|41 · [Retos fotográficos](https://www.instagram.com/reel/DHPQ44HxBov/)|Falta · J|Una candidatura por mesa y voto limitado|Autores autorizan y pareja resuelve|Foto de mesa|Cierre sin candidaturas y voto repetido|
|42 · [Desechable con revelado](https://www.instagram.com/reel/Df0KaThtx2G/)|Falta · F|Modo sin previsualización, aviso y apertura|Autor retira con recibo|Textura de carrete|URL directa denegada antes de hora|
|43 · [Bandeja de pendientes](https://www.instagram.com/reel/DgEPaTDMJJX/)|Base · S|Derivar pendientes de confirmados menos asignados|Organizador mueve y cierra|Contador|Desasignar devuelve a bandeja|
|44 · [Buscar mesa](https://www.instagram.com/reel/DgGtrqKoa3e/)|Falta · S|Consultar puesto con token o coincidencia limitada|Nunca enviar lista al cliente|Plano por zona|Homónimos y exceso de intentos sin filtrar|
|45 · [Excel de invitados](https://www.instagram.com/reel/DbQofXgMIp3/)|Falta · S|Mapear CSV/XLSX, resolver duplicados y confirmar|Archivo temporal sin fórmulas activas|Muestra ficticia|Cancelar no guarda filas ni contacta|
|46 · [Asignar silla](https://www.instagram.com/reel/DgN-fOmoWoU/)|Falta · S|Numerar asientos y permitir intercambio atómico|Notas privadas|Mesa cenital|Dos personas no ocupan una silla|
|47 · [Plano desde hoja](https://www.instagram.com/reel/DcMHiSyBcCG/)|Falta · S|Importar capacidad, forma, coordenadas y zonas|Editor autorizado|Plano propio|Mesa retirada devuelve invitados a pendientes|
|48 · [Plano desde texto](https://www.instagram.com/reel/DfTHKwYSG6t/)|Falta · S|Interpretar mesas y nombres con corrección previa|Descartar texto original|Texto|Homónimos sin fusión automática|
|49 · [Papel y QR](https://www.instagram.com/reel/DYFJv-3y2tH/)|Base · Q|Versionar impreso sin cambiar destino al actualizar|General o personal según reparto|Arte imprimible|Mismo QR antes y durante|
|50 · [NFC](https://www.instagram.com/reel/DRR-leijblw/)|Falta · Q|Asociar tarjeta revocable y QR alternativo|Identificador opaco|Tarjeta física|Pérdida invalida ambos y prueba física|
|51 · [Check-in](https://www.instagram.com/reel/DLG7YfazEaF/)|Falta · Q|Marcar presentes con cola sin conexión y revisión de imprevistos|Personal de puerta, hora y actor|Pase|Dos escaneos y reconexión cuentan uno|
|52 · [Cartel de entrada](https://www.instagram.com/p/DK-zubaNJpI/)|Falta · Q|A3/A4 bilingüe y alternativa humana|QR sin directorio público|Cartel|Leer a distancia y tratar búsqueda fallida|
|53 · [Plano en pantalla](https://www.instagram.com/reel/DHX0MBITa4k/)|Base · P|Rotar zonas y permitir pausa inmediata|Nombres desactivados por defecto|Plano aprobado|1920×1080 sin datos de cocina|
|54 · [Teléfono vintage](https://www.instagram.com/reel/DdzBWIGM9nR/)|Falta · F|Empezar con grabación web y límite de duración|Voz privada salvo autorización|Atrezo identificado|Micrófono denegado y escucha privada|
|55 · [Libro multimedia](https://www.instagram.com/reel/DUMqtpFEXiT/)|Base · F|Aceptar texto, audio o vídeo en quiosco aislado|Consentimiento por destino|Miniaturas propias|Limpiar sesión entre autores|
|56 · [Cabina](https://www.instagram.com/reel/DMqe721Sf3t/)|Falta · F|Gestionar ocupación, turno y salida QR accesible|No conservar datos del turno previo|Foto real de cabina|Equipo caído ofrece móvil|
|57 · Cápsula|Falta · F|Sellar selección y abrir en aniversario|Plazo y autorización futura|Portada|Reloj adelantado en cliente no abre|
|58 · [Tarjeta de galería](https://www.instagram.com/reel/DZYTdUtxuCX/)|Falta · Q|Anunciar revelado y limitar descarga por licencia|Acceso revocable|Tarjeta|Enlace viejo no abre álbum retirado|
|59 · [Rollo colectivo](https://www.instagram.com/reel/DgThnPHhlWe/)|Falta · F|Ordenar por hora y exportar selección|Conservar autoría y permisos|Tira fotográfica|Retirada elimina foto del paquete|

### Propuestas de MásPorMesa

|ID e idea|Estado y ruta|Cambio|Datos y permisos|Activos|Aceptación|
|---|---|---|---|---|---|
|60 · Invitación caja|Base · I|Reutilizar gesto y enlazar respuesta con pase|Nota privada, consentimientos separados|Caja y monograma|Confirmar y declinar sin exponer alergias|
|61 · Entrada coleccionable|Base · Q|Emitir serie, activar y reemitir pase distinto del recuerdo|Puerta verifica vigencia|Entrada|Captura anterior no permite segunda llegada|
|62 · Carta sellada|Base · M|Desbloquear pases desde sala, mantener seguridad alimentaria previa|Variante individual privada|Platos reales|Pase futuro ausente de red y DOM|
|63 · Ruta a la mesa|Falta · S|Guiar por hitos y actualizar traslado|Accesibilidad privada sin rastreo|Foto de zona|Cambio en vivo y petición de ayuda|
|64 · Elegir final|Falta · J|Voto editable hasta cierre y resultado sellado|Solo agregados al revelar|Alternativas reales|Sin marcador anticipado en API|
|65 · Brindis sincronizado|Falta · P|Preparar sala y disparar cuenta atrás común|Grabar solo con permiso|Copas|Medir diferencia entre dos clientes|
|66 · Cámara de la noche|Falta · F|Configurar desechable con retirada antes del revelado|Uso comercial separado|Visor sin marca|Eliminar ubicación y retirar por recibo|
|67 · Reto de mesa|Falta · J|Aceptar prueba, revisar y puntuar por mesa|Participación voluntaria|Prueba autorizada|Rechazo motivado no bloquea pedidos|
|68 · Pasaporte|Base · J|Sellar momentos acreditados y premiar una vez|Sorteo requiere adhesión separada|Sellos propios|Repetir QR no duplica premio|
|69 · Ruleta de mesa|Falta · J|Controlar giros, probabilidades y pausa|Sala autoriza coste y edad|Ruleta propia|Recarga no cambia resultado|
|70 · Rasca personalizado|Falta · J|Asignar en servidor y canjear por código único|Titular y sala|Textura plateada|Caducidad y doble reclamación|
|71 · Bingo gastronómico|Falta · J|Generar cartones y verificar línea y bingo|Sala valida pruebas|Cartones y platos|Rechazar línea falsa y repetida|
|72 · Quiz de pareja|Falta · J|Rondas, empate y revelación tras cierre|Anfitrión aprueba y mesa responde|Fotos permitidas|Respuesta tardía no puntúa|
|73 · Votación directa|Falta · J|Una decisión por pase y aplicación simulada|Voto secreto|Opciones autorizadas|Cierre concurrente y cero votos|
|74 · Pantalla viva|Base · P|Ordenar parrilla, urgencias, pausa y retirada|Sala emite solo contenido moderado|Fotos consentidas|Urgencia interrumpe y retirada deja de verse|
|75 · Rondas|Base · M|Agrupar líneas, portavoz y límites de barra|Verificar edad en sala|Carta real|Dos rondas simultáneas no se mezclan|
|76 · Cuenta clara|Base · M|Imputar consumos, redondeo, disputa y recibos|Caja ajusta con motivo|Desglose|Partes suman total al céntimo|
|77 · Sumiller|Base · M|Maridar por pase y ofrecer alternativa sin alcohol|Stock y edad validados|Botellas reales|Agotado impide pedir|
|78 · Etiqueta con historia|Base · M|Vincular QR, relato comprobado y archivo|Productor aprueba y titular guarda|Etiqueta autorizada|Retirar relato corregido|
|79 · Caja de medianoche|Base · P|Disparar sorpresa con inventario y caducidad|Variante solo al titular|Caja y recena|Última unidad se reclama una vez|
|80 · Libro automático|Base · F|Componer capítulos consentidos y revisar antes de entregar|Privado y revocable|Material aprobado|Retirada ausente del archivo final|
|81 · Tocadiscos|Base · P|Recoger sugerencias, moderar y proteger momentos|DJ controla catálogo autorizado|Vinilo propio|Veto y pausa conservan turno|
|82 · Vídeo del día siguiente|Base · F|Montar 30 s verticales subtitulados con aprobación|Permiso por plano y destinatario|Clips autorizados|Retirar plano antes de renderizar|
|83 · Aniversario|Falta · V|Programar recuerdo y oferta como fines distintos|Baja inmediata y conservación limitada|Libro autorizado|Sin marketing no se envía oferta|
|84 · Cupón con historia|Base · V|Emitir ventaja individual y validar visita|Transferencia según bases|Tarjeta de recuerdo|Doble canje y caducidad|
|85 · Grupo que trae grupo|Falta · V|Atribuir reserva confirmada y premiar a ambas partes|Enlace revocable sin contactos cruzados|Selección consentida|Reintento no repite ventajas|
|86 · Paquete recuerdo|Falta · V|Niveles digital, impreso y premium con revisión e incidencia|Imprenta recibe mínimos temporales|Muestras fieles|Precio final, entrega y devolución simulada|

## Cantera REA y SCULPT
Búsqueda en GitHub por wedding RSVP, seating, photo sharing y event checkin. Siete muestras TypeScript analizadas por [REA](https://github.com/Juanmaes83/rea/tree/3a988251f6f92fd6f87d9b0bb06a7e2b7df9d7ea), evidencia ev_077258f3aac5. GitHub identifica MIT en cada repositorio. Antes de importar código comprobar la licencia del archivo exacto. Aquí solo se trasladan decisiones. Las referencias de Instagram proceden del encargo y no se han usado como activos ni verificado como integraciones.

Para repetir, guardar cada archivo enlazado con el nombre del repositorio y extensión original en una carpeta aislada. Desde REA compilado ejecutar `node scripts/rea.mjs analyze-javascript-application "$LOTE" --detail summary --evidence_output "$SALIDA" --json`. Leer manualmente las funciones. No ejecutar el código externo.

|Fuente fijada|Observación y adaptación|
|---|---|
|[achedon12/guestroll](https://github.com/achedon12/guestroll/blob/beba97898247c814711af93b1250df64dc6933bd/src/app/admin/events/%5Bid%5D/wall/page.tsx) · MIT|WallPage verifica administrador y carga estilo del evento. Emitir una vista aún más estrecha para la TV (74).|
|[Tianlel/knot-ur-table](https://github.com/Tianlel/knot-ur-table/blob/787ac241f27c550b7c7f6334ba31c82a7e5eea08/src/domain/seating.ts) · MIT|seatAssignments conserva sillas válidas y distingue colisiones. Pedir confirmación antes de mover (46).|
|[gabriel1ll7/Seating-Planner](https://github.com/gabriel1ll7/Seating-Planner/blob/c021b59c6437649391d830e817fe490bff984a52/src/components/DroppableTableSection.tsx) · MIT|DroppableTableSection compara plazas y ocupantes. Validar también al cerrar en servidor (27).|
|[dtinth/ticket-checkin](https://github.com/dtinth/ticket-checkin/blob/a3d4364b0219f0b9b8b8b847979a3f7965601660/src/home-page/ManualCheckinPanel.tsx) · MIT|ManualCheckinPanel filtra índices de asistentes. Reservar la búsqueda completa a puerta (51).|
|[alistairjoelquinn/wedding-invites](https://github.com/alistairjoelquinn/wedding-invites/blob/5551b954349d0e107bdc75eece17bf7090947cbf/src/pages/api/submit-guest.ts) · MIT|submit-guest valida sesión y entrada. En C33 conservar lista blanca de campos y evitar guardar el cuerpo entero (9).|
|[rwQUANTICAL/wedding-qr-album](https://github.com/rwQUANTICAL/wedding-qr-album/blob/1d186362aca3d26158dcd255a3a14b043e3f9b2e/src/lib/server/upload.ts) · MIT|receiveImage acota tamaño y tipo. Verificar además contenido y eliminar ubicación antes de compartir (17).|
|[zachspiel/wedding-rsvp](https://github.com/zachspiel/wedding-rsvp/blob/e6ffba81bcb62ec61f22f74aa42994431bfda449/src/app/events/components/EventSummary.tsx) · MIT|EventSummary separa evento seleccionado de grupos. Mantener un editor y vista por evento (11).|

## Fichas previas a programar
**B01 · Idea 1.** E1 ya resuelve nombre, día, sitio, menú y formulario. Añadir programa y FAQ opcionales en Studio y lectura accesible junto al RSVP. Solo texto público de anfitrión dentro del JSON existente. Sin URL nueva ni información por invitado. Acotar longitud por el límite de la candidata, probar entrada hostil como texto y omitir vacíos. Misma portada. Capturas móvil y escritorio, cerrada y sin datos.

**B02 · Idea 2.** Añadir opción voluntaria y monograma de hasta tres caracteres en el mismo editor. Reutilizar hoja.webp de [materiales propios](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/4722a71614a39cb5264d5df65750e79bc8659b84/assets/biblioteca/celebraciones/PROVENANCE.md). Simular relieve y dos mitades de cera con estilos propios. El efecto es presentación. No desbloquea permisos. Recordar apertura por evento sin almacenar nombres. Probar teclado, repetir, textura fallida, segunda visita y reducción de movimiento. Capturas cerrada y abierta, traza del recorrido.

**Para cada lote** usar datos ficticios señalados, accesos cruzados de dos eventos, vacío, espera, éxito, error, revocación, cierre y fin. Capturar ID-estado-dispositivo en 390×844, 1440×900 y 320 px. Revisar a ojo y adjuntar trace, consola y red sin secretos. Firefox y WebKit para medios, QR y animación. Comprobar dispositivos físicos antes de comercializar. Mantener apagado hasta validación oficial y revisión del responsable. Fotos reales con permiso primero, después biblioteca con procedencia y solo después generación hiperrealista registrada y etiquetada. Nunca inventar precios, platos, alergias ni permisos.
