#!/usr/bin/env bash
# Profundidad de la home (corte O) · planos de Origen y Chef con Nano Banana 3, método híbrido.
# 6 generaciones × 0,75 = 4,5 créditos (aprobado por el usuario: opción A, máx. 6,75).
# Uso: capas.sh <carpeta de trabajo> (con origen-orig.png y chef-orig.png dentro)
G="$(cd "$(dirname "$0")" && pwd)/gen.sh"
cd "$1" || exit 1
up(){ higgsfield upload create "$1" --json | python -c "import sys,json;print(json.load(sys.stdin)['id'])"; }
RO=$(up origen-orig.png); echo "origen ref $RO" | tee -a refs.txt
RC=$(up chef-orig.png); echo "chef ref $RC" | tee -a refs.txt
KEEP='Keep exactly the same camera, framing and perspective as the reference. Photorealistic, same lighting and colour, no new objects, no text.'
ISO='Everything else must be fully transparent. Keep the exact framing of the reference so the layer lines up with it pixel for pixel. Do NOT crop, zoom or reframe. Photorealistic, clean anti-aliased edges, no text, nothing added.'
# Origen: fondo (pared y mesa) · bandeja con hielo · gambas, cítricos y hierbas
bash "$G" origen-lejos opaque "$RO" "Edit the reference photo of a still life: a dark metal tray of crushed ice with red prawns on a rustic dark wooden table against a dark textured plaster wall. Remove the tray and everything on it (ice, prawns, lemon and blood orange slices, herb sprigs, the small bowl of coarse salt). Reconstruct the empty rustic wooden table top and the dark textured wall behind it, with the same soft moody light from the upper left. $KEEP" &
bash "$G" origen-medio transparent "$RO" "From the reference photo, isolate ONLY the dark metal tray filled with crushed ice and the small bowl of coarse salt standing on the ice, exactly as they appear, same position, size, perspective and lighting. Remove the red prawns, the lemon and blood orange slices and the herb sprigs lying on top, and reconstruct the crushed ice beneath them. No table, no wall. $ISO" &
bash "$G" origen-primer transparent "$RO" "From the reference photo, isolate ONLY the red prawns, the lemon and blood orange slices and the green herb sprigs lying on top of the ice, exactly as they appear, same position, size, perspective and lighting. No ice, no tray, no salt bowl, no table, no wall. $ISO" &
# Chef: cocina vacía · cocineros del fondo · chef con la mesa de mármol (sus manos se apoyan en ella)
bash "$G" chef-lejos opaque "$RC" "Edit the reference photo of a chef in a professional restaurant kitchen. Remove the chef in the black jacket, the marble worktop dusted with flour in the lower right, and the two cooks in white jackets working in the background. Reconstruct the empty kitchen behind them: the stainless steel counters and pass, the copper pans and pots, the extractor hood, the shelves and the warm hanging lamps, as they would continue. $KEEP" &
bash "$G" chef-medio transparent "$RC" "From the reference photo, isolate ONLY the two cooks in white jackets working in the background of the kitchen, exactly as they appear, same position, size, perspective and lighting. No chef in black, no worktop, no counters, no pans, no walls. $ISO" &
bash "$G" chef-primer transparent "$RC" "From the reference photo, isolate ONLY the chef in the black chef's jacket (head, beard, body, arms and hands) TOGETHER WITH the marble worktop dusted with flour in the lower right on which his hands rest, exactly as they appear, same position, size, perspective and lighting. No background cooks, no kitchen, no counters behind him, no pans, no walls. $ISO" &
wait; echo CAPAS_DONE
