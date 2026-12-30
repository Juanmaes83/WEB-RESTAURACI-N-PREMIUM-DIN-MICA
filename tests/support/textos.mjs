/* Textos que se salen o se pisan, medidos letra a letra en la página: fuera de la pantalla, fuera de su caja,
   recortados, montados en el borde de un recuadro (fieldset) o encima de otro texto. Devuelve la lista; vacía es que está bien.
     assert.deepEqual(await textos(p,'main'),[]) */
export const textos=(p,raiz='body')=>p.evaluate(raiz=>{
  const mal=[],lista=[],corto=s=>s.trim().replace(/\s+/g,' ').slice(0,40),ve=c=>c&&c!=='transparent'&&!/, 0\)$/.test(c);
  for(const r of document.querySelectorAll(raiz)){
    const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);
    while(w.nextNode()){
      const n=w.currentNode,e=n.parentElement;if(!n.textContent.trim()||!e.checkVisibility({opacityProperty:true,visibilityProperty:true})||e.closest('[aria-hidden=true],.cb-vh,script,style,svg,option'))continue;
      const g=document.createRange();g.selectNodeContents(n);
      const l=[...g.getClientRects()].filter(q=>q.width>1&&q.height>1).map(q=>({l:q.left,r:q.right,t:q.top+q.height*.2,b:q.bottom-q.height*.2}));if(!l.length)continue;
      const T=corto(n.textContent),leg=e.closest('legend');
      if(leg&&leg.getBoundingClientRect().top-leg.parentElement.getBoundingClientRect().top<2&&parseFloat(getComputedStyle(leg.parentElement).borderTopWidth))mal.push('montado en el borde: '+T);
      for(const q of l){
        for(let c=e;c&&c!==document.body;c=c.parentElement){const s=getComputedStyle(c);if(s.display==='inline'||s.display==='contents')continue;const b=c.getBoundingClientRect(),corta=/hidden|clip/.test(s.overflowX+s.overflowY),caja=corta||ve(s.backgroundColor)||parseFloat(s.borderLeftWidth)>0&&parseFloat(s.borderRightWidth)>0;
          /* lo que se desplaza, lo plegado y lo que es solo para lectores de pantalla no es un fallo */
          if(/auto|scroll/.test(s.overflowX+s.overflowY)||corta&&(b.width<3||b.height<3||q.r<=b.left+1||q.l>=b.right-1||q.b<=b.top+1||q.t>=b.bottom-1)){q.fuera=true;break}
          if(caja&&(q.l<b.left-1||q.r>b.right+1||q.t<b.top-1||q.b>b.bottom+1)){mal.push((corta?'recortado: ':'fuera de su caja: ')+T);break}
          if(/fixed|sticky/.test(s.position)||caja&&s.position==='absolute')break}
        if(!q.fuera&&(q.l<-1||q.r>innerWidth+1))mal.push('fuera de la pantalla: '+T);
        if(!q.fuera)lista.push({...q,T,e})}
    }
  }
  const pega=e=>{for(let c=e;c;c=c.parentElement)if(/fixed|sticky/.test(getComputedStyle(c).position))return true;return false};
  for(let i=0;i<lista.length;i++)for(let j=i+1;j<lista.length;j++){const a=lista[i],b=lista[j];if(a.e===b.e)continue;if(Math.min(a.r,b.r)-Math.max(a.l,b.l)>2&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>2&&!pega(a.e)&&!pega(b.e))mal.push(`se pisan: ${a.T} / ${b.T}`)}
  return [...new Set(mal)]},raiz);
