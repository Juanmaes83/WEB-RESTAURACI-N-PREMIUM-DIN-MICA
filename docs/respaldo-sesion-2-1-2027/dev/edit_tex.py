import sys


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
    ("  return Object.freeze({\n    FORMAT,SCHEMA_VERSION,NAMESPACES,\n    normalize,migrate,toRuntime,exportJSON,importJSON,semantic\n",
     """  /* Un texto vive en el proyecto y, además, en sus copias por idioma (i18n), que son las que pinta la web. Al cambiarlo
     hay que poner al día las copias: si no, la web sigue enseñando lo de antes, alérgenos incluidos (29/12/2026).
     · La copia en español recibe el texto nuevo.
     · Las de otros idiomas se vacían: describían lo anterior, y vacías se ve el español. No se borran, porque la capa de
       idiomas rellena lo que falta con la plantilla.
     · Al cambiar el nombre de un plato, su historia y su elaboración (solo viven en las copias) eran de otro plato.
     · Una copia que se haya cambiado a la vez, a propósito, no se toca.
     `before` es {textos, dishes, i18n} de antes del cambio (copiesOf). Modifica config y dice cuántas copias ha tocado. */
  const COPY_SECTIONS=['hero','philosophy','orbital','origin','atmosphere','chef','visit','footer'];
  const COPY_DISH=['name','meta','short','price','ingredients','origin','technique','pairing','note','allergens','category'];
  const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
  const has=(o,k)=>!!o&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,k);
  function copiesOf(config){
    return clone({texts:Object.fromEntries(COPY_SECTIONS.map(s=>[s,config?.[s]||{}])),
      dishes:(config?.dishes||[]).filter(d=>d?.id).map(d=>Object.fromEntries(['id',...COPY_DISH].filter(k=>has(d,k)).map(k=>[k,d[k]]))),i18n:config?.i18n||{}});
  }
  function syncCopies(config,before){
    let touched=0;const langs=Object.entries(config?.i18n||{}).filter(([,copy])=>copy&&typeof copy==='object');
    const put=(lang,node,old,key,value)=>{
      if(!has(node,key)||!same(node[key],old?.[key]))return;
      const next=lang==='es'?clone(value??''):Array.isArray(node[key])?[]:'';
      if(!same(node[key],next)){node[key]=next;touched++}
    };
    for(const section of COPY_SECTIONS){
      const now=config?.[section]||{},was=before?.texts?.[section]||{};
      for(const key of Object.keys(now)){
        if(same(now[key],was[key])||!(typeof now[key]==='string'||Array.isArray(now[key])))continue;
        for(const [lang,copy] of langs)put(lang,copy[section],before?.i18n?.[lang]?.[section],key,now[key]);
      }
    }
    const old=new Map((before?.dishes||[]).map(d=>[d.id,d]));
    for(const dish of config?.dishes||[]){
      const was=old.get(dish?.id);if(!was)continue;
      const changed=COPY_DISH.filter(k=>!same(dish[k],was[k]));
      for(const [lang,copy] of langs){
        const node=copy.dishes?.[dish.id],prev=before?.i18n?.[lang]?.dishes?.[dish.id];if(!node)continue;
        for(const key of changed)put(lang,node,prev,key,dish[key]);
        if(changed.includes('name'))for(const key of ['story','elaboration'])put('',node,prev,key,'');
      }
    }
    return touched;
  }

  return Object.freeze({
    FORMAT,SCHEMA_VERSION,NAMESPACES,
    normalize,migrate,toRuntime,exportJSON,importJSON,semantic,copiesOf,syncCopies
"""),
])

sub('app-v4.js', [
    ("  function mutate(fn,{immediate=false,history=true}={}){if(history!==false)snapshot();fn();applyAll();",
     """  /* un texto cambiado pone al día sus copias por idioma, que son las que se ven (project-model.js, syncCopies) */
  function mutate(fn,{immediate=false,history=true}={}){if(history!==false)snapshot();const model=window.RestaurantProjectModel,before=model?.copiesOf?.(config);fn();if(before)model.syncCopies(config,before);applyAll();"""),
    ("name:`New Dish ${n}`,meta:'Origin · Technique · Accent',short:'Describe the dish.',price:'€00',image:RestaurantDefaults.dishes[0].image,ingredients:'Ingredients',origin:'Origin',technique:'Technique',pairing:'Pairing',note:'Chef note',allergens:'Allergens',enabled:true",
     "name:`Plato nuevo ${n}`,meta:'',short:'',price:'',image:cloud?'':RestaurantDefaults.dishes[0].image,ingredients:'',origin:'',technique:'',pairing:'',note:'',allergens:'',enabled:true"),
])

sub('class6-product.js', [
    ("  const dishData=id=>langData().dishes?.[id]||config.i18n?.en?.dishes?.[id]||{};\n",
     """  /* lo que falta en el idioma que se mira se lee en español y, si tampoco está, del propio proyecto: nunca de la plantilla
     ni de otro idioma. Así una copia vacía no deja un hueco */
  const full=v=>Array.isArray(v)?v.length>0:v!==undefined&&v!==null&&String(v).trim()!=='';
  const firstOf=(...list)=>{const v=list.find(full);return v===undefined?(list.some(x=>x!==undefined)?'':undefined):v};
  const copyOf=path=>firstOf(pathGet(langData(),path),pathGet(config.i18n?.es||{},path),pathGet(config,path));
  const dishData=id=>{const mine=langData().dishes?.[id]||{},es=config.i18n?.es?.dishes?.[id]||{},own=config.dishes?.find(d=>d.id===id)||{},out={};
    for(const k of new Set([...Object.keys(own),...Object.keys(es),...Object.keys(mine)]))out[k]=firstOf(mine[k],es[k],own[k]);return out};
"""),
    ("    Object.entries(publicMap).forEach(([id,path])=>setText(id,pathGet(d,path)));\n    const badges=$('#chef-badges');if(badges&&d.chef?.badges)badges.innerHTML=d.chef.badges.map(",
     "    Object.entries(publicMap).forEach(([id,path])=>setText(id,copyOf(path)));\n    const badges=$('#chef-badges'),marks=copyOf('chef.badges');if(badges&&Array.isArray(marks))badges.innerHTML=marks.map("),
    ("      if(snapshot)config=merge(clone(defaults),snapshot);\n",
     "      if(snapshot)config=snapshot;   /* ya viene completo: mezclarlo otra vez con la plantilla devolvía platos de LÚMINA */\n"),
])

sub('studio-movil-datos.js', [
    ("        if(TEXTS[c.id][3])at(s,'extensions','i18n','es',sec)[key]=c.v;break}",
     "        if(TEXTS[c.id][3]){at(s,'extensions','i18n','es',sec)[key]=c.v;stale(sec,key)}break}"),
    ("    const setOff=(id,on)=>",
     """    /* la traducción de lo anterior ya no vale: se vacía y se ve el español (la misma regla que syncCopies en project-model.js) */
    const stale=(sec,key,id)=>{for(const [l,copy] of Object.entries(lang)){if(l==='es')continue;const n=id?obj(obj(copy).dishes)[id]:obj(copy)[sec];if(n&&Object.hasOwn(n,key))n[key]=''}};
    const setOff=(id,on)=>"""),
    ("at(s,'extensions','i18n','es','dishes',c.id)[c.f]=c.v;\n",
     "at(s,'extensions','i18n','es','dishes',c.id)[c.f]=c.v;\n        if(!['price','allergens'].includes(c.f))stale('',c.f,c.id);\n"),
])
print('ok')
