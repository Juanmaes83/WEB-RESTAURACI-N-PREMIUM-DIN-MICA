# Auditoría de Memory Maker + EX13 (30/12/2026)

- **PR:** #474, rama `experiencias/ex13-portada`.
- **SHA revisado:** `60c464eb49eccb44a555c0b9880cbe26f9c8c46f`. Base: `main` en `cec0be6e`.
- **Veredicto: APTO PARA INTEGRACIÓN.** Sin defectos que bloqueen.
- Integrar no es fusionar ni encender. La pieza sigue sin conectar.

## Comprobado

| Qué | Resultado |
|---|---|
| GitHub en ese SHA | `smoke`, `humo`, `las reglas de la casa` y Vercel, en verde |
| Pruebas de Codex, repetidas aparte en Chromium | Motor 10 de 10, portada 14 de 14 |
| Mezcla de prueba con «Juegos con tu carta» (#473), sin publicar | Sin conflictos |
| Regresiones sobre esa mezcla | C11, 17 de 17. Encendido por local, 21 de 21. Reglas, 7 de 7 |
| Montada en `experiencias.html`, a 320 y 1200 px | Sin desborde, botones de 44 px, letra de 14 o más. Al volver a los juegos se retira |
| Foto de 48 megapíxeles, girada y con GPS y marca de cámara | Sale derecha. El archivo final no lleva esos datos |
| Red y almacenamiento | Ninguna petición tras elegir la foto. Nada en `localStorage`, `sessionStorage`, IndexedDB, cookies ni caché |
| Acuerdos de `COORDINACION-EX13-EX36.md` | Cumplidos: motor aparte, `marca` con la forma de `marca-datos.mjs`, sin tocar C11, sin bandera nueva, sin guardar nada |

WebKit: están las capturas de Codex. Aquí no se ha podido repetir; lo hará GitHub en la PR de integración.

## Decisión: si falta el nombre del local

El `RangeError` de `mount` se queda. Una portada sin nombre no debe existir, y avisa antes de tocar la página. Lo resuelve quien la monta:

1. **El servidor** (`server/experiencias.mjs`) no ofrece EX13 si el nombre publicado está vacío. El cliente no la ve.
2. **El Studio** dice al dueño «Falta el nombre de tu local» y le lleva a ponerlo.
3. **`experiencias.html`** ya recoge el error si aun así llega: «No se pudo abrir este juego. Prueba con otro», con «Más juegos» y «Ver la carta». Comprobado.

Nunca se pone un nombre inventado. Codex no tiene que cambiar nada.

## Para la integración (la hace Claude, detrás de #473)

- El servidor solo da el nombre: hay que añadir colores, letra, tono y logotipo **publicados**.
- `cargaLogo` no admite logotipos `data:` y necesita CORS si están en otro dominio. Si no llega, la portada sale sin logotipo.
- El catálogo de juegos habla de platos. EX13 no usa carta: su interruptor y su texto tienen que decirlo.
- C11 pasa a usar Memory Maker, para que quede un solo motor.
- Prueba nueva: con nombre, sin nombre y dos locales.

## Sin probar

Un iPhone y un Android reales (compartir, cámara, HEIC, memoria) y un lector de pantalla. Falta también el visto bueno visual de Juan.

## Después: la integración (30/12)

- Conectada en `experiencias/ex13-integrada`, dormida con el mismo `EXPERIENCIAS_TEST`. Las tres portadas tienen el visto bueno visual de Juan (30/12).
- **Un defecto que la auditoría no vio.** Al cerrar justo después de tocar «Estilo» pueden quedar vivas tres miniaturas con la foto. No sale del móvil ni se ve, pero la prueba `cierre` falla a veces. **Corregido aquí** con permiso de Juan (30/12): una línea en `labs/portada-noche/index.mjs` y su prueba, que falla sin el arreglo. La rama de Codex no se ha tocado: [`PROMPT-CODEX-EX13.md`](PROMPT-CODEX-EX13.md).
- C11 comparte ya medidas, corte de palabras y entrega con Memory Maker. Su dibujo sigue aparte: el motor aún no sabe de platos recortados.
