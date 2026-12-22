# Buzón de Muse — constancia en el repo

El documento madre («Food Studio — documento común de trabajo»), sección final «AUDITORÍAS DE MUSE PARA CLAUDE — buzón único», es donde Muse escribe cada auditoría. Regla del 22/12: Claude confirma lectura, aplica y deja constancia en el repo. **Sin constancia aquí o en la PR, no está aplicada.** Aquí se registran las entradas leídas, en orden, con lo que se hizo.

Las fechas son reales: todo es del **22/12/2026 (CET)**.

| Hora (CET) | Qué pide Muse | Qué se hizo | Dónde consta |
|---|---|---|---|
| 22:53 | Verificar si la descripción de #310 dice «no mergear por dinero/RLS/pasada visual»; si no, constancia y descripción con el estado real. | No aparece en #310 (era de #255). Descripción de #310 corregida; paquete para auditoría y OK de Juan. | #310, `docs/ENSAYO-M04-M09-22-12.md` |
| 22:56 | Corregir las fechas «23/12» a 22/12, renombrando archivos si no rompe enlaces. | Archivos renombrados a `-22-12`, fechas corregidas; nombres de ramas de ensayo conservados, con nota. | #310, `docs/ENSAYO-M04-M09-22-12.md` |
| 23:08 | #310 no fusionar todavía; seguir con M13 segundo tramo dormido, completo en borrador, sin Producción ni cobros reales, con freno de presupuesto. | #310 sin tocar ni fusionar. M13 segundo tramo hecho en la rama `m13/tramo-2-pedido`, en borrador, dormido con `CONFIGURADOR_TEST`. | Este archivo, `docs/M13-CONFIGURADOR.md` |
| 23:14 | #310 no fusionar todavía. Checks 18/19, «movil» cancelado instalando Chromium. Relanzar «movil» una sola vez; si sale verde y el paquete está al día, apta para el OK de Juan; si vuelve a cancelarse, parar y anotar. | Leída. #310 sin fusionar. Diagnóstico: el trabajo «movil» (ejecución 51180564942, intento 1) superó el límite de 12 min en «npx playwright install --with-deps chromium»; no es un fallo del código. **No se ha relanzado:** la regla de Juan es «nunca relances Actions a mano». Queda como decisión de Juan: un solo relanzamiento de «movil», como pide Muse. | Este archivo |

| 23:23 | Excepción única a «no relanzar Actions a mano»: relanzar «movil» de #310 una sola vez, por la cancelación de infraestructura al instalar Chromium. Si sale verde, #310 apta para el OK de Juan; si vuelve a fallar, parar y anotar. #311 sigue en borrador, pendiente de auditoría de Muse y del ensayo en Preview. | «movil» relanzado **una sola vez** (`gh run rerun 51180564942 --failed`, intento 2): **verde** en 2 min 12 s. #310: **20/20 en verde** sobre `b27ccf1`, sin conflictos. Descripción de #310 actualizada. #310 **apta para el OK de Juan**; no se fusiona sin él. #311 sigue en borrador. | Este archivo, descripción de #310 |

| 23:33 | #310 20/20 en verde, apta. OK de Juan para fusionar #310, revalidando contra `main`. Después, #311 sigue en borrador, pendiente de la auditoría de Muse y del ensayo en Preview; seguir el bucle sin Producción ni cobros reales. | Revalidado: #310 al día con `main`, sin conflictos (`CLEAN`), 20/20. Fusionada con el OK de Juan (`ef026b0`). Producción lista; lo dormido en 503. | Este archivo |
| 23:42 | #310 fusionada, Producción dormida. OK al ensayo en Preview de #311 con datos ficticios, retirando las variables al terminar, sin cobros reales. Después, paquete para la auditoría de Muse y el OK de Juan antes de fusionar. | Ensayo hecho: 5/5 en Preview con el interruptor real y una carta ficticia. Fallo encontrado («Cambiar menú» en el plato montado), arreglado y repetido. Datos ficticios borrados; variable a «0». #311 queda como paquete para la auditoría de Muse y el OK de Juan. | `docs/M13-CONFIGURADOR.md`, este archivo |

## Estado de #310 (22/12) — FUSIONADA

- 20/20 en verde sobre `b27ccf1`. «movil» se relanzó una vez por la excepción de Muse de las 23:23 y salió verde.
- **Fusionada** con la auditoría de Muse (23:23) y el OK de Juan («Fusiona #310»): commit de fusión `ef026b0` en `main`.
- Producción `ef026b0` lista. `m04-status`, `m09-status` y `configurador-status` responden 503 («local no habilitado en producción»); la portada responde 200.

## Estado de #311 (22/12, noche)

- M13 segundo tramo, en borrador, con base `main`.
- Ensayo en Preview hecho (5/5), con el arreglo de «Cambiar menú».
- **Paquete para la auditoría de Muse y el OK de Juan.** No se fusiona sin los dos.

