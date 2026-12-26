# PROVENANCE · M04 · banco de cartas sintéticas

Ocho cartas **sintéticas** generadas en Higgsfield el 26/12/2026 para medir el lector de la foto de la carta (M04). Platos y precios ficticios, en castellano, sin marcas ni nombres de locales. **No son cartas reales**: la decisión «tesseract.js o servicio externo» sigue esperando las fotos del piloto (`docs/M04-ALTA-DESDE-FOTO.md`).

- Modelo: GPT Image 2 (`gpt_image_2`), 3:4, 2k.
- Postproceso local (Pillow): lado mayor 2000 px (el mismo tope que aplica el lector) y WebP calidad 85.
- Prompt exacto, job, URL del resultado, tamaño y sha256 completos: `PROVENANCE.json`.
- Lo esperado de cada carta (secciones, platos, precios en céntimos y descripciones): `<carta>.esperado.json`. Es lo que pide el prompt; revisado a ojo, cada imagen lo escribe igual.
- Los iconos de alérgenos de `carta-mercado-alergenos` son decorado de una carta ficticia: no son verdad de ningún plato y nunca se usan para inferir alérgenos.
- Uso: `tests/m04-banco-medir.mjs` (lector real, en local) y `tests/m04-banco-sintetico-e2e.mjs` (CI, sin red).

| pieza | es | job | sha256 (12) |
|---|---|---|---|
| carta-papel-luz | Carta sintética · papel con luz normal | `c3142ff7-16b2-487e-b81d-850ae5b854e8` | `9e23a77faf1a` |
| carta-torcida-sombra | Carta sintética · foto torcida con sombra | `f3996880-14d9-45e5-9650-b7b707cfc9d4` | `8213a7d3075e` |
| carta-dos-columnas | Carta sintética · dos columnas | `5089df08-b2d0-4608-9aa7-a20f7ea3c29d` | `05c0f66f2c57` |
| carta-pizarra-tiza | Carta sintética · pizarra con tiza | `7de810c9-6206-41ce-b8ac-9c065480d07a` | `3a5837d25cea` |
| carta-letra-a-mano | Carta sintética · letra a mano | `ca57ac0c-0f62-4023-997b-65e12c1bc02b` | `fc12bd6c3534` |
| carta-mercado-alergenos | Carta sintética · «según mercado» y alérgenos con iconos | `4b77a81b-e790-48d2-94d5-3c33553603ed` | `bb67627de37f` |
| carta-descripciones | Carta sintética · letra pequeña con descripciones | `20b64ea0-e893-45a9-b6bf-dfe86cbb9818` | `fcca7396b0ef` |
| carta-puntos-sin-euro | Carta sintética · puntos guía y precios sin euro | `bed2d1b6-d279-451d-9724-d6c648071e06` | `08970b9f7f80` |
