export function solve(puzzle,selected){
 const {clues,choices,answer}=puzzle;
 if(clues?.length!==3||!Array.isArray(choices)||choices.length<2||
   ![...clues,...choices].every(c=>c?.es&&c.en)||!answer||
   new Set(choices.map(c=>c.id)).size!==choices.length||!choices.some(c=>c.id===answer))
   throw Error('Caso incompleto');
 return selected==null?'open':selected===answer?'solved':'retry';
}
