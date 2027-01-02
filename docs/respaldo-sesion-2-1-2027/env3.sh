cd /tmp/claude-0/s/483935404854/scratchpad/f3-wt
while pgrep -f "env2.sh" >/dev/null; do sleep 20; done
for t in hamburguesa restaurante; do ../bl/bin/python -W ignore ../env/_guion.py ../envf/$t $t assets/biblioteca/internacional/pizza-napolitana.webp assets/momentos/mesa.webp 1-43 16 840 > ../envf/$t.log 2>&1 && echo "$(date -u +%H:%M) envase listo: $t (esquinas)" || echo "FALLO $t"; done
