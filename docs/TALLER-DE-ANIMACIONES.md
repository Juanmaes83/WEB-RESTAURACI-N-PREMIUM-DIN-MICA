# Taller de Animaciones · lote C

**28/12/2026.** Rama `escaparates/lote-c-taller`, sobre el lote B y la segunda entrega del A. **Construido y probado en local, en español e inglés. Dormido.** Falta el OK visual de Juan y la auditoría de Muse.
Es el único módulo de Food Studio donde se permite el dibujo (regla de Juan).

**Verlo:** `taller-animaciones.html` en la Preview de la rama (carta inventada), o Studio → Tu restaurante → «Taller de Animaciones».

## Las dos piezas
1. **Plato al óleo.** El plato se pinta solo, pincelada a pincelada, en un lienzo con marco (nogal, oro o negro) sobre una pared real. Al final, una cartela de museo con la **foto real**, nombre, precio y alérgenos.
2. **La cuadrilla del muro.** El cocinero de plastilina entra con la vara al hombro, pinta el fondo con rodillo y luego, con brocha, el plato, el menú del día o el nombre del local. Se aparta, se gira, guiña el ojo y levanta el pulgar. Guion tomado del muro de Juan (V3).

**Verdad:** junto a un dibujo va siempre la foto real, el precio y los alérgenos. Si no se conocen los alérgenos, se dice «pregunta al local»; nunca se da a entender que no hay.

## Imágenes hechas
En `assets/biblioteca/taller-animaciones/`; los fotogramas del pintor, que son material de trabajo, en `tools/taller-pintor/`. Propias, sin IA: Blender 5.2, Cycles. Receta: `tools/taller-animaciones.blender.py`.

```
blender -b --factory-startup -P tools/taller-animaciones.blender.py -- <salida> <piezas>
```
Piezas: `marcos`, `cal`, `ladrillo`, `suelo`, `utiles`, `pintor` (o `pintor:a-b` para unos fotogramas).

| Archivo | Medidas |
|---|---|
| `marco-*` | Hueco de 4 × 5 unidades, moldura 0,55; imagen de 6,4 × 7,4 unidades a 170 px por unidad, con su sombra |
| `pared-cal`, `pared-ladrillo` | 2048 px, 11 unidades |
| `rodillo-funda`, `brocha-pelo` | En blanco, para teñirlas del color que se pinta. Van encima `rodillo-hierro` y `brocha-mango` |
| `tools/taller-pintor/pintor-00…48` | 720 × 675 px, 150 px por unidad, encuadre 4,8 × 4,5 unidades, sombra incluida |

**Fotogramas del pintor**
- **0–27, pintando de espaldas:** `nivel · 14 + pie · 7 + ángulo`, con nivel 0 o 1, pie 0 o 1 y siete ángulos de la vara, de −36° a 36° cada 12°. La vara **no** está pintada: se dibuja en 2D detrás de la figura. El centro del agarre es (0,82; 0,60; 2,30 + 0,42 · nivel).
- **28–35** andando de lado, con la vara al hombro. **36–38** se gira al muro. **39–42** se gira a la cámara.
- **43–48** de frente: quieto, parpadeo, sube la mano, pulgar, guiño y sonrisa.

Se han agrupado los 49 en dos hojas, para no bajar 49 archivos, y guardar la hoja en la biblioteca con su entrada en el catálogo (una prueba exige que todo lo que hay allí esté catalogado). El delantal es verde para poder teñirlo con el color de marca.

## Lo que elige el local
- **Pieza:** óleo (marco nogal, oro o negro) o cuadrilla. El cocinero pinta un plato, el nombre del local con una frase, o un texto propio de hasta cinco líneas.
- **Red, formato, duración (10, 15 o 30 segundos), idioma y música de la casa.** Mismas redes y límites que [Vídeo de tus platos](VIDEO-DE-PLATOS.md).
- **Marca:** el muro, el delantal, el rodillo y la brocha toman el color del local. Si es casi blanco o casi negro se usa el verde de la casa. El rótulo elige claro u oscuro para leerse (contraste mínimo 4,5).
- Sin la casilla de permiso de la foto no hay vídeo. No se guarda ni se sube nada.

## Archivos
| Archivo | Qué hace |
|---|---|
| `taller-cargar.js` | Pregunta `taller-status` y, si está encendido, descarga el resto |
| `taller-oleo.js` | Motor de óleo |
| `taller-animaciones.js` | Las dos escenas. `create()` prepara; `paint(x, segundos)` dibuja |
| `taller-animaciones-studio.js` | Panel. Comparte estilo, lista de platos y reproductor con el de vídeos |
| `tests/taller-e2e.mjs`, `.github/workflows/taller.yml` | Pruebas y su control |

**Interruptor:** `TALLER_TEST=1` y solo con `VERCEL_ENV=preview`. Ni en Producción ni en local.

## Motor de óleo: cómo está hecho
Propio, en WebGL2 y sin bibliotecas. Se estudió `wet-paint-flow` (MIT, «Copyright (c) 2026 Simon and contributors»); se escribió de nuevo, sin copiar código, y el aviso va en `taller-oleo.js`.
1. **Dirección.** Tensor de estructura de la foto a unos 312 × 460 px, suavizado con radio 2. La pincelada sigue el contorno; en lo liso, gira alrededor del centro.
2. **Tres capas**, de gruesa a fina, en rejilla con azar fijo: hasta 14.800 pinceladas. La fina solo va donde hay detalle.
3. **Trazos.** Se siguen en los dos sentidos; largos 25, 14 y 7,4; anchos 11,5, 6 y 3,15; se cortan si el color cambia más de 0,31.
4. **Dibujo.** Curvas de Bézier en tiras de 8 segmentos por instancias. Lo terminado se guarda; en cada fotograma solo se repasa lo que aún crece.
5. **Relieve.** Color y altura a la vez; al final, luz sobre el relieve, brillo húmedo y trama de lienzo.

**Lo que cambia respecto al original:** el resultado depende solo del segundo, así que sirve para el vídeo del lote A; el orden de los trazos sigue a la mano del pintor; platos recortados con transparencia; y sin WebGL2 se enseña la foto, no un hueco.

## La cuadrilla: cómo se mueve
- La punta de la vara es la que manda: cada pincelada del plato nace cuando la brocha pasa por su sitio, y las letras aparecen por donde pasa.
- El cocinero va detrás de su mano, con peso. Su recorrido se calcula una vez, así que cualquier segundo se puede pedir suelto.
- La vara se dibuja entre el agarre y el punto que se pinta; de las siete posturas se usa la más cercana a ese ángulo.

## Comprobado el 28/12
| Prueba | Resultado |
|---|---|
| Chromium (Playwright) | 33 comprobaciones: apagado, error y sin servidor; dos piezas; cuatro formatos; mismo segundo, misma imagen; pérdida de la tarjeta gráfica a mitad; sin WebGL2; movimiento reducido; fuera de la vista; diez aperturas; 320 y 390 px; Studio; dos idiomas |
| Motor de Safari (Playwright, Windows) | 23, todo menos el Studio y el archivo |
| Chrome | Dos vídeos reales, vertical con música y cuadrado sin ella: H.264, 300 fotogramas exactos y medida exacta. Cancelar no deja archivo |
| A ojo | Tiras de fotogramas de las dos piezas en vertical, retrato, cuadrado y horizontal, y capturas del panel |

**Sin probar:** iPhone y Android reales, y un equipo sin tarjeta gráfica (ahí irá más lento; sin WebGL2 sale la foto y se avisa).

## Pendiente
- [ ] OK visual de Juan, con vídeo.
- [ ] Auditoría de Muse.
- [ ] Al fusionar: poner `TALLER_TEST` a «0» en Vercel.
