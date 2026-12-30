# Food Studio · Guía de continuidad EX01–EX12

30/12/2026 · [Repositorio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA) · [Acuerdo con Claude](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/456#issuecomment-8217877734). Fuente de continuidad en la rama docs/experiencias-ex01-ex12, separada del maestro de Acciones. Leer esta guía y el README de la última entrega antes de editar. Actualizar aquí después de cada avance, incluso si hay un bloqueo.

## Misión

Convertir la carta, las historias y los recuerdos autorizados de cada restaurante en experiencias que un cliente pueda usar desde su móvil. El local aporta contenido una vez. La experiencia lo presenta y ofrece una acción opcional, como abrir la ficha de un plato. El restaurante controla la activación. Mantener el recorrido básico sin cámara, sin registro comercial y sin exigir compartir contenido. Las experiencias no adjudican premios, no sustituyen las reglas de Acciones y no modifican pedidos.

## Punto de partida verificable

**4 de 12 desarrolladas en laboratorio. Siguiente EX05. Guía en PR #459.** Los controles en verde de una PR no acreditan integración. Ninguna de estas entregas se considera activada. Los identificadores EX son independientes de AR01–20. Claude mantiene [la integración AR #456](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/456) y [C25 #455](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/455). No retomar la antigua cadena AR desde AR08.

| Ficha | Código, estado y dependencias | Validación observada |
|---|---|---|
| EX01 · El chef que lee tu mente | [#457](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/457) en borrador, codex/chef-mentalista sobre main a69dcc33. [501c12ae · guía y pruebas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/501c12aeef11c70c5948d7404c0ca6c02952f4e8/labs/chef-mentalista/README.md) | 182 posiciones rápidas, 21 clásicas, ES/EN, Chromium y WebKit a tres anchos, tres workflows correctos. Se corrigieron etiquetas desplazadas. Puerto 4173. |
| EX02 · Oráculo gastronómico | [#458](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/458) en borrador, codex/oraculo-gastronomico sobre #457. [e799dbe6 · guía y pruebas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e799dbe606552601cc75b0b209dc41d984438cde/labs/oraculo/README.md) | Reutiliza menú y CSS de EX01. Barajas 4–12, selección, cambio de idioma y callback de ficha. Seis recorridos locales. Vercel Preview correcto, sin Actions registradas al cierre. Puerto 4174. |
| EX03 · Número imposible | [#460](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/460) en borrador, codex/numero-imposible sobre #458. [73d6edac · contrato](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/73d6edacfdb3e497bbdebb346218cd2daec5b5f6/labs/numero-imposible/README.md) | 1000 entradas, 900 válidas y 100 rechazadas. Cinco pruebas de motor con EX01, seis recorridos Chromium/WebKit. Suma fija corregida. Espera de WebKit ampliada de 5 a 20 s. [Vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/73d6edacfdb3e497bbdebb346218cd2daec5b5f6/labs/numero-imposible/evidence/partida.webm). Puerto 4175. |
| EX04 · El cuadrado mágico | [#461](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/461) en borrador, codex/cuadrado-magico sobre #460. [faa1860e · contrato](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/faa1860e4c50d317ce024d370ad0392c48e9d4b9/labs/cuadrado-magico/README.md) | 34–9999, 33 repite 12. Pasan 99.660 sumas, cuatro pruebas de motor con EX03 y seis recorridos Chromium/WebKit. [Vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/faa1860e4c50d317ce024d370ad0392c48e9d4b9/labs/cuadrado-magico/evidence/partida.webm). Puerto 4176. Pendientes móvil físico y auditoría en Studio. |

### Punto de reanudación · EX05

Leer [style-oracle/app.js](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/blob/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/zoltan/style-oracle/app.js) y revisar el menú de EX01. En labs/plato-ideal, puerto 4177, recomendar según preferencias explícitas. Fijar primero casos de resultado único, empate determinista, ausencia de opciones y reinicio. No inferir alérgenos. Repetir regresión EX04 y validar ES/EN en los tres anchos. Comprobar antes si existe trabajo paralelo.

## Cómo retomar sin esta conversación

1. Confirmar acceso a GitHub y consultar main, ramas, PR, comentarios de #456 y las entregas EX. Preguntar al coordinador solo si hay una colisión real. El trabajo local de otra cuenta puede no estar publicado. No confundir revisión solicitada con aprobación.
2. En un checkout independiente ejecutar `git fetch origin --prune`, `git status --short`, `gh pr list --state open`, `gh pr view 461` y `gh pr checks 461` sustituyendo 461 por la última PR. Revisar cambios posteriores, incluso si aquí figura un SHA antiguo. Si la base ya está integrada, partir de main actualizado. Si sigue abierta, crear la rama desde su punta verificada y dirigir el borrador a esa rama. Ejemplo para EX05 desde la base verificada faa1860e si sigue abierta: `git switch -c codex/plato-ideal origin/codex/cuadrado-magico`. Si existe, inspeccionarla antes de continuar. Nunca forzar ni borrar trabajo ajeno.
3. Juanma autoriza reutilizar su código propio. Localizar primero el original y la versión más avanzada. Anotar SHA, rutas, licencia y origen de recursos externos. Aplicar REA y SCULPT estudiando entradas, transformación, salida y fallos. Extraer lo útil, adaptar y probar. Conservar los originales. Evitar copiar secretos, dependencias completas, telemetría o activos sin permiso.
4. Trabajar bajo labs/<experiencia>/ con módulo, estilos aislados, tests, README y evidence. Reutilizar EX01 y EX02. No tocar Studio, rutas, SQL, workflows comunes ni ramas de Claude. Sin producción, datos reales, pagos, proveedores contratados o migraciones. No lanzar Actions manualmente. Cualquier activación o fusión necesita autorización de Juanma.
5. Con Node 24 y Playwright disponible desde una carpeta superior, ejecutar en cada laboratorio `node tests/server.mjs`, `node --test tests/*.test.mjs` cuando existan contratos y `FOTOS=/tmp/ex-cr node tests/ui.mjs`, `MOTOR=webkit FOTOS=/tmp/ex-wk node tests/ui.mjs`. Instalar herramientas solo en entorno desechable. Para Chromium alternativo se admite CHROME. Sin package.json nuevo en la raíz.
6. Verificar ES/EN, teclado, 320/390/1200 px, movimiento reducido, recursos locales, aislamiento y desmontaje. Revisar imágenes y vídeo, no solo el resultado de consola. Repetir regresiones de dependencias. Registrar errores, correcciones, pruebas omitidas y cómo reproducirlas.
7. Subir rama y PR en borrador. Comprobar SHA, archivos, evidencias y controles remotos. Actualizar esta guía con estado, enlaces, pendientes y siguiente prueba. Avisar a Claude en el hilo de coordinación cuando esté lista. Claude audita, conecta con el producto, añade pruebas a CI y prepara integración apagada. Si hay bloqueo dejarlo registrado y seguir por una ficha independiente sin apilar cambios sobre una base rota.

## Contratos de las siguientes entregas

Son propuestas de implementación. Antes de empezar verificar que la necesidad persiste y que otro equipo no la haya resuelto.

| EX y carpeta sugerida | Origen y objetivo | Primera aceptación y límites |
|---|---|---|
| 03 · numero-imposible | ZOLTAN portal-1089. Revelar el número siguiendo las operaciones del participante. | Conservar tres cifras, incluidas 099 y 001. Rechazar extremos iguales. Probar 1000 combinaciones, volver, reiniciar y evitar expresiones fijas. |
| 04 · cuadrado-magico | ZOLTAN brand-magic-square. Construir un cuadrado 4×4 para una suma elegida. | Leer el rango del motor original. Probar límites y entradas inválidas. Comprobar cuatro filas, cuatro columnas y dos diagonales antes de revelar. Sin premio. |
| 05 · plato-ideal | ZOLTAN style-oracle y menú EX01. Proponer un plato según preferencias explícitas. | Con menú ficticio y preferencias fijas comprobar resultado, empate, reinicio y ausencia de opciones. No afirmar seguridad alimentaria ni inferir alergias. |
| 06 · cartas-premios | Escaparates Pro, Card Flip, Holographic Card y EX02. Mostrar un resultado ya autorizado. | Un ID de resultado de prueba mantiene el mismo premio al repetir la animación. Sin resultado válido no revelar. Claude conectará AR09/10. |
| 07 · muro-detective | Casebook V2. Resolver pistas sobre un ingrediente. | Tres pistas conectadas, navegación por teclado y alternativa en lista. Probar respuesta incorrecta y reinicio sin registrar clientes. |
| 08 · muro-fotos | Infinite Moodboard y Polaroid Scatter. Presentar fotos aprobadas de AR12. | Solo contenido ficticio aprobado del local. Ocultar retiradas, pendientes y ajenas. Comprobar lista vacía, orden y texto alternativo. Sin votar desde el laboratorio. |
| 09 · paisajes-sonoros | Places Have Sound y tocadiscos existente. Asociar ambiente a espacio. | Dos lugares, audio propio, inicio en silencio y parada al cambiar o salir. No importar listas ajenas. Revisar derechos para reproducción fuera de vídeos. |
| 10 · recuerdos-sonoros | RECUERDOS-SONOROS y Celebraciones. Unir imagen, fecha, lugar y música voluntarios. | Revivir un recuerdo ficticio con y sin audio. Probar retirada, borrado y separación de locales. No prometer identificación de canciones ni GPS. |
| 11 · dedicatorias | Air Draw y libro de celebraciones. Dibujar un mensaje táctil. | Probar deshacer, borrar y previsualizar. La cámara no es requisito. No publicar ni guardar sin consentimiento y moderación. |
| 12 · campanas-eventos | Event Campaign Sequence Studio PRO y Event Activation PRO. Presentar una noche temática. | Fecha local, cartel, agenda y CTA simulado. Verificar evento vencido, agotado, zona horaria, móvil y movimiento reducido. No vender ni reservar en el laboratorio. |

## Mapa de fuentes

- [Director de Orquesta · ZOLTAN](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/tree/dcf4b7ac9cd3b52008667effe47b47748b7dd4da/gesture-lab/zoltan) y [Air Draw](https://github.com/Juanmaes83/Rubik-Sota-Director-de-Orquesta/tree/main/gesture-lab/air-draw).
- [Escaparates Pro · efectos](https://github.com/Juanmaes83/escaparates-pro/tree/master/js/effects), [Casebook](https://github.com/Juanmaes83/escaparates-pro/tree/master/labs/interactive-boards-source/casebook-pro-v2) y [campañas](https://github.com/Juanmaes83/escaparates-pro/tree/master/labs/premium-vault/visual-mechanics/event-campaign-sequence-studio-pro).
- [Places Have Sound](https://github.com/Juanmaes83/places-have-sound/tree/main/app), [Recuerdos Sonoros · estado y carencias](https://github.com/Juanmaes83/RECUERDOS-SONOROS/blob/docs/08-current-state-roadmap/docs/08_CURRENT_STATE_GAPS_AND_ATTACK_PLAN.md). Sus ramas proof y foundation contienen más que main.
- Food Studio ya tiene [Tocadiscos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/main/docs/EL-TOCADISCOS.md), [Celebraciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/main/docs/CELEBRACIONES.md) y [música propia](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/main/assets/biblioteca/musica-casa/PROVENANCE.md). Revisar estos contratos antes de crear otro motor.

## Cierre de la serie

Por ficha distinguir diseñada, desarrollada en laboratorio, auditada, integrada y activada. Al llegar a EX12 reconciliar PR y main, listar funciones apagadas y motivos, revisar la matriz de pruebas y entregar a Juanma las decisiones de publicación, derechos y piloto. Nunca convertir el porcentaje de laboratorios en porcentaje comercial.
