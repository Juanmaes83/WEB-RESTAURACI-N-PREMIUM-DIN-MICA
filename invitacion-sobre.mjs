// B02. El diálogo se añade después de validar la invitación. No concede acceso.
import {h} from './celebraciones-api.mjs';
export function sobre(main,v,key,I){
  if(!v.lacre||!window.HTMLDialogElement)return;
  const t=I.t;
  I.add({'Abrir invitación':'Open invitation','Volver a ver el sobre':'See envelope again','Ir directamente':'Skip to invitation'});
  const reducir=matchMedia('(prefers-reduced-motion: reduce)');
  const storage=key+':sobre';
  let visto=false;
  try{visto=localStorage.getItem(storage)==='1'}catch{}
  const abrir=()=>{
    if(main.querySelector('dialog'))return;
    const sello=h('button',{class:'lac-sello',type:'button','aria-label':t('Abrir invitación')},
      ['izq','der'].map(lado=>h('span',{class:lado,'aria-hidden':'true'},v.iniciales)));
    const pasar=h('button',{class:'lac-saltar',type:'button'},t('Ir directamente'));
    const carta=h('div',{class:'lac-carta'},h('div',{class:'lac-hoja'},v.hosts||v.title),
      h('div',{class:'lac-bolsillo'}),h('div',{class:'lac-solapa'}),sello);
    const dialog=h('dialog',{class:'lac-fondo','aria-label':t('Abrir invitación')},
      h('div',{class:'lac-centro'},carta,h('button',{type:'button',class:'lac-abrir',onclick:()=>sello.click()},t('Abrir invitación')),pasar));
    dialog.style.setProperty('--cera',v.lacre==='oliva'?'#41503c':'#862337');
    function terminar(){
      if(!dialog.open)return;
      dialog.close();
      dialog.remove();
      try{localStorage.setItem(storage,'1')}catch{}
      const titulo=main.querySelector('h1');
      titulo.tabIndex=-1;
      titulo.focus({preventScroll:true});
    }
    sello.onclick=()=>{
      if(reducir.matches)return terminar();
      if(dialog.classList.contains('abriendo'))return;
      dialog.classList.add('abriendo');
      setTimeout(terminar,1550);
    };
    pasar.onclick=terminar;
    dialog.oncancel=e=>{e.preventDefault();terminar()};
    main.append(dialog);
    dialog.showModal();
  };
  main.querySelector('.inv-papel').append(h('button',{type:'button',class:'cb-sec',onclick:abrir},t('Volver a ver el sobre')));
  if(!visto&&!reducir.matches)abrir();
}
