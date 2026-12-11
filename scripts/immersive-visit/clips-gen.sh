#!/usr/bin/env bash
# Corte O · un clip por zona (Seedance 2.5, 720p, 5 s, sin audio, 35 créditos cada uno).
# Mismo fotograma de inicio y final (la foto de la zona): el bucle no tiene salto.
cd "$(dirname "$0")"
LOCK='Static locked-off tripod camera: absolutely no camera movement, no zoom, no pan, no tilt. The video starts and ends on exactly this photo, so it loops seamlessly. Only subtle, natural ambient motion. Every person, object and the whole composition stay in place; no new people or objects, nobody enters or leaves the frame. Photorealistic, natural light, no text.'
gen(){ name=$1; prompt=$2
  higgsfield generate create seedance_2_5 --prompt "$prompt $LOCK" --mode omni_reference --start-image "./$name.png" --end-image "./$name.png" \
    --aspect_ratio 16:9 --resolution 720p --duration 5 --generate_audio false --wait --json > "$name.json" 2>&1
  url=$(python -c "import json;d=json.load(open('$name.json'));d=d[0] if isinstance(d,list) else d;print(d.get('result_url','') or (d.get('result') or {}).get('url',''))" 2>/dev/null)
  [ -n "$url" ] && curl -s -o "$name.mp4" "$url" && echo "OK $name" || { echo "FALLO $name"; tail -5 "$name.json"; }
}
gen fachada "Evening at the restaurant entrance: the warm wall lanterns flicker very gently on the stone facade, the leaves of the potted olive tree and the climbing ivy sway slightly in a light breeze, warm light glows steadily from the half-open door." &
gen sala "Inside the candle-lit dining room at night: candle flames flicker on the tables, the diners make small natural movements while talking and lifting a glass, the waiter behind the marble bar moves his hands slightly, the brass pendant lamps glow warmly." &
gen terraza "Sunset on the seaside terrace: gentle waves move on the sea, pink clouds drift very slowly, the string lights twinkle softly, the candle on the table flickers, the olive leaves move slightly in the sea breeze." &
gen marea-barra "Seafood bar at lunchtime: the bartender makes small natural movements at the counter, the diners chat with small gestures, the woven lamps glow, ice glistens on the fresh fish counter." &
gen marea-cocina "Open kitchen: flames and a little smoke rise gently from the charcoal grill, the cooks make small working movements at the grill, light steam drifts, the copper pans hang still." &
gen marea-terraza "Harbour terrace: the wooden fishing boats bob gently on the water, light ripples move on the sea, the striped awning flutters slightly in the breeze." &
wait; echo GEN_DONE
