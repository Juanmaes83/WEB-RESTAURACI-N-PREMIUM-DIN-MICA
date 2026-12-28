/* Motor propio. Una instancia por trazo, orden estable para poder retroceder. */
(function(root){
  function preparar(photo){
    const W=320,H=400,canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const c=canvas.getContext('2d',{willReadFrequently:true});
    const k=Math.min(W/photo.width,H/photo.height),w=photo.width*k,h=photo.height*k;
    c.drawImage(photo,(W-w)/2,(H-h)/2,w,h);
    const surface=document.createElement('canvas');
    surface.width=W*2;surface.height=H*2;
    const gl=surface.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true});
    const fallback={paint:()=>canvas,dispose(){},gpu:false};
    if(!gl)return fallback;
    const rgba=c.getImageData(0,0,W,H).data;
    const light=Float32Array.from({length:W*H},(_,i)=>
      (rgba[i*4]*.299+rgba[i*4+1]*.587+rgba[i*4+2]*.114)/255);
    let seed=217;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const data=[];
    for(const [count,length,width,start] of [[840,25,11,.0],[3150,14,6,.28],[10010,7,3,.56]]){
      for(let j=0;j<count;j++){
        const x=3+Math.floor(random()*(W-6)),y=3+Math.floor(random()*(H-6)),p=y*W+x;
        if(!rgba[p*4+3])continue;
        let xx=0,yy=0,xy=0;
        for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){
          const i=p+u+W*v,a=light[i+1]-light[i-1],b=light[i+W]-light[i-W];
          xx+=a*a;yy+=b*b;xy+=a*b;
        }
        const angle=.5*Math.atan2(2*xy,xx-yy)+Math.PI/2;
        data.push(x,y,Math.cos(angle),Math.sin(angle),length,width,start+y/H*.36,
          rgba[p*4]/255,rgba[p*4+1]/255,rgba[p*4+2]/255);
      }
    }
    const program=gl.createProgram(),buf=gl.createBuffer();
    function shader(type,source){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`#version 300 es
      layout(location=0) in vec4 axis;
      layout(location=1) in vec3 sizeTime;
      layout(location=2) in vec3 pigment;
      uniform float time;
      out vec2 uv;out vec3 color;
      void main(){
        float u=float(gl_VertexID/2)/8.0;
        float v=float(gl_VertexID%2)*2.-1.;
        float t=u*smoothstep(sizeTime.z,sizeTime.z+.08,time);
        vec2 p=axis.xy+axis.zw*(t-.5)*sizeTime.x+
          vec2(-axis.w,axis.z)*sizeTime.y*(v*.5+.6*t*(1.-t));
        gl_Position=vec4(p*vec2(.00625,-.005)+vec2(-1,1),0,1);
        uv=vec2(u,v);color=pigment;
      }`);
    shader(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec2 uv;in vec3 color;out vec4 frag;
      void main(){
        float grain=sin(uv.y*27.+uv.x*3.);
        if(length(vec2(uv.x*2.-1.,uv.y))>1.+grain*.045)discard;
        float weave=.018*sin(gl_FragCoord.x*2.)*cos(gl_FragCoord.y*2.);
        frag=vec4(color*(1.+grain*.07-uv.y*.1)+weave,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    [4,3,3].forEach((size,i)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,size,gl.FLOAT,false,40,[0,16,28][i]);
      gl.vertexAttribDivisor(i,1);
    });
    const time=gl.getUniformLocation(program,'time');
    return {gpu:true,paint(t){
      if(gl.isContextLost())return canvas;
      gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(time,t);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,18,data.length/10);
      return surface;
    },dispose(){gl.deleteBuffer(buf);gl.deleteProgram(program);surface.width=0}};
  }
  root.TallerOleo={preparar};
})(window);
