cd /tmp/claude-0/s/483935404854/scratchpad/f3-wt
while [ ! -f ../renf/brazo-12.png ]; do sleep 10; done; sleep 20
for t in mesa pizza restaurante hamburguesa wok sushi india pasteleria bolsa; do
  rm -rf ../envf/$t; mkdir -p ../envf/$t; date +%H:%M; ../bl/bin/python -W ignore ../env/_guion.py ../envf/$t $t assets/biblioteca/internacional/pizza-napolitana.webp assets/momentos/mesa.webp 0-44 $([ $t = mesa ] && echo 128 || echo 16) 840 > ../envf/$t.log 2>&1; echo "$t $(ls ../envf/$t | wc -l)"
done
