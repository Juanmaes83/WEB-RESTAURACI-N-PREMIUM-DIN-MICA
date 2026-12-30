/* Dos restaurantes INVENTADOS y muy distintos. ?m=brasa (por defecto) o ?m=salina · &lang=en */
import {mount} from '../index.mjs';
const q=new URLSearchParams(location.search);
export const MARCAS={
  brasa:{name:'La Brasa de Tomás',accent:'#d1431f',ink:'#1a0f0a',paper:'#f3e6d3',fontDisplay:'Bebas Neue'},
  salina:{name:'Salina',accent:'#1f5f6b',ink:'#0d2027',paper:'#f4f1e8',fontDisplay:'Playfair Display',tone:'claro',logo:new URL('./logo-ensayo.svg',import.meta.url).href}
};
window.avisos=[];
window.montar=(o={})=>window.cerrar=mount(document.querySelector('#lab'),{lang:q.get('lang')||'es',marca:MARCAS[q.get('m')]||MARCAS.brasa,fecha:'2026-12-30T21:00:00+01:00',zona:'Europe/Madrid',enlace:'https://restaurante.example/',
  actions:[{id:'carta',es:'Ver la carta',en:'See the menu'}],onAction:async a=>{window.avisos.push(a);if(window.fallo)throw Error('ensayo')},...o});
if(!q.has('quieto'))window.montar();
