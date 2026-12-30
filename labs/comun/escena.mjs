import {marca,mostrar} from './conexion.mjs';

export function node(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  parent.append(el);
  return el;
}

export function escena(host,options,id,css,render){
  const shell=node(host,'div'),root=shell.attachShadow({mode:'open'});
  const style=node(root,'link');
  style.rel='stylesheet';style.href=css;
  const app=node(root,'section');
  let lang=options.lang==='en'?'en':'es',dispose;
  function draw(focus=true){
    dispose?.();
    app.replaceChildren();
    app.lang=lang;
    const t=(es,en)=>lang==='es'?es:en;
    function button(parent,label,click,cls=''){
      const b=node(parent,'button',label,cls);
      b.type='button';b.onclick=click;return b;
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
  try{draw(false)}catch(e){shell.remove();throw e}
  return ()=>{dispose?.();shell.remove()};
}
