# Auditoría de aceptación · 17/12/2026

> **Anexo.** Lo que falta hoy está solo en [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md).

[Plan y evidencias](https://docs.google.com/document/d/1ivIPls2qXT_hgPzpilgNg4HEYGT1d4EaSzidJ5KOyvo/edit?tab=t.1hxp8xlzsy0h) · [Índice vivo en la PR 255](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/codex/dominios-01-02-ensayo/docs/ROADMAP-STUDIO.md)

### Restaurant Studio · Piloto comercial

17 de diciembre de 2026 · Web main b815aa85 · 70 fichas

Aceptación técnica documentada    1/70 (1,43 %)

La 01 reúne fusión, prueba en dos equipos registrada en el relevo y repetición local. El porcentaje mide fichas cerradas con el mismo peso. El piloto aún requiere aceptación en el restaurante.

✅ Terminada y fusionada · 1

🧪 Implementada y pendiente de aceptación · 13

🟡 Parcialmente desarrollada · 22

🔴 Bloqueada · 18

⚪ Sin comenzar · 16

### Criterio de auditoría

Se conserva el plan original. Una PR o un ensayo no bastan para cerrar. Bloqueada indica una dependencia concreta, aunque exista código. Sin comenzar significa que no se localizó entrega verificable en el material revisado.

### Para vender, instalar y mantener

1. Delimitar la oferta. Empezar por una carta mantenible con publicación reversible, QR, impresión y alérgenos revisados. Aplazar automatizaciones avanzadas.

2. Instalar en pruebas. Verificar permisos (02), restauración (03), privacidad (04) y publicación (05). Preparar dos cuentas ficticias y comprobar que cada una solo ve su local.

3. Ensayar el servicio. Repetir 06 y 07. Validar 08–12 con cocina y sala. Medir una retirada en menos de un minuto y diez cambios consecutivos coherentes en web, QR e impresión. Revisar 13–15 según alcance contratado.

4. Entregar. Registrar formación, responsable de soporte, incidencias, copia y reversión. Exigir conformidad del local antes de abrir ventas.

### Decisiones de Juanma

Elegir local, responsables de sala y cocina, alcance y horario de soporte. Confirmar carta, alérgenos y derechos de imágenes. Privatizar ambos repositorios, rotar el bypass, revisar registro público y protección de contraseñas y decidir plan de Vercel antes del 23/12.

Configurar secretos solo en el entorno de prueba correspondiente. Autorizar proveedores y canales cuando proceda. Los precios provisionales ya están aprobados. No se requiere otra aprobación de precios.

### Pendientes técnicos transversales

P3 · #256 de Studio y #8 de Atención incorporan #252 y #7. Verificar firma, dos locales, retirada del consentimiento, cola y reintentos sin duplicados en Preview. Evitar duplicar ramas.

P1 · #255 simula registro, recuperación, DNS, SSL y bajas. Faltan prueba concurrente conectada, proveedores, ejecución periódica y avisos.

P2 · 25 €/año más 15 €/mes, 205 € el primer año. Validar Connect, IVA, factura, renovación, impago y devolución en Stripe de prueba. Los abonos internos no acreditan reembolsos externos.

### Seguimiento del equipo

En cada avance registrar fecha, ficha, PR y commit, prueba, resultado, incidencia, responsable y siguiente paso. Solo cerrar al acreditar criterio y fusión en main. El código de ramas abiertas sigue pendiente de integración.

17/12 · PR #257. Pedidos pasó de 60/68 a 68/68 en dos ejecuciones. La bolsa captura Escape antes de la ficha. La prueba usa GSAP local, fuentes del sistema e imágenes de muestra. Pendiente comprobar recursos externos en Preview. Evidencias https://drive.google.com/file/d/1fjEb6kb-f078zn7nq8I1A5hqFKQXy78H/view?usp=drivesdk

Evidencias · https://drive.google.com/file/d/1GNxbT8_-mFRVCblGDT4DDto1axbfdX_p/view?usp=drivesdk

## P6 · Índice de aceptación

| Ficha | Estado | Evidencia o dependencia | Responsable y siguiente paso |
|---|---|---|---|
| 01 Edición entre dos equipos | ✅ | #176 y RELEVO-ACTUAL, conflicto y copia en Chromium | Equipo · conservar prueba simultánea de precio y foto. |
| 02 Permisos y registro de cambios | 🟡 | #257 · Studio y dos pruebas SQL aisladas | Equipo · validar roles y retirada en Preview con cuentas de prueba. |
| 03 Copia y restauración por local | 🧪 | #178, restauración local en 5 ms | Equipo · repetir con copia del piloto y cotejar ambos locales. |
| 04 Privacidad y servicios externos | 🟡 | #177 · rechazo y acceso a dirección verificados | Juanma · revisar inventario de proveedores y licencias. |
| 05 Publicación pública controlada | 🟡 | #196 · anonimato y reversión local, middleware 6/6 | Equipo · verificar caché y reversión en Preview conectado. |
| 06 Agotado en un toque | 🧪 | #257 · 68/68 dos veces y vídeo de disponibilidad | Equipo · verificar CI y aceptar el cambio de Escape en la bolsa. |
| 07 Carta sencilla y navegable | 🧪 | Seis platos, teclado, precio y agotado correctos | Equipo · validar lector de pantalla en dispositivo. |
| 08 QR estable por carta y plato | 🔴 | Depende de publicación y navegación | Equipo · conservar QR al cambiar precios y retirar platos. |
| 09 Impresión A4 y aviso al cliente | 🔴 | Falta QR estable | Equipo · imprimir A4 con nombres largos y comprobar precios y aviso. |
| 10 Especiales del día y de temporada | 🧪 | Nueve casos y bloqueo manual en Studio correctos | Sala · validar cambio de turno en el local. |
| 11 Alérgenos y preferencias de dieta | 🔴 | Cambio de receta invalida la revisión en laboratorio | Juanma y cocina · validar ingredientes y alérgenos del local. |
| 12 Filtros y hoja de alérgenos | 🔴 | Faltan 09 y 11 | Equipo · comparar filtros y hoja impresa en cada diseño. |
| 13 Recorrido hasta la reserva o pedido | 🧪 | Prueba local separa clics, ventas y reservas confirmadas | Equipo · contrastar con el destino de reserva del piloto. |
| 14 Carta visible en buscadores | 🟡 | SEO y GEO · 9/9 pruebas de núcleo | Equipo · contrastar HTML publicado con carta y precios. |
| 15 Cartelería y escaparate | 🔴 | Faltan 09 y 10 | Sala · revisar márgenes y desaparición de ofertas caducadas. |
| 16 Carta sonora por secciones | 🧪 | #182 y #246 | Equipo · recorrer secciones con VoiceOver y TalkBack. |
| 17 Idiomas y glosario gastronómico | 🧪 | #182 y #247 | Equipo · invalidar traducción y audio al cambiar ingredientes. |
| 18 Lectura fácil y pictogramas | 🧪 | #182 y #248 | Sala · comprobar comprensión sin depender del color. |
| 19 Braille bajo demanda | ⚪ | Sin entrega localizada | Equipo · validar muestra braille con lectores. |
| 20 Guía en lengua de signos | ⚪ | Sin entrega localizada | Equipo · probar guía sin sonido con usuarios signantes. |
| 21 Disponibilidad y reserva de mesa | 🟡 | Laboratorio booking-cycle-21 | Equipo · intentar reservar la última mesa a la vez. |
| 22 Confirmación y recordatorio | 🟡 | Laboratorio avisos-22 | Equipo · cancelar y verificar que se suprime el recordatorio. |
| 23 Llegada por QR y asignación | 🟡 | Laboratorio llegadas-23 | Sala · escanear dos veces y verificar una asignación. |
| 24 Resumen diario de sala | 🟡 | Laboratorio turno-24 | Equipo · conciliar fuentes y permisos por turno. |
| 25 Lista de espera y turnos alternativos | 🟡 | Laboratorio espera-25 | Equipo · probar dos aceptaciones para una plaza. |
| 26 Maridaje desde la bodega | 🧪 | #183, apagado por defecto | Sala · retirar vino y medir aceptación de sugerencias. |
| 27 Grupos, empresas y eventos | 🔴 | Falta 09 | Equipo · verificar cantidades, disponibilidad y presupuesto. |
| 28 Encuesta posterior a la visita | 🟡 | FS17 y #256, canales de contacto | Equipo · asignar quejas sin repetición y ofrecer reseña por igual. |
| 29 Respuestas a reseñas | 🧪 | #181, review-replies-29 | Equipo · medir tiempo de respuesta y exigir aprobación. |
| 30 Recorrido de degustación y recuerdo | 🔴 | Faltan 08 y 26 | Sala · comprobar que el recuerdo conserva el recorrido original. |
| 31 Identidad visual y dossier de prensa | 🟡 | Identidad de Studio | Juanma · confirmar derechos para completar el dossier. |
| 32 Productores y procedencia | 🧪 | #184 | Sala · verificar autorizaciones y enlaces de productores. |
| 33 Fotografías desde el móvil | 🧪 | #185, photo-editor-33 | Equipo · comprobar persistencia en dos dispositivos. |
| 34 Campañas de temporada y redes | 🔴 | Faltan 10 y 31 | Equipo · retirar campaña caducada y verificar derechos. |
| 35 Menú por foto o nota de voz | ⚪ | Sin entrega localizada | Equipo · bloquear precios dudosos hasta revisión. |
| 36 Guía privada de servicio | ⚪ | Sin entrega localizada | Cocina · validar notas privadas y versión de receta. |
| 37 Apertura, cierre y averías | 🧪 | #186, tareas operativas | Sala · simular cierre incompleto y verificar alerta. |
| 38 Terraza y previsión meteorológica | ⚪ | Sin entrega localizada | Sala · diseñar alternativa ante mal tiempo. |
| 39 Ritmo de entrada a cocina | 🔴 | Faltan 21 y 24 | Cocina · impedir 14 más 3 entradas con límite 16. |
| 40 Informe semanal del propietario | 🟡 | FS16, resumen diario | Equipo · conciliar siete días con el informe semanal. |
| 41 Señal o garantía de reserva | 🔴 | Faltan 21 y 22 | Equipo · ensayar señal y devolución en Stripe de prueba. |
| 42 Extras antes de la visita | 🔴 | Faltan 24 y 41 | Sala · cotejar extras al cambiar o cancelar mesa. |
| 43 Bonos y tarjetas regalo | 🟡 | Diseño de caja regalo | Equipo · validar saldo y doble canje. |
| 44 Entradas y cierre de eventos | 🔴 | Faltan 27 y 41 | Equipo · conciliar contrato, entradas y cierre. |
| 45 Recogida y tienda gourmet | 🟡 | FS09 a FS11, pedidos | Equipo · probar franjas, reparto y agotados al pagar. |
| 46 WhatsApp operativo oficial | 🔴 | #8 de Atención, canal pendiente | Juanma · autorizar WhatsApp empresarial cuando entre en alcance. |
| 47 Ficha de Google y reseñas | 🔴 | Places sin gestión acreditada | Juanma · autorizar ficha de empresa y probar reseñas. |
| 48 Historial y preferencias de clientes | 🟡 | FS14 y #256 | Equipo · probar retirada de consentimiento y aislamiento. |
| 49 Boletines y recuperación de turnos | 🔴 | Faltan 24 y 48 | Equipo · detener envíos al llenar turno o retirar permiso. |
| 50 Bandeja de atención unificada | 🟡 | FS17, #8 y #256 | Equipo · recuperar cola y evitar respuestas duplicadas. |
| 51 Referidos, hoteles y creadores | ⚪ | Sin entrega localizada | Equipo · atribuir solo visitas comprobadas. |
| 52 Club y tarjeta digital | 🟡 | FS15 | Equipo · probar 100 puntos por 5 € y máximo 200 por pedido. |
| 53 Captación por NFC y wifi | ⚪ | Sin entrega localizada | Equipo · mantener acceso a carta al rechazar captación. |
| 54 Consola para varios locales | 🟡 | Selector de restaurantes | Equipo · comprobar aislamiento al cambiar de local. |
| 55 Automatizaciones internas | ⚪ | Automatizaciones aplazadas | Equipo · definir primer flujo y reintentos. |
| 56 Interfaz con TPV y reservas externas | 🟡 | #187, square-56-pg | Equipo · verificar conciliación y repetición de webhook en pruebas. |
| 57 Bodega, compras y mermas | 🔴 | Falta 56 | Equipo · impedir duplicar compras al repetir factura. |
| 58 Coste y rentabilidad por plato | 🔴 | Falta 57 | Cocina · contrastar coste de tres recetas. |
| 59 Previsión de cubiertos y preparación | ⚪ | Sin entrega localizada | Equipo · comparar previsión con histórico autorizado. |
| 60 Pago en mesa, reparto y propina | 🔴 | Faltan 41 y 56 | Equipo · conciliar pagos parciales y propinas. |
| 61 Ambiente sonoro en la web | 🟡 | #188 abierta | Equipo · validar permiso de audio y pausa durante locución. |
| 62 Radio, listas y avisos en sala | ⚪ | Sin entrega localizada | Juanma · decidir si interesa reproducción con licencia. |
| 63 Mesas con vista panorámica | ⚪ | Sin entrega localizada | Sala · vincular panorámica a mesa correcta. |
| 64 Asistente gastronómico y acceso de IA | 🟡 | FS19, facts-247-pg | Equipo · rechazar ingredientes desconocidos y aislar locales. |
| 65 Agente de voz para reservas | ⚪ | Sin entrega localizada | Equipo · definir derivación a una persona. |
| 66 Registros de seguridad alimentaria | ⚪ | Sin entrega localizada | Cocina · definir registro de incidencias y correcciones. |
| 67 Sensores de temperatura | ⚪ | Sin entrega localizada | Equipo · prever registro manual ante sensor averiado. |
| 68 Turnos y registro horario | ⚪ | Sin entrega localizada | Equipo · definir permisos y correcciones de fichaje. |
| 69 Pantalla de cocina propia | 🟡 | FS12, studio-kitchen-ui | Cocina · comprobar recepción y alerta por pedido. |
| 70 TPV y facturación propios | ⚪ | Estudio aplazado | Juanma · decidir viabilidad del TPV propio después del piloto. |

## Relevo técnico · PR #257

- 01. La descarga local se canceló con el directorio por defecto. Con downloadsPath explícito en Chromium pasó el flujo completo de dos contextos, precio, foto y copia JSON. No se alteró la prueba compartida.
- 02. Proyecto → Equipo y permisos. El dueño asigna por UUID, consulta veinte revisiones y revoca. Un error obliga a consultar de nuevo. Se comprobaron interfaz simulada y PostgreSQL por separado. En PGlite pasaron ambos guiones de supabase/checks con las inclusiones expandidas. Se denegaron publicación del editor, escalada, acceso anónimo, lectura de terceros, escritura de fotos del publicador y acceso tras revocación. Historial por proyecto, autor, hora, versión y sección, sin guardar la carta. Falta acordar conservación. No ejecutar los candidatos en una base existente. Preparar migración revisada contra el esquema actual y comprobar sesiones conectadas, incluida la pérdida de acceso tras revocar.
- 03–05. Recuperación y rechazo de Maps correctos en pruebas. Verificar publicación anónima, aislamiento, caché y reversión en #196.
- 06. Repetir con node tests/class32-order-e2e.mjs y node tests/record-availability-video.mjs. Mantener todos los controles de consola. No se comprobó la disponibilidad de los CDN. Revisar Escape con la bolsa sobre la ficha en escritorio.
- 07–15. Pasaron reading-menu, special-hours, kitchen-review, journey y seo-geo-core. 08, 09, 12 y 15 siguen condicionadas por las dependencias del índice. No se han certificado QR, impresión ni carta del local.

### Segunda pasada · 17/12

- 05. Ensayo de #196 (55bd089) con permisos de #257 en PGlite. Adaptados los metacomandos de psql. Pasaron proyección sin notas privadas, visitante anónimo, local ajeno, cambio de versión, reversión y apagado. Middleware 6/6 con respuestas ficticias y protocolo Preview en Chromium. Falta validar caché y reversión en Preview conectado.
- FS09. CI 50168327185 en a62e327 devolvió lista vacía al ordenar por distancia. Se reprodujo enviando restaurant:config-applied tras geolocalizar. El localizador repetía la búsqueda con código postal vacío. Ahora recalcula capacidad con las distancias ya mostradas y pide una búsqueda nueva si cambian las sedes o coordenadas. Sin persistir la ubicación. Pasan 13/13 del modelo y 14/14 en Chromium, incluyendo ambas regresiones. Revisar la nueva CI antes de fusionar.

### Tercera pasada · 21/12

- 02. **Migración de permisos e historial preparada; aplicada solo al sandbox (ver más abajo), no a Producción.** `supabase/candidates/restaurant_project_roles_reviewed.up.sql` junta, en este orden, `restaurant_revision_log.sql` y `restaurant_project_roles.sql`; `…reviewed.down.sql` la revierte. Revisada contra el esquema real del sandbox (`rvkfzqdyjclfmnxwmuga`, consultado el 21/12): coinciden los nombres de las políticas (`restaurant_projects_select_own`, `…_update_own`, `restaurant_draft_objects_create`), la función `restaurant_publish_preview` y las columnas de `restaurant_preview_publications`. `site_publication` y `restaurant_site_hosts` no cambian.
  - Prueba: `node tests/restaurant-roles-migration-pg.mjs` (PGlite, con los migrations hasta `site_hosts`). Pasa propietario, editor, publicador, editor y publicador, tercero y sesión anónima; revocación inmediata; fotos solo para quien edita; publicación idempotente con `published_by`; historial con el autor de la sesión, ilegible para un tercero y no escribible a mano; y reversión exacta (huella de políticas, funciones, columnas, disparadores y tablas idéntica a la de antes). Dos mutaciones (publicador con permiso de edición; reversión sin quitar `restaurant_can_read`) la hacen fallar.
  - **28/12:** la migración revisada no llevaba la regla estricta de nombres de foto de #196. Añadida al archivo y a la prueba. **El sandbox sigue con la versión del 21/12:** hay que volver a crear la política `restaurant_draft_objects_create` allí antes de ensayar otra vez, y aplicar esta versión si algún día va a Producción. Las dos cosas, con orden de Juan.
  - Observado al revisar: un editor puede cambiar también el nombre del proyecto (la concesión de `update` incluye `name`); `restaurant_kitchen_reviews` de #258 sigue siendo solo del propietario, así que «cocina» no es todavía un perfil; asignar un UUID que no existe falla por clave foránea (23503), sin mensaje propio.
  - **Aplicada al sandbox el 21/12 (decisión de Juanma) como migración `restaurant_project_roles_reviewed`, y probada con sesiones reales: 44/44.** Cinco usuarios ficticios (propietario, editor, publicador, editor y publicador, tercero) con inicio de sesión real contra Auth. Propietario asigna y revoca; editor y tercero no asignan; el propietario no se reasigna y un rol inválido se rechaza. Lectura: los cuatro con acceso leen, el tercero no ve ni proyecto ni miembros. Edición: editor y editor-publicador editan; publicador y tercero no. Publicación: solo publicador, editor-publicador y propietario; repetir es idempotente y `published_by` guarda al publicador. Fotos: suben propietario, editor y editor-publicador; no el publicador ni el tercero. Historial: autor real de cada versión, invisible para el tercero, no se escribe ni se borra a mano. Sin sesión, la clave pública no lee ni asigna. **Revocar con la sesión ya abierta corta el acceso al instante** (mismo token: no lee, no edita, no sube fotos, no publica). El propietario sigue editando y publicando como antes.
  - Estado que queda: migración **aplicada y sin usuarios ni datos de prueba** (proyecto, miembros, historial y usuarios borrados). Quedan 3 objetos de prueba (PNG de 1 píxel) en `restaurant-drafts`: la base no deja borrarlos por SQL y no hay clave de servicio para la API de Storage. Reversión: `…reviewed.down.sql`. Las 3 políticas de `restaurant_projects` y la función de publicación ya son las nuevas: la interfaz de #257 (Equipo y permisos) aún no está desplegada en la Preview.
  - **Falta:** probar la interfaz de #257 desplegada en Preview con estas cuentas; decidir la conservación del historial, si un editor puede renombrar el proyecto y si «cocina» es un perfil.

### Prueba intermitente en #257 · causa hallada y arreglada · 21/12

`tests/fs04-ficha-e2e.mjs` (job `contacto`) agotaba 9 s en la línea 152: tras Escape y abrir `dish-02`, no aparecía el bloque «Consultar». Falló en `3470953`, `669d6bb` y `9d154ab` (primer intento); solo en el job `contacto`, donde la prueba corre sin capturas y sin pausas.

**Causa (reproducida, no supuesta):** es un fallo del motor, no de la prueba. En `class6-product.js`, si se pide una ficha mientras la anterior aún se cierra (0,62 s de animación Flip de GSAP), `openDish` veía la ficha «ocupada» y abandonaba la petición sin error. En la prueba, el cierre de la línea 128 y la apertura de la 151 quedaban a unos 0,6 s en el runner. Reproducción aislada con la CDN real de GSAP: a 100, 300 y 500 ms entre cerrar y abrir, la ficha no se abría nunca (rastro `ocupada-por-dish-01`); a 900 ms, sí. Sin red (modo local) no hay Flip y no ocurre. Un cliente que cierra una ficha y toca otro plato enseguida lo habría sufrido igual.

**Arreglo:** mientras dura el cierre, la petición espera y se atiende al terminar (dentro del margen de 4 s que ya tenía). Si otra ficha está de verdad abierta, sigue sin sustituirla. La prueba `tests/fs06-doble-cierre-e2e.mjs` añade el caso (cerrar y abrir a 100, 300 y 500 ms): falla sin el arreglo y pasa con él, con red y en local. No se ha tocado `fs04-ficha-e2e.mjs`.

**Comprobado en local (Windows, Chromium, red real):** `fs04-ficha-e2e` 3/3 con red y 1/1 local; `fs17`, `fs09`, `fs07`, `fs06-movil`, `fs05`, `fs03`, `class32-order`, `fs02-catalog-studio`, `fs01-storefront` y `class6-product` en verde. **Falta:** que `contacto` pase en CI varias veces seguidas sin relanzar; hasta entonces no se acepta la ficha 06. El mismo fallo existe en `main` (el código de `openDish` es igual): entra con #257.
