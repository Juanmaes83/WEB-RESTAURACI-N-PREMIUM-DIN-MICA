/* CLASS 05 — MOTION DIRECTION PREMIUM
   Configurable text/media presets, preview replay, hover, cursor and responsive motion.
   Does not own restaurant content or persistence. */
(() => {
  'use strict';
  const root=document.documentElement;
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=()=>innerWidth<768;
  let triggers=[];

  const sectionMap={
    hero:{target:'.hero',text:['.hero-copy .kicker','.split-reveal span','.split-reveal em','.hero-side','.hero-stamp','.scroll-hint'],media:'[data-media-host="hero"]'},
    philosophy:{target:'#story',text:['#philosophy-index','#philosophy-title','.intro-grid p']},
    origin:{target:'#experience',text:['#origin-index','#origin-title','#origin-body','#origin-caption'],media:'[data-media-host="origin"]'},
    atmosphere:{target:'.experience-section',text:['#atmosphere-index','#atmosphere-title','#atmosphere-caption','#atmosphere-body','#atmosphere-cta'],media:'[data-media-host="atmosphere"]'},
    chef:{target:'.chef-section',text:['#chef-index','#chef-title','#chef-quote','#chef-badges > *'],media:'[data-media-host="chef"]'},
    visit:{target:'#visit',text:['#visit-kicker','#visit-title','#visit-cta','.visit-grid > div']}
  };

  function textPreset(key){return root.dataset[`text${key[0].toUpperCase()+key.slice(1)}`]||({hero:'cinematic',philosophy:'line',origin:'soft',atmosphere:'editorial',chef:'mask',visit:'rise'}[key]||'soft')}
  /* Class 44 · «depth» (Profundidad por capas) lo pinta class44-home-depth.js encima de la foto base. Aquí cuenta
     como el movimiento por defecto de la sección: con capas, la foto base queda oculta y no se ve; con una foto
     propia (sin capas), la sección conserva su movimiento en vez de quedarse quieta. */
  const MEDIA_DEFAULT={hero:'cinematic',origin:'parallax',atmosphere:'slowZoom',chef:'parallax'};
  function mediaPreset(key){const v=root.dataset[`media${key[0].toUpperCase()+key.slice(1)}`];return (v&&v!=='depth'?v:MEDIA_DEFAULT[key])||'still'}
  function qsa(selectors){return selectors.flatMap(sel=>$$(sel)).filter((el,i,a)=>a.indexOf(el)===i)}
  function clearTargets(key){const def=sectionMap[key];if(!def)return;const els=qsa(def.text);if(def.media)els.push(...$$(def.media));if(window.gsap)gsap.killTweensOf(els)}

  /* Variante 5.5 · «Palabra a palabra»: el titular de la sección se parte en palabras y cada una sube
     desde debajo de su línea, una detrás de otra (referencia: prompt OBLT). El texto completo queda en
     aria-label y el resto de la sección entra con un Soft Rise corto. Con otro estilo, o con movimiento
     reducido, el titular vuelve a ser texto normal. */
  const WORD_TITLES={philosophy:'#philosophy-title',origin:'#origin-title',atmosphere:'#atmosphere-title',chef:'#chef-title',visit:'#visit-title'};
  function wordStyles(){if(document.getElementById('motion-words-styles'))return;const s=document.createElement('style');s.id='motion-words-styles';s.textContent='.word-rise{display:inline-block;overflow:hidden;vertical-align:bottom;padding:.18em .06em .34em;margin:-.18em -.06em -.34em}.word-rise-inner{display:inline-block;will-change:transform}';document.head.appendChild(s)}
  function splitWords(el){
    const text=el.textContent;
    if(el.dataset.wordsSplit===text&&el.querySelector('.word-rise-inner'))return [...el.querySelectorAll('.word-rise-inner')];
    wordStyles();el.dataset.wordsSplit=text;el.setAttribute('aria-label',text);el.textContent='';
    text.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){el.appendChild(document.createTextNode(part));return}const w=document.createElement('span');w.className='word-rise';w.setAttribute('aria-hidden','true');const i=document.createElement('span');i.className='word-rise-inner';i.textContent=part;w.appendChild(i);el.appendChild(w)});
    return [...el.querySelectorAll('.word-rise-inner')];
  }
  function unsplitWords(el){if(!el||el.dataset.wordsSplit===undefined)return;const text=el.querySelector('.word-rise-inner')?el.dataset.wordsSplit:el.textContent;delete el.dataset.wordsSplit;el.removeAttribute('aria-label');el.textContent=text}
  function animateWords(key,els,short,dur,stagger){
    const title=$(WORD_TITLES[key]);if(!title)return false;
    const words=splitWords(title),rest=els.filter(e=>e!==title);
    gsap.killTweensOf(words);gsap.set(title,{opacity:1,x:0,y:0,scale:1,clipPath:'none'});
    gsap.fromTo(words,{yPercent:140,rotate:short?0:3,opacity:0},{yPercent:0,rotate:0,opacity:1,duration:short?.66:1,stagger:short?.05:.085,ease:'power4.out',overwrite:true});
    if(rest.length)gsap.fromTo(rest,{opacity:0,y:short?14:26},{opacity:1,x:0,y:0,duration:dur,stagger,delay:short?.12:.22,ease:'power3.out',overwrite:true});
    return true;
  }

  /* Variante 5.9 · «Rayos de luz»: detrás del titular se abre un abanico de rayos dorados, como una pieza
     que se abre y deja salir la luz (referencia: vídeo VINTERLYS); el titular aparece desde un leve
     desenfoque y los rayos se apagan girando. Los rayos son un <span> vacío y decorativo dentro del
     titular: el texto no cambia. Con otro estilo, o con movimiento reducido, se quitan. */
  function raysStyles(){if(document.getElementById('motion-rays-styles'))return;const s=document.createElement('style');s.id='motion-rays-styles';s.textContent='.has-rays{position:relative;isolation:isolate}.rays-burst{position:absolute;left:50%;top:50%;width:max(160%,520px);aspect-ratio:1;translate:-50% -50%;z-index:-1;pointer-events:none;opacity:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,206,120,0) 0deg 7deg,rgba(255,206,120,.5) 8deg 10deg,rgba(255,206,120,0) 11deg 19deg);-webkit-mask:radial-gradient(closest-side,#000 18%,transparent 74%);mask:radial-gradient(closest-side,#000 18%,transparent 74%);mix-blend-mode:screen}.rays-burst::after{content:"";position:absolute;inset:30%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,170,.75),transparent)}';document.head.appendChild(s)}
  function removeRays(el){if(!el)return;el.querySelector(':scope > .rays-burst')?.remove();el.classList.remove('has-rays')}
  function animateRays(key,els,short,dur,stagger){
    const title=$(WORD_TITLES[key]);if(!title)return false;
    raysStyles();title.classList.add('has-rays');
    let burst=title.querySelector(':scope > .rays-burst');
    if(!burst){burst=document.createElement('span');burst.className='rays-burst';burst.setAttribute('aria-hidden','true');title.prepend(burst)}
    const rest=els.filter(e=>e!==title);
    gsap.killTweensOf([burst,title]);
    gsap.timeline()
      .fromTo(burst,{opacity:0,scale:.18,rotate:-24},{opacity:1,scale:1.08,rotate:0,duration:short?.5:.7,ease:'power3.out'},0)
      .fromTo(title,{opacity:0,scale:.9,filter:'blur(10px) brightness(1.7)'},{opacity:1,scale:1,filter:'blur(0px) brightness(1)',duration:short?.7:1,ease:'power3.out',clearProps:'filter'},.08)
      .to(burst,{opacity:0,rotate:28,scale:1.22,duration:short?1.1:1.6,ease:'power2.inOut'},short?.5:.7);
    if(rest.length)gsap.fromTo(rest,{opacity:0,y:short?14:26},{opacity:1,x:0,y:0,duration:dur,stagger,delay:short?.3:.45,ease:'power3.out',overwrite:true});
    return true;
  }

  function animateText(key){
    if(!window.gsap)return;
    const def=sectionMap[key],els=qsa(def?.text||[]);if(!els.length)return;
    gsap.killTweensOf(els);
    const titleEl=WORD_TITLES[key]&&$(WORD_TITLES[key]);
    if(titleEl&&(reduced.matches||textPreset(key)!=='words'))unsplitWords(titleEl);
    if(titleEl&&(reduced.matches||textPreset(key)!=='rays'))removeRays(titleEl);
    if(reduced.matches){gsap.set(els,{clearProps:'all',opacity:1});return}
    const preset=textPreset(key),short=mobile(),dur=short ? .58 : .88,stagger=short ? .035 : .065;
    if(preset==='words'&&animateWords(key,els,short,dur,stagger))return;
    if(preset==='rays'&&animateRays(key,els,short,dur,stagger))return;
    let from={opacity:0,y:short?18:34};
    if(preset==='reduced')from={opacity:0};
    /* la máscara termina por fuera de la letra: con líneas tan juntas, si acaba en el borde corta la g y la p */
    else if(preset==='mask')from={opacity:0,y:short?16:28,clipPath:'inset(-20% -6% 100% -6%)'};
    else if(preset==='editorial')from={opacity:0,x:short?12:28,y:8};
    else if(preset==='line')from={opacity:0,y:short?22:46,clipPath:'inset(-20% -6% 100% -6%)'};
    else if(preset==='cinematic')from={opacity:0,y:short?20:38,scale:.985,clipPath:'inset(-20% -6% 24% -6%)'};
    else if(preset==='rise')from={opacity:0,y:short?24:52};
    gsap.fromTo(els,from,{opacity:1,x:0,y:0,scale:1,clipPath:'inset(-20% -6% -40% -6%)',duration:preset==='reduced' ? .35 : dur,stagger,ease:preset==='cinematic'?'power4.out':'power3.out',overwrite:true});
  }

  function animateMedia(key){
    if(!window.gsap)return;
    const def=sectionMap[key],host=$(def?.media);if(!host)return;
    const media=$('.section-media-element',host)||host;
    gsap.killTweensOf(media);
    if(reduced.matches){gsap.set(media,{clearProps:'transform,filter,clipPath,opacity'});return}
    const preset=mediaPreset(key),short=mobile();
    if(preset==='still'){gsap.set(media,{clearProps:'transform,filter,clipPath,opacity'});return}
    if(preset==='mask'){gsap.fromTo(media,{clipPath:'inset(0 0 100% 0)',scale:1.035},{clipPath:'inset(0 0 0% 0)',scale:1,duration:short ? .7 : 1.05,ease:'power4.out',overwrite:true});return}
    if(preset==='cinematic'){gsap.fromTo(media,{scale:short?1.035:1.075,filter:'brightness(.68)'},{scale:1,filter:'brightness(.88)',duration:short ? .9 : 1.5,ease:'power3.out',overwrite:true});return}
    if(preset==='slowZoom'){gsap.fromTo(media,{scale:1},{scale:short?1.025:1.06,duration:short?5:8,ease:'sine.inOut',yoyo:true,repeat:-1,overwrite:true});return}
    if(preset==='parallax'){
      const trigger=host.closest('.parallax-card,.produce-media,.chef-image')||host;
      const tween=gsap.fromTo(media,{yPercent:short?-2:-5,scale:short?1.02:1.05},{yPercent:short?2:6,scale:1.01,ease:'none',scrollTrigger:{trigger,start:'top bottom',end:'bottom top',scrub:true}});
      triggers.push(tween.scrollTrigger);
    }
  }

  function play(key,{scroll=false}={}){
    const def=sectionMap[key];if(!def)return;
    clearTargets(key);
    if(scroll)$(def.target)?.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'center'});
    setTimeout(()=>{animateText(key);animateMedia(key)},scroll?420:0);
  }

  function setupScrollReveals(){
    triggers.forEach(t=>t?.kill?.());triggers=[];
    if(!window.gsap||!window.ScrollTrigger)return;
    if(reduced.matches){Object.keys(sectionMap).forEach(key=>{animateText(key);animateMedia(key)});return}
    Object.entries(sectionMap).forEach(([key,def])=>{
      if(key==='hero')return;
      const target=$(def.target);if(!target)return;
      const st=ScrollTrigger.create({trigger:target,start:'top 82%',once:true,onEnter:()=>{animateText(key);animateMedia(key)}});triggers.push(st);
    });
    const progress=ScrollTrigger.create({start:0,end:'max',onUpdate:self=>gsap.set('.page-progress',{width:`${self.progress*100}%`})});triggers.push(progress);
  }

  function setupHero(){if(reduced.matches){animateText('hero');animateMedia('hero');return}setTimeout(()=>{animateText('hero');animateMedia('hero')},120)}

  function setupPreviewButtons(){
    document.addEventListener('click',e=>{
      const btn=e.target.closest('[data-motion-preview]');if(!btn)return;
      const target=btn.dataset.motionPreview;
      const key=Object.entries(sectionMap).find(([,d])=>d.target===target)?.[0]||(target==='#signature'?'orbital':null);
      window.RestaurantStudioShell?.close?.();
      if(key==='orbital'){
        setTimeout(()=>{$('#signature')?.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'center'});setTimeout(()=>$('#next-dish')?.click(),420)},100);return;
      }
      if(key)setTimeout(()=>play(key,{scroll:true}),100);
    });
  }

  function setupHover(){
    if(!window.gsap||!matchMedia('(pointer:fine)').matches||reduced.matches)return;
    $$('.produce-media,.wide-image,.chef-image').forEach(card=>{
      if(card.dataset.motionHoverBound)return;card.dataset.motionHoverBound='1';
      card.addEventListener('mouseenter',()=>{const media=$('.section-media-element',card)||$('.media-host-fill',card);if(media)gsap.to(media,{scale:1.045,duration:.65,ease:'power3.out',overwrite:'auto'})});
      card.addEventListener('mouseleave',()=>{const media=$('.section-media-element',card)||$('.media-host-fill',card);if(media)gsap.to(media,{scale:1.01,duration:.85,ease:'power3.out',overwrite:'auto'})});
    });
    $$('.circle-btn,.text-link,.text-button,.reserve-open,.explore').forEach(btn=>{
      if(btn.dataset.motionHoverBound)return;btn.dataset.motionHoverBound='1';
      btn.addEventListener('mouseenter',()=>gsap.to(btn,{y:-2,scale:1.025,duration:.22,ease:'power2.out'}));
      btn.addEventListener('mouseleave',()=>gsap.to(btn,{y:0,scale:1,duration:.32,ease:'power3.out'}));
    });
  }

  function setupCursorContext(){
    if(!matchMedia('(pointer:fine)').matches)return;
    const label=$('.cursor span');if(!label)return;
    document.addEventListener('mouseover',e=>{
      const rules=[['.detail-close,.modal-close','CLOSE'],['.studio-open,.studio','EDIT'],['.reserve-open,#visit-cta','RESERVE'],['.orbit-dish,.explore','EXPLORE'],['.orbit-shell','DRAG'],['.produce-media,.wide-image,.chef-image','VIEW']];
      for(const [sel,text] of rules){if(e.target.closest(sel)){label.textContent=text;break}}
    },true);
  }

  function applyMotion(){
    root.dataset.motionReduced=reduced.matches?'true':'false';
    setupScrollReveals();setupHover();
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }
  window.addEventListener('restaurant:motion-change',()=>setTimeout(applyMotion,20));
  reduced.addEventListener?.('change',applyMotion);
  setupPreviewButtons();setupCursorContext();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{setupHero();setTimeout(applyMotion,350)});else{setupHero();setTimeout(applyMotion,350)}
  window.RestaurantMotionDirector={play,applyMotion};
})();