# Rescate de cinco mejoras de Codex (27/12/2026)

**Estado:** fusionado el 27/12 en #350 (`fd5b438`), con CI 14/14, la auditoría de Muse y el OK visual de Juan de las 11:03. En Producción: se ve en los locales con esos módulos encendidos.

Orden de Juan del 27/12. Las ramas eran del 15/12 y sus PR se cerraron sin fusionar ([inventario](INVENTARIO-RAMAS-27-12.md), punto 3). No se fusiona ninguna de esas ramas: el cambio útil se ha pasado a mano sobre el `main` de hoy.

**No va dormido.** Son arreglos de módulos que ya están en `main` (mapa, redes y WhatsApp): se verán en Producción al fusionar, solo en los locales que tengan el módulo encendido.

| Origen | Qué cambia | Se ve |
|---|---|---|
| #190 · mapa | El título se adapta a su columna. Antes «Encuéntranos» llegaba hasta el mapa | Sí |
| #192 · redes y reseñas | Descarta enlaces con usuario o contraseña; dice a qué web lleva y que abre otra pestaña | Al pasar el ratón y con lector de pantalla |
| #193 · WhatsApp | No dice de qué página vienes; al cerrar el aviso, el foco vuelve al botón; el encabezado del aviso se lee | Un poco |
| #191 · copias | Al restaurar, el proyecto y la revisión tienen que coincidir | No (herramienta interna) |
| #189 · sesiones | **El refuerzo ya estaba en `main` desde #257.** Solo se añade una comprobación: una sesión anónima no entra aunque lleve el identificador de alguien del equipo | No (prueba de base de datos) |

## Además

- **Defecto que ya estaba en `main`:** el diseño «minimal» del mapa salía en la web pública con letra negra sobre fondo negro. Corregido, y ahora la prueba mide que letra y fondo contrastan en los tres diseños.
- La hoja pública `styles-v20-public.css` se ha regenerado con `scripts/build-module-styles.mjs`; antes se comprobó que ese guion reproduce la de `main` byte a byte.

## Base de datos

Ninguna migración. No se toca Supabase ni Producción.

## Sin comprobar

Móviles reales y lector de pantalla real.
