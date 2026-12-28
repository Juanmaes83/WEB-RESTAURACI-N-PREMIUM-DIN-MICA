(function(root){
  const base='assets/biblioteca/taller-animaciones/';
  const clamp=x=>Math.max(0,Math.min(x,1));
  async function image(src){
    const im=new Image();im.crossOrigin='anonymous';im.src=src;await im.decode();return im;
  }
  async function create({dish,brand,frame='nogal',mural=false,en=false,accent}){
    const photo=await image(dish.src);
    const files=mural?['pared-ladrillo','pintor-hoja-0','pintor-hoja-1','vara','rodillo-funda','brocha-pelo']:['pared-cal','marco-'+frame];
    const [wall,art,second,stick,roller,brush]=await Promise.all(files.map(s=>image(base+s+'.webp')));
    const oil=root.TallerOleo.preparar(photo);
    function painter(x,t){
      const walking=t<1,working=t>=1.4&&t<6.4;
      const phase=t*Math.PI*2;
      const angle=Math.round(3*Math.sin(phase));
      const n=walking?28+Math.floor(t*8):t<1.4?36+Math.floor((t-1)*7.5):
        working?(t<3.6?14:0)+7*(Math.floor(t*3)%2)+angle+3:
        t<7?39+Math.floor((t-6.4)*6.66):Math.min(48,43+Math.floor((t-7)*5));
      const pos=n<28?n:n-28;
      const left=walking?-430+t*625:195-132*clamp((t-6.4)/.6);
      if(working){
        x.save();x.translate(left+410,t<3.6?476:532);x.rotate((angle-4)*Math.PI/15);
        x.drawImage(stick,-6,-270,12,320);
        x.drawImage(t<3.6?roller:brush,-46,-299,92,55);x.restore();
      }
      x.drawImage(n<28?art:second,pos%6*640,Math.floor(pos/6)*600,640,600,left,240,600,562.5);
    }
    function paint(x,t){
      x.save();x.setTransform(x.canvas.width/1080,0,0,x.canvas.height/1080,0,0);
      x.fillStyle='#efe5cf';x.fillRect(0,0,1080,1080);x.drawImage(wall,0,0,1080,1080);
      const left=mural?470:300;
      if(!mural)x.drawImage(art,156,-47,768,888);
      x.fillStyle='#f8efd9';
      x.fillRect(left,97,480,mural?600*clamp((t-1.4)/1.9):600);
      const p=clamp(mural?(t-3.3)/3.1:t/6);
      if(p>0||!oil.gpu)x.drawImage(oil.paint(p),left,97,480,600);
      if(mural)painter(x,t);
      x.fillStyle='#201c19';x.fillRect(0,806,1080,274);
      x.fillStyle=accent||'#c99d5c';x.fillRect(0,806,1080,6);
      const k=Math.min(214/photo.width,214/photo.height);
      x.drawImage(photo,145-photo.width*k/2,946-photo.height*k/2,photo.width*k,photo.height*k);
      x.fillStyle='#fff7e9';x.font='25px sans-serif';
      x.fillText(brand,280,860,730);
      x.font='48px Georgia';x.fillText(dish.name,280,924,575);
      x.font='bold 34px sans-serif';x.fillText(dish.price||'—',880,922,165);
      x.font='26px sans-serif';
      x.fillText((en?'Allergens · ':'Alérgenos · ')+(dish.allergens||(en?'Ask the restaurant':'Pregunta al local')),280,978,750);
      if(!dish.own)x.fillText(en?'Illustrative image':'Imagen orientativa',280,1033);
      x.restore();
    }
    return {paint,duration:9,gpu:oil.gpu,dispose:oil.dispose};
  }
  root.TallerAnimaciones={create};
})(window);
