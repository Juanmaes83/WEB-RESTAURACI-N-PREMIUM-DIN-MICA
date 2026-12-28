/* Un código EAN-13 dibujado en SVG para las pruebas. Los números son ficticios y no pertenecen a ningún producto conocido. */
const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const R=L.map(x=>[...x].map(b=>1-b).join('')),G=R.map(x=>[...x].reverse().join(''));
export function check(d12){const s=[...d12].reduce((a,c,i)=>a+ +c*(i%2?3:1),0);return d12+(10-s%10)%10}
export function ean13(code,{module=6,height=300}={}){
  const d=[...code].map(Number),bits='101'+d.slice(1,7).map((x,i)=>(P[d[0]][i]==='L'?L:G)[x]).join('')+'01010'+d.slice(7).map(x=>R[x]).join('')+'101',w=(bits.length+22)*module;
  const bars=[...bits].map((b,i)=>b==='1'?`<rect x="${(i+11)*module}" y="${module*4}" width="${module}" height="${height}"/>`:'').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height+module*8}" viewBox="0 0 ${w} ${height+module*8}"><rect width="100%" height="100%" fill="#fff"/>${bars}</svg>`;
}
