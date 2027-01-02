import re
f='studio-acciones.mjs';s=open(f,encoding='utf8',newline='').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("import {accionesAPI} from './acciones-api.mjs';","import {accionesAPI} from './acciones-api.mjs';\nimport {aGuardar,aLocal,cuando} from './commerce/acciones-fechas.mjs';")
r("hora:'Comprueba la hora y el desplazamiento de la sede.'","hora:'Esa hora no existe en tu local por el cambio de hora. Elige otra.'")
r("'Comprueba la hora y el desplazamiento de la sede.':'Check the time and location offset.'","'Esa hora no existe en tu local por el cambio de hora. Elige otra.':'That time does not exist at your location because of the clock change. Choose another.'")
r("fechas:'El fin debe ser posterior al inicio y, al activar, estar en el futuro.'","fechas:'Tiene que terminar después de empezar, y en un día que aún no haya pasado.'")
r("'El fin debe ser posterior al inicio y, al activar, estar en el futuro.':'End must follow start and be in the future at activation.'","'Tiene que terminar después de empezar, y en un día que aún no haya pasado.':'It has to end after it starts, on a day that has not passed yet.'")
r("sede:'Revisa la sede de la carta publicada.',zona:'La zona horaria ha cambiado. Revisa las fechas y guarda de nuevo.'","sede:'Revisa el local: tiene que estar en tu carta publicada.',zona:'El horario de tu local ha cambiado. Revisa las fechas y guarda de nuevo.'")
r("'Revisa la sede de la carta publicada.':'Check the location on the published menu.'","'Revisa el local: tiene que estar en tu carta publicada.':'Check the location: it has to be on your published menu.'")
r("'La zona horaria ha cambiado. Revisa las fechas y guarda de nuevo.':'The time zone has changed. Check the dates and save again.'","'El horario de tu local ha cambiado. Revisa las fechas y guarda de nuevo.':'Your location’s time zone has changed. Check the dates and save again.'")
r("titulo:'Título',inicio:'Inicio',fin:'Fin exclusivo',bases:'Bases',reglas:'Reglas'","titulo:'Título',inicio:'Empieza',fin:'Termina',bases:'Las bases completas',reglas:'Cómo funciona, en corto'")
r("unidades:'Unidades',suplentes:'Suplentes',plazoHoras:'Horas para reclamar',codigo:'Código del cupón',motivo:'Motivo de cancelación'","unidades:'Cuántos premios hay',suplentes:'Suplentes, por si alguien no contesta',plazoHoras:'Horas para reclamar el premio',codigo:'Código del cupón',motivo:'Por qué se cancela'")
r("'Título':'Title','Tipo':'Type','Sede':'Location','Inicio':'Start','Fin exclusivo':'End (exclusive)','Bases':'Terms',","'Título':'Title','Local':'Location','Empieza':'Starts','Termina':'Ends','Las bases completas':'Full terms',")
r("'Reglas':'Rules','Premio':'Prize','Criterios del jurado':'Judging criteria','Unidades':'Units','Suplentes':'Alternates',","'Cómo funciona, en corto':'How it works, in short','Premio':'Prize','Criterios del jurado':'Judging criteria','Cuántos premios hay':'How many prizes there are','Suplentes, por si alguien no contesta':'Alternates, in case someone does not reply',")
r("'Horas para reclamar':'Hours to claim'","'Horas para reclamar el premio':'Hours to claim the prize'")
r("'Motivo de cancelación':'Cancellation reason'","'Por qué se cancela':'Why it is cancelled'")
r("'Activar en ensayo':'Activate in test mode'","'Activar':'Activate'")
r("'Ensayo privado. Los cambios en la web requieren publicación aparte.':'Private test. Website changes require separate publication.',\n","'Nada sale en tu web ni en tus redes hasta que tú lo publicas.':'Nothing goes on your website or social media until you publish it.',\n    'Un descuento con un código, unos días concretos.':'A discount with a code, on set days.','Quien participa puede ganar. Decide la suerte.':'Anyone who enters can win. Luck decides.','Ideas o fotos de tus clientes. Decide un jurado.':'Ideas or photos from your customers. A jury decides.',\n    'Qué quieres hacer':'What you want to do','Cuándo':'When','A la hora de tu local.':'In your location’s time.','El descuento':'The discount','El premio':'The prize','Las condiciones':'The terms','Lo leerá tu cliente. Pide a tu asesor que revise las bases.':'Your customer will read this. Ask your adviser to check the terms.',\n    'Más opciones':'More options','Lo que pusiste':'What you set up','Cancelar esta acción':'Cancel this action','Por ejemplo: Una cena para dos':'For example: Dinner for two','Del {a} al {b}':'From {a} to {b}','Sin fechas todavía':'No dates yet','Tus acciones':'Your actions','Versión':'Version','Difundirla':'Share it',\n")
r("'Para guardar basta con el título y la sede. Usa la hora local con su desplazamiento.':'A title and location are enough to save. Use local time with its offset.'","'Con el título ya puedes guardar y seguir otro día.':'With a title you can already save and carry on another day.'")
r("'Revisión':'Revision',","")
# estilo de la casa
i=s.index("    @media(min-width:1051px){\n      #studio .fs-acciones form{");j=s.index("    #studio .fs-acciones textarea{min-height:96px")
s=s[:i]+s[j:]
r("max-width:680px;color:#26231e;","max-width:760px;gap:16px!important;color:#17140f;")
r("border:1px solid #867c6d;background:#fffdf8;color:#211e18;padding:10px;font:inherit;border-radius:6px;","border:1px solid #17140f;background:#fffdf8;color:#17140f;padding:10px;font:inherit;border-radius:0;")
r("button.ar-main{background:#24221c;color:white}","button.ar-main{background:#17140f;color:#fff;min-height:52px;font-size:17px}")
r("#studio .fs-acciones summary{min-height:44px;cursor:pointer}","""#studio .fs-acciones summary{display:flex;align-items:center;gap:8px;min-height:48px;cursor:pointer;list-style:none;font:600 16px/1.3 system-ui}
    #studio .fs-acciones summary::-webkit-details-marker{display:none}
    #studio .fs-acciones summary::before{content:'+';flex:none;width:16px;font-size:20px}
    #studio .fs-acciones details[open]>summary::before{content:'–'}""")
r("#studio .fs-acciones [role=status]{background:#fff0ce;padding:12px}\n","""#studio .fs-acciones [role=status]{background:#fff;border-left:3px solid #17140f;padding:12px}
    #studio .fs-acciones.fs-acciones :is(section,article,fieldset,.ar-jurado,.ar-mesa,.ar-fotos,.ar-foto,.ar-candidata,input:not([type=radio]),textarea,select,button,img){border-radius:0!important}
    #studio .fs-acciones h4{margin:0;font:600 20px/1.25 system-ui;letter-spacing:0;text-transform:none;color:#17140f}
    #studio .fs-acciones h4:focus{outline:none}
    #studio .fs-acciones :is(input,textarea):not([type=checkbox],[type=radio]),#studio .fs-acciones select{background-color:#fff}
    #studio .fs-acciones select{appearance:none;-webkit-appearance:none;min-height:48px;padding-right:34px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%2317140f' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E") no-repeat right 12px center}
    #studio .fs-acciones ::placeholder{color:#6b6457;opacity:1}
    #studio .fs-acciones .ar-paso{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;padding:20px 0 6px;border-top:1px solid #d6cfc1}
    #studio .fs-acciones .ar-dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px;align-items:end}
    #studio .fs-acciones .ar-tipos{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))!important;gap:10px!important}
    #studio .fs-acciones label.ar-tipo{position:relative;display:grid;grid-template-columns:72px minmax(0,1fr);gap:2px 12px;align-items:center;align-content:center;min-height:96px;padding:10px;border:1px solid #17140f;background:#fffdf8;cursor:pointer}
    #studio .fs-acciones .ar-tipo img{grid-row:1/3;width:72px;height:72px;object-fit:contain}
    #studio .fs-acciones .ar-tipo strong{align-self:end;font:600 17px/1.25 system-ui}
    #studio .fs-acciones .ar-tipo small{align-self:start;font:400 14px/1.35 system-ui;color:#4c463b}
    #studio .fs-acciones .ar-tipo input{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0;cursor:pointer}
    #studio .fs-acciones .ar-tipo:has(:checked){background:#fff;box-shadow:inset 0 0 0 3px #17140f}
    #studio .fs-acciones .ar-tipo:has(:focus-visible){outline:3px solid #1f5fd0;outline-offset:2px}
    @media(min-width:760px){#studio .fs-acciones label.ar-tipo{grid-template-columns:minmax(0,1fr);align-content:start}#studio .fs-acciones .ar-tipo img{grid-row:auto;width:96px;height:96px}#studio .fs-acciones :is(.ar-main,.ar-corto){width:auto;justify-self:start;min-width:220px}}
    #studio .fs-acciones button.ar-ficha{display:grid;grid-template-columns:64px minmax(0,1fr);gap:4px 14px;align-items:center;text-align:left;padding:12px;font-weight:400}
    #studio .fs-acciones .ar-ficha img{grid-row:1/4;width:64px;height:64px;object-fit:contain}
    #studio .fs-acciones .ar-ficha b{font:600 17px/1.3 system-ui}
    #studio .fs-acciones .ar-ficha small{font:400 15px/1.4 system-ui;color:#4c463b}
    #studio .fs-acciones .ar-estado{font:600 15px/1.4 system-ui;color:#4c463b}
    #studio .fs-acciones .ar-estado[data-e=activa]{color:#1f5c35}
    #studio .fs-acciones .ar-estado[data-e=cancelada]{color:#8f2a18}
    #studio .fs-acciones button.ar-suave{width:auto;justify-self:start;border-color:transparent;background:none;text-decoration:underline;text-underline-offset:3px;font-weight:400;padding-inline:0}
""")
r("label('p','Ensayo privado. Los cambios en la web requieren publicación aparte.')","label('p','Nada sale en tu web ni en tus redes hasta que tú lo publicas.')")
r("  let page=first,dirty=false;","""  const fotos={promo:['tapas/croquetas-jamon','Un descuento con un código, unos días concretos.'],sorteo:['momentos-volver/campana-plata','Quien participa puede ganar. Decide la suerte.'],concurso:['bebidas-champagne/cubitera','Ideas o fotos de tus clientes. Decide un jurado.']};
  const foto=k=>el('img',{src:new URL('./assets/biblioteca/'+fotos[k][0]+'.webp',import.meta.url).href,alt:'',loading:'lazy',decoding:'async',width:96,height:96});
  const estado=k=>{const n=label('span',estados[k],{className:'ar-estado'});n.dataset.e=k;return n};
  const fechas=(a,zona)=>{const [x,y]=[a.inicio,a.fin].map(v=>cuando(v,zona,I.lang()));return x&&y?I.t('Del {a} al {b}',{a:x,b:y}):x||y||t('Sin fechas todavía')};
  let page=first,dirty=false,repintar=null;""")
r("  I.onChange(translate);","  I.onChange(()=>{translate();repintar?.()});")
# lista
a=s.index("    const create=button('Nueva acción'");b=s.index("  function form(a={},visitas,acta,premios){")
s=s[:a]+"""    const create=button('Nueva acción',()=>form());
    create.className='ar-main';
    const ve=page.sedes.some(s=>s.ver),lista=el('div',{className:'ar-list'});
    // Lo del dueño primero: crear y sus acciones. Lo de mostrador y lo pendiente, debajo.
    box.replaceChildren(...(page.parada?[avisoParada(I)]:ve?[create]:[]));
    if(ve)box.append(lista);
    if(page.revisionOn&&page.sedes.some(s=>s.entregar))box.append(mostrador(I,seguro,page.sedes));
    if(page.atencionOn&&page.revisionOn&&page.sedes.some(s=>s.entregar))box.append(atencionStudio(I,seguro,page.sedes,page.parada));
    if(page.revisionOn&&page.sedes.some(s=>s.gestionar))box.append(pendientesStudio(I,seguro,page.sedes,id=>run('ver',{accionId:id}),page.parada));
    for(const m of page.mesas||[])box.append(mesaJurado(I,seguro,m));
    box.append(button('Actualizar',()=>run('listar')));
    box.lastChild.className='ar-suave';
    repintar=null;
    if(!ve)return;
    const varios=page.sedes.filter(s=>s.ver).length>1;
    (repintar=()=>{
      lista.replaceChildren(label('h4','Tus acciones'));
      if(!page.items.length)lista.append(label('p','Todavía no hay acciones.'));
      for(const a of page.items){
        const b=el('button',{type:'button',className:'ar-ficha',onclick:()=>run('ver',{accionId:a.id})}),que=el('small'),dias=el('small');
        que.append(label('span',tipos[a.tipo]),' · ',estado(a.estado),...(varios?[' · '+(site(a.locationId)?.name||a.locationId)]:[]));
        dias.append(fechas(a,site(a.locationId)?.timezone||'Europe/Madrid'));
        b.append(foto(a.tipo),el('b',{textContent:a.titulo}),que,dias);
        lista.append(b);
      }
      if(page.cursor)lista.append(button('Ver más',()=>run('listar',{cursor:page.cursor})));
    })();
  }
"""+s[b:]
r("""    dirty=false;
    message('');
    const saved=!!a.id""","""    dirty=false;
    repintar=null;
    message('');
    const saved=!!a.id""")
a=s.index("    if(saved){\n      const info=el('p');");b=s.index("    const where=el('select'),kind=el('select');")
s=s[:a]+"""    box.firstChild.className='ar-corto';
    f.dataset.version=a.revision||0;
    if(saved){
      const info=el('div',{className:'ar-list'}),que=el('p'),dias=el('p');
      que.append(label('span',tipos[a.tipo]),' · ',estado(a.estado));
      info.append(el('h4',{textContent:a.titulo}),que,dias);
      (repintar=()=>{dias.textContent=fechas(a,a.zona||site(a.locationId)?.timezone||'Europe/Madrid')})();
      f.append(info);
    }
    // Lo ya activado no se edita: se guarda plegado para que lo primero sea lo que hay que hacer.
    let cuerpo=f;
    if(!editable){cuerpo=el('details',{className:'ar-puesto'});cuerpo.append(label('summary','Lo que pusiste'));f.append(cuerpo)}
    const paso=(titulo,nota)=>{const p=el('section',{className:'ar-paso'});p.append(label('h4',titulo));if(nota&&editable)p.append(label('p',nota));cuerpo.append(p);return p};
    const plegado=padre=>{const d=el('details'),l=el('div',{className:'ar-list'});d.append(label('summary','Más opciones'),l);padre.append(d);return {d,l}};
    function field(k,name,control,padre){
      control.name=k;
      control.disabled=!editable;
      if(a[k]!=null)control.value=a[k];
      const l=el('label');
      l.append(label('span',name),control);
      padre.append(l);
      controls[k]=control;
      groups[k]=l;
      return control;
    }
"""+s[b:]
a=s.index("    const where=el('select'),kind=el('select');");b=s.index("    const jurado=editorJurado(")
s=s[:a]+"""    const zona=()=>site(where.value)?.timezone||a.zona||'Europe/Madrid';
    const que=paso('Qué quieres hacer',saved?'':'Con el título ya puedes guardar y seguir otro día.');
    const opciones=el('div',{className:'ar-tipos'});
    opciones.setAttribute('role','radiogroup');
    for(const [k,v] of Object.entries(tipos)){
      const o=el('label',{className:'ar-tipo'}),i=el('input',{type:'radio',name:'tipo',value:k,checked:k===(a.tipo||'promo'),disabled:!editable,onchange:()=>update()});
      o.append(i,foto(k),label('strong',v),label('small',fotos[k][1]));
      opciones.append(o);
    }
    const kind={get value(){return opciones.querySelector(':checked').value}};
    que.append(opciones);
    const titulo=field('titulo',nombres.titulo,el('input',{maxLength:120,required:true,placeholder:t('Por ejemplo: Una cena para dos')}),que);
    const where=el('select');
    for(const s of page.sedes.filter(s=>s.ver))where.append(new Option(s.name,s.id));
    field('locationId','Local',where,que).disabled=saved;
    groups.locationId.hidden=where.options.length<2;
    const dias=paso('Cuándo','A la hora de tu local.'),dos=el('div',{className:'ar-dos'});
    dias.append(dos);
    for(const k of ['inicio','fin']){
      field(k,nombres[k],el('input',{type:'datetime-local'}),dos);
      controls[k].value=aLocal(a[k],a.zona||zona());
    }
    const regalo=paso('El premio'),tituloRegalo=regalo.firstChild;
    field('codigo',nombres.codigo,el('input',{maxLength:64}),regalo);
    const coupons=editable?editorCupon({I,el,label,button,where,code:controls.codigo,published:page.promos||[],message}):null;
    if(coupons)regalo.append(coupons);
    if(a.condiciones){
      const p=a.condiciones;
      const summary=el('p');
      summary.append(p.code+' · '+(p.kind==='fixed'?p.valueMinor/100+' €':p.percent+' %')+' · '+(p.from||'…')+' → '+(p.until||'…'));
      groups.codigo.append(summary);
    }
    const numero=(k,value,padre)=>field(k,nombres[k],el('input',{type:'number',min:k==='suplentes'?0:1,max:k==='plazoHoras'?8760:1000,value}),padre);
    field('premio',nombres.premio,el('input',{maxLength:240}),regalo);
    numero('unidades',1,regalo);
"""+s[b:]
r("if(fotos)f.append(fotos.main);\n    f.append(jurado.main);","if(obras)regalo.append(obras.main);\n    field('criterios',nombres.criterios,el('textarea',{maxLength:1000}),regalo);\n    regalo.append(jurado.main);")
r("const fotos=page.fotosOn||a.formato?","const obras=page.fotosOn||a.formato?")
r("if(juego)f.append(juego.main);","if(juego)regalo.append(juego.main);")
r("if(referidos)f.append(referidos.main);","""if(referidos)regalo.append(referidos.main);
    const mas=plegado(regalo);
    numero('suplentes',0,mas.l);
    numero('plazoHoras',48,mas.l);
    const leer=paso('Las condiciones','Lo leerá tu cliente. Pide a tu asesor que revise las bases.');
    field('reglas',nombres.reglas,el('textarea',{maxLength:2000}),leer);
    field('bases',nombres.bases,el('textarea',{maxLength:4000}),leer);""")
r("if(fotos)fotos.main.hidden=kind.value!=='concurso';","if(obras)obras.main.hidden=kind.value!=='concurso';\n      mas.d.hidden=kind.value==='promo';\n      tituloRegalo.langKey=kind.value==='promo'?'El descuento':'El premio';\n      tituloRegalo.textContent=t(tituloRegalo.langKey);")
r("    kind.onchange=update;\n","")
r("Object.assign(datos,fotos?.datos());","Object.assign(datos,obras?.datos());")
r("prepararFicha({I,a,f,","prepararFicha({I,a,f:editable?paso('Página para tus clientes'):f,")
r("        datos[k]=v.type==='number'?(v.value===''?null:v.valueAsNumber):v.value;\n      }","        datos[k]=v.type==='number'?(v.value===''?null:v.valueAsNumber):v.type==='datetime-local'?aGuardar(v.value,zona(),a[k]):v.value;\n      }\n      datos.tipo=kind.value;")
r("        const reason=field('motivo',nombres.motivo,el('input',{maxLength:500}));\n        reason.disabled=false;\n        f.append(button('Cancelar acción'","        const fuera=el('details'),dentro=el('div',{className:'ar-list'});\n        fuera.append(label('summary','Cancelar esta acción'),dentro);\n        f.append(fuera);\n        const reason=field('motivo',nombres.motivo,el('input',{maxLength:500}),dentro);\n        reason.disabled=false;\n        dentro.append(button('Cancelar acción'")
r("button('Activar en ensayo',","button('Activar',")
r("      f.append(button('Recargar versión guardada',()=>{if(discard())run('ver',{accionId:a.id})}));","      f.append(button('Recargar versión guardada',()=>{if(discard())run('ver',{accionId:a.id})}));\n      f.lastChild.className='ar-suave';")
r("(editable?controls.titulo:box.firstChild).focus();","(editable?titulo:box.firstChild).focus({preventScroll:editable});\n    if(editable&&!saved)box.scrollIntoView({block:'nearest'});")
s=s.replace("'Sede':'Location',","")
r("la sede.'","tu local.'") if s.count("la sede.'")==1 else None
open(f,'w',encoding='utf8',newline='').write(s)

f='studio-acciones-ficha.mjs';s=open(f,encoding='utf8',newline='').read()
r("'Ficha pública':'Public page','Mantener privada':'Keep private','Publicar al activar':'Publish on activation',","'Página para tus clientes':'Page for your customers','Quién la ve':'Who sees it','Nadie todavía':'Nobody yet','Todos, en cuanto la actives':'Everyone, as soon as you activate it',")
r("label('option','Mantener privada',{value:'no'}),label('option','Publicar al activar',{value:'si'})","label('option','Nadie todavía',{value:'no'}),label('option','Todos, en cuanto la actives',{value:'si'})")
r("campo(f,'Ficha pública',enabled);","campo(f,'Quién la ve',enabled);")
r("'La ficha mostrará el título, las reglas, las bases y la oferta o premio. Revisa los textos y evita datos personales.':\n      'The page will show the title, rules, terms and offer or prize. Review the text and avoid personal data.'","'La página enseña el título, el premio o el descuento, cómo funciona y las bases. No pongas datos de personas.':\n      'The page shows the title, the prize or discount, how it works and the terms. Do not include personal details.'")
r("label('p','La ficha mostrará el título, las reglas, las bases y la oferta o premio. Revisa los textos y evita datos personales.')","label('p','La página enseña el título, el premio o el descuento, cómo funciona y las bases. No pongas datos de personas.')")
for a,b,e1,e2 in [('Organizador','Quién lo organiza','Organizer','Who runs it'),('Territorio, edad y requisitos','Quién puede participar: edad, lugar y requisitos','Territory, age and eligibility','Who can enter: age, place and requirements'),('Tratamiento de datos','Qué haces con sus datos','Data processing','What you do with their data'),('Contacto público sin correo electrónico','Cómo contactar contigo, sin poner un correo','Public contact without email','How to reach you, without an email address'),('Selección y comunicación del resultado o aplicación del descuento','Cómo se decide y se avisa, o cómo se aplica el descuento','Selection and announcement or discount terms','How it is decided and announced, or how the discount applies'),('Cómo reclamar','Cómo se recoge','How to claim','How to collect it')]:
    r("'%s':'%s'"%(a,e1),"'%s':'%s'"%(b,e2)); r(":'%s'"%a,":'%s'"%b)
r("f.querySelector('[name=finalidad]')","(f.closest('form')||f).querySelector('[name=finalidad]')")
open(f,'w',encoding='utf8',newline='').write(s)
