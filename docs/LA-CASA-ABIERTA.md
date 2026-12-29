# La casa abierta

29/12/2026 · rama `escaparates/lote-l-visita` · dormida con `CASA_ABIERTA_TEST` (nunca enciende en Producción).

## Qué es

El local entero visto desde arriba, sin techo. Se pulsa una sala, la cámara baja hasta ella, y desde ahí se reserva esa sala.

- **Cada sala** tiene nombre, una frase, cuánta gente cabe, su foto y su botón de reservar.
- **El reservado** puede enseñar los menús para grupos de «Tu fiesta».
- **De sala en sala** se pasa con las flechas, sin volver a la vista de arriba.
- **De noche** se enciende el local entero, si el local tiene las dos fotos.
- **Debajo hay una lista** con todas las salas: dice lo mismo sin imágenes ni movimiento.

## Dónde va y para qué sirve

Va en la portada, justo antes de la visita al local. Sirve para vender lo que en una foto suelta no se entiende: que hay terraza, que el reservado es para doce, que la cocina se ve desde la mesa. Quien pulsa «Reservar» entra en la reserva con esa zona ya elegida.

## En qué se diferencia de lo que ya había

| Pieza | Qué hace | Se toca |
|---|---|---|
| La visita al local (Class 43) | Un paseo largo, zona a zona, con el scroll | No. La casa abierta usa sus fotos y lleva hasta su zona |
| El plano de Reservas (Class 41) | Elegir mesa | No. La casa abierta lo abre ya en su zona |
| La casa abierta | Entender el local de un vistazo y elegir sala | Nueva |

## Qué necesita del local

1. **Una foto desde lo más alto que se pueda**, o el plano dibujado. Apaisada, de 1600 px o más. La de noche es opcional y tiene que estar hecha desde el mismo sitio.
2. **Una foto de cada sala.** Si ya están en la visita, el Studio las trae con un botón.
3. Poner cada nombre en su sitio, arrastrándolo.

Sin la foto de arriba, o sin ninguna sala con foto, **la web no enseña nada**. El local de ejemplo no sale nunca en una web de verdad.

Con las fotos del local, la cámara se acerca al punto y funde con la foto de la sala. Los recorridos en vídeo son solo del local de ejemplo: están calculados en Blender. Hacerlos para un local de verdad pide modelarlo, y eso no lo hace el Studio.

## Dónde se toca

Studio → «Efectos para tu web» → **La casa abierta**. Se guarda en `modules.casaAbierta`. Hasta ocho salas.

| Archivo | Qué hace |
|---|---|
| `casa-abierta.js`, `casa-abierta.css` | la pieza |
| `casa-abierta-web.js` | la une a la web, a Reservas, a la visita y a Tu fiesta |
| `casa-abierta-studio.js` | su pestaña del Studio |
| `casa-abierta-ejemplo.js`, `casa-abierta-ensayo.html` | el local inventado (`?sala=terraza`, `?noche=1`, `?lang=en`) |
| `tools/casa-abierta.blender.py`, `tools/casa-abierta-capas.py` | el modelo y el paso a la web |
| `assets/biblioteca/casa-abierta/` | 18 fotos y 40 recorridos propios, con su procedencia |

## Qué se ha comprobado

27 comprobaciones el 29/12, en local: 25 en Chromium y 2 en Chrome, que son las de los recorridos en vídeo. La página, el móvil y los recorridos se repiten en GitHub con el motor de Safari.

- La página de ensayo entera: entrar, pasar de sala, volver, la noche, el toldo y el horno.
- Con teclado, sin movimiento, con ahorro de datos, sin vídeo y con una foto que no llega.
- En 390 × 844, 320 × 568, 768 × 1024 y 844 × 390, con el dedo.
- En la web: apagada no baja nada; sin fotos propias no enseña nada.
- En el Studio: subir la foto, añadir, colocar y quitar salas, y traer las de la visita.

El flujo es `.github/workflows/casa-abierta.yml`. Falta la «entrada caminando» como portada: es una idea aparte de la lista 3.6.

**Sin comprobar:** móvil y tableta de verdad, Firefox, un lector de pantalla y un local de verdad con sus propias fotos.
