# Ficha 04 · Revisión de privacidad del piloto

Rama codex/ola-0-privacidad-04. Base 948b75e. Esta entrega limita el envío de la URL de origen desde index.html y comprueba los dominios de recursos iniciales y medios predeterminados con `node tests/restaurant-external-resources.mjs`. Un dominio nuevo exige revisar el inventario antes de añadirlo. El control es estático y no bloquea conexiones en ejecución.

| Servicio o dato | Finalidad y lugar | Decisión pendiente |
|---|---|---|
| fonts.googleapis.com y fonts.gstatic.com | Estilos y tipografías de index.html, con preconexiones | Revisar licencias y alojamiento local. Comparar tipografías en móvil y escritorio. |
| cdn.jsdelivr.net | Desde el 29/12/2026 ya no se usa en index.html: GSAP sale de `vendor/gsap/`. Desde el 30/12/2026 tampoco lo usa el lector de cartas por foto: tesseract.js sale de `vendor/tesseract/`. No queda nada | Condiciones de GSAP leídas y anotadas en `LICENCIAS-Y-ORIGEN.md`. |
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
## 15 diciembre 2026 · Rechazo y retirada en la carta

Rama local feat/mapa-opcional-04, a partir de la corrección 00a2a68 de #177. En class16-location-maps.js y styles-v16.css / styles-v20-public.css hay una opción de continuar sin mapa y otra de cerrar y retirar permiso. El iframe se desmonta y el foco vuelve al botón. La activación es temporal. La retirada no borra información ya enviada. El punto decorativo tapaba el aviso móvil y se ocultó en la vista previa del mapa.

Pruebas con Node y Chromium, en serie, con la ejecución ordinaria y con --import ./tests/support/local-resources.mjs antes del archivo de prueba.

| Archivo en tests | Ordinaria | Recursos locales |
|---|---|---|
| location-maps-privacy-e2e.mjs | OK | OK |
| restaurant-privacy-refusal-e2e.mjs | OK | OK |

El laboratorio intercepta Maps. Cero solicitudes al rechazar, una por activación explícita, retirada por teclado y en móvil, recarga sin iframe. La carta completa a 390 × 844 muestra dirección y permite abrir la ficha tras rechazar. Se observaron solicitudes a cdn.jsdelivr.net, fonts.googleapis.com y d8j0ntlcm91z4.cloudfront.net. La prueba registra intentos, no certifica que los recursos remotos hayan llegado ni evalúa todas las rutas. Contrato de mapas 41/41 e inventario estático correctos. Revisar 04-publico.png, 04-carta.png y el vídeo del laboratorio.

Pendientes de producto: clasificar proveedores y decidir alojamiento de recursos, responsables, conservación, licencias, presupuesto por local y necesidad de evaluación de impacto. Revisar los demás servicios y la integración completa con red funcional. No publicar. Para revertir esta entrega recuperar el estado 00a2a68 mediante revert del commit de esta ficha.

## 27 de diciembre · Redes y reseñas, rescatado de #192

- Un enlace de red social o de reseñas con usuario o contraseña dentro (`https://alguien:clave@…`) se descarta. Si la dirección propia de reseñas no vale, se usa la primera plataforma válida.
- Cada enlace dice a qué web lleva y que se abre en otra pestaña, y no envía desde qué página se llega.
- Sin peticiones a esas webs hasta que la persona pulsa. Prueba: `node tests/social-links-privacy-e2e.mjs`.
