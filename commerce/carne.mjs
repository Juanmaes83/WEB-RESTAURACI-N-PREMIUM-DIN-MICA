/* F2 · El carné vivo (28/12/2026). Qué enseña el carné, a partir del libro de puntos (FS15). Puro, sin red.
   El servidor ya caduca los puntos al mirarlos; aquí se vuelve a mirar la fecha porque la página puede quedarse abierta. */
export const STUDS=10;
export function cardState(club,now=Date.now()){
  const block=Math.max(1,club?.redeem?.points|0),worth=Math.max(0,club?.redeem?.valueMinor|0),moves=Array.isArray(club?.moves)?club.moves:[],server=Math.max(0,Math.floor(Number(club?.balance)||0));
  /* lo gastado consume primero las altas más antiguas, como en el servidor (server/rewards.mjs) */
  let spent=-moves.filter(m=>m.kind!=='earn').reduce((s,m)=>s+(m.points|0),0),live=0;const ends=new Map();
  for(const e of moves.filter(m=>m.kind==='earn').sort((a,b)=>String(a.at).localeCompare(String(b.at)))){
    const use=Math.min(Math.max(0,spent),e.points|0),left=(e.points|0)-use,at=e.expiresAt?Date.parse(e.expiresAt):NaN;spent-=use;
    if(left<=0||at<=now)continue;live+=left;if(at>now)ends.set(at,(ends.get(at)||0)+left);
  }
  const points=moves.some(m=>m.kind==='earn')?Math.min(server,live):server,rewards=Math.floor(points/block),first=[...ends.keys()].sort((a,b)=>a-b)[0];
  return {points,rewards,valueMinor:rewards*worth,toGo:block-points%block,block,worth,studs:Math.floor(points%block/block*STUDS),next:first&&points?{at:first,points:Math.min(points,ends.get(first))}:null};
}
