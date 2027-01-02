cd /tmp/claude-0/s/483935404854/scratchpad
while pgrep -f "ham/ens 6 420" >/dev/null; do sleep 10; done
cd i-wt; mkdir -p ../ham/bl; ../bl/bin/python -W ignore tools/hamburguesa.blender.py -- ../ham/bl 6 420 blend > ../ham/bl.log 2>&1; cd ../f3-wt; mkdir -p ../envh/hamburguesa
HAMBURGUESA=/tmp/claude-0/s/483935404854/scratchpad/ham/bl/hamburguesa.blend ../bl/bin/python -W ignore tools/envases.blender.py ../envh/hamburguesa hamburguesa assets/biblioteca/internacional/pizza-napolitana.webp assets/momentos/mesa.webp 20 16 840 > ../envh/h.log 2>&1; echo "PRUEBA CAJA $?" >> ../envh/h.log
