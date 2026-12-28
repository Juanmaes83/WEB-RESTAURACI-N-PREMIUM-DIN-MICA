/* La Entrada (28/12/2026, lote B) · el panel del local: Studio → Reservas → «La entrada de tus reservas».
   Papel, troquel, letra, color, logotipo, textos y datos que se ven, con la entrada de verdad al lado. Guarda modules.entrada en el
   proyecto, así que se deshace, se guarda y se publica con lo demás. La vista previa es una prueba: ni reserva ni avisa a nadie.
   DORMIDO: solo lo descarga entrada-cuerda-web.js con el Studio abierto. Ver docs/LA-CUERDA-Y-LA-ENTRADA.md */
(function(root){
  'use strict';
  const E=root.RestaurantEntrada,I=root.RestaurantIdiomas;if(!E||!I||root.RestaurantEntradaStudio)return;
  const doc=root.document,t=I.t,C=()=>root.RestaurantStudioConfig,KEY='modules.entrada',A='assets/biblioteca/entrada-cuerda/';
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  I.add({
    'La entrada de tus reservas':'Your booking ticket','Lo que recibe el cliente al reservar. Elige el papel y lo que se lee; aquí mismo ves cómo queda.':'What the guest gets when they book. Choose the paper and what it says; you can see the result right here.',
    'Papel':'Paper','Algodón':'Cotton','Kraft':'Kraft','Cartulina negra':'Black card','Lino':'Linen','Verjurado':'Laid','Pergamino':'Parchment',
    'Troquel':'Perforation','Agujeros':'Holes','Rayas':'Dashes','Sierra':'Zigzag','Letra del nombre':'Name lettering','Cartel':'Poster','Clásica':'Classic','A mano':'Handwritten',
    'Dentro del nombre':'Inside the name','La foto de la sala':'The dining room photo','Color liso':'Plain colour','Color de los títulos':'Title colour','Tinta del papel':'Paper ink','El de tu marca':'Your brand colour',
    'Enseñar el logotipo':'Show the logo','Línea de arriba (opcional)':'Top line (optional)','Mensaje para el cliente (opcional)':'Message for the guest (optional)','Datos que se ven':'Details shown',
    'Personas':'Guests','Nombre':'Name','Referencia':'Reference','Botón de cumpleaños':'Birthday button',
    'Tu color se ha oscurecido o aclarado un poco para que se lea en este papel.':'Your colour has been made slightly darker or lighter so it can be read on this paper.',
    'Vista previa: tira del resguardo para probarlo. No reserva nada.':'Preview: pull the stub to try it. It does not book anything.','Volver a empezar la prueba':'Restart the test','Tu restaurante':'Your restaurant'
  });
  const LISTS={paper:[['algodon','Algodón'],['kraft','Kraft'],['negra','Cartulina negra'],['lino','Lino'],['verjurado','Verjurado'],['pergamino','Pergamino']],edge:[['agujeros','Agujeros'],['rayas','Rayas'],['sierra','Sierra']],
    type:[['cartel','Cartel'],['clasica','Clásica'],['mano','A mano']],fill:[['foto','La foto de la sala'],['color','Color liso']],color:[['tinta','Tinta del papel'],['marca','El de tu marca']]};
  const NAMES={paper:'Papel',edge:'Troquel',type:'Letra del nombre',fill:'Dentro del nombre',color:'Color de los títulos'},SHOWN=[['personas','Personas'],['nombre','Nombre'],['referencia','Referencia'],['cumple','Botón de cumpleaños']];
  const css=`.les{display:grid;gap:18px;margin:28px 0 8px;padding-top:22px;border-top:1px solid var(--studio-line,#d6cfc1);font:15px/1.45 system-ui,sans-serif;color:var(--studio-ink,#151512)}
  .les h4{margin:0;font:400 24px/1.15 var(--serif,Georgia,serif);letter-spacing:0;text-transform:none;color:inherit}.les p{margin:0;max-width:62ch;font:inherit;color:inherit}
  .les fieldset{border:0;margin:0;padding:0;min-width:0}.les legend{padding:0;margin:0 0 8px;font:600 15px/1.3 system-ui,sans-serif;letter-spacing:0;text-transform:none;color:inherit}
  .les-row{display:flex;flex-wrap:wrap;gap:8px}.les-row:has(label){gap:0 22px}.les button{font:15px/1.2 system-ui,sans-serif;letter-spacing:0;text-transform:none;min-height:44px;padding:0 14px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:transparent;color:inherit;cursor:pointer}
  .les button[aria-pressed=true]{background:var(--studio-ink,#151512);color:var(--studio-paper,#fff)}
  .les .les-paper{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.les .les-paper button{display:grid;grid-template-rows:62px auto;gap:8px;padding:6px 6px 9px;text-align:left}
  .les-paper i{display:block;background-size:190px;border:1px solid rgba(0,0,0,.16)}
  .les label{display:flex;flex-direction:row;align-items:center;gap:10px;width:auto;min-height:44px;margin:0;font:15px/1.35 system-ui,sans-serif;letter-spacing:0;text-transform:none;color:inherit}.les input[type=checkbox]{width:22px;height:22px;margin:0;flex:none}
  .les label.les-f{display:grid;gap:5px;align-items:start}.les input[type=text],.les textarea{font:16px/1.4 system-ui,sans-serif;width:100%;min-height:44px;margin:0;padding:10px;box-sizing:border-box;border:1px solid var(--studio-ink,#151512);border-radius:0;background:#fff;color:#151512}.les textarea{min-height:72px;resize:vertical}
  .les-view{padding:22px 16px 26px;background:#1b130d;color:#f4ece0;overflow:hidden}.les-view p{color:inherit;margin-bottom:14px}.les-view button.les-again{margin-top:16px;border-color:currentColor}
  .les :is(button,input,textarea):focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}`;

  function mount(panel,{logo=()=>'',photo=()=>null}={}){
    if(!panel||panel.querySelector('.les'))return null;
    if(!doc.getElementById('les-css'))doc.head.append(Object.assign(el('style'),{id:'les-css',textContent:css}));
    const box=el('section','les'),says=[],say=(n,es)=>{const f=()=>{n.textContent=t(es)};f();says.push(f);return n};
    const get=()=>E.style(C()?.get?.(KEY)),set=(k,v)=>C()?.set?.(`${KEY}.${k}`,v),sync=[];
    box.append(say(el('h4'),'La entrada de tus reservas'),say(el('p'),'Lo que recibe el cliente al reservar. Elige el papel y lo que se lee; aquí mismo ves cómo queda.'));
    const note=say(el('p','les-note'),'Tu color se ha oscurecido o aclarado un poco para que se lea en este papel.');note.hidden=true;
    for(const [k,list] of Object.entries(LISTS)){
      const f=el('fieldset'),row=el('div',k==='paper'?'les-paper':'les-row');f.dataset.lesList=k;f.append(say(el('legend'),NAMES[k]),row);
      for(const [v,name] of list){const b=el('button');b.type='button';b.dataset.les=v;if(k==='paper'){const i=el('i');i.style.background=`${E.PAPERS[v].tone} url("${A+E.PAPERS[v].img}") 0 0/190px`;b.append(i)}b.append(say(el('span'),name));b.onclick=()=>set(k,v);sync.push(s=>b.setAttribute('aria-pressed',String(s[k]===v)));row.append(b)}
      if(k==='color')f.append(note);box.append(f);
    }
    const tick=(name,read,write)=>{const l=el('label'),i=el('input');i.type='checkbox';i.onchange=()=>write(i.checked);sync.push(s=>{i.checked=read(s)});l.append(i,say(el('span'),name));return l};
    box.append(tick('Enseñar el logotipo',s=>s.logo,v=>set('logo',v)));
    for(const [k,name,max,tag] of [['title','Línea de arriba (opcional)',48,'input'],['message','Mensaje para el cliente (opcional)',140,'textarea']]){const l=el('label','les-f'),i=el(tag);if(tag==='input')i.type='text';i.maxLength=max;i.dataset.lesText=k;i.oninput=()=>set(k,i.value);sync.push(s=>{if(doc.activeElement!==i)i.value=s[k]});l.append(say(el('span'),name),i);box.append(l)}
    const shown=el('fieldset'),row=el('div','les-row');shown.append(say(el('legend'),'Datos que se ven'),row);
    for(const [k,name] of SHOWN)row.append(tick(name,s=>!s.hide.includes(k),v=>{const h=new Set(get().hide);v?h.delete(k):h.add(k);set('hide',[...h])}));box.append(shown);
    const view=el('div','les-view'),stage=el('div'),again=el('button','les-again');again.type='button';say(again,'Volver a empezar la prueba');view.append(say(el('p'),'Vista previa: tira del resguardo para probarlo. No reserva nada.'),stage,again);box.querySelector('fieldset').before(view);panel.append(box);

    let ticket=null,print='';const memory={getItem:()=>null,setItem(){}};
    function draw(force){
      const s=get(),brand=C()?.get?.('brand')||{},pic=photo(),mark=logo(),now=JSON.stringify([s,brand.name,brand.accent,pic,mark]);sync.forEach(f=>f(s));
      note.hidden=!(s.color==='marca'&&brand.accent&&E.readable(brand.accent,s.paper).toLowerCase()!==String(brand.accent).toLowerCase());
      if(!force&&now===print)return;print=now;ticket?.destroy();const D=root.MomentosCenaDatos,day=D.plus(D.wall(new Date()).date,5);
      ticket=E.mount(stage,{reservation:{ref:'R-0000',date:day,time:'21:00',party:4,name:'Lucía',status:'pending',simulated:true},brand:brand.name||t('Tu restaurante'),logo:mark,accent:brand.accent,style:s,photo:pic,storage:memory,
        trial:{mode:'attendance',send:()=>new Promise(ok=>root.setTimeout(()=>ok({ok:true,ref:'R-0000',status:'attending'}),500))}});
    }
    again.onclick=()=>draw(true);
    /* al escribir no se vuelve a imprimir en cada letra */
    let later=0;const applied=()=>{if(!box.isConnected){doc.removeEventListener('restaurant:config-applied',applied);offLang();ticket?.destroy();return}root.clearTimeout(later);later=root.setTimeout(()=>draw(),120)};
    const offLang=I.onChange(()=>says.forEach(f=>f()));doc.addEventListener('restaurant:config-applied',applied);draw();
    return {node:box,state:()=>({style:get(),ticket:ticket?.state()||null})};
  }
  root.RestaurantEntradaStudio={mount};
})(window);
