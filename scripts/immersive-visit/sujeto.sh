#!/usr/bin/env bash
# Corte M2 · plano «sujeto»: personas en su propio plano y mobiliario sin ellas (Nano Banana 3)
cd "$(dirname "$0")"
ref(){ grep "^$1 ref " refs.txt | awk '{print $3}'; }
ISO='Everything else must be fully transparent. Keep the exact framing of the reference so the layer lines up with it pixel for pixel. Photorealistic, clean anti-aliased edges, no text, nothing added.'
# ---- LÚMINA sala
R=$(ref sala)
./gen.sh sala-sujeto transparent "$R" "From the reference photo, isolate ONLY the people standing or sitting in the middle of the room: the bartender in a dark suit behind the marble bar on the right, and the four diners seated at the wooden table on the left (their bodies, heads, arms and clothes only). No tables, no chairs, no bar counter, no glasses, no man in the near foreground. Same position, size, perspective and lighting as in the reference. $ISO" &
./gen.sh sala-mueble transparent "$R" "From the reference photo, isolate ONLY these middle-ground objects WITHOUT any people: the long marble bar counter on the right with its wooden base and the items on the counter, the wooden table on the left with its chairs and what is on it, the small table with white tablecloth and its chair in the centre, and the large terracotta planter left of it. Remove the bartender and the four seated diners and reconstruct the parts of the counter, the chairs and the table that they were hiding. Same position, size, perspective and lighting as in the reference. $ISO" &
wait
# ---- MAREA barra
R=$(ref marea-barra)
./gen.sh marea-barra-sujeto transparent "$R" "From the reference photo, isolate ONLY the bartender in a black t-shirt and black apron holding a glass (his whole visible body, head, arms and the glass). No bottles, no shelves, no diners, no counter, no fish. Same position, size, perspective and lighting as in the reference. $ISO" &
./gen.sh marea-barra-mueble transparent "$R" "From the reference photo, isolate ONLY the diners sitting at the blue tables and stools on the left side together with their tables and stools, and the bottles and items on the shelf behind the bartender, WITHOUT the bartender: remove him and reconstruct the shelf, bottles and coffee machine he was hiding. No foreground counter, no fish, no walls, no floor. Same position, size, perspective and lighting as in the reference. $ISO" &
wait
# ---- MAREA cocina
R=$(ref marea-cocina)
./gen.sh marea-cocina-sujeto transparent "$R" "From the reference photo, isolate ONLY the two cooks in black t-shirts working behind the charcoal grill (their visible bodies, heads, arms and hands only). No grill, no octopus, no counter, no foreground plate, no arm at the right edge. Same position, size, perspective and lighting as in the reference. $ISO" &
./gen.sh marea-cocina-mueble transparent "$R" "From the reference photo, isolate ONLY the charcoal grill with the octopus skewers, the flames and the bottles at its right end, WITHOUT the two cooks: remove them and reconstruct the grill hood, the steel counter and the bottles they were hiding. No foreground plate, no counter in the foreground, no walls. Same position, size, perspective and lighting as in the reference. $ISO" &
wait
# barra, sujeto v2 (la v1 reencuadró al camarero; ver PROVENANCE · discarded)
# ./gen.sh marea-barra-sujeto transparent "$(ref marea-barra)" "Return the reference photo at exactly the same framing, size and composition (do NOT crop, zoom, reframe or move anything), but make everything fully transparent EXCEPT the bartender: the bearded man in a black t-shirt and dark denim apron, standing behind the counter right of centre, pouring white wine from a bottle into a glass. Keep his whole visible body, head, hair, arms, hands, the bottle and the glass exactly where and as big as they are in the reference. No shelves, no coffee machine, no diners, no counter, no fish. Photorealistic, clean anti-aliased edges, nothing added."
echo SUJETO_DONE
