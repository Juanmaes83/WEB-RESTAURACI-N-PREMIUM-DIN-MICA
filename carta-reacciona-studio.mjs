/* La carta que reacciona, en el Studio (C31): debajo de los agotados, qué ofrecer en lugar de cada plato que se acaba. Ver docs/CARTA-QUE-REACCIONA.md */
import {conSustituto,sustituto} from './carta-reacciona.mjs';
const D=document,W=window,I=W.RestaurantIdiomas,t=(s,v)=>I.t(s,v),C=()=>W.RestaurantStudioConfig,K='modules.order.sustitutos';
I.add({'Cuando se acaba un plato, ofrece otro':'When a dish runs out, offer another','Marca arriba un plato como agotado y aquí eliges cuál ofrecer en su lugar.':'Mark a dish as sold out above, then choose here what to offer instead.','Tu cliente lo ve en la ficha del plato, con su precio y sus alérgenos.':'Your customer sees it on the dish page, with its price and allergens.','En lugar de {a}':'Instead of {a}','El más parecido: {b}':'The closest one: {b}','Elige un plato':'Choose a dish','Ninguno':'None','Ahora está agotado':'Sold out right now','Guardado. Se ve al publicar tu web.':'Saved. It shows once you publish your website.'});
const h=(tag,cls,s)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(s)n.textContent=s;return n};
let caja=null,pintado='';
function pinta(fuerza){
  const lista=D.querySelector('#studio [data-ord-availability]');if(!lista)return false;
  if(!caja){D.head.append(Object.assign(h('style'),{textContent:`#studio .rea-s{margin:18px 0;padding:16px 0 0;border-top:1px solid rgba(127,120,100,.45);font-size:16px;line-height:1.45}#studio .rea-s h4{margin:0 0 6px;font-size:18px;line-height:1.3;letter-spacing:normal;text-transform:none}#studio .rea-s p{margin:0 0 10px;font-size:15px;max-width:62ch}#studio .rea-s label{display:block;color:inherit;letter-spacing:normal;text-transform:none;margin:12px 0 0;font-size:16px;font-weight:600}#studio .rea-s select{display:block;box-sizing:border-box;width:100%;max-width:460px;min-height:48px;margin-top:6px;font-size:16px}#studio .rea-s button{min-height:44px;margin-top:8px;font-size:16px}`}));
    caja=h('section','rea-s');caja.dataset.rea='studio'}
  if(caja.previousElementSibling!==lista)lista.after(caja);
  const M=W.RestaurantOrderModel,platos=(C().get('dishes')||[]).filter(d=>d?.id&&d.enabled!==false),raw=C().get('modules.order')||{},off=raw.unavailable||[],cat=M.catalog(platos,M.normalize(raw),[]),eleg=C().get(K)||[];
  const nombre=d=>C().get('i18n')?.[I.lang()]?.dishes?.[d.id]?.name||d.name||d.id,mal=platos.filter(d=>off.includes(d.id)),firma=JSON.stringify([I.lang(),platos.map(d=>[d.id,nombre(d),d.category,d.price]),off,eleg]);
  if(!fuerza&&firma===pintado)return true;pintado=firma;const foco=caja.contains(D.activeElement)?D.activeElement.dataset.por:null,dice=h('p','rea-dice');dice.setAttribute('role','status');
  caja.replaceChildren(h('h4','',t('Cuando se acaba un plato, ofrece otro')),h('p','',t(mal.length?'Tu cliente lo ve en la ficha del plato, con su precio y sus alérgenos.':'Marca arriba un plato como agotado y aquí eliges cuál ofrecer en su lugar.')));
  for(const d of mal){
    const e=eleg.find(x=>x?.dishId===d.id),solo=sustituto(d.id,{platos,elegidos:[],sePide:x=>cat.get(x)?.orderable===true,precio:x=>cat.get(x)?.price??null}),l=h('label','',t('En lugar de {a}',{a:nombre(d)})),s=h('select');s.dataset.por=d.id;
    s.append(new Option(solo?t('El más parecido: {b}',{b:nombre(solo)}):t('Elige un plato'),'auto'),new Option(t('Ninguno'),'no'));
    for(const x of platos)if(x.id!==d.id&&cat.get(x.id)?.price!==null)s.append(new Option(nombre(x)+(off.includes(x.id)?' · '+t('Ahora está agotado'):''),'p:'+x.id));
    s.value=!e?'auto':!e.por?'no':'p:'+e.por;if(s.selectedIndex<0)s.value='auto';
    s.addEventListener('change',()=>{C().patch({[K]:conSustituto(C().get(K),d.id,s.value==='auto'?null:s.value==='no'?'':s.value.slice(2))},{immediate:true});setTimeout(()=>{const q=caja.querySelector('.rea-dice');if(q)q.textContent=t('Guardado. Se ve al publicar tu web.')},60)});
    l.append(s);caja.append(l);
  }
  caja.append(dice);if(foco)caja.querySelector(`[data-por="${CSS.escape(foco)}"]`)?.focus();return true;
}
/* esa sección no existe hasta que alguien entra en ella: se espera a que salga, sin límite de tiempo */
if(!pinta())new MutationObserver((l,o)=>{if(pinta())o.disconnect()}).observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});
D.documentElement.dataset.reaccionaStudio='listo';
D.addEventListener('restaurant:config-applied',()=>pinta());I.onChange(()=>pinta(true));
