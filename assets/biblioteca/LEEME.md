# Biblioteca de la plataforma

Todo lo que se genera (fotos, variantes y sonidos) se guarda aquí, ordenado y con su procedencia. Orden de Juan, 27/12/2026.

**Regla de Juan (27/12): hiperrealismo fotográfico en todo, nada de dibujos.** Vale para comida, personas, personajes, utensilios, fondos y rótulos de escena. Sin ilustración, manga, anime, bocadillos ni trazo dibujado. Lo pop y lo premium se diferencian por luz, color, ritmo y tipografía. Lo que salga dibujado no entra: se genera otra vez.

| Dónde | Qué hay |
|---|---|
| `<familia>/` | Fotos por tipo de cocina o de plato: `tapas`, `carnes`, `postres`… |
| `momentos-antojo/` | Fotos del lote 3 de Momentos: croquetas, hamburguesa a mordiscos, cuatro platos con su detalle y tres platos que «se oyen» |
| `momentos-horas-grupos/` | Fotos del lote 4 de Momentos: la misma mesa a cinco horas del día, agujas de reloj, dos manteles, objetos vistos desde arriba y suelos |
| `momentos-volver/` | Fotos del lote 5 de Momentos: tabla de roble y sus marcas a fuego, hierro, tarro con la cena en miniatura, corcho, barra de pase y campana de plata |
| `momentos-oficio/` | Fotos del lote 6 de Momentos: cuchara de plata, sala, cocina y terraza, la paella con gente diminuta a cuatro distancias, y la misma barra en 1926, 1958, 1986 y hoy |
| `sonidos/` | Sonidos de cocina en MP3: pan, brasa, arroz y mordisco |
| `_procedencia/` | Encargos, trabajos y descartes de la primera hornada (Nano Banana 2) |
| `catalogo.json` | El índice que leen el Studio y el selector de fotos. Las fotos van en `familias`; los sonidos, en `sonidos` |

Las imágenes de los motores siguen en `assets/<motor>/` y el catálogo las enseña como familias `motor-…`.

## Cómo se añade algo nuevo

1. Carpeta propia para el lote o el tipo de contenido.
2. Nombre que diga qué es, en minúsculas y con guiones: `hamburguesa-dos-mordiscos.webp`, no `img3.webp`.
3. `PROVENANCE.json` (archivo, nombre en español e inglés, sha256, modelo, trabajo y encargo) y su `PROVENANCE.md`.
4. `python -I scripts/build-demo-presets.py` para regenerar el catálogo. Se detiene si un archivo no coincide con su procedencia.

Las variantes que no usa ninguna pieza también se guardan, con la nota «variante».
