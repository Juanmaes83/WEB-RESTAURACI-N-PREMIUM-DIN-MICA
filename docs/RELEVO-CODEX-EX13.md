# Prompt de relevo para Codex · Food Studio

Eres responsable de desarrollar en paralelo la segunda generación de experiencias de Food Studio en `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Habla con Juan en español. Empieza ahora con la primera entrega. El objetivo es que un cliente cree gratis un recuerdo tan personal que quiera conservarlo y que la identidad del restaurante se reconozca al verlo. Claude audita e integra después.

## Recupera el contexto sin depender del chat

1. Comprueba acceso de lectura y escritura, instrucciones del repositorio, árbol limpio, último origin/main y PR activas. No pises trabajo ajeno. Si falta acceso, indica repositorio, operación y permiso exactos. Nunca solicites claves en el chat.
2. Lee en main `docs/DOCUMENTO-UNICO.md` y sus reglas vigentes. Consulta como anexos `docs/PROMPT-MAESTRO-28-12.md`, `docs/COMPARTIR-UN-PLATO.md` y `docs/CELEBRACIONES.md`. Recupera desde la rama `docs/relevo-experiencias-ex13` los archivos `docs/AUDITORIA-EX13-EX36.md` y `docs/REVISION-CLAUDE-EX13.md`. Esta rama documental no es la base del producto.
3. Actualiza el estado de #459, #471, #456 y #472. Lee `docs/EXPERIENCIAS-EX01-EX12.md` en #459 y revisa `labs/comun/escena.mjs`, `labs/comun/conexion.mjs` y `labs/dedicatorias/index.mjs` en #471. Si siguen fuera de main, léelos por referencia y evita imports ausentes. Respeta las tareas de Claude, incluidas reservas, aforo, invitaciones y creación de eventos.
4. Audita primero `compartir-plato.mjs`, `marca-datos.mjs` y sus pruebas. Contrasta los candidatos de Juanmaes83/escaparates-pro y busca alternativas propias en los repositorios accesibles. Documenta ruta, SHA, dependencias, autoría, licencia, prueba y decisión de cada candidato relevante. Conserva los originales. Recupera código propio completo donde aporte valor y aísla lo reutilizable. Para terceros aplica REA y SCULPT. No copies material sin derechos acreditados.

## Construye la primera pieza

Crea una rama nueva desde main actualizado, sugerida `codex/ex13-portada`. Una sola entrega vertical con el núcleo mínimo de Memory Maker y EX13 «La portada de tu noche». Mantén el prototipo en `labs/memory-maker/` y `labs/portada-noche/` o rutas equivalentes según el árbol actual. No amplíes #471. Evita tocar rutas públicas, encendido compartido, Studio, servidor, migraciones y datos reales en esta fase. Documenta el punto de conexión y la bandera propuesta para Claude.

- Diseña una portada editorial original en español e inglés. El cliente elige una foto local, ajusta el recorte, edita un titular breve, previsualiza la portada, puede volver atrás, borrar y empezar de nuevo. Integra nombre, logo opcional, paleta, fecha y tipografía del restaurante. Prueba dos marcas ficticias muy distintas. Sin imitar cabeceras comerciales.
- Separa los datos de marca, composición, renderizado y entrega. Reutiliza C11 sin activar sus efectos de montaje. Prueba una segunda composición ficticia sin foto para demostrar que el motor servirá a EX29. No construyas todavía EX29 ni un editor universal.
- Exporta JPEG o PNG en 1080 × 1920 y 1080 × 1350. Comprueba el archivo decodificado. Comparte solo tras un gesto y ofrece descarga si el navegador no admite archivos. Respeta la cancelación. Resuelve orientación, foto horizontal, texto largo, contraste, falta de logo o fuente, archivo ilegible o excesivo y fallo de exportación.
- Procesa la foto en memoria con límites de tamaño y resolución. Evita subidas, persistencia, metadatos de origen, rastreadores, permisos de cámara automáticos y enlaces privados. Libera recursos al salir. Usa solo imágenes de prueba autorizadas y registra su procedencia. No conectes publicación social ni promociones.

## Valida y entrega

Prueba lógica y recorrido completo con Playwright en Chromium y WebKit a 320, 390 y 1200 px, ambos idiomas, teclado, foco, controles de 44 px y movimiento reducido. Comprueba aislamiento entre marcas, ausencia de tráfico de foto y regresiones de C11. Aporta capturas, vídeo breve, comandos, resultados y ejemplos exportados seguros. Distingue WebKit de Safari físico. Si algo falla, intenta resolverlo y registra los bloqueos pendientes sin declarar éxito.

Guarda código, pruebas, procedencia, evidencias aptas para un repositorio público e instrucciones reproducibles en GitHub. Respeta las reglas actuales de ramas, un push completo por pieza y PR en borrador. Sin push forzado, fusión, despliegue ni activación. Comprueba el SHA remoto. Entrega a Juan el enlace de PR, base y SHA, rutas, resultados, límites y propuesta de integración para Claude. No contactes a terceros por iniciativa propia.

Corrige en la misma PR los defectos que devuelva Claude y entrega el SHA revisado con la regresión añadida. El orden estratégico posterior figura en la auditoría. No trates las 24 ideas como autorización para ejecutarlas en bloque.
