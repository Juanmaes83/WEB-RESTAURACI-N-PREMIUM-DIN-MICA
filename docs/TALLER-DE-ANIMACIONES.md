# Taller de Animaciones · lote C, EN CONSTRUCCIÓN

**28/12/2026.** Rama `escaparates/lote-c-taller`, sobre el lote B. **Hecho:** las imágenes y su receta. **Sin hacer:** motor, piezas, panel, interruptor, pruebas y PR. No hay nada visible todavía.
Es el único módulo de Food Studio donde se permite el dibujo (regla de Juan). En español e inglés y con la marca de la plataforma.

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

## Motor de óleo: cómo se va a hacer
Propio, en WebGL2 y sin bibliotecas. Se estudió `wet-paint-flow` (MIT, «Copyright (c) 2026 Simon and contributors»). Si queda alguna parte derivada, su aviso de licencia va en el archivo y aquí.
1. **Dirección.** Tensor de estructura de la foto a unos 312 × 460 px, suavizado con radio 2. La pincelada sigue el contorno: `½·atan2(2Jxy, Jxx−Jyy) + π/2`.
2. **Semillas en tres capas**, con distancia mínima: gruesa 6 %, media 22,5 % y fina el resto; unas 14.000 pinceladas; distancias 5,8, 2,75 y 1,2.
3. **Trazos.** Se siguen en los dos sentidos; largos 25, 14 y 7,4; anchos 11,5, 6 y 3,15; se cortan si el color cambia más de 0,31.
4. **Dibujo.** Curvas de Bézier en tiras de 8 segmentos por instancias, con nacimiento y duración por trazo.
5. **Relieve.** Una pasada de color y otra de altura (altura, humedad y surcos); al final, luz sobre el relieve, brillo húmedo y trama de lienzo.

**Lo que cambia respecto al original:** el resultado depende solo del segundo, así que sirve para el vídeo del lote A; el orden de los trazos sigue a la mano del pintor; platos recortados con transparencia; y sin WebGL2 se enseña la foto, no un hueco.

## Lista para terminar
- [x] Hojas del pintor (`tools/taller-hojas.py`) y catálogo.
- [ ] `taller-oleo.js` (motor), `taller-animaciones.js` (dos piezas), `taller-animaciones-studio.js` (panel) y `taller-animaciones.html` (ensayo, `noindex`).
- [ ] Interruptor `TALLER_TEST`, acción `taller-status`, nunca en Producción. Copiar el de `video-status` en `server/commerce-http.mjs`, la carga en `class4-runtime-guard.js` y la pestaña en `class51-studio-nav-groups.js`.
- [ ] Textos con `RestaurantIdiomas.add()` y colores con `--studio-*`, `--serif` y la marca del local.
- [ ] Descargar como vídeo: ampliar `video-platos.js` para que acepte una escena con su propio `paint`.
- [ ] Movimiento reducido: obra terminada, sin animación. Fuera de la vista: parado.
- [ ] Prueba en Chromium, motor de Safari (en un Mac) y móvil, en los dos idiomas; fallos a propósito; control en `.github/workflows`.
- [ ] PR en borrador, Preview con su variable, auditoría de Muse y OK visual de Juan.

### Relevo final de sesión · 28/12
[Estado de A, B y C, pruebas y próximos pasos](HANDOFF-28-12-CODEX.md). Prevalece sobre las notas históricas. Taller en desarrollo. Pendientes revisión de Juan y auditoría de Muse.
