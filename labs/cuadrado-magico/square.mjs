import {carta,grupos,mostrar,marca,guard} from '../comun/conexion.mjs';
import {build,menuGrid} from './engine.mjs';
const labels={
 es:['El cuadrado','mágico','Prueba con un año de aniversario, una fecha o tu mesa.','Tu número','Escribe un entero del 34 al 9999, sin ceros iniciales.','Crear mi cuadrado','English','Todas suman','Fila','Columna','Diagonal','Otra suma','Otro número','Elige una línea para comprobarla.'],
 en:['The magic','square','Try an anniversary year, a date or your table number.','Your number','Enter a whole number from 34 to 9999, without leading zeros.','Create my square','Español','They all add up to','Row','Column','Diagonal','Next sum','New number','Choose a line to check its sum.']
};
export function mountSquare(host,options={}){
  let {lang='es',menu,modo}=options;
  if(!['es','en'].includes(lang))throw Error('Unknown language');
  const lists=modo==='menu'?grupos(options,4):null;
  if(lists)for(const g of lists)if(g.items.length!==4)throw Error(g[lang]+' · Se necesitan cuatro platos disponibles');
  const grid=lists?menuGrid(lists):null;
  const shell=document.createElement('div'),root=shell.attachShadow({mode:'open'});
  const app=document.createElement('section'),style=document.createElement('link');
  const font=new FontFace('EX04Display','url("'+new URL('../../assets/fuentes/dm-serif-display-400.woff2',import.meta.url)+'")');
  document.fonts.add(font);font.load().catch(()=>{});
  style.rel='stylesheet';style.href=new URL('./square.css',import.meta.url);
  app.hidden=true;style.onload=style.onerror=()=>{app.hidden=false};
  root.append(style,app);host.append(shell);
  let value='',data=null,index=0,bad=false;
  const find=s=>app.querySelector(s);
  function highlight(){
    const t=labels[lang],line=grid?grid.lines[index]:data.checks[index];
    app.querySelectorAll('td').forEach((cell,i)=>{
      const active=grid?line.includes(i):line.values.includes(Number(cell.textContent));
      cell.classList.toggle('lit',active);
      cell.setAttribute('aria-label',cell.textContent+(active?(lang==='es'?', en la línea elegida':', selected line'):''));
    });
    app.querySelectorAll('[data-line]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    if(grid){
      const panel=find('.selection');
      panel.replaceChildren();
      mostrar(panel,'EX04',line.map(i=>({...grid.cells[i].dish,groupLabel:lists[grid.cells[i].group][lang]})),lang,options);
      return;
    }
    find('output').textContent=line.values.join(' + ')+' = '+data.target;
    find('.which').textContent=t[8+Math.floor(index/4)]+' '+(line.index+1)+' · '+(index+1)+'/10';
  }
  function draw(focus){
    const t=labels[lang];
    app.lang=lang;
    app.innerHTML='<header><span class="brand"></span><nav><button data-key="lang">'+t[6]+'</button></nav></header><main></main>';
    marca(app,options.brand);
    const main=find('main');
    if(grid){
      main.innerHTML='<h1 tabindex="-1"></h1><table class="foods"></table><div class="lines"></div><div class="selection" aria-live="polite"></div>';
      find('h1').textContent=lang==='es'?'Diez menús en un cuadrado':'Ten menus in a square';
      grid.cells.forEach(({dish},i)=>{
        const table=find('table');
        const row=i%4?table.rows[table.rows.length-1]:table.insertRow();
        const pick=document.createElement('button');
        pick.textContent=dish[lang];
        pick.title=dish[lang];
        pick.onclick=()=>{
          const through=grid.lines.flatMap((line,j)=>line.includes(i)?[j]:[]);
          index=through[(through.indexOf(index)+1)%through.length];
          highlight();
        };
        row.insertCell().append(pick);
      });
    }else if(!data){
      main.innerHTML='<div class="seal" aria-hidden="true">'+Array.from({length:16},(_,i)=>'<span>'+([0,5,10,15].includes(i)?'✦':'·')+'</span>').join('')+'</div>'+
        '<h1>'+t[0]+' <em>'+t[1]+'</em></h1><p>'+t[2]+'</p><form><label for="num">'+t[3]+'</label><input id="num" autocomplete="off" placeholder="34" inputmode="numeric" aria-describedby="hint"><small id="hint" role="alert">'+t[4]+'</small><button class="primary start" data-key="start">'+t[5]+'</button></form>';
      const input=find('input');
      input.value=value;
      input.setAttribute('aria-invalid',String(bad));
      input.oninput=()=>{value=input.value;bad=false;input.setAttribute('aria-invalid','false')};
      find('form').onsubmit=e=>{
        e.preventDefault();value=input.value;data=build(value);
        if(!data){bad=true;input.setAttribute('aria-invalid','true');input.focus();return}
        index=0;draw('h1');
      };
    }else{
      main.innerHTML='<h1 tabindex="-1">'+t[7]+' <em>'+data.target+'</em></h1><p>'+t[13]+'</p>'+
        '<table aria-label="'+t[0]+' '+t[1]+'"><tbody>'+data.square.map(row=>'<tr>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
        '<div aria-live="polite" aria-atomic="true"><div class="which"></div><output></output></div><div class="lines"></div>'+
        '<button class="primary start" data-key="next">'+t[11]+'</button><button class="text" data-key="again">'+t[12]+'</button>';
    }
    if(grid||data){
      for(let i=0;i<10;i++){
        const b=document.createElement('button');
        b.dataset.line=i;
        b.textContent=t[8+Math.floor(i/4)]+' '+(i%4+1);
        b.setAttribute('aria-label',b.textContent);
        const short=document.createElement('span');
        short.className='compact';
        short.textContent=b.textContent[0]+' '+(i%4+1);
        const full=document.createElement('span');
        full.textContent=b.textContent;
        b.replaceChildren(short,full);
        find('.lines').append(b);
      }
      highlight();
    }
    if(focus)find(focus).focus();
  }
  app.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.key==='lang'){lang=lang==='es'?'en':'es';draw('[data-key=lang]')}
    else if(b.dataset.key==='again'){value='';data=null;draw('input')}
    else if(b.dataset.key==='next'||b.dataset.line!=null){
      index=b.dataset.line!=null?Number(b.dataset.line):(index+1)%10;
      highlight();
    }
  };
  draw();
  return ()=>{app.onclick=null;shell.remove();document.fonts.delete(font)};
}
