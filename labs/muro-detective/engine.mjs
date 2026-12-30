export function solve(puzzle,selected){
 const {clues,choices,answer}=puzzle;
 if(puzzle.confirmado!==true||clues?.length!==3||!Array.isArray(choices)||choices.length<3||
   ![...clues,...choices].every(c=>c?.es&&c.en)||!answer||
   new Set(choices.map(c=>c.id)).size!==choices.length||!choices.some(c=>c.id===answer))
   throw Error('Caso incompleto');
 return selected==null?'open':selected===answer?'solved':'retry';
}
const entries=[
 ['ajo','Ajo','Garlic',['Crezco bajo tierra.','I grow underground.'],['Tengo dientes.','I have cloves.'],['Con aceite hago alioli.','With oil I make aioli.']],
 ['limon','Limón','Lemon',['Crezco en un árbol.','I grow on a tree.'],['Mi piel amarilla se ralla.','My yellow peel can be grated.'],['Mi zumo es ácido.','My juice is sour.']],
 ['azafran','Azafrán','Saffron',['Nací en una flor violeta.','I come from a purple flower.'],['Me venden en hebras rojas.','I come in red threads.'],['Tiño el arroz de oro.','I turn rice gold.']],
 ['tomate','Tomate','Tomato',['Tengo semillas pequeñas.','I have small seeds.'],['Maduro en una mata.','I ripen on a vine.'],['Doy color rojo al gazpacho.','I make gazpacho red.']],
 ['aceite','Aceite de oliva','Olive oil',['Vengo de un árbol mediterráneo.','I come from a Mediterranean tree.'],['Floto en el agua.','I float on water.'],['Me extraen de aceitunas.','I am pressed from olives.']],
 ['chocolate','Chocolate','Chocolate',['Empiezo en una vaina.','I start in a pod.'],['Me fundo al calor.','I melt in the heat.'],['Mi origen es el cacao.','I come from cocoa.']]
];
export function createCase({caso,dishId,confirmado,title}){
 const entry=entries.find(x=>x[0]===caso);
 if(!entry)throw Error('Caso desconocido');
 return {dishId,confirmado,title,answer:caso,choices:entries.map(([id,es,en])=>({id,es,en})),
   clues:entry.slice(3).map(([es,en])=>({es,en}))};
}
export function shuffle(choices){
 const deck=[...choices];
 for(let i=deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [deck[i],deck[j]]=[deck[j],deck[i]];
 }
 return deck;
}
