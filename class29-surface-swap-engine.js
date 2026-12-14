/* CLASS 29 — CAMBIO DE SUPERFICIE · MOTOR

   Un envase fijo (un render, siempre el mismo) cuya etiqueta gira y cambia de acabado
   por una costura vertical que barre la superficie. Todo en un <canvas>:

     1. al montar, para cada píxel de la banda de etiqueta se precalcula (una vez) su
        ángulo θ y altura v en el cilindro, y su luz (difusa + brillo) sacada del render;
     2. en cada frame sólo se muestrea: u = ½ + (θ + giro)/2π en la etiqueta plana
        de antes o de después de la costura, multiplicada por la luz del render.

   La silueta, la tapa y el brillo no cambian nunca: el cambio sucede EN la superficie.

   Reglas heredadas: scroll nativo con un listener pasivo; sticky; OFF desmonta; una
   pasada de refresh a la vez; reduced-motion salta de producto en producto sin giro.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantSurfaceSwapModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const KEY='modules.surfaceSwap';

  let section=null,settings=null,signature='',mounted=false,refs={},raf=0,lastP=-1,lastActive=-1,io=null;
  let lut=null,labels=[],base=null,out=null,ctx=null,geo=null;
  let passToken=0,chain=Promise.resolve(),paintMs=0;

  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.surfaceSwap);
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const loadImage=src=>new Promise((ok,ko)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>ko(new Error(`image ${src}`));i.src=src});
  const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
  const mixHex=(a,b,t)=>{const A=rgb(a),B=rgb(b);return `rgb(${A.map((x,i)=>Math.round(x+(B[i]-x)*t)).join(',')})`};

  function sweep(){document.querySelectorAll('#surface-swap').forEach(n=>n.remove())}

  /* ------------------------------------------------------------------ precálculo */
  function prepare(objImg,labelImgs){
    geo=settings.object.geometry;
    const W=geo.width,H=geo.height;
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(objImg,0,0,W,H);
    base=cx.getImageData(0,0,W,H);
    const d=base.data,model=M();
    const idx=[],th=[],vv=[],lum=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4;if(d[i+3]===0)continue;
      const s=model.surfaceAt(x+.5,y+.5,geo);if(!s)continue;
      idx.push(i);th.push(s.theta);vv.push(s.v);lum.push(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);
    }
    const n=idx.length,sorted=Float32Array.from(lum).sort();
    const ref=Math.max(1,sorted[Math.floor(n*.90)]||220);       // «blanco de papel» del render
    const bandPx=(geo.band[1]-geo.band[0])*geo.pxPerUnit*Math.cos(geo.elevation);
    lut={n,idx:Int32Array.from(idx),theta:Float32Array.from(th),
      diffuse:new Float32Array(n),spec:new Float32Array(n),cover:new Float32Array(n)};
    for(let j=0;j<n;j++){
      lut.diffuse[j]=Math.min(lum[j],ref)/ref;
      lut.spec[j]=Math.max(0,lum[j]-ref)/Math.max(1,255-ref);
      lut.cover[j]=Math.min(1,Math.min(vv[j],1-vv[j])*bandPx+.5);   // borde de la banda suave
    }
    /* cada etiqueta, a la densidad del centro del cilindro: 1 texel ≈ 1 píxel de frente */
    const Lw=Math.round(M().TAU*geo.radius*geo.pxPerUnit);
    // El giro sólo cambia la columna. Compartir la fila precalculada entre etiquetas de igual altura.
    const rowsByHeight=new Map(),v=Float32Array.from(vv);
    labels=labelImgs.map(img=>{
      const Lh=Math.max(2,Math.round(Lw*img.naturalHeight/img.naturalWidth));
      const lc=document.createElement('canvas');lc.width=Lw;lc.height=Lh;
      const l2=lc.getContext('2d',{willReadFrequently:true});l2.imageSmoothingQuality='high';l2.drawImage(img,0,0,Lw,Lh);
      let rows=rowsByHeight.get(Lh);
      if(!rows){
        rows=new Int32Array(n);
        for(let j=0;j<n;j++)rows[j]=Math.min(Lh-1,((1-v[j])*Lh)|0)*Lw;
        rowsByHeight.set(Lh,rows);
      }
      return {w:Lw,h:Lh,rows,data:l2.getImageData(0,0,Lw,Lh).data};
    });
    out=new ImageData(new Uint8ClampedArray(base.data),W,H);
  }

  function paint(s){
    if(!lut)return;
    const d=out.data,b=base.data,{n,idx,theta,diffuse,spec,cover}=lut,model=M();
    const A=labels[s.from],B=labels[s.to],moving=s.t>0&&s.t<1&&A!==B;
    const seamOn=moving&&settings.motion.seam&&!reduced.matches,SW=.022;
    const TAU=model.TAU,rot=s.rot,front=s.t>=1?B:A,seam=s.seam;
    for(let j=0;j<n;j++){
      const th=theta[j];
      const L=moving&&th>seam?B:front;
      let u=.5+(th+rot)/TAU;u-=Math.floor(u);
      const col=Math.min(L.w-1,(u*L.w)|0);
      const k=(L.rows[j]+col)*4,i=idx[j],data=L.data;
      let f=diffuse[j];
      if(seamOn){const dd=Math.abs(th-seam);if(dd<SW)f*=th>seam?1-.28*(1-dd/SW):1-.5*(1-dd/SW)}   // canto del papel
      const sp=spec[j]*110,c=cover[j];            // brillo del barniz, contenido: más deslumbra
      const r=data[k]*f+sp,g=data[k+1]*f+sp,blue=data[k+2]*f+sp;
      // Sólo el borde semitransparente necesita mezclar con la foto de base.
      if(c===1){d[i]=r;d[i+1]=g;d[i+2]=blue}
      else{
        d[i]=b[i]+(r-b[i])*c;
        d[i+1]=b[i+1]+(g-b[i+1])*c;
        d[i+2]=b[i+2]+(blue-b[i+2])*c;
      }
    }
    ctx.putImageData(out,0,0);
  }

  /* ------------------------------------------------------------------ build */
  async function build(){
    sweep();
    const items=settings.items,n=items.length;
    const [objImg,...labelImgs]=await Promise.all([resolve(settings.object.image).then(loadImage),
      ...items.map(it=>resolve(it.label).then(loadImage))]);
    if(!settingsNow().enabled)return;                       // se apagó mientras cargaba

    section=el('section','ss-section');section.id='surface-swap';
    section.setAttribute('aria-label',settings.title||'Producto');
    section.style.setProperty('--ss-count',String(n));
    const sticky=el('div','ss-sticky');
    const head=el('header','ss-head');
    if(settings.eyebrow)head.append(el('p','ss-eyebrow',settings.eyebrow));
    if(settings.title)head.append(el('h2','ss-title display',settings.title));
    const stage=el('div','ss-stage');
    const canvas=el('canvas','ss-canvas');canvas.width=settings.object.geometry.width;canvas.height=settings.object.geometry.height;
    canvas.setAttribute('role','img');
    stage.append(canvas);
    const info=el('div','ss-info');info.setAttribute('aria-live','polite');
    const counter=el('p','ss-counter'),name=el('h3','ss-name display'),note=el('p','ss-note');
    info.append(counter,name,note);
    const nav=el('nav','ss-nav');nav.setAttribute('aria-label','Cambiar de producto');
    const prev=el('button','ss-prev','‹'),next=el('button','ss-next','›');
    prev.type=next.type='button';prev.setAttribute('aria-label','Producto anterior');next.setAttribute('aria-label','Producto siguiente');
    prev.addEventListener('click',()=>goTo(Math.max(0,lastActive-1)));next.addEventListener('click',()=>goTo(Math.min(n-1,lastActive+1)));
    nav.append(prev,next);
    sticky.append(head,stage,info,nav);
    section.append(sticky);
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    ctx=canvas.getContext('2d');
    prepare(objImg,labelImgs);
    refs={sticky,canvas,counter,name,note,prev,next,head};
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting))schedule()},{rootMargin:'100px 0px'});
    io.observe(section);
    mounted=true;lastP=-1;lastActive=-1;
    render(progress());
    document.documentElement.dataset.surfaceSwap='ready';
  }

  function unmount(){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();io=null;
    section?.remove();section=null;mounted=false;refs={};signature='';lut=null;labels=[];base=out=ctx=null;sweep();
    document.documentElement.dataset.surfaceSwap='off';
  }

  /* ------------------------------------------------------------------ render */
  const progress=()=>{
    if(!section)return 0;
    const r=section.getBoundingClientRect(),total=r.height-innerHeight;
    return total>0?M().clamp(-r.top/total):0;
  };
  function effective(p){
    if(!reduced.matches)return p;
    const n=settings.items.length;if(n<2)return 0;
    return M().restAt(Math.round(p*(n-1)),n);
  }
  let last=null;
  function render(raw){
    if(!mounted)return;
    const items=settings.items,n=items.length,s=M().stateAt(effective(raw),n,settings.motion);
    const t0=performance.now();paint(s);paintMs=performance.now()-t0;
    const A=items[s.from],B=items[s.to];
    section.style.backgroundColor=mixHex(A.bg,B.bg,s.mix);
    section.style.color=s.mix<.5?A.ink:B.ink;
    section.dataset.progress=raw.toFixed(4);section.dataset.active=items[s.active].id;
    if(s.active!==lastActive){
      const it=items[s.active];
      refs.counter.textContent=`${String(s.active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`;
      refs.name.textContent=it.name;refs.note.textContent=it.note;
      refs.canvas.setAttribute('aria-label',it.name);
      refs.prev.disabled=s.active===0;refs.next.disabled=s.active===n-1;
      lastActive=s.active;
    }
    last=s;lastP=raw;
  }
  function frame(){raf=0;if(!mounted)return;const p=progress();if(p!==lastP)render(p)}
  function schedule(){if(!raf&&mounted)raf=requestAnimationFrame(frame)}

  function scrollYFor(p){
    if(!section)return 0;
    const r=section.getBoundingClientRect();
    return scrollY+r.top+M().clamp(p)*(r.height-innerHeight);
  }
  function goTo(i){if(section)scrollTo({top:scrollYFor(M().restAt(i,settings.items.length)),behavior:reduced.matches?'instant':'smooth'})}

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      settings=settingsNow();
      if(!M().ready(settings)){if(mounted||document.querySelector('#surface-swap'))unmount();return}
      const sig=JSON.stringify([settings,brandSlug()]);
      if(mounted&&sig===signature){schedule();return}
      signature=sig;
      await build();
    }).catch(err=>{console.error('[surface-swap]',err);signature=''});
    return chain;
  }

  addEventListener('scroll',schedule,{passive:true});
  reduced.addEventListener?.('change',()=>{lastP=-1;schedule()});
  document.addEventListener('restaurant:config-applied',refresh);

  window.RestaurantSurfaceSwap=Object.freeze({
    refresh,goTo,scrollYFor,
    stateAt:p=>M().stateAt(p,settings?.items.length||0,settings?.motion),
    state(){
      if(!mounted)return {mounted:false};
      const p=progress(),s=last;
      return {mounted:true,progress:p,effective:effective(p),reduced:reduced.matches,count:settings.items.length,
        active:section.dataset.active,k:s.k,t:s.t,rot:s.rot,seam:s.seam,mix:s.mix,
        name:refs.name.textContent,counter:refs.counter.textContent,bg:section.style.backgroundColor,
        canvas:(()=>{const r=refs.canvas.getBoundingClientRect();return {left:r.left,top:r.top,w:r.width,h:r.height}})(),
        geometry:settings.object.geometry,bandPixels:lut?.n||0,paintMs};
    },
    /* píxeles del lienzo (coordenadas del render) — para el gate */
    pixels:pts=>pts.map(([x,y])=>{const i=((y|0)*out.width+(x|0))*4;return [out.data[i],out.data[i+1],out.data[i+2],out.data[i+3]]}),
    mediaNamespace:()=>`project/surface-swap/${brandSlug()}`
  });
  refresh();
})();
