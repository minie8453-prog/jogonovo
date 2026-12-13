'use strict';
const GPU=(()=>{
const vs=`
precision highp float;
attribute vec3 pos,normal,color;
attribute float mat;
uniform vec3 eye,right,up,look,sun,center;
uniform vec2 focal;
uniform float time,pass;
varying vec3 P,N,C,S;
varying float M;
void main(){
 P=pos; C=color; N=normal; M=mat;
 if(mat==3.) P.x+=sin(time*2.1+P.x+P.z)*.065;
 if(mat==1.) P.y+=.039*sin(P.x+time)*cos(P.z*1.8+time);
 vec3 delta=P-eye;
 vec3 axis=normalize(cross(vec3(0,1,0),sun));
 vec3 q=P-center;
 S=vec3(dot(q,axis),dot(q,cross(sun,axis)),-dot(q,sun)*.45)/23.;
 float d=dot(delta,look);
 gl_Position=pass>0.?vec4(S,1.):vec4(dot(delta,right)*focal.x,dot(delta,up)*focal.y,d*1.00055-.085,d);
}`;
const fs=`
precision highp float;
varying vec3 P,N,C,S;
varying float M;
uniform vec3 eye,sun,light,horizon;
uniform float pass,time,dist,day,dusk,rain,lit;
uniform sampler2D shade;
uniform vec4 fires[4];
float shadow(vec2 p){
 vec2 c=texture2D(shade,p).rg;
 return step(S.z*.5+.497,c.x+c.y/255.);
}
void main(){
 if(pass>0.){
  float d=gl_FragCoord.z*255.;
  gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);return;
 }
 vec3 v=eye-P;
 float ds=length(v);
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 float sh=1.;
 float material=floor(M+.5);
 if(lit>.5&&max(abs(S.x),abs(S.y))<.99&&material!=1.){
  vec2 a=S.xy*.5+.5,b=vec2(.00048,0.);
  sh=.25*(shadow(a-b-b.yx)+shadow(a-b+b.yx)+shadow(a+b-b.yx)+shadow(a+b+b.yx));
 }
 vec3 base=C;
 if(material==1.){
  float w=sin(P.z*6.+sin(P.x*2.+time)+time)*.5+.5;
  float f=pow(1.-abs(normalize(v).y),3.);
  base=mix(vec3(.09,.605,.7),horizon,.68*f);
  base+=vec3(.55,.421,.22)*pow(max(0.,dot(reflect(-normalize(v),normalize(vec3(sin(P.x+time)*.13,1.,w*.25))),sun)),22.);
  base+=smoothstep(.94,.98,w)*.092;
  n=vec3(0.,1.,0.);
 }
 vec3 ambient=mix(vec3(.23,.31,.53),vec3(.64,.711,.801),day)*(.865+n.y*.119);
 vec3 rgb=base*(ambient+light*(.09+max(0.,dot(n,sun))*.739)*sh);
 if(material==2.)rgb=C*1.16;
 if(material==7.||material==9.){
  vec3 view=normalize(v);
  float edge=pow(1.-max(0.,dot(n,view)),3.);
  rgb+=vec3(.92,.65,.35)*edge*(.11+.17*day)+base*vec3(.093,.056,.032)*day;
  if(material==9.)rgb+=vec3(.93,.89,.79)*pow(max(0.,dot(n,normalize(view+sun))),23.)*.51;
 }
 if(material==8.){
  vec2 tile=floor(P.xz*20.);
  float grain=fract(52.982*fract(dot(tile,vec2(.06711,.00584))+.00013*tile.x*tile.y));
  rgb*=1.+(grain-.5)*.094*(1.-smoothstep(4.,14.,ds));
 }
 if(material==5.||material==6.){
  if(mod(gl_FragCoord.x+gl_FragCoord.y,5.)<1.1)discard;
  rgb=mix(base,material==5.?vec3(.17,1.,.71):vec3(1.,.16,.13),.77);
 }
 for(int i=0;i<4;i++){
  vec4 l=fires[i];vec3 d=l.xyz-P;
  rgb+=(l.w>0.?vec3(1.,.47,.112):vec3(.069,.75,1.))*(base+.14)*abs(l.w)/(2.8+dot(d,d)*1.42);
 }
 float fog=smoothstep(.26,1.,ds/dist);
 rgb=mix(rgb,horizon,min(1.,fog*(1.+.42*rain)));
 gl_FragColor=vec4(rgb,1.);
}`;
const skyV=`attribute vec2 v;varying vec2 uv;void main(){uv=v;gl_Position=vec4(v,.99999,1.);}`;
const skyF=`precision highp float;
varying vec2 uv;
uniform vec3 sun,up,right,look,horizon;
uniform vec2 focal;
uniform float time,day,dusk,rain;
float hash(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
void main(){
 vec3 ray=normalize(look+up*uv.y/focal.y+right*uv.x/focal.x);
 float h=max(.001,ray.y),s=max(0.,dot(ray,sun));
 vec3 zen=mix(vec3(.024,.042,.14),vec3(.133,.569,.851),day);
 zen=mix(zen,vec3(.29,.24,.51),dusk*.78);
 vec3 col=mix(horizon,zen,smoothstep(0.,.83,pow(h,.725)));
 vec2 p=ray.xz/(h+.02);
 col+=step(.998,hash(floor(p*65.)))*(1.-day)*smoothstep(.05,.6,h)*.83;
 col+=vec3(1.,.52,.17)*(.58*pow(s,14.)+1.1*pow(s,122.))*(1.-rain)*day;
 col+=mix(vec3(.8,.94,1.),vec3(1.,.94,.55),day)*smoothstep(.9968,.9972,s);
 vec2 q=p*1.36+time*.009;
 float c=noise(q)*.58+noise(q*2.5)*.28+noise(q*6.)*.14;
 vec3 cloud=mix(vec3(.158,.19,.32),mix(vec3(.99,.99,1.),vec3(1.,.72,.54),dusk),day);
 col=mix(col,cloud,smoothstep(.56,.64,c)*.8*smoothstep(.045,.22,h));
 col=mix(col,vec3(.32,.413,.53)*(.4+.6*day),rain*.66);
 gl_FragColor=vec4(col,1.);
}`;
function create(canvas){
 let gl;try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false})}catch{gl=null}
 if(!gl)return Soft3D(canvas);
 const {ARRAY_BUFFER:AB,FRAMEBUFFER:FB,TEXTURE_2D:T}=gl;
 function program(v,f,attrs){
  let p=gl.createProgram();
  [v,f].forEach((code,i)=>{
   let sh=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(sh,code);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(p,sh);
  });
  attrs.forEach((k,i)=>gl.bindAttribLocation(p,i,k));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  let u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   let a=gl.getActiveUniform(p,i);u[a.name.split('[')[0]]=gl.getUniformLocation(p,a.name);
  }
  return {p,u};
 }
 let land=program(vs,fs,['pos','normal','color','mat']),sky=program(skyV,skyF,['v']);
 function bind(prog,env){
  gl.useProgram(prog.p);
  for(let k in prog.u){
   let l=prog.u[k],v=env[k];
   if(k==='shade')gl.uniform1i(l,0);
   else if(k==='fires')gl.uniform4fv(l,v);
   else if(typeof v==='number')gl.uniform1f(l,v);
   else if(v.length===2)gl.uniform2fv(l,v);
   else gl.uniform3fv(l,v);
  }
 }
 const F=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();
 gl.bindTexture(T,tex);gl.texImage2D(T,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,p,gl.NEAREST);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,p,gl.CLAMP_TO_EDGE);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);
 gl.bindFramebuffer(FB,F);gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T,tex,0);
 gl.framebufferRenderbuffer(FB,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 const okay=gl.checkFramebufferStatus(FB)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(FB,null);
 function upload(a,reuse){
  let b=reuse||{v:gl.createBuffer()};
  b.n=a.length/10;gl.bindBuffer(AB,b.v);gl.bufferData(AB,a instanceof Float32Array?a:new Float32Array(a),reuse?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b;
 }
 function dispose(b){gl.deleteBuffer(b.v)}
 let bg=upload([-1,-1,3,-1,-1,3]),moving=upload([]),hands=upload([]);
 function draw(b){
  gl.bindBuffer(AB,b.v);
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12);
  }
  gl.drawArrays(gl.TRIANGLES,0,b.n);
 }
 function render(env,buffers,avatars,tool){
  upload(avatars,moving);
  env.pass=0;env.lit=env.lit&&okay?1:0;
  gl.enable(gl.DEPTH_TEST);
  if(env.lit){
   gl.bindTexture(T,null);gl.bindFramebuffer(FB,F);gl.viewport(0,0,1024,1024);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   env.pass=1;bind(land,env);
   for(let b of buffers)if(b.near)draw(b);
   draw(moving);gl.bindFramebuffer(FB,null);gl.bindTexture(T,tex);env.pass=0;
  }
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);bind(sky,env);gl.bindBuffer(AB,bg.v);
  for(let i=1;i<4;i++)gl.disableVertexAttribArray(i);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);bind(land,env);
  for(let b of buffers)if(b.show)draw(b);
  draw(moving);
  if(tool.length){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(land.u.lit,0);draw(upload(tool,hands))}
 }
 return {render,upload,dispose};
}
return {create,vs,fs,skyV,skyF};
})();
if(typeof module!=='undefined')module.exports=GPU;
