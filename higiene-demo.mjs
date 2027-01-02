/* F66 · datos FICTICIOS para el ensayo (higiene-ensayo.html). La base es de mentira y vive en esta página; las reglas son las de verdad.
   ?caso=cocina · vacia · largo · mal · error · apagado   ·   ?guarda=falla   ·   ?hoy=AAAA-MM-DD */
import {apunte,dias,esMes,junta,lista,mesDe,salida} from './commerce/higiene.mjs';
const PLAN={equipos:[['verduras','Cámara de verduras','frio',0,5,2],['pescados','Nevera de pescado','frio',0,3,2],['congela','Congelador','congelado',null,-18,1],['calient','Mesa caliente','caliente',65,null,1]].map(([id,nombre,clase,min,max,veces])=>({id,nombre,clase,min,max,veces})),
  limpiezas:[['suelos','Suelo y desagües','dia'],['planchas','Plancha y fuegos','dia'],['campanas','Campana y filtros','semana'],['interior','Cámaras por dentro','mes']].map(([id,nombre,cada])=>({id,nombre,cada}))};
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),rol=caso==='cocina'?'kitchen':'owner',hoy=/^\d{4}-\d\d-\d\d$/.test(q.get('hoy')||'')?q.get('hoy'):new Intl.DateTimeFormat('en-CA').format(new Date());let n=0,falla=q.get('guarda')==='falla'?1:0,corta=caso==='error'?1:0,revision=1;
  const menos=(d,k)=>new Date(Date.parse(d+'T00:00:00Z')-k*864e5).toISOString().slice(0,10),ini=menos(hoy,40);
  let plan=junta(null,caso==='vacia'?{equipos:[],limpiezas:[]}:PLAN,ini),L=[];
  const pon=(d,hh,mm,a,r,x={})=>L.push({id:`00000000-0000-4000-8000-${String(++n).padStart(12,'0')}`,dia:d,...a,rol:r,quien:r,at:`${d}T${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:00.000Z`,tachado:false,tachadoRol:null,...x});
  const T=(punto,valor,o={})=>apunte({tipo:'temp',punto,valor,...o},plan),C=punto=>apunte({tipo:'limpia',punto},plan);
  if(caso!=='vacia')for(let k=40;k>=0;k--){
    const d=menos(hoy,k),v=(a,b)=>Math.round((a+(k*7%b)/10)*10)/10;
    pon(d,8,5+k%9,T('verduras',v(2.6,9)),'kitchen');if(k===0){pon(d,8,20,T('congela',-19.5),'kitchen');pon(d,8,26,C('planchas'),'kitchen');if(caso==='mal')pon(d,9,2,T('pescados',7.4,{accion:'movida',nota:'Al abatidor, mientras viene el técnico.'}),'kitchen');continue}
    if(k===4)pon(d,8,12,T('pescados',6.8,{accion:'puerta',nota:'Medida otra vez a la media hora: 2,1.'}),'kitchen');pon(d,8,40,T('pescados',v(1.4,8)),'kitchen');if(k===6)pon(d,8,41,T('pescados',24,{accion:'puerta'}),'kitchen',{tachado:true,tachadoRol:'manager'});
    if(k!==9)pon(d,19,10+k%7,T('verduras',v(3,10)),'manager');pon(d,19,22,T('pescados',v(1.6,7)),'manager');pon(d,8,22,T('congela',-v(18.6,12)),'kitchen');if(k!==9)pon(d,13,2+k%5,T('calient',v(67,30)),'kitchen');
    pon(d,23,15,C('suelos'),'kitchen');pon(d,23,24,C('planchas'),'kitchen');if(k%7===3)pon(d,16,30,C('campanas'),'kitchen');if(k===12)pon(d,16,50,C('interior'),'manager');
  }
  L=L.filter(f=>!f.error);if(caso==='largo'){const g='Esternocleidomastoideamente la cámara de pescados y mariscos'.slice(0,40);plan.equipos[0].nombre=plan.limpiezas[0].nombre=g;for(const f of L)if(f.punto==='verduras')f.nombre=g;const u=L.findLast(f=>f.punto==='verduras');Object.assign(u,{valor:-59.9,accion:'aviso',nota:'Esternocleidomastoideamente roto, '.repeat(4).slice(0,120)})}
  const todo=mes=>{const m=esMes(mes,hoy)?mes:mesDe(hoy),o=[...L].sort((a,b)=>a.at<b.at?-1:1),ultimas={};for(const f of o)if(f.tipo==='limpia'&&!f.tachado)ultimas[f.punto]={dia:f.dia,at:f.at,rol:f.rol};
    return JSON.parse(JSON.stringify(salida({leido:{revision,plan,filas:o.filter(f=>f.dia>=m+'-01'&&f.dia<=`${m}-${dias(m)}`),hoy:o.filter(f=>f.dia===hoy),ultimas},hoy,mes:m,tz:'UTC',local:'Casa Ficticia',editar:rol==='owner',tacha:f=>rol==='owner'||f.quien===rol})))};
  const mal=(status,reason)=>({status,ok:false,reason});
  return async b=>{
    await new Promise(r=>setTimeout(r,20));if(corta-->0)throw new Error('red');if(caso==='apagado')return mal(503,'unavailable');
    if(b.action==='higiene')return todo(b.mes);if(falla-->0)throw new Error('red');
    if(b.action==='higiene-tacha'){Object.assign(L.find(f=>f.id===b.id)||{},{tachado:true,tachadoRol:rol});return todo(b.mes)}
    if(b.action==='higiene-lista'){const l=lista(b);if(!l)return mal(422,'input');plan=junta(plan,l,hoy);revision++;return todo(b.mes)}
    const a=apunte(b,plan);if(a.error)return a.error==='gone'?{...todo(b.mes),...mal(409,'gone')}:mal(422,a.error);
    pon(hoy,12,30+n%20,a,rol,{id:b.id});return todo(b.mes);
  };
}
