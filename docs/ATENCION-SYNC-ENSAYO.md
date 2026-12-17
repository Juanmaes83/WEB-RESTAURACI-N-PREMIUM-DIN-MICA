# Atención 24/7 y Studio · ensayo del 17/12/2026

Solo pruebas con datos ficticios. Sin migración remota ni despliegue. El propietario sincroniza cada ficha manualmente. El servidor comprueba su rol, el espacio y el restaurante. Se reutiliza /api/contact con action attention-sync y firma HMAC-SHA256 de cinco minutos.

## Cómo verificar

1. En un entorno aislado con la migración 20261217200000_attention_sync.sql, configurar en ambos servidores ATTENTION_SYNC_TEST=1, ATTENTION_WORKSPACE_ID, ATTENTION_RESTAURANT_ID y ATTENTION_SYNC_SECRET de al menos 32 caracteres solo en servidor. En Atención indicar ATTENTION_STUDIO_ORIGIN HTTPS. Studio requiere COMMERCE_ENABLED. Producción bloqueada.
2. Como cliente ficticio enviar «Autorizo compartir mi nombre y correo con Studio». Sincronizar desde la ficha como dueño. Buscar en Clientes. Una suscripción por sí sola no autoriza la transferencia. La ficha no crea cuenta ni permiso comercial.
3. Enviar «Enviar queja al restaurante: Faltaba un plato del menú». Sincronizar dos veces. En Mensajes debe aparecer una sola queja bajo Otro. Borrar y repetir. El comprobante por restaurante, espacio y mensaje impide que reaparezca. El texto libre puede contener datos personales.
4. Enviar «Retiro mi autorización para Studio» y sincronizar. Comprobar que desaparecen nombre y correo. Prevalece la decisión más reciente y en empate la retirada. Reenviar una autorización anterior no debe restaurarlos.

## Resultados locales

- Atención pasó Vitest (134 pruebas), TypeScript y ESLint (45 avisos, cero errores). Studio pasó node tests/attention-sync.mjs con PGlite, FS14 y FS17. Se corrigió el campo kind ausente del usuario de prueba.
- Playwright y Chromium a 360 y 1280 px con menú y layout reales, navegación y sesión simuladas. Secuencias, Estadísticas, Captación, Plantillas y ficha. Se ajustaron menú móvil y ancho mínimo. Recorrido local entre servidores con transporte interceptado, paneles de Studio con estilos simplificados, alta, reintento y retirada.

## Relevo

Juanma debe revisar el menú móvil, las frases exactas y la clasificación de las quejas. La sincronización consulta las últimas 20 entradas. Antes de activar, cubrir historial paginado, automatizar retiradas, definir purga efectiva y validar Next con sesiones reales de prueba, dos espacios y permisos de personal. No fusionar hasta comprobar aceptación y controles.
