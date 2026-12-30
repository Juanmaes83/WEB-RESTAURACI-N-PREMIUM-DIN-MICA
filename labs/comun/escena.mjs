import {marca,mostrar,guard} from './conexion.mjs';

export function node(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  parent.append(el);
  return el;
}

export function escena(host,options,id,css,render){
  const block=guard();
  const font=new FontFace('ExperienciasDisplay','url('+new URL('../../assets/fuentes/dm-serif-display-400.woff2',import.meta.url)+')');
  document.fonts.add(font);font.load().catch(()=>{});
  const shell=node(host,'div'),root=shell.attachShadow({mode:'open'});
  const style=node(root,'link');
  style.rel='stylesheet';style.href=css;
  const app=node(root,'section');
  app.hidden=true;
  style.onload=style.onerror=()=>{app.hidden=false};
  let lang=options.lang==='en'?'en':'es',dispose;
  function draw(focus=true){
    dispose?.();
    app.replaceChildren();
    app.lang=lang;
    const t=(es,en)=>lang==='es'?es:en;
    function button(parent,label,click,cls=''){
      const b=node(parent,'button',label,cls);
      b.type='button';b.onclick=e=>{if(!block(e))click(e)};return b;
    }
    const header=node(app,'header');
    node(header,'span','','brand');marca(app,options.brand);
    const change=button(node(header,'nav'),t('English','Español'),()=>{
      lang=t('en','es');draw(false);app.querySelector('nav button').focus();
    });
    change.lang=t('en','es');
    const main=node(app,'main');
    const result=dishes=>mostrar(main,id,dishes,lang,options);
    dispose=render({main,t,lang,draw,button,result});
    const heading=main.querySelector('h1');
    heading.tabIndex=-1;
    if(focus)heading.focus();
  }
  try{draw(false)}catch(e){document.fonts.delete(font);shell.remove();throw e}
  return ()=>{dispose?.();document.fonts.delete(font);shell.remove()};
}
