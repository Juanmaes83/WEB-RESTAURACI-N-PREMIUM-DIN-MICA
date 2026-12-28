# PROVENANCE · heroes WOW · lote 6

Imágenes DEMO generadas en Higgsfield el 25/12/2026 para Living Aquarium, Living Orchard y Secret Recipe Book (presets Milenario, Abuela y Grimorio). No son fotos de un restaurante real y no reproducen libros existentes: los libros se pidieron con las páginas en blanco y la receta se escribe en el canvas con tipografías del sistema.

- Modelos: GPT Image 2 (`gpt_image_2`) para piezas, brasa y libros; Soul Location (`soul_location`) para los fondos de mar y huerta.
- Recortes: Image Background Remover (`image_background_remover`) sobre la pieza generada en fondo blanco. Excepción: `abu-1` (polaroid), recortada en local sobre el original porque el eliminador de fondo borraba parte de la foto.
- Postproceso local (Pillow): recorte al contenido, lado mayor 900 px (piezas) o 1920 px (fondos), WebP calidad 82.
- Prompt exacto, job, URL del resultado, tamaño y sha256 completos: `PROVENANCE.json`.
- Platos servidos: de `assets/biblioteca` (dorada a la sal, burrata con tomate, cordero al horno, croquetas de jamón y coulant), con su propia procedencia.

- 28/12/2026: `mesa-milenario`, `mesa-abuela` y `mesa-grimorio`, generadas con Nano Banana Pro (`nano_banana_pro`) a partir de la foto de cada libro: la misma mesa, vacía, para que la escena llene la pantalla sin bandas negras.

| pieza | escena | modelo | job | sha256 (12) |
|---|---|---|---|---|
| brasa | acuario | `gpt_image_2` | `fc2bbdf3-2761-443c-821a-75d6712d4991` | `c0e27a9d329b` |
| dorada | acuario | `gpt_image_2` | `81477949-e94d-4146-9fd9-159a81b522d1` | `496ce61f1196` |
| fondo-mar | acuario | `soul_location` | `860ebec2-f6f9-4c17-bd7d-fccc6ad005f4` | `976575479189` |
| gamba | acuario | `gpt_image_2` | `a546cee5-be9b-4f42-a09b-f6d65f07fd10` | `776baa415d22` |
| lubina | acuario | `gpt_image_2` | `64e8236e-347c-49fc-8ab8-518e4872d96c` | `cffa594845e8` |
| pulpo | acuario | `gpt_image_2` | `3876821b-ee65-42da-9102-89a0b3549443` | `4e5ff98613c9` |
| salmonete | acuario | `gpt_image_2` | `dcf68b1d-0277-4fda-8b5f-fade4e4a6c68` | `80f7458d11ad` |
| sardina | acuario | `gpt_image_2` | `86b9c33f-69d1-4ce3-9727-f1533e5f09ab` | `4564ad61e970` |
| albahaca | huerta | `gpt_image_2` | `013e2ae2-2dd0-4e30-9700-edb731b162d6` | `ba3c751ec4bd` |
| caja | huerta | `gpt_image_2` | `3da6e93d-c94a-4ced-b100-1547765832df` | `9b22290e548e` |
| fondo-huerta | huerta | `soul_location` | `b762b775-2443-4200-b755-0343c86b2a56` | `8cd7af849bc4` |
| tomate | huerta | `gpt_image_2` | `85d9f1c9-cedf-41bb-94c0-07e759b873c1` | `dbe6e087716b` |
| tomatera-1 | huerta | `gpt_image_2` | `037098db-eb74-4dc4-94b4-47c278f9d20d` | `a771e2ca6681` |
| tomatera-2 | huerta | `gpt_image_2` | `9e708d41-6c24-4c06-a9fa-d64711c70358` | `85eb7df74792` |
| tomatera-3 | huerta | `gpt_image_2` | `e1b47e80-ccfb-4853-829e-94a6cda8c57f` | `d95bd4afaa06` |
| tomatera-4 | huerta | `gpt_image_2` | `c9417a15-c9dc-4c79-bc9b-01d050d923b7` | `315df8c6baf2` |
| abu-1 | libro · Abuela | `gpt_image_2` | `a2cba875-1678-46c8-b03d-f82807c5f177` | `ecc010c29383` |
| abu-2 | libro · Abuela | `gpt_image_2` | `f358a31a-f122-45d4-a6be-d609d81cb0f2` | `20f23f4347ab` |
| abu-3 | libro · Abuela | `gpt_image_2` | `9a9a447f-2af6-4cd7-9118-54fb01a88721` | `6dbc66859fc1` |
| libro-abuela | libro · Abuela | `gpt_image_2` | `96e383c3-a9a2-4f86-b1d8-e57791430c30` | `6ab3b5ed173e` |
| gri-1 | libro · Grimorio | `gpt_image_2` | `4f37ee86-9e26-4a31-b18d-a91a9ece19e1` | `e69e67ed9e92` |
| gri-2 | libro · Grimorio | `gpt_image_2` | `4d7e9a62-9902-476f-a494-ec75ece0f4e3` | `f88b54971772` |
| gri-3 | libro · Grimorio | `gpt_image_2` | `d9dce412-a13e-4ab2-b50b-5963128a8b0a` | `d4c5883e08f5` |
| libro-grimorio | libro · Grimorio | `gpt_image_2` | `48fdb2b0-678e-46d9-88f1-61cb8b566653` | `2f76548dc2e9` |
| libro-milenario | libro · Milenario | `gpt_image_2` | `ade54369-ecf3-4bda-8d57-b2b28ab4dced` | `ad45af2f59ac` |
| mil-1 | libro · Milenario | `gpt_image_2` | `fff0f1dc-8206-49f9-b0f7-fc734b3a710f` | `c8ed225f7efb` |
| mil-2 | libro · Milenario | `gpt_image_2` | `1007ecc7-35e0-4ffa-80ba-2308dd4fc0d3` | `cceba5601898` |
| mil-3 | libro · Milenario | `gpt_image_2` | `624a978c-3641-47c6-a9e8-461a3f9b0ae7` | `f651e1ba0429` |
| mesa-milenario | libro · Milenario | `nano_banana_pro` | `2c73bb2d-ae56-4e29-baab-942fd8b84cad` | `5567f2f1a071` |
| mesa-abuela | libro · Abuela | `nano_banana_pro` | `f07f7f6d-fad9-4f47-9388-753d58dec859` | `0d736c64def4` |
| mesa-grimorio | libro · Grimorio | `nano_banana_pro` | `dd7fd00f-c2cf-41fe-aa3a-1f787bbb48e1` | `d33157d45a74` |
