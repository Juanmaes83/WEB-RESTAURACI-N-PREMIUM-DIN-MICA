# Auditoría de Bodas (30/12/2026)

PR #475 (`e5bc0ba7`), #476 (`24b915dd`), #477 (`eabc6d6c`) y #479 (`06e70736`). Nada fusionado ni encendido.

## Veredicto

| PR | Veredicto | Por qué |
|---|---|---|
| #477 · Programa del día | **CAMBIOS SOLICITADOS**, pequeños | La pieza funciona. Sus dos pruebas no las ejecuta GitHub |
| #479 · Respuesta por familia | **CAMBIOS SOLICITADOS** | Rompe una prueba de la E1, y un botón pisa una casilla |
| #475 · Programa, primera versión | **No integrar** | La #477 ya recoge su programa, sus preguntas y el salto a responder. Choca con la E1 |
| #476 · Sobre con lacre | **No integrar** | La E1 ya tiene el sobre. La #477 lee los datos del lacre antiguo |

**Un solo «programa»: el de la #477.** Cerrar la #475 y la #476 lo decide Juan.

## Qué hay que arreglar

| # | PR | Fallo | Arreglo |
|---|---|---|---|
| 1 | #477 | `tests/programa-evento.mjs` y `tests/programa-evento-e2e.mjs` no están en ningún flujo. `node tests/reglas.mjs` da rojo | Añadirlas a `celebraciones.yml`, en Chromium y Safari, con sus rutas |
| 2 | #479 | «Enlaces personales» es ahora el primer desplegable. `invitaciones-e2e.mjs panel` pulsa el primero y falla con «Quitar» | Poner «Enlaces personales» detrás de «Ver quién ha contestado», sin retocar la prueba vieja |
| 3 | #479 | En el Studio a 1280 px, «Crear y copiar» se monta sobre la casilla del nombre | Darle su sitio. Mirarlo también a 320 px |
| 4 | #479 | Las partes `familia` y `unidades` tampoco las ejecuta GitHub: el flujo solo pide `invitado panel` | Añadirlas |

## Riesgos que hay que decidir antes de usarlo de verdad

- **Plazas contadas dos veces.** Si una familia contesta por su enlace y por el QR general, cuenta doble. También al revocar y dar otro enlace. Falta un modo «solo con enlace personal».
- **Una familia con el enlace revocado no puede borrar sus alergias.** Tiene que pedírselo al local. Lo debe ver el abogado (V3).
- **Copiar en Safari.** El enlace se copia después de hablar con el servidor, y Safari suele impedirlo. En ese caso el código enseña el enlace en pantalla. Está leído en el código, no probado.

## Comprobado

En local, uniendo la #479 (que lleva la #477) con la E1 en `d7da9007`: sin conflictos.

| Prueba | Resultado |
|---|---|
| Programa: reglas y pantalla | Bien |
| Base en memoria (`invitaciones-pg`) | 17 de 17 |
| Página del invitado | 9 de 9 |
| Familia y unidades | 2 de 2 |
| Panel del Studio | Falla por el punto 2. Con una copia que salta el desplegable nuevo, 9 de 9 |
| Reglas de la casa | Falla por el punto 1 |
| La E1 sola, sin Bodas | Todo bien: los fallos son de Bodas |

Leído en el código: solo el dueño crea o revoca enlaces, la base guarda la huella y no la clave, y la clave no viaja en la dirección que recibe el servidor.

**Sin comprobar:** Safari, Firefox, un móvil real, dos familias contestando a la vez y el visto bueno visual de Juan. La #475 y la #476 se han leído, no ejecutado.
