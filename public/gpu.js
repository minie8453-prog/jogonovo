'use strict';
const GPU=(()=>{
const vs=`
precision highp float;
attribute vec3 pos,normal,color;
attribute float mat;
uniform vec3 eye,right,up,look,sun,center;
uniform vec2 focal;
uniform float time,pass,rain;
varying vec3 P,N,C,S;
varying float M;
void main(){
 P=pos; C=color; N=normal; M=mat;
 if(mat==3.||mat==10.||mat==11.){
  float wave=sin(P.x*.33+time*1.23+P.z*.27)*.073+sin(P.z*1.37+time*3.11+P.y)*.016;
  if(mat==11.)wave+=.031*sin(P.z*4.7+time*6.43+P.x*1.72);
  float strength=mat==11.?1.28:(mat==10.?.72:.53);
  P.x+=wave*strength*(1.+rain*.85);
  P.z+=.37*wave*strength;
 }
 if(mat==1.||mat==4.||mat==13.)P.y+=.027*sin(P.x+time)*cos(P.z*1.8+time);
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
uniform float pass,time,dist,day,dusk,rain,lit,shafts;
uniform vec3 center;
uniform sampler2D shade;
uniform vec4 fires[4];
float rand2(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float fieldNoise(vec2 p){
 vec2 i=floor(p),r=fract(p);r=r*r*(3.-2.*r);
 return mix(mix(rand2(i),rand2(i+vec2(1.,0.)),r.x),mix(rand2(i+vec2(0.,1.)),rand2(i+1.),r.x),r.y);
}
float shadow(vec2 p){
 vec2 c=texture2D(shade,p).rg;
 return step(S.z*.5+.497,c.x+c.y/255.);
}
// Integra a luz na névoa entre a câmera e o primeiro objeto. A copa das
// árvores, os edifícios e o relevo interrompem os feixes no mapa de sombras.
vec3 scattering(vec3 dir,float ds){
 float phase=pow(max(0.,dot(dir,sun)),4.);
 float path=min(ds,21.);
 vec3 axis=normalize(cross(vec3(0.,1.,0.),sun)),other=cross(sun,axis);
 vec3 v=eye-center;
 vec3 first=vec3(dot(v,axis),dot(v,other),-.45*dot(v,sun))/23.;
 vec3 delta=(S-first)*(path/ds);
 float jitter=.24+.52*rand2(gl_FragCoord.xy);
 float air=0.;
 for(int i=0;i<11;i++){
  if(float(i)>=shafts)break;
  float t=(float(i)+jitter)/shafts;
  vec3 q=first+t*delta;
  if(max(abs(q.x),abs(q.y))>.985)continue;
  vec2 ref=texture2D(shade,q.xy*.5+.5).rg;
  float open=step(q.z*.5+.499,ref.x+ref.y/255.);
  float mist=1.-smoothstep(1.,10.,v.y+dir.y*path*t);
  air+=open*(.32+.68*mist);
 }
 float scatter=(.019+.19*phase)*(1.-.79*rain)*path*.069*air/shafts;
 return scatter*mix(vec3(.44,.68,1.),mix(vec3(1.,.901,.575),vec3(1.,.624,.251),dusk),day);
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
 bool water=material==1.||material==4.||material==13.;
 float shine=0.;
 if(water){
  float depth=max(0.,C.r);
  vec2 flow=vec2(P.x*1.82,P.z*3.36);
  float w=fieldNoise(flow+vec2(.24,-.48)*time);
  float r=fieldNoise(flow*2.9+vec2(-.36,-1.57)*time+w);
  float shimmer=sin(P.z*14.+w*8.+time*2.+r*1.1);
  float f=pow(1.-abs(normalize(v).y),3.);
  vec3 mirror=mix(horizon,vec3(.49,.632,.675),.32);
  base=mix(vec3(.26,.515,.452),vec3(.069,.247,.305),smoothstep(.06,1.77,depth+.14*w));
  base=mix(base,mirror,.071+.536*f);
  base+=vec3(.041,.077,.061)*smoothstep(.53,.86,w*.55+r*.31+shimmer*.14);
  vec3 normalW=normalize(vec3((w-.5)*.218,1.,shimmer*.078+(r-.4)*.095));
  shine=pow(max(0.,dot(reflect(-normalize(v),normalW),sun)),162.)*.938;
  shine+=pow(max(0.,dot(reflect(-normalize(v),normalW),sun)),12.)*.147;
  float wave=depth+(w-.5)*.146+.041*shimmer+.041*sin(1.82*time+P.x*2.);
  float edge=1.-smoothstep(.028,.111,wave);
  float lace=(1.-smoothstep(.009,.032,abs(wave-.145)))*smoothstep(.23,.68,r);
  float foam=max(edge*(.62+.37*r),lace);
  base=mix(base,vec3(.882,.939,.851),foam);
  n=normalW;
 }
 if(material!=2.){
  float cover=fieldNoise(P.xz*.038+time*vec2(.015,.008));
  sh*=1.-.258*smoothstep(.46,.77,cover);
 }
 vec3 ambient=mix(vec3(.19,.258,.492),vec3(.531,.642,.764),day)*(.865+n.y*.119);
 vec3 rgb=base*(ambient+light*(.09+max(0.,dot(n,sun))*.785)*sh);
 if(material==2.)rgb=C*1.16;
 if(material==7.||material==9.){
  vec3 view=normalize(v);
  float edge=pow(1.-max(0.,dot(n,view)),3.);
  rgb+=vec3(.92,.65,.35)*edge*(.11+.17*day)+base*vec3(.093,.056,.032)*day;
  if(material==9.)rgb+=vec3(.93,.89,.79)*pow(max(0.,dot(n,normalize(view+sun))),23.)*.51;
 }
 if(water)rgb+=vec3(1.,.911,.726)*shine*(1.-rain*.86)*(.31+day*.69);
 if((material==8.||material==14.)&&ds<36.){
  vec2 uv=P.xz+P.y*vec2(.312,.402);
  if(material==14.&&abs(n.y)<.78)uv=vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
  float l=fieldNoise(uv*2.06),m=fieldNoise(uv*7.03+l),grain=fieldNoise(uv*29.+.7*m);
  float tufts=fieldNoise(uv*vec2(33.,11.)+l*2.6);
  float w=smoothstep(.32,.65,m*.673+l*.327);
  float blendDist=1.-smoothstep(9.,36.,ds);
  vec3 field=mix(vec3(.68,.728,.69),vec3(1.145,1.08,.943),w);
  if(material==14.)field=mix(vec3(.763,.711,.662),vec3(1.19,1.099,1.047),m);
  rgb*=mix(vec3(1.),field*(.851+grain*.231+tufts*.113),blendDist*.821);
  rgb+=vec3(.12,.11,.073)*smoothstep(.79,.88,tufts*.43+grain*.57)*blendDist;
  rgb*=1.-rain*.24;
  rgb+=horizon*.157*rain*smoothstep(.486,.93,l*m*1.54)*pow(1.-abs(dot(n,normalize(v))),2.);
 }
 if(material==10.||material==11.||material==3.){
  float leaf=fieldNoise((P.xz+P.yy*.63)*7.93);
  rgb*=.854+.266*leaf;
  rgb+=base*vec3(1.12,.83,.46)*pow(max(0.,dot(-normalize(v),sun)),4.)*.34*day;
  rgb+=vec3(.068,.072,.031)*smoothstep(.61,.81,leaf)*day;
 }
 if(material==12.&&ds<19.){
  vec2 u=abs(n.y)>.71?P.xz*vec2(3.,56.):vec2(P.x+P.z,P.y)*vec2(34.,2.2);
  float fibre=fieldNoise(u+fieldNoise(u*.18)*1.56);
  rgb*=.78+.379*fibre+.088*fieldNoise(u*2.);
 }
 if(material==15.&&ds<27.){
  vec2 uv=P.xz+P.y*vec2(.376,.734);
  float grain=fieldNoise(uv*21.),crack=fieldNoise(uv*4.+grain*.57);
  rgb*=.677+.37*crack+.254*grain;
  rgb*=.82+.18*smoothstep(.012,.054,abs(crack-.387));
 }
 if(material==5.||material==6.){
  if(mod(gl_FragCoord.x+gl_FragCoord.y,5.)<1.1)discard;
  rgb=mix(base,material==5.?vec3(.17,1.,.71):vec3(1.,.16,.13),.77);
 }
 for(int i=0;i<4;i++){
  vec4 l=fires[i];vec3 d=l.xyz-P;
  rgb+=(l.w>0.?vec3(1.,.47,.112):vec3(.069,.75,1.))*(base+.14)*abs(l.w)/(2.8+dot(d,d)*1.42);
 }
 float fog=smoothstep(.354,1.,ds/dist);
 fog+=smoothstep(5.,dist*.82,ds)*(.031+rain*.111);
 if(material!=2.)rgb=mix(rgb,vec3(dot(rgb,vec3(.299,.587,.114))),-.061);
 rgb=rgb*(1.048-.147*rain)+vec3(.008,.014,.021);
 rgb=mix(rgb,horizon,min(1.,fog*(1.+.42*rain)));
 if(shafts>.5&&lit>.5&&ds>.62&&material!=2.)rgb+=scattering(-v/ds,ds)*(1.-.68*fog);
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
 vec3 zen=mix(vec3(.024,.042,.14),vec3(.104,.519,.902),day);
 zen=mix(zen,vec3(.29,.24,.51),dusk*.78);
 vec3 col=mix(horizon,zen,smoothstep(0.,.83,pow(h,.725)));
 vec2 p=ray.xz/(h+.02);
 col+=step(.998,hash(floor(p*65.)))*(1.-day)*smoothstep(.05,.6,h)*.83;
 col+=vec3(1.,.52,.17)*(.58*pow(s,14.)+1.1*pow(s,122.))*(1.-rain)*day;
 col+=vec3(.21,.45,1.)*(.28*pow(s,19.)+.55*pow(s,165.))*(1.-day)*(1.-rain);
 col+=mix(vec3(.8,.94,1.),vec3(1.,.94,.55),day)*smoothstep(.9968,.9972,s);
 vec2 q=p*1.36+time*.009;
 float c=noise(q)*.502+noise(q*2.5)*.259+noise(q*6.)*.161+noise(q*14.)*.078;
 c+=rain*.23;
 col+=vec3(.094,.065,.036)*pow(s,4.)*day;
 vec3 cloud=mix(vec3(.158,.19,.32),mix(vec3(.99,.99,1.),vec3(1.,.72,.54),dusk),day);
 cloud*=vec3(.868,.881,.933)+.213*smoothstep(.455,.663,c);
 col=mix(col,cloud,smoothstep(.465,.662,c)*.841*smoothstep(.035,.28,h));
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
