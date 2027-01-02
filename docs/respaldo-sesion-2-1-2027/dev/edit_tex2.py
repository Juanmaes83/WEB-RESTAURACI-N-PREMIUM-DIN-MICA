import runpy, sys, io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    pass


def sub(path, pairs):
    with open(path, encoding='utf-8', newline='') as fh:
        s = fh.read()
    crlf = '\r\n' in s
    for a, b in pairs:
        if crlf:
            a, b = a.replace('\n', '\r\n'), b.replace('\n', '\r\n')
        if s.count(a) != 1:
            sys.exit(f'{path}: {s.count(a)} veces: {a[:90]}')
        s = s.replace(a, b)
    with open(path, 'w', encoding='utf-8', newline='') as fh:
        fh.write(s)


sub('project-model.js', [
    ("""     · Las de otros idiomas se vacían: describían lo anterior, y vacías se ve el español. No se borran, porque la capa de
       idiomas rellena lo que falta con la plantilla.
     · Al cambiar el nombre de un plato, su historia y su elaboración (solo viven en las copias) eran de otro plato.
     · Una copia que se haya cambiado a la vez, a propósito, no se toca.
     `before` es {textos, dishes, i18n} de antes del cambio (copiesOf). Modifica config y dice cuántas copias ha tocado. */
""", """     · En los demás idiomas, precio, alérgenos e ingredientes se vacían, y vacíos se ve el español: un dato viejo ahí es
       peligroso. El resto de la traducción es trabajo del dueño y se conserva: corregir una errata no puede borrársela.
     · Lo que siga siendo, letra por letra, el texto de la plantilla (`template`) se vacía: hablaba de otro restaurante.
       También la historia y la elaboración de un plato al que se le cambia el nombre.
     · Una copia que se haya cambiado a la vez, a propósito, no se toca.
     `before` es lo de antes del cambio (copiesOf). Modifica config y dice cuántas copias ha tocado. */
"""),
    ("  const same=(a,b)=>", "  const COPY_FACTS=['price','allergens','ingredients'];\n  const same=(a,b)=>"),
    ("  function syncCopies(config,before){", "  function syncCopies(config,before,template){"),
    ("""    const put=(lang,node,old,key,value)=>{
      if(!has(node,key)||!same(node[key],old?.[key]))return;
""", """    const put=(lang,node,old,key,value,demo,fact)=>{
      if(!has(node,key)||!same(node[key],old?.[key]))return;
      if(lang!=='es'&&!fact&&!(has(demo,key)&&same(node[key],demo[key])))return;
"""),
    ("before?.i18n?.[lang]?.[section],key,now[key]);", "before?.i18n?.[lang]?.[section],key,now[key],template?.i18n?.[lang]?.[section]);"),
    ("prev=before?.i18n?.[lang]?.dishes?.[dish.id];if(!node)continue;", "prev=before?.i18n?.[lang]?.dishes?.[dish.id],demo=template?.i18n?.[lang]?.dishes?.[dish.id];if(!node)continue;"),
    ("put(lang,node,prev,key,dish[key]);", "put(lang,node,prev,key,dish[key],demo,COPY_FACTS.includes(key));"),
    ("put('',node,prev,key,'');", "put('',node,prev,key,'',demo);"),
])
sub('app-v4.js', [("model.syncCopies(config,before);", "model.syncCopies(config,before,window.RestaurantDefaults);")])
sub('class6-product.js', [
    ("    if(live)config=merge(clone(defaults),live);\n", "    if(live)config=live;   /* completo: mezclado con la plantilla, un plato a medias enseñaba la historia y los alérgenos de LÚMINA */\n"),
    ("  async function refreshConfig(){try{const saved=", "  async function refreshConfig(){const live=window.RestaurantStudioConfig?.snapshot?.();if(live){config=live;applyGlobals();return}\n    try{const saved="),
])
sub('studio-movil-datos.js', [
    ("[key]=c.v;stale(sec,key)}break}", "[key]=c.v}break}"),
    ("    /* la traducción de lo anterior ya no vale: se vacía y se ve el español (la misma regla que syncCopies en project-model.js) */\n", "    /* un ingrediente viejo en otro idioma es peligroso: se vacía y se ve el español (la misma regla que syncCopies en project-model.js) */\n"),
    ("    const stale=(sec,key,id)=>{for(const [l,copy] of Object.entries(lang)){if(l==='es')continue;const n=id?obj(obj(copy).dishes)[id]:obj(copy)[sec];if(n&&Object.hasOwn(n,key))n[key]=''}};\n",
     "    const stale=(id,f)=>{for(const [l,copy] of Object.entries(lang)){const n=obj(obj(copy).dishes)[id];if(l!=='es'&&n&&Object.hasOwn(n,f))n[f]=''}};\n"),
    ("        if(!['price','allergens'].includes(c.f))stale('',c.f,c.id);\n", "        if(c.f==='ingredients')stale(c.id,c.f);\n"),
])
print('ok')
