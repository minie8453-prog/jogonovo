'use strict';
function Scene(canvas){
 const Motion=typeof module!=='undefined'?require('./motion.js'):globalThis.AvessoMotion;
 const gpu=GPU.create(canvas);
 const {hash,clamp,mix,distance,SIZE}=World;
 const {Mesh,tint,blend,add,mul,unit,cross}=Art;
 const {PI,sin,cos,min,max,abs,sqrt,hypot,floor}=Math;
 const palette=[0x6aad53,0x48914f,0x6c9986,0xe7b268,0x529c80];
 const changing=new Mesh(330000),hands=new Mesh(45000),region=new Mesh(330000);
 let turn=0,spin=0;
 let chunks=new Map(),lastWorld,wet=0,still,revision='';
 function clear(){for(let b of chunks.values())gpu.dispose(b);chunks.clear()}
 function shade(g,x,z,r,ground,col){
  g.place();
  const mid=[x,ground(x,z)+.028,z],N=10;
  const ring=(i,v)=>{
   let a=i*PI*2/N,u=x+v*r*(1.13*sin(a)-.21),w=z+v*r*(.81*cos(a)+.084);
   return [u,ground(u,w)+.021,w];
  };
  let a=ring(0,.51),b=ring(0,1);
  for(let j=1;j<=N;j++){
   let c=ring(j,.51),d=ring(j,1);
   g.tri(mid,a,c,tint(col,.552),8);g.quad(a,b,d,c,tint(col,.787),8);
   a=c;b=d;
  }
 }
 function flock(g,x,y,z,t){
  for(let i=-3;i<4;i++){
   const k=i*.98,h=abs(i)*.39,flap=.23*sin(t*5.6+i*.62);
   g.place(x+k,y+.128*sin(i*3+t)+h,z+1.1*h,.31);
   for(let j of [-1,1]){
    g.tri([0,0,-.1],[0,0,.18],[.23*j,flap*.6,.026],0x253746);
    g.tri([.16*j,flap*.42,.031],[.23*j,flap*.6,.026],[.436*j,flap-.064,.174],0x33475c);
   }
  }
 }
 function terrain(w,cx,cz,s,detail){
  const g=region.reset(),X=cx*SIZE,Z=cz*SIZE;
  let water=false;
  const h=Array.from({length:13},(_,i)=>Array.from({length:13},(_,j)=>[X+i*2,w.elev(X+i*2,Z+j*2),Z+j*2]));
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   let a=h[i][j],b=h[i+1][j],c=h[i+1][j+1],d=h[i][j+1],x=a[0]+1,z=a[2]+1;
   const y=(a[1]+c[1])/2,r=hash(x,z,381+w.seed),t=w.biome(x,z);
   let col=palette[t];
   if(y<.54)col=y<.02?0x42858a:0xe5c687;
   else if(y>10)col=t===2?0xcde3df:0x87937a;
   else if(t===0)col=blend(col,0xc4c45e,World.noise(x/7,z/7,w.seed)*.66);
   if(min(a[1],b[1],c[1],d[1])<.12)water=true;
   g.tri(a,c,b,tint(col,.94+r*.103),8);g.tri(a,d,c,tint(col,.933+r*.129),8);
   if(!detail||y<.05)continue;
   const green=tint(col,.69+r*.244);
   if(t===3||y<.58){
    if(r<.44)g.gem(x,y+.028,z,.116,.063,.155,0xc0855c,0,4);
    continue;
   }
   for(let f=0;f<4;f++){
    let dx=x+(hash(x,f+z,52)-.5)*1.95,dz=z+(hash(x,z,f+50)-.5)*1.94,dy=w.height(dx,dz)-.025;
    let H=.132+r*.199;
    for(let l=-1;l<=1;l++){
     const u=dx+.047*l;
     g.tri([u-.041,dy,dz+.064*l],[u+.047,dy,dz+.032*l],[u+.123*l+.035,dy+H*(1-.29*abs(l)),dz-.044],l===0?green:tint(col,1.067),3);
    }
    if(r>.85&&f===1){
     const bloom=r>.957?0xff8a4b:t===1?0xff729c:0xfffae1;
     for(let k=0;k<4;k++){
      const a=k*1.571;
      g.tri([dx,dy+H-.067,dz],[dx+.113*sin(a),dy+H+.018,dz+.113*cos(a)],[dx+.099*cos(a),dy+H+.032,dz-.099*sin(a)],bloom,3);
     }
     g.gem(dx,dy+H,dz,.047,.041,.047,0xffce28,0,4);
    }
   }
   if(r<.36){
    let pale=tint(col,1.087);
    for(let i=0;i<5;i++){
     const u=x+.421*sin(7*i),v=z+.395*cos(4*i),h=w.height(u,v)+.013;
     g.tri([u-.104,h,v-.034],[u+.16,h,v+.011],[u,h,v+.055],pale);
    }
   }
  }
  if(water)g.quad([X,0,Z],[X,0,Z+SIZE],[X+SIZE,0,Z+SIZE],[X+SIZE,0,Z],0x418ca2,1);
  for(let n of w.chunk(cx,cz)){
   if(s.cut[n.id])continue;
   if(detail){
    const r=({shop:1.93,tree:1.55,bush:1.08,twig:.53,pebble:.489,crystal:.86})[n.k]||1.14;
    shade(g,n.x,n.z,r,w.height,n.y<.52?0xe0c483:palette[n.b]);
    Art.node(g,n);
   }
   else if(n.k==='tree'){
    g.place(n.x,n.y,n.z);
    g.log([0,-.4,0],[0,3,0],.28,.146,0x865435,4);
    g.gem(0,3.46,0,1.83,2.37,1.83,[0x609645,0xe98299,0x297263,0x879438,0x388870][n.b],0,4);
   }
  }
  return gpu.upload(g.a);
 }
 function diorama(){
  let g=new Mesh();
  const land=(x,z)=>.71+.063*x+.055*z+min(0,z+4)*.4+max(0,abs(x)-6)*.14;
  for(let x=-24;x<24;x++)for(let z=-18;z<6;z++){
   let h=land(x,z),r=hash(x,z,0);
   g.quad([x,h,z],[x,land(x,z+1),z+1],[x+1,land(x+1,z+1),z+1],[x+1,land(x+1,z),z],tint(h<.23?0xdba55d:0x809043,.78+.38*r));
   if(h>.22&&r>.14)for(let j=0;j<11;j++){
    let X=x+hash(x,j,z),Z=z+hash(z,j,x+54),Y=land(X,Z);
    let ht=.105+hash(j,z,x)*.32;
    g.tri([X-.052,Y-.03,Z],[X+.059,Y-.03,Z],[X+.104,Y+ht,Z],tint(0x97a246,.47+.57*r),3);
    if(j===0&&r>.72)g.gem(X,Y+ht,Z,.094,.07,.082,0xffc644,0,4);
   }
  }
  g.quad([-85,0,4],[85,0,4],[85,0,-89],[-85,0,-89],0x3abaca,1);
  for(let i=0;i<48;i++){
   let x=i*3-72,z=-41-32*hash(i,1),h=9+hash(2,i)*18-9*Math.exp(-((x-7)**2)/180);
   g.log([x,-5,z],[x+3,h,z],16,0,0x56577b,6);
   g.log([x+2.46,h-(h+5)*.18,z],[x+3,h+.32,z],3.74,0,0xffe4cd,6);
  }
  for(let i=0;i<95;i++){
   let x=i*.91-42,z=-20-6*hash(i,3)-7*cos(i*.106);
   g.gem(x,-.59,z,4,2.87,4,0x305769);
   let h=2+hash(i,7)*6;
   for(let j=0;j<3;j++)g.log([x,1+j*(h-1)*.235,z],[x,h*(.69+.154*j),z],1.82-j*.419,0,[0x17373e,0x1b4445,0x23534e][j],6);
  }
  for(let [x,z,b,r,sc] of [[-6,-4,2,.7,2],[-3.5,-2.7,0,.21,1.24],[6.49,-3.28,0,.18,1.71],[6.9,-5,2,.14,1.25],[-8,-6,0,.7,1.64],[8,-7,1,.2,1.71]]){
   g.place(x,land(x,z),z,0,sc);Art.tree(g,b,r);
  }
  shade(g,1.636,-3.19,.84,land,0x809043);shade(g,.553,-2.48,1.09,land,0x809043);
  for(let i=0;i<12;i++){
   const x=2.42+i*.089,z=-1.9-.172*i;
   g.place(x,land(x,z),z);
   for(let j=0;j<5;j++){
    let u=.228*sin(2.4*j),v=.21*cos(2.4*j),h=.126+.19*hash(i,j);
    g.tri([0,-.03,0],[.083,.057,.065],[u,h,v],j%2?0x88a337:0x55752e,3);
    if(j<2)g.gem(u,h,v,.065,.055,.067,j%2?0xff694c:0xffdd5a,0,5);
   }
  }
  Art.building(g,{x:4.91,y:land(4.91,-5.44),z:-5.44,k:'gate',rot:0});
  g.place(-.2,land(-.2,-2.56),-2.56,.4);g.gem(0,.01,0,.516,.411,.423,0x67657a);
  for(let j=0;j<24;j++){
   let x=hash(j,3,5)*10-5,z=-1-hash(j,0,3)*4;
   g.place(x,land(x,z),z);g.gem(0,0,0,.15,.124,.124,0x666971,0,4);
  }
  let b=gpu.upload(g.a);b.near=b.show=true;return b;
 }
 function frame(t,game,opt,dt){
  const lobby=!game,low=opt.low||gpu.soft;
  let p=game?.p,w=game?.w,s=game?.s,eye,yaw,pitch,third=game?.third;
  const rw=canvas.clientWidth,rh=canvas.clientHeight,ratio=rw/rh;
  const density=gpu.soft?min(1,(opt.low?570:840)/rw,540/rh):min(devicePixelRatio||1,(low?1050:1920)/rw,low?.84:1.3);
  if(canvas.width!==floor(rw*density)||canvas.height!==floor(rh*density)){canvas.width=floor(rw*density);canvas.height=floor(rh*density)}
  const buffers=[],dyn=changing.reset(),arm=hands.reset(),fires=[];
  if(lobby){
   if(!still)still=diorama();
   buffers.push(still);eye=[0,1.99,.32+(gpu.soft?0:sin(t*.15)*.1)];yaw=0;pitch=-.027;
   flock(dyn,4+sin(t*.134)*9,8.64,-22,t);
   spin+=Math.min(1,dt*7)*(turn-spin);
   dyn.place(1.636,.649,-3.19,PI+.87+spin+.13*sin(t*.6),1.13);
   Art.hero(dyn,opt.color,0,0,'torch',false,{time:t,wrist:[.435,.123+.033*sin(t*1.9),-.264],angles:[.03,-.15,.024*sin(t*2)]});
   Art.building(dyn,{x:.553,y:.591,z:-2.48,k:'fire',rot:0},0,t);
   fires.push(.553,1.44,-2.48,1.47+.19*sin(t*7),4.18,2,-4.88,-1.8);
   for(let j=0;j<55;j++){
    let a=t*.8+j*5.157,h=(j*.712+t*.54)%2.5;
    dyn.place(.55+sin(a)*h*.34,.92+h,-2.56+.23*cos(a*2));
    dyn.gem(0,0,0,.014,.024,.014,0xffc554,2,3);
   }
  }else{
   if(w!==lastWorld){clear();lastWorld=w;revision=''}
   let version=Object.keys(s.cut).length+'.'+s.day;
   if(version!==revision){
    for(let [id,b] of chunks)if(b.detail&&b.mask!==w.chunk(b.i,b.j).filter(n=>s.cut[n.id]).map(n=>n.id).join('/')){gpu.dispose(b);chunks.delete(id)}
    revision=version;
   }
   yaw=p.yaw;pitch=p.pitch+(game.motion?.kick||0);
   eye=[p.x,p.y+1.55+(p.moving?.044*sin(p.walk):0),p.z];
   if(third){
    const dx=sin(yaw)*cos(pitch),dz=-cos(yaw)*cos(pitch);
    const target=[eye[0]+dx*3.7,eye[1]+3.7*sin(pitch),eye[2]+dz*3.7];
    let armLength=0;
    for(let a=.25;a<4.6;a+=.25){
     let x=p.x-dx*a+cos(yaw)*a*.26,z=p.z-dz*a+sin(yaw)*a*.26,y=p.y+1.55-a*sin(pitch)+a*.222;
     let blocked=false;
     w.near(x,z,2.65,n=>{
      if(s.cut[n.id])return;
      const h=y-n.y,d=hypot(n.x-x,n.z-z);
      if(n.k==='tree'&&h<7&&d<(h>1.8?2.5:.48)||n.k==='shop'&&d<1.7&&h<3)blocked=true;
     });
     if(blocked||w.height(x,z)+.32>y||game.sim.ground(x,z)>y||Object.values(s.base).some(b=>(b.k==='wall'||b.k==='roof'||b.k==='door'&&!b.open)&&hypot(b.x-x,b.z-z)<1.53&&b.y+b.h>y))break;
     eye=[x,y,z];armLength=a;
    }
    if(armLength<1.15){eye=[p.x,p.y+1.55,p.z];third=false}
    else{
     const sx=target[0]-eye[0],sz=target[2]-eye[2];
     yaw=Math.atan2(sx,-sz);pitch=Math.atan2(target[1]-eye[1],hypot(sx,sz));
    }
   }
   const cx=floor(p.x/SIZE),cz=floor(p.z/SIZE),rad=low?2:3;
   for(let [id,b] of chunks)if(abs(b.i-cx)>rad||abs(b.j-cz)>rad){gpu.dispose(b);chunks.delete(id)}
   let todo=[];
   for(let i=cx-rad;i<=cx+rad;i++)for(let j=cz-rad;j<=cz+rad;j++){
    let id=World.key(i,j),dx=(i+.5)*SIZE-eye[0],dz=(j+.5)*SIZE-eye[2],d=hypot(dx,dz);
    let detail=d<(low?34:49),show=d<(low?64:87)&&(d<28||sin(yaw)*dx-cos(yaw)*dz>-.12*d-15);
    if(!show&&d>43)continue;
    todo.push({i,j,id,d,show,detail});
   }
   let budget=chunks.size?2:5;
   for(let {i,j,id,d,show,detail} of todo.sort((a,b)=>a.d-b.d)){
    let b=chunks.get(id);
    if((!b||b.detail!==detail&&abs(d-(low?34:49))>3)&&(d<22||budget>0)){
     if(b)gpu.dispose(b);budget--;
     b=terrain(w,i,j,s,detail);
     Object.assign(b,{i,j,detail,mask:w.chunk(i,j).filter(n=>s.cut[n.id]).map(n=>n.id).join('/')});chunks.set(id,b);
    }
    if(b){b.near=d<42;b.show=show;buffers.push(b)}
   }
   if(p.tool==='torch')fires.push(p.x,p.y+1.72,p.z,5+sin(t*8)*.31);
   for(let b of Object.values(s.base)){
    if(distance(b,p)>75)continue;
    Art.building(dyn,b,0,t);
    if((b.k==='fire'||b.k==='gate'||b.k==='beacon')&&distance(b,p)<14&&fires.length<16)
     fires.push(b.x,b.y+1.46,b.z,b.k==='gate'?-4:4.3+sin(t*7)*.46);
   }
   if(!low)flock(dyn,p.x+21*sin(t*.137),p.y+12.978,p.z-19*cos(t*.137),t);
   if(game.preview){
    let {n,why}=game.preview;
    Art.building(dyn,n,why?6:5,t);
    // As cantoneiras marcam o quadrado de encaixe de 3 m.
    const col=why?0xff6045:0x5cffca;
    const X=Math.round(n.x/3)*3,Z=Math.round(n.z/3)*3;
    dyn.place();
    for(let j of [-1,1])for(let l of [-1,1]){
     const pt=(x,z)=>[x,max(n.y,w.height(x,z))+.073,z];
     let x=X+1.47*j,z=Z+1.47*l;
     dyn.log(pt(x,z),pt(x-.42*j,z),.028,.012,col,4,2);
     dyn.log(pt(x,z),pt(x,z-.42*l),.028,.012,col,4,2);
    }
   }
   for(let m of game.mobs){
    dyn.place(m.x,m.y+.22+.123*sin(t*4),m.z,Math.atan2(p.x-m.x,m.z-p.z));
    Art.fiapo(dyn,t,m.flash>0);
   }
   for(let v of [third?p:null,game.other])if(v&&distance(p,v)<72){
    if(!v.swim&&v.y-w.height(v.x,v.z)<.1)shade(dyn,v.x,v.z,.59,w.height,palette[w.biome(v.x,v.z)]);
    dyn.place(v.x,v.y,v.z,v.yaw);
    const q=Motion.pose(v===p?game.motion:game.remoteMotion,v,t);
    Art.hero(dyn,v.color,q.step,q.swing,q.k,false,q);
   }
   for(let a of game.motion?.particles||[]){
    const age=game.motion.clock-a.start,r=.053*(1-age/a.life);
    dyn.place(a.x+a.vx*age,a.y+a.vy*age-5*age*age,a.z+a.vz*age,age*12);
    dyn.gem(0,0,0,r*.65,r*1.44,r*.69,a.col,a.wood?0:2,3);

   }
  }
  const look=[sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)],right=[cos(yaw),0,sin(yaw)],up=cross(right,look);
  const a=lobby?.178:(s.time/720-.25)*PI*2,day=clamp(.56+sin(a)*2.52,0,1),dusk=max(0,1-abs(sin(a))*2.66);
  const sun=lobby?unit([.201,.235,-1]):unit([cos(a)*.72,max(.085,abs(sin(a))),-cos(a)*.76]);
  wet=mix(wet,!lobby&&s.rain?1:0,min(1,dt*.57));
  let horizon=blend(blend(0x364669,0xb9e5f6,day),0xffab69,dusk*.924);
  if(lobby)horizon=blend(0xf98967,0xffc673,.48);
  horizon=blend(horizon,0x596879,wet*.762);
  let light=tint(blend([1,.97,.83],[1.3,.65,.31],dusk),(.21+day*.86)*(1-wet*.76));
  const f=lobby?min(1.68,ratio*1.08):1.32;
  if(!lobby&&!third){
   const q=Motion.pose(game.motion,p,t);
   arm.origin=eye;arm.axes=[right,up,mul(look,-1)];
   q.xyz[0]*=min(1,ratio/1.38);
   if(!p.swim&&!game.part&&q.k!=='hand'){
    if(!opt.low)Motion.trail(arm,q,ratio);
    Art.implement(arm,q.k,q.xyz,q.rot,q.k==='sword'?.84:1,t);
   }
  }
  while(fires.length<16)fires.push(0,0,0,0);
  const env={eye,look,right,up,sun,horizon,day,dusk,light,dist:lobby?94:low?47:69,center:lobby?[0,0,-4]:[p.x,p.y,p.z],rain:wet,focal:[f/ratio,f],time:t,lit:!low,fires};
  gpu.render(env,buffers,dyn.a,arm.a);
  return {rain:wet,day,dusk,loaded:chunks.size,env};
 }
 return {frame,clear,turn:()=>turn+=PI,soft:gpu.soft};
}
if(typeof module!=='undefined')module.exports=Scene;
