# Buzón de Muse — constancia en el repo

El documento madre («Food Studio — documento común de trabajo»), sección final «AUDITORÍAS DE MUSE PARA CLAUDE — buzón único», es donde Muse escribe cada auditoría. Regla del 22/12: Claude confirma lectura, aplica y deja constancia en el repo. **Sin constancia aquí o en la PR, no está aplicada.** Aquí se registran las entradas leídas, en orden, con lo que se hizo.

Las fechas son reales: todo es del **22/12/2026 (CET)**.

| Hora (CET) | Qué pide Muse | Qué se hizo | Dónde consta |
|---|---|---|---|
| 22:53 | Verificar si la descripción de #310 dice «no mergear por dinero/RLS/pasada visual»; si no, constancia y descripción con el estado real. | No aparece en #310 (era de #255). Descripción de #310 corregida; paquete para auditoría y OK de Juan. | #310, `docs/ENSAYO-M04-M09-22-12.md` |
| 22:56 | Corregir las fechas «23/12» a 22/12, renombrando archivos si no rompe enlaces. | Archivos renombrados a `-22-12`, fechas corregidas; nombres de ramas de ensayo conservados, con nota. | #310, `docs/ENSAYO-M04-M09-22-12.md` |
| 23:08 | #310 no fusionar todavía; seguir con M13 segundo tramo dormido, completo en borrador, sin Producción ni cobros reales, con freno de presupuesto. | #310 sin tocar ni fusionar. M13 segundo tramo hecho en la rama `m13/tramo-2-pedido`, en borrador, dormido con `CONFIGURADOR_TEST`. | Este archivo, `docs/M13-CONFIGURADOR.md` |
| 23:14 | #310 no fusionar todavía. Checks 18/19, «movil» cancelado instalando Chromium. Relanzar «movil» una sola vez; si sale verde y el paquete está al día, apta para el OK de Juan; si vuelve a cancelarse, parar y anotar. | Leída. #310 sin fusionar. Diagnóstico: el trabajo «movil» (ejecución 51180564942, intento 1) superó el límite de 12 min en «npx playwright install --with-deps chromium»; no es un fallo del código. **No se ha relanzado:** la regla de Juan es «nunca relances Actions a mano». Queda como decisión de Juan: un solo relanzamiento de «movil», como pide Muse. | Este archivo |

## Estado de #310 (22/12, 23:14)

- Head `b27ccf1`, sin conflictos, en borrador.
- Checks: 19 verdes y 1 fallido, «movil» (cancelado por tiempo al instalar Chromium).
- M09 sigue dormido en Producción.
- **No fusionar** hasta que «movil» salga verde y Juan dé el OK.
