/* FS15 · Club y recompensas — MODELO de libro de puntos y ADAPTADOR EN MEMORIA (sin red).

   El club real depende de FS14 y de las fichas 48 (clientes) y 52 (club), además de FS11
   (ventas finalizadas). No se mezcla con bonos monetarios (43) ni activa captación (49, 51, 53).

   · Reglas versionadas por programa: céntimos elegibles por punto, redondeo, caducidad y límites.
   · Libro de movimientos: alta (earn), canje (redeem), caducidad (expire) y compensación por
     reembolso (reverse). Una entrada por evento de negocio y programa: repetirlo no suma.
   · El saldo SIEMPRE se calcula desde el libro (no hay un número suelto que se pueda desviar).
   · Dos canjes concurrentes no dejan saldo negativo (comprobar y escribir en la misma operación;
     en el servidor, transacción con bloqueo de la fila del cliente).
   · El panel del cliente y el del local leen el mismo libro. */

const text=v=>String(v??'').trim();
export function normalizeRules(r){
  const v=Number.isInteger(r?.version)&&r.version>0?r.version:1;
  return {program:text(r?.program)||'club',version:v,
    minorPerPoint:Math.max(1,Math.round(+r?.minorPerPoint||100)),
    rounding:['floor','round'].includes(r?.rounding)?r.rounding:'floor',
    expiryDays:Math.max(0,Math.round(+r?.expiryDays||0)),          /* 0 = no caducan */
    maxPerEvent:Math.max(0,Math.round(+r?.maxPerEvent||0)),        /* 0 = sin tope */
    excludeIds:new Set(r?.excludeIds||[])};
}
/* puntos de una venta: solo céntimos elegibles (sin excluidos, sin envío) */
export function pointsFor(rules,{lines=[]}){
  const eligible=lines.filter(l=>!rules.excludeIds.has(l.id)).reduce((s,l)=>s+(l.totalMinor|0),0);
  const raw=eligible/rules.minorPerPoint;
  let p=rules.rounding==='round'?Math.round(raw):Math.floor(raw);
  if(rules.maxPerEvent)p=Math.min(p,rules.maxPerEvent);
  return {points:Math.max(0,p),eligibleMinor:eligible};
}

export function memoryRewards({rules:list,now=()=>Date.now()}){
  const rules=new Map();for(const r of list){const n=normalizeRules(r);rules.set(`${n.program}@${n.version}`,n)}
  const latest=prog=>[...rules.values()].filter(r=>r.program===prog).sort((a,b)=>b.version-a.version)[0];
  const ledger=[],keys=new Set();
  const day=864e5;
  const put=e=>{const k=`${e.program}|${e.kind}|${e.event}`;if(keys.has(k))return false;keys.add(k);ledger.push({...e,at:new Date(now()).toISOString()});return true};

  /* saldo desde el libro (la caducidad se registra con expire(): hasta entonces el alta cuenta) */
  function balance(customer,program='club'){
    const rows=ledger.filter(e=>e.customer===customer&&e.program===program);
    let total=0;for(const e of rows)total+=e.points;
    return total;
  }
  return {
    /* venta finalizada (evento de FS11 «captured» y preparación no anulada) */
    earn(customer,{event,lines,program='club'}){
      const r=latest(program);if(!r)return {ok:false,reason:'program'};
      const {points,eligibleMinor}=pointsFor(r,{lines});
      const added=put({customer,program,rules:`${r.program}@${r.version}`,kind:'earn',event,points,eligibleMinor,
        expiresAt:r.expiryDays?new Date(now()+r.expiryDays*day).toISOString():null});
      return {ok:true,repeat:!added,points:added?points:0,balance:balance(customer,program)};
    },
    /* reembolso de una venta: compensa lo ganado por ella, una vez (aunque el saldo quede menor) */
    reverse(customer,{event,refundMinor,saleMinor,program='club'}){
      const e=ledger.find(x=>x.customer===customer&&x.program===program&&x.kind==='earn'&&x.event===event);
      if(!e)return {ok:false,reason:'no-earn'};
      const share=saleMinor?Math.min(1,refundMinor/saleMinor):1;
      const pts=-Math.min(e.points,Math.round(e.points*share));
      const added=put({customer,program,rules:e.rules,kind:'reverse',event:`${event}#${refundMinor}`,points:pts});
      return {ok:true,repeat:!added,points:added?pts:0,balance:balance(customer,program)};
    },
    /* canje: comprobar y escribir juntos; nunca saldo negativo */
    redeem(customer,{event,points,program='club'}){
      if(!Number.isInteger(points)||points<=0)return {ok:false,reason:'points'};
      if(keys.has(`${program}|redeem|${event}`))return {ok:true,repeat:true,balance:balance(customer,program)};
      if(balance(customer,program)<points)return {ok:false,reason:'balance',balance:balance(customer,program)};
      put({customer,program,kind:'redeem',event,points:-points});
      return {ok:true,balance:balance(customer,program)};
    },
    /* caducidad: por cada alta vencida, se quita lo que quede de ella (FIFO con los canjes) */
    expire(customer,program='club'){
      const rows=ledger.filter(e=>e.customer===customer&&e.program===program);
      let spent=-rows.filter(e=>e.kind==='redeem'||e.kind==='expire'||e.kind==='reverse').reduce((s,e)=>s+e.points,0);
      let removed=0;
      for(const e of rows.filter(x=>x.kind==='earn').sort((a,b)=>a.at.localeCompare(b.at))){
        const use=Math.min(spent,e.points);spent-=use;const left=e.points-use;
        if(left>0&&e.expiresAt&&Date.parse(e.expiresAt)<=now()){if(put({customer,program,kind:'expire',event:e.event,points:-left}))removed+=left}
      }
      return {removed,balance:balance(customer,program)};
    },
    balance,
    /* el panel del cliente y el del local leen lo mismo */
    customerView:(customer,program='club')=>({balance:balance(customer,program),moves:ledger.filter(e=>e.customer===customer&&e.program===program).map(e=>({kind:e.kind,points:e.points,at:e.at}))}),
    localView:(program='club')=>{const by=new Map();ledger.filter(e=>e.program===program).forEach(e=>by.set(e.customer,(by.get(e.customer)||0)+e.points));return Object.fromEntries(by)},
    ledger:()=>structuredClone(ledger)
  };
}
