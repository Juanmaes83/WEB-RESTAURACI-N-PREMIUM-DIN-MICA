# EX13 · La portada de tu noche

El cliente elige una foto y sale en la portada de la revista del restaurante: con su nombre, su letra, sus colores y su logotipo. Encuadra, escribe el titular, elige entre tres portadas y se la guarda o la comparte. En español e inglés.

**Estado: dormida.** Nadie la monta. Necesita integración y el visto bueno visual de Juan.

## Montarla

```js
import {mount} from './labs/portada-noche/index.mjs';
const cerrar = mount(host, {lang: 'es', marca, brand: 'Casa Ejemplo'});
```

| Opción | Qué es |
|---|---|
| `lang` | `es` o `en` |
| `marca` | Lo que devuelve `normalize()` de `marca-datos.mjs`, más `logo` (dirección, opcional) |
| `brand` | El nombre, si `marca` no lo trae. Sin nombre no se monta: da `RangeError` |
| `fecha`, `zona` | Para la fecha de la portada. Por defecto, hoy y la hora del aparato |
| `titulares` | Hasta 6 ideas `{es, en, linea: {es, en}}`. Por defecto, las cuatro de la casa |
| `enlace` | HTTPS. Se añade al compartir |
| `actions`, `onAction` | Hasta 2 botones `{id, es, en}` al final. `onAction({experience: 'EX13', action, ids: []})` |

`cerrar()` lo retira todo. Al anfitrión no le llegan ni la foto, ni la portada, ni los textos.

## Integrarla (para la ventana principal)

1. Añadir EX13 al catálogo de `experiencias.html`, con el mismo `EXPERIENCIAS_TEST` y su interruptor en el Studio. No necesita variable, tabla ni servidor.
2. Pasarle la marca del local. Si el logotipo está en otro dominio, comprobar que permite CORS.
3. Comprobar que la política de seguridad de la página deja `blob:` en `img-src`.
4. Lanzar las pruebas en los dos motores. Cada una es un archivo sin argumentos: `labs/*/tests/*.mjs`, menos `demo.mjs` y `server.mjs`.
5. Más adelante, C11 puede pasar a usar Memory Maker. Aquí no se ha tocado.

## Privacidad

- La foto y los textos viven en memoria. No hay subida, ni almacenamiento, ni medición.
- La portada no lleva los datos de la foto original: ni lugar, ni cámara, ni fecha.
- El nombre del archivo lleva el del local, nunca el de la persona.
- Al cerrar o salir de la página se borra todo.
- Se recuerda que hay que preguntar a quien salga antes de compartir.

## Pruebas

```
node labs/memory-maker/tests/calculo.mjs
node labs/portada-noche/tests/portada.mjs
MOTOR=webkit node labs/portada-noche/tests/portada.mjs
node labs/memory-maker/tests/server.mjs      para verla: http://127.0.0.1:4185/?m=salina&lang=en
```

## Evidencias

En [`evidence/`](evidence): el recorrido en vídeo, las pantallas a 320, 390 y 1200 px, las tres portadas con dos marcas y las dos imágenes exportadas. No se publican con la web. `EVIDENCIA=1` rehace las pantallas y las dos exportadas.

## Origen y licencia

| Recurso | Origen | Licencia |
|---|---|---|
| Código de `labs/portada-noche` y `labs/memory-maker` | Escrito para esta pieza. Lo que reutiliza está en el [README del motor](../memory-maker/README.md) | Propio |
| Diseño de las tres portadas | Propio. No imita ninguna cabecera conocida | Propio |
| Bebas Neue y Playfair Display (ensayo) | `assets/fuentes/`, ya en el repositorio | SIL Open Font License: `bebas-neue-OFL.txt` y `playfair-display-OFL.txt` |
| `marea-barra.webp` (ensayo) | Imagen generada con IA, ya en el repositorio: `assets/immersive-visit/PROVENANCE.json`. La persona no existe | La que consta en esa procedencia |
| `noche-alta-3.webp` (ensayo) | Imagen generada con IA, ya en el repositorio, `assets/momentos/PROVENANCE.json` | La que consta en esa procedencia |
| `tests/logo-ensayo.svg` | Dibujado para el ensayo. Marca inventada | Propio |

La pieza no trae fotos ni letras propias. Usa las del local.

## Lo que no está probado

- Un iPhone o un Android de verdad: compartir, cámara, memoria y fotos HEIC. WebKit de escritorio no es Safari de iPhone.
- Un lector de pantalla.
- Dentro de `experiencias.html`, que aún no está en `main`.
