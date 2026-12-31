/* C44 · «Por traducir» en el Studio del móvil. Qué está pendiente lo dicen las cuentas del ordenador (studio-traducciones.js), con el mismo sello.
   No traduce ni borra nada por su cuenta. Solo se descarga con TRADUCCIONES_TEST. Ver docs/TRADUCCION-PENDIENTE.md */
const WHY={cambio:'Has cambiado el español. El inglés es el de antes.',plantilla:'El inglés es el de la muestra, no el tuyo.',falta:'No tiene inglés. Se ve en español.'};
export async function idiomasViews({D,h,btn,small,row,rows,back,go,draw,P,attempt,why,toast,load}){
  await load('./studio-traducciones.js');const T=window.RestaurantTraducciones;
  /* la web de muestra solo sirve para saber qué inglés no es del local: se usa y se quita, para que nadie la tome por suya */
  let demo=null;try{await load('./class4-config.js');demo=window.RestaurantDefaults;delete window.RestaurantDefaults}catch{}
  const drafts=new Map(),shown=new Map();
  const all=()=>{const p=P();return T.pendientes({...p.content,dishes:p.menu.dishes,i18n:p.extensions?.i18n,traducciones:p.extensions?.traducciones},demo)};
  const of=scope=>all().filter(x=>!scope||(scope.startsWith('plato-')?x.ruta.startsWith(`dishes.${scope.slice(6)}.`):x.ruta.startsWith(scope+'.')));
  const say=n=>n===1?'1 texto pendiente':`${n} textos pendientes`;
  /* el aviso, en la misma pantalla donde se acaba de cambiar el español */
  const notice=scope=>{const n=of(scope).length;return n?h('section',{class:'sm-card sm-trad','data-w':'1'},h('p',{},h('b',{},'El inglés está pendiente'),h('br'),say(n)),btn('Traducir ahora',()=>go('ingles/'+encodeURIComponent(scope)))):null};
  const entry=()=>{const n=all().length;return row('Textos en inglés',n?h('small',{class:'alert'},say(n)):small('Al día'),'ingles','›')};
  function save(x,en,extra){
    const r=attempt({k:'ingles',id:x.ruta,v:{en,sello:T.huella(x.es)},...extra});if(r){toast(why(r));return}
    drafts.delete(x.ruta);const li=[...document.querySelectorAll('[data-ruta]')],i=li.findIndex(n=>n.dataset.ruta===x.ruta);draw(false);toast('Guardado. Se ve en tu web al publicar.');
    const next=document.querySelectorAll('[data-ruta] h3')[Math.min(i,document.querySelectorAll('[data-ruta]').length-1)]||document.querySelector('main h2');if(next){next.tabIndex=-1;next.focus({preventScroll:true})}
  }
  function item(x){
    const al=x.ruta.endsWith('.allergens'),d=drafts.get(x.ruta)||{t:x.motivo==='falta'?'':x.en,ok:false},keep=()=>drafts.set(x.ruta,{t:a.value,ok:!!ck?.checked});
    const a=h('textarea',{lang:'en',value:d.t,maxLength:D.EN_MAX,autocapitalize:'sentences',oninput:()=>{keep();check()}}),ck=al?h('input',{type:'checkbox',checked:d.ok,onchange:()=>{keep();check()}}):null;
    const go=btn('Guardar el inglés',()=>save(x,a.value.trim(),al?{reviewed:true}:{}),'go'),ok=btn(x.motivo==='falta'?'Dejarlo en español':'Este inglés me vale',()=>save(x,x.en,al?{reviewed:true}:{}));
    const check=()=>{go.disabled=!a.value.trim()||al&&!ck.checked;ok.disabled=al&&!!x.en&&!ck.checked};check();
    return h('li',{class:'sm-card','data-ruta':x.ruta},h('h3',{},x.plato||x.donde),h('p',{class:'sm-note'},`${x.que}. ${WHY[x.motivo]}`),h('blockquote',{lang:'es'},x.es),h('label',{class:'sm-f'},'En inglés',a),
      al?h('label',{class:'sm-check'},ck,h('span',{},'Lo ha revisado alguien que sabe inglés. Los alérgenos importan.')):null,go,ok);
  }
  const INGLES=scope=>{
    const l=of(scope),n=shown.get(scope)||6,dish=scope?.startsWith('plato-')?scope.slice(6):'';
    return [dish?back('plato/'+dish,'El plato'):scope?back({hero:'portada',visit:'horario'}[scope]||'web','Volver'):back('web','Tu web'),h('h2',{},'Por traducir'),h('p',{class:'sm-lead',role:'status'},l.length?say(l.length):scope?'Aquí ya está todo.':'Todo lo que has escrito tiene su inglés.'),
      l.length?h('ul',{class:'sm-ing'},l.slice(0,n).map(item)):null,l.length>n?btn(`Ver más (${l.length-n})`,()=>{shown.set(scope,n+10);draw(false)}):null,scope&&all().length>l.length?rows(row('Ver todo lo pendiente',small(say(all().length)),'ingles','›')):null];
  };
  return {INGLES,notice,entry};
}
