# Procedencia · Taller de Animaciones

Imágenes **propias**, hechas el 28/12/2026 en Blender 5.2 (Cycles) con `tools/taller-animaciones.blender.py`. Sin IA, sin fotos de terceros y sin modelos ajenos: todo está modelado en ese archivo.
Blender aprobado por Juan el 28/12.

- `marco-*`, `pared-*`, `suelo`, `rodillo-*`, `brocha-*`, `vara`, `mango`: en `catalogo.json`, familia `taller-animaciones`.
- `tools/taller-pintor/pintor-00…48`: fotogramas de trabajo del cocinero de plastilina, fuera de la biblioteca. Entrarán en ella, catalogados, al juntarlos en una hoja. Orden y medidas en `docs/TALLER-DE-ANIMACIONES.md`.

Las hojas del pintor agrupan las poses originales de Blender de tools/taller-pintor. Ejecutar python tools/taller-hojas.py y después python scripts/build-demo-presets.py. Celdas de 640 × 600, seis columnas. La primera hoja contiene las poses 0 a 27 y la segunda las poses 28 a 48. Las celdas sobrantes son transparentes.
