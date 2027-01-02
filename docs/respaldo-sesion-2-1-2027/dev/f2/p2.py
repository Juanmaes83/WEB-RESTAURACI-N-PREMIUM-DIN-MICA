exec(open('../dev/aud/parche20.py').read().split('# interruptor')[0])
sub('accesos-studio.js',
("  function reparte(){for(const n of $('#restaurant-cloud-actions')?.children||[]){const g=grupoDe(n);if(g&&n.dataset.negocioDe!==g)n.dataset.negocioDe=g}if(actual)cuenta()}",
"""  const puesto=n=>NEG.find(([k])=>k===n.dataset.negocioDe)[3].findIndex(k=>k.startsWith('[')?n.matches(k):n.getAttribute('aria-labelledby')===k);
  /* los bloques llegan de la red en cualquier orden: se ponen en el de la lista de arriba, que empieza por lo de cada día. Solo se mueve el que está fuera de sitio, y nunca uno en el que se está escribiendo */
  function ordena(caja){
    for(const [g] of NEG){const L=[...caja.children].filter(n=>n.dataset.negocioDe===g);if(L.some(n=>n.contains(doc.activeElement)))continue;const B=[...L].sort((a,b)=>puesto(a)-puesto(b));if(B.every((n,i)=>n===L[i]))continue;const hueco=doc.createComment('');L[0].before(hueco);hueco.before(...B);hueco.remove()}
  }
  function reparte(){const caja=$('#restaurant-cloud-actions');if(caja){for(const n of caja.children){const g=grupoDe(n);if(g&&n.dataset.negocioDe!==g)n.dataset.negocioDe=g;if(g){const i=String(puesto(n));if(n.dataset.negocioPuesto!==i)n.dataset.negocioPuesto=i}}ordena(caja)}if(actual)cuenta()}"""))
sub('studio-orden.js',("gap:0 40px}}\n","""gap:0 40px}
    #studio[data-sto-ancho] .studio-panel[data-negocio] #restaurant-cloud-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}#studio[data-sto-ancho] #restaurant-cloud-actions>*{margin:0;min-width:0}#studio[data-sto-ancho] #restaurant-cloud-actions>[data-negocio-puesto="0"]{grid-column:1/-1}#studio[data-sto-ancho] .rs-kitchen__list{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}#studio[data-sto-ancho] :is(.rs-bill__cta,.prs-nueva){width:auto;min-width:220px;justify-self:start}}
"""))
