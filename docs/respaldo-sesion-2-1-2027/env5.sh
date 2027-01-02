while pgrep -f "env3.sh" >/dev/null; do sleep 20; done
cd /tmp/claude-0/s/483935404854/scratchpad/f3-wt
for t in pasteleria bolsa; do
  rm -rf ../envf/$t; mkdir -p ../envf/$t; ../bl/bin/python -W ignore ../env/_guion.py ../envf/$t $t assets/biblioteca/internacional/pizza-napolitana.webp assets/momentos/mesa.webp 0-44 16 840 > ../envf/$t.log 2>&1; n=$(ls ../envf/$t | wc -l)
  [ $n = 91 ] && echo "$(date -u +%H:%M) envase listo: $t" || echo "FALLO $t $n $(grep -a 'ASOMA\|Error' ../envf/$t.log | head -2)"
done
