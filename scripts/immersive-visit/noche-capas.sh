#!/usr/bin/env bash
# Corte O · terraza de noche: planos con Nano Banana 3 (0,75 créditos cada uno), método híbrido.
# Uso: noche-capas.sh <carpeta de trabajo> (con terraza-noche-orig.png dentro)
G="$(cd "$(dirname "$0")" && pwd)/gen.sh"
cd "$1" || exit 1
R=$(higgsfield upload create terraza-noche-orig.png --json | python -c "import sys,json;print(json.load(sys.stdin)['id'])"); echo "terraza-noche ref $R" | tee -a refs.txt
KEEP='Keep exactly the same camera, framing and perspective as the reference. Photorealistic, same night lighting and colour, no new objects, no text.'
ISO='Everything else must be fully transparent. Keep the exact framing of the reference so the layer lines up with it pixel for pixel. Do NOT crop, zoom or reframe. Photorealistic, clean anti-aliased edges, no text, nothing added.'
bash "$G" terraza-noche-lejos opaque "$R" "Edit the reference photo of a rooftop restaurant terrace at night. Remove the round marble table set for two in the foreground (with candle, glasses and plates) and its chairs, and the other set tables, chairs, potted olive trees and string lights on the terrace. Reconstruct the empty stone terrace floor, the limestone parapet, the wooden pergola, the dark sea, the lit town on the hillside and the deep blue night sky. $KEEP" &
bash "$G" terraza-noche-medio transparent "$R" "From the reference photo, isolate ONLY the middle-ground: the other set tables and chairs on the terrace with their candles, the potted olive trees and plants, and the string lights, exactly as they appear, same position, size, perspective and lighting. No foreground round marble table, no parapet, no sea, no sky, no town. $ISO" &
bash "$G" terraza-noche-primer transparent "$R" "From the reference photo, isolate ONLY the near foreground: the round marble table set for two in the lower right with its lit candle, wine glasses, plates, napkins, salt and pepper mills and olive branch, and its chair, exactly as they appear, same position, size, perspective and lighting. $ISO" &
wait; echo CAPAS_DONE
