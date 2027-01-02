cd /tmp/claude-0/s/483935404854/scratchpad/f3-wt
sleep 60; while pgrep -f "_final.py|env5.sh|envf/restaurante" >/dev/null; do sleep 20; done
HAMBURGUESA=/tmp/claude-0/s/483935404854/scratchpad/ham/bl/hamburguesa.blend ../bl/bin/python -W ignore tools/envases.blender.py ../envh/hamburguesa hamburguesa assets/biblioteca/internacional/pizza-napolitana.webp assets/momentos/mesa.webp 0-44 16 840 > ../envh/h.log 2>&1; echo "$(date -u +%H:%M) caja hamburguesa $?" >> ../env5.log
