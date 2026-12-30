export function point(x,y,bounds){
 const ratio=(n,d)=>Math.min(1,Math.max(0,n/d));
 return [ratio(x-bounds.left,bounds.width),ratio(y-bounds.top,bounds.height)];
}
export function draft(){
 const strokes=[];
 return {strokes,undo(){strokes.pop()},clear(){strokes.length=0}};
}
