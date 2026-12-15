# Ficha 04 · Revisión de privacidad del piloto

Rama codex/ola-0-privacidad-04. Base 948b75e. Esta entrega limita el envío de la URL de origen desde index.html y comprueba los dominios de recursos iniciales y medios predeterminados con `node tests/restaurant-external-resources.mjs`. Un dominio nuevo exige revisar el inventario antes de añadirlo. El control es estático y no bloquea conexiones en ejecución.

| Servicio o dato | Finalidad y lugar | Decisión pendiente |
|---|---|---|
| fonts.googleapis.com y fonts.gstatic.com | Estilos y tipografías de index.html, con preconexiones | Revisar licencias y alojamiento local. Comparar tipografías en móvil y escritorio. |
| cdn.jsdelivr.net | GSAP y complementos de animación en index.html | Evaluar distribución local y condiciones de uso. Verificar los motores antes de retirar scripts. |
| d8j0ntlcm91z4.cloudfront.net | Imágenes de ejemplo de class4-config.js | Confirmar derechos y sustituir las que no correspondan al local. |
| Supabase de Preview | Sesión por pestaña, borradores, fotos y revisiones privadas | Plataforma valida acceso, plazos de conservación, borrado, copias y contrato del proveedor. |
| Vercel Preview | Entrega de la web y configuración del sandbox | Plataforma revisa registros y conservación. No adjuntar credenciales a capturas. |
| Enlaces sociales | class17-social-reputation.js contiene destinos de navegación | Comprobar que solo se abren al pulsar y distinguirlos de recursos cargados automáticamente. |

## Resultado y revisión

Node 24 detectó cuatro dominios del arranque. La primera prueba confundía el marcador de formulario https://… con una dirección real. Se excluyó solo ese marcador. El inventario no analiza peticiones dinámicas, CSS, módulos opcionales ni URLs que el usuario introduzca en Studio.

Antes de cerrar, abrir una sesión limpia, comprobar carga de fuentes, fotos y movimiento. En la pestaña Red verificar que las peticiones de la página no llevan Referer, registrar destinos cargados antes de actuar y repetir al abrir mapa, reseñas y reservas. Revisar también el efecto sobre atribución de enlaces externos. El cambio no oculta IP ni reemplaza la gestión de preferencias.

Producto debe identificar servicios opcionales, implementar su bloqueo hasta autorización, comprobar rechazo y revocación y registrar finalidad, responsable, conservación, licencia, gasto autorizado y revisión de privacidad por proveedor. La ficha queda parcial. Reversión de esta entrega mediante retirada del meta referrer y su comprobación asociada. Continuidad general en docs/CONTINUIDAD.md de la PR 176.


## Evidencia automatizada del mapa opcional

La ejecución [Optional service privacy 49539590169](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/49539590169) usa Chromium y el módulo real. Verifica cero peticiones a Google Maps antes de pulsar, una petición después, `referrerpolicy=no-referrer` y ausencia de errores de página. El artefacto [optional-map-privacy](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/49539590169/artifacts/16879242430) contiene dos PNG y un WebM hasta el 22 de diciembre de 2026.

Revisión visual realizada a 1280 × 800. El estado bloqueado explica que Google solo se carga por decisión del visitante y presenta un botón visible. El estado autorizado sustituye el marcador por el iframe sin desplazar el panel. El contenido del iframe de la captura es una respuesta ficticia de la prueba, no Google Maps. La grabación original dura 0,76 s y sirve para verificar la transición, mientras que las capturas sirven para leer.

Se eliminó la opción de carga automática del laboratorio. Una configuración antigua con `privacyMode: auto` se normaliza a `click`. Queda pendiente capturar las peticiones del producto completo y comprobar otros servicios opcionales.

## 15 de diciembre · Redes sociales y reseñas

Base cac0715e. La PR #177 ya está integrada. La corrección visual del mapa está separada en #190. La prueba de rechazo de la carta pertenece al piloto #182. Esta rama cubre los enlaces de class17-social-reputation.js.

- Con el módulo desactivado no se generan enlaces públicos. Con el módulo activo, la selección de una red o de las reseñas abre una pestaña independiente. El título y el nombre accesible indican el dominio y la apertura. No se admiten direcciones con usuario o contraseña. Una URL personalizada de reseñas no válida conserva la selección alternativa de la primera plataforma de reseñas válida.
- Tras la activación, el destino recibe la solicitud de navegación, incluida la ruta configurada y sus parámetros. No incluir identificadores de clientes en ella. Se excluye la referencia de origen y el acceso a la ventana inicial. Juanma debe revisar dominios, condiciones y conservación con cada proveedor antes de aprobar el inventario.
- CLI con Node 24, sintaxis y comprobaciones de HTTPS, credenciales, URL personalizada y alternativa superadas. Falta el binario local de Chromium. Reproducir con Playwright 1.55.1 y Chromium en Actions mediante `QA_DIR=qa-privacy node tests/social-links-privacy-e2e.mjs`. La prueba monta el componente público en el laboratorio y simula los destinos externos. Registra peticiones HTTP, no consultas DNS. Consultar resultado, capturas y vídeo en la PR.
- Juanma debe recorrer los enlaces con Tab y lector de pantalla, escuchar el destino, pulsar Intro y volver a la carta. Revisar la presentación en móvil. Siguiente paso independiente, comprobar el enlace de mensajería. La ficha 05 sigue condicionada a la aceptación de 02–04.
