  /* ---------- frases que se forman al momento: [expresión, (trozos, traduce) => [español, inglés]] ---------- */
  const DIAS={Lunes:'Monday',Martes:'Tuesday','Miércoles':'Wednesday',Jueves:'Thursday',Viernes:'Friday','Sábado':'Saturday',Domingo:'Sunday'};
  const HUECO={hero:['portada','cover'],origin:['origen','origin'],atmosphere:['ambiente','atmosphere'],chef:['chef','chef'],logo:['logo','logo']};
  const hueco=k=>HUECO[k]||(/^dish-?0*(\d+)$/.test(k)?[`plato ${RegExp.$1}`,`dish ${RegExp.$1}`]:[k,k]),lista=(s,i)=>s.split(/,\s*/).map(k=>hueco(k)[i]).join(', ');
  const PIEZA={citrus:['cítrico','citrus'],fish:['pescado','fish'],leaf:['hoja','leaf']},mayus=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const FALTA={'missing-social-image':['no hay foto para compartir','no photo for sharing'],'thin-content':['tiene muy poco texto','it has very little text'],'duplicate-title':['el título está repetido','the title is repeated'],brand:['sí','yes'],alt:['falta decir qué se ve en la foto','say what the photo shows'],location:['dónde estáis','where you are']};
  const falta=(s,i)=>s.split(/,\s*/).map(k=>(FALTA[k]||[k,k])[i]).join(', ');
  const reglas=[
    /* ficheros: al restaurante no le dicen nada */
    [/^presets\/\S+\.json$/,()=>['','']],
    [/^(\d+) imágenes de la biblioteca$/,m=>[`${m[1]} fotos de la biblioteca`,`${m[1]} photos from the library`]],
    [/^[\w-]+(?:\/[\w.-]+)+\.(?:webp|png|jpe?g|avif|svg)$/,()=>['foto puesta','photo added']],
    [/^[\w-]+(?:\/[\w.-]+)+\.(?:mp4|webm)$/,()=>['vídeo puesto','video added']],
    [/^(hero|origin|atmosphere|chef|logo|dish-?\d+) · (?:.+\.\w{3,4}|[\w:/-]+)$/,m=>[mayus(hueco(m[1])[0]),mayus(hueco(m[1])[1])]],
    [/^AUTO · .*$/,m=>/no se inventa|vacío|Sin entidad/.test(m[0])?['Vacío: aún no hay datos para escribirlo.','Blank: there is not enough information to write it yet.']:['Se escribe solo, con los datos de tu restaurante.','Written for you, from your restaurant’s details.']],
    [/^CUSTOM · .*$/,()=>['Lo has escrito tú.','You wrote this.']],
    [/^(citrus|fish|leaf)-([a-z])$/,m=>[`${mayus(PIEZA[m[1]][0])} ${m[2].toUpperCase()}`,`${mayus(PIEZA[m[1]][1])} ${m[2].toUpperCase()}`]],
    [/^motor-m\d+-cartas · (\d+)$/,m=>[`Cartas · ${m[1]}`,`Menus · ${m[1]}`]],
    [/^motor-([\w-]+) · (\d+)$/,m=>{const x=m[1].replaceAll('-',' ');return [`${mayus(x)} · ${m[2]}`,`${mayus(x)} · ${m[2]}`]}],
    [/^class\d+$/,()=>['Movimiento de la carta','Menu motion']],
    [/^(.+) \(no está en la carta\)$/,m=>{const x=mayus(m[1].replaceAll('-',' '));return [`${x} (no está en tu carta)`,`${x} (not on your menu)`]}],
    [/^carta: (.+)$/,m=>{const x=m[1].replaceAll('-',' ');return [`en la carta: ${x}`,`on the menu: ${x}`]}],
    [/^Contacta con nuestro equipo técnico: (.+)$/,(m,t)=>[`Escríbenos: ${t(m[1])[0]}`,`Write to us: ${t(m[1])[1]}`]],
    [/^(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo), (primer|segundo) turno, (abre|cierra)$/,m=>['',`${DIAS[m[1]]}, ${m[2]==='primer'?'first':'second'} shift, ${m[3]==='abre'?'opens':'closes'}`]],
    /* turnos: las tareas y los puestos son del restaurante; las de ejemplo se traducen */
    [/^(Cierre|Apertura) (?:del?|de) (.+?) incomplet[oa]: «(.+)» — (.+) \((.+)\)$/,(m,t)=>[`${m[1]} de ${m[2]} sin terminar: «${m[3]}» — ${m[4]} (${m[5]})`,`${m[1]==='Cierre'?'Closing':'Opening'} of ${t(m[2])[1]} not finished: “${t(m[3])[1]}” — ${t(m[4])[1]} (${t(m[5])[1]})`]],
    [/^(.+) — (.+) \((sin hacer|falta la evidencia)\)$/,(m,t)=>[`${m[1]} — ${m[2]} (${t(m[3])[0]})`,`${t(m[1])[1]} — ${t(m[2])[1]} (${t(m[3])[1]})`]],
    [/^· (.+) · pide evidencia$/,(m,t)=>[`· ${m[1]} · hay que apuntar qué se comprobó`,`· ${t(m[1])[1]} · note what was checked`]],
    [/^· (Jefe de cocina|Encargado de sala|Sala|Cocina|Barra)$/,(m,t)=>['',`· ${t(m[1])[1]}`]],
    [/^(ayer|hoy) \((.+)\)$/,m=>['',`${m[1]==='ayer'?'yesterday':'today'} (${m[2]})`]],
    /* Google */
    [/^Elegibilidad · (.+)$/,m=>[`¿Puede salir en Google? · ${falta(m[1],0)}`,`Can it appear on Google? · ${falta(m[1],1)}`]],
    [/^Contrato SEO · (.+)$/,m=>[`Le falta algo · ${falta(m[1],0)}`,`Something is missing · ${falta(m[1],1)}`]],
    [/^(\d+) avisos? · (.+)$/,m=>[`${m[1]} ${m[1]==='1'?'aviso':'avisos'} · ${falta(m[2],0)}`,`${m[1]} ${m[1]==='1'?'alert':'alerts'} · ${falta(m[2],1)}`]],
    [/^Assets: (.+)$/,m=>[`Fotos: ${lista(m[1],0)}`,`Photos: ${lista(m[1],1)}`]],
    [/^Gaps: (.+)$/,m=>[`Falta: ${falta(m[1],0)}`,`Missing: ${falta(m[1],1)}`]]
  ].map(([re,f])=>[re,(m,t)=>{const r=f(m,t);return r&&[r[0]||(r[1]?m[0]:''),r[1]]}]);

  /* ---------- casillas que no decían qué son: [cuál, nombre o función] ---------- */
  const titulo=(e,q,s)=>e.closest(q)?.querySelector(s)?.textContent;
  const nombres=[
    ['[data-rvs-zone-field$=":name"]',['Nombre de la zona','Area name']],['[data-rvs-zone-field$=":kind"]',['Tipo de zona','Type of area']],
    ['[data-rvs-feature-field$=":type"]',['Qué es','What it is']],
    ['[data-cps-option-dish],[data-cps-item-dish],[data-ana-dish]',['Plato','Dish']],
    ['[data-tt-fact$=":field"]',['Qué dato se enseña','Which detail is shown']],
    ['[data-mws-color]',e=>titulo(e,'.mws-field','span')],['[data-mts-color]',e=>titulo(e,'.mts-field','span')],
    ['[data-sc-include]',e=>{const n=titulo(e,'summary','strong,b,span')||'';return [`Enseñar en la lista: ${n}`,`Show in the list: ${n}`]}],
    ['[data-author-type]',['Quién firma','Who signs']],['#preview-mode',['Tamaño de pantalla','Screen size']]
  ];

  /* ---------- «Salir en Google»: qué fichas son para tu técnico ---------- */
  const tecnico={panel:'.seo-panel',es:(c,original)=>c.classList.contains('seo-release-d')||/^(Schema · Preview|Intelligence ·)/.test(original(c.querySelector('summary'))),
    titulo:['Para tu técnico','For your technician'],texto:['Conexiones y medidas para quien te lleve la web. Tú no necesitas tocar nada de aquí.','Connections and measurements for whoever runs your website. You do not need to touch anything here.']};
