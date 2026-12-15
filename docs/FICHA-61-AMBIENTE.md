# Ficha 61 · Ambiente sonoro en la web

> **Ola 5: «servicio especializado bajo demanda», fuera del desarrollo comprometido.** Según el plan, solo se reabre con un cliente dispuesto a probarla y un responsable de coste y soporte. Por eso esta PR queda **en borrador y sin fusionar** hasta esa decisión.

**Ola 5 · Impacto bajo · Esfuerzo 1 de 5 · Diseño · Tras 04**

## Qué hace

- **Solo con música de la marca y permiso de uso.** En Studio → «Ambiente»: archivo (`assets/…`, `https://…` o `media:…` de la Media Library), título, la casilla «La marca tiene permiso de uso de esta música en la web», el **titular** de los derechos y una nota de licencia (tipo, territorio, caducidad). **Sin permiso confirmado o sin titular no aparece nada.**
- **Reproducción voluntaria**: un control discreto abajo a la izquierda. Nunca suena sola.
- **Volumen**, y **silencio persistente**: si el visitante silencia, sigue silenciado en las siguientes visitas. Se guarda en `localStorage['restaurant.ambient.prefs']`, sin datos personales.
- Se **pausa al cambiar de pestaña** y se reanuda si estaba sonando.
- **Al iniciar la carta sonora (ficha 16) se detiene la música.** Cualquier lectura en voz alta (`speechSynthesis.speak`) o el evento `restaurant:voice-start` la paran.
- La página abre en silencio y la navegación funciona sin reproductor: con el módulo apagado no se descarga.
- Muestra el crédito: «título · © titular».
- **Apagado por defecto.** Apagado, no descarga nada. No se usa ningún servicio de streaming de terceros (ficha 04).

## Datos

`modules.ambient = {enabled, src, title, license:{confirmed, holder, note}}`

## Pruebas (15/12/2026)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `tests/ambient-61.mjs` (modelo) | 6/6 | — |
| `tests/ambient-61-e2e.mjs` (página real; tono WAV generado por la prueba) | 10/10 | 10/10 |
| `tests/pr-smoke.mjs` | ✅ | — |

## Pendiente

La música real y la licencia de la marca. El repositorio no incluye ningún archivo de audio.
