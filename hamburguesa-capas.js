/* La hamburguesa al scroll (28/12/2026) · qué lleva y cuándo se mueve cada cosa. Sin página: se prueba sola.
   · Las capas salen de la ficha del plato (dishes[].ingredients y, si las hay, las etiquetas de dish.anatomy.layers de Class 26), o de lo que
     el local marque a mano. Si la ficha no dice cebolla, no sale cebolla. Lo que no sabemos dibujar no se inventa: se dice con palabras.
   · Medidas en centímetros, las mismas de tools/hamburguesa.blender.py. Ver docs/LA-HAMBURGUESA-AL-SCROLL.md */
(function(root){
  'use strict';
  if(root.RestaurantHamburguesaCapas)return;
  /* [nombre, alto que ocupa, altura a la que se dibujó, centro al inclinarse]. El orden es el de la hamburguesa */
  const C={'pan-abajo':['Pan',1.82,0],salsa:['Salsa',.20,1.82],lechuga:['Lechuga',.33,2.02],tomate:['Tomate',.63,2.35],carne:['Carne',2.07,2.98],queso:['Queso',.13,5.05],cebolla:['Cebolla',.44,5.18],pepinillo:['Pepinillo',.36,5.62],'pan-arriba':['Pan',0,5.98]};
  const ORDEN=Object.keys(C),PLANAS=new Set(['salsa','lechuga','tomate','queso','cebolla','pepinillo']);
  const limpia=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  /* cada regla: lo que sí es y lo que se le parece pero no se ve igual */
  const REGLAS=[
    ['salsa',/salsa|mayo|ketchup|mostaza|mustard|sauce|ali ?oli|aioli|barbacoa|\bbbq\b/],
    ['pepinillo',/pepinillo|pickle|gherkin/],
    ['cebolla',/cebolla|onion/,/carameli|crujiente|crisp|frita|fried|aros|rings|polvo|powder/],
    ['queso',/queso|cheddar|cheese|gouda|edam/,/azul|blue|cabra|goat|brie|mozzarella|parmes|gorgonzola|feta|vegan|crema|cream/],
    ['tomate',/tomat/,/seco|dried|confit|mermelada|jam/],
    ['lechuga',/lechuga|lettuce|batavia/],
    ['carne',/ternera|vaca|buey|\bcarne|beef|patty|wagyu|angus|hamburguesa de|medallon/,/vegetal|vegan|vegg?ie|plant|pollo|chicken|pavo|turkey|cerdo|pork|desmechada|pulled|pescado|fish/],
    ['pan',/\bpan\b|brioche|\bbun\b|bread|panecillo/]
  ];
  const DOBLE=/\bdoble|\bdouble|\bdos (carnes|medallones)|\bx ?2\b|\b2 ?x\b/;
  const trozos=s=>(Array.isArray(s)?s:String(s??'').split(/\s*[·|,;•\n]\s*|\s+y\s+|\s+and\s+/)).map(x=>String(x?.label||x?.name||x||'').trim()).filter(Boolean);
  function cual(frase){const f=limpia(frase);for(const [id,si,no] of REGLAS)if(si.test(f)&&!no?.test(f))return id;return ''}
  /* la ficha, leída: qué capas hay, con qué palabras las llama el local y qué lleva que no sabemos dibujar */
  function lee(dish){
    const hay={},fuera=[];let doble=DOBLE.test(limpia(dish?.name));
    for(const f of trozos(dish?.ingredients)){const id=cual(f);if(!id){fuera.push(f);continue}if(id==='carne'&&DOBLE.test(limpia(f)))doble=true;hay[id]??=f}
    const notas={};for(const l of dish?.anatomy?.layers||[]){if(!l||l.enabled===false)continue;const id=cual(l.label);if(!id)continue;hay[id]=l.label;if(l.note)notas[id]=l.note}
    return {hay,notas,fuera,doble:doble&&!!hay.carne};
  }
  /* cfg.capas: null = lo que diga la ficha · {id:{on,label,note}} = lo que marque el local */
  function plan(dish,cfg={}){
    const L=lee(dish),mano=cfg.capas&&typeof cfg.capas==='object'?cfg.capas:null,txt=v=>typeof v==='string'?v.trim():'';
    const esta=id=>id==='pan-abajo'||id==='pan-arriba'||(typeof mano?.[id]?.on==='boolean'?mano[id].on:!!L.hay[id]),doble=typeof cfg.doble==='boolean'?cfg.doble:L.doble;
    const lista=[];for(const id of ORDEN){if(!esta(id)||(id==='queso'&&doble&&esta('carne')))continue;lista.push(id);if(id==='carne'&&doble){if(esta('queso'))lista.push('queso');lista.push('carne');if(esta('queso'))lista.push('queso')}}
    let z=0;const veces={},capas=lista.map((id,i)=>{const [nombre,alto,z0]=C[id],n=veces[id]=(veces[id]||0)+1,k=id.startsWith('pan-')?'pan':id,m=mano?.[k]||{},c={id,clave:id+(n>1?n:''),i,n,plana:PLANAS.has(id),dz:z-z0,z,alto,nombre:txt(m.label)||L.hay[k]||nombre,propio:!!(txt(m.label)||L.hay[k]),nota:txt(m.note)||L.notas[k]||'',etiqueta:n===1&&id!=='pan-abajo'};z+=alto;return c});
    return {capas,alto:z+4.05,salsa:capas.some(c=>c.id==='salsa'),queso:capas.some(c=>c.id==='queso'),fuera:L.fuera,doble:capas.filter(c=>c.id==='carne').length>1};
  }
  /* ── el guion: cuánto dura cada acto. Sin salsa no hay bote; sin queso no se funde nada ── */
  const PESO=[['quieta',.55],['salsa',1.9,'salsa'],['abre',1.1],['lee',1.7],['cierra',1.05],['funde',1.15,'queso'],['lista',.45],['vuela',1.1],['fila',.55]];
  function guion(pl){
    const a=PESO.filter(x=>!x[2]||pl[x[2]]),T=a.reduce((s,x)=>s+x[1],0),o={largo:T};let p=0;for(const [n,w] of a){o[n]=[p/T,(p+w)/T];p+=w}
    for(const [n] of PESO)o[n]??=null;return o;
  }
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),en=(r,p)=>r?cl((p-r[0])/(r[1]-r[0])):0,ss=t=>t*t*(3-2*t),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,tramo=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
  const HUECO=1.55,LEJOS=30;
  /* cuánto se separa cada capa de la de abajo: la lechuga cuelga, así que necesita más sitio para no tapar la salsa */
  const SITIO={lechuga:2.7,tomate:1.75},sitio=(pl,i)=>pl.capas.slice(1,i+1).reduce((v,c,k)=>v+(c.id==='lechuga'&&k===0?HUECO:SITIO[c.id]||HUECO),0);
  /* la entrada, en segundos: cada capa cae, aprieta a las de abajo y se asienta */
  const CAE=.46,CADA=.25,llega=i=>.12+i*CADA+CAE,dura=pl=>llega(pl.capas.length-1)+.75;
  function rebote(t){return t<0?0:Math.exp(-t*8)*Math.sin(t*26)}
  function entrada(pl,t){return pl.capas.map((c,i)=>{
    const t0=llega(i)-CAE,u=cl((t-t0)/CAE),d=c.i%2?1:-1;let y=(1-u*u)*24,g=d*(1-u*u)*(.10+.05*(i%3)),b=t-llega(i);if(b>0){g+=d*.012*rebote(b)}
    for(let k=i;k<pl.capas.length;k++){const q=t-llega(k);if(q>0)y-=.13*rebote(q)*(k===i?-.9:1)*Math.min(1,(i+.6)/3)}return {y,g,x:d*(1-u)*.8,ve:t>=t0}})}
  /* dónde está todo en el momento p (0 a 1). Lo mismo al bajar que al subir: solo depende de p */
  function momento(pl,G,p){
    const n=pl.capas.length,salsa=en(G.salsa,p),abre=en(G.abre,p),cierra=en(G.cierra,p),funde=en(G.funde,p),vuela=io(en(G.vuela,p)),bote=!!G.salsa;
    const sube=bote?tramo(salsa,0,.34):0,sale=abre>0||salsa>=1,abierta=ss(tramo(abre,.0,1))*(1-ss(cierra));
    const capas=pl.capas.map((c,i)=>{
      const lib=i>0&&!(c.id==='salsa'),re=i/(n-1||1),E=sitio(pl,i);let y=0,g=0,junta=1;
      const ab=io(tramo(abre,.32*(bote?re:1-re)*.9,.62+.36*(bote?re:1-re))),ci=io(tramo(cierra,.34*re,.64+.36*re));
      if(!sale&&lib){const k=io(tramo(sube,.4*(1-re),.6+.4*(1-re)));y=LEJOS*k;junta=1-cl(k*40)}
      else if(sale){const e=ab*(1-ci),lejos=bote&&lib?LEJOS*(1-ab):0;y=E*(bote&&lib?1-ci:e)+lejos;if(!lib)y=E*e;g=c.plana?16*e:0;junta=1-cl(y*2.2)}
      return {y,g,junta,ve:y<LEJOS*.98};
    });
    const S={id:'',capas,abierta,etiquetas:pl.capas.map((c,i)=>c.etiqueta?ss(tramo(en(G.abre,p),.55+.4*i/n,.75+.4*i/n>1?1:.75+.4*i/n))*(1-ss(tramo(cierra,0,.22))):0),
      bote:bote?{y:mix(LEJOS*.8,0,io(tramo(salsa,.24,.44)))+LEJOS*.8*io(tramo(salsa,.76,1)),aprieta:tramo(salsa,.44,.48)*(1-tramo(salsa,.70,.74)),x:Math.sin(tramo(salsa,.46,.72)*Math.PI*4)*1.5}:null,
      salsa:bote?ss(tramo(salsa,.46,.72)):0,funde:ss(funde),vuela,fila:en(G.fila,p)};
    for(const [k] of PESO)if(G[k]&&p>=G[k][0])S.id=k;return S;
  }
  /* con «reducir movimiento» no hay viaje: cuatro fotos quietas */
  function parada(G,p){const m=k=>G[k]?(G[k][0]+G[k][1])/2:null,a=G.abre[0],c=G.cierra[1],v=(G.vuela[0]+G.vuela[1])/2;return p<a?0:p<(G.cierra[0]+c)/2?m('lee'):p<v?m('lista'):1}
  /* a qué altura llega la hamburguesa abierta: con esto la página elige la escala para que quepa */
  const abierta=pl=>pl.alto+sitio(pl,pl.capas.length-1)+.9;
  root.RestaurantHamburguesaCapas=Object.freeze({CAPAS:C,ORDEN,cual,lee,plan,guion,momento,entrada,dura,parada,abierta,trozos,HUECO});
})(typeof window==='undefined'?globalThis:window);
