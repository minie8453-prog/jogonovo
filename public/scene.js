'use strict';
function Scene(canvas){
 const gpu=GPU.create(canvas);
 const {hash,clamp,mix,distance,SIZE}=World;
 const {Mesh,tint,blend,add,mul,unit,cross}=Art;
 const {PI,sin,cos,min,max,abs,sqrt,hypot,floor}=Math;
 const palette=[0x86af46,0x529744,0x6c9986,0xe7b268,0x529c80];
 let chunks=new Map(),lastWorld,wet=0,still,revision='';
 function clear(){for(let b of chunks.values())gpu.dispose(b);chunks.clear()}
 function terrain(w,cx,cz,s,detail){
  const g=new Mesh(),X=cx*SIZE,Z=cz*SIZE;
  let water=false;
  const h=Array.from({length:13},(_,i)=>Array.from({length:13},(_,j)=>[X+i*2,w.elev(X+i*2,Z+j*2),Z+j*2]));
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   let a=h[i][j],b=h[i+1][j],c=h[i+1][j+1],d=h[i][j+1],x=a[0]+1,z=a[2]+1;
   const y=(a[1]+c[1])/2,r=hash(x,z,381+w.seed),t=w.biome(x,z);
   let col=palette[t];
   if(y<.54)col=y<.02?0x42858a:0xe5c687;
   else if(y>10)col=t===2?0xcde3df:0x87937a;
   else if(t===0)col=blend(col,0xd4c95a,World.noise(x/8,z/8,w.seed)*.71);
   if(min(a[1],b[1],c[1],d[1])<.12)water=true;
   g.tri(a,c,b,tint(col,.93+r*.115));g.tri(a,d,c,tint(col,.94+r*.125));
   if(!detail||y<.55||t===3)continue;
   const green=tint(col,.63+r*.27);
   for(let f=0;f<3;f++){
    let dx=x+(hash(x,f+z,52)-.5)*1.95,dz=z+(hash(x,z,f+50)-.5)*1.94,dy=w.height(dx,dz)-.04;
    let H=.178+r*.231;
    g.tri([dx-.096,dy,dz],[dx+.06,dy,dz],[dx-.118,dy+H,dz+.082],green,3);
    g.tri([dx,dy,dz-.09],[dx+.05,dy,dz+.07],[dx+.12,dy+H*.88,dz-.09],green,3);
    if(r>.9&&f===1)g.gem(dx,dy+H,dz,.098,.066,.098,r>.967?0xff8841:0xfff1bc,0,4);
   }
  }
  if(water)g.quad([X,0,Z],[X,0,Z+SIZE],[X+SIZE,0,Z+SIZE],[X+SIZE,0,Z],0x418ca2,1);
  for(let n of w.chunk(cx,cz)){
   if(s.cut[n.id])continue;
   if(detail)Art.node(g,n);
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
   g.log([x+2.46,h-(h+5)*.18,z],[x+3,h+.18,z],3.36,0,0xffe4cd,6);
  }
  for(let i=0;i<95;i++){
   let x=i*.91-42,z=-20-6*hash(i,3)-7*cos(i*.106);
   g.gem(x,-.59,z,4,2.87,4,0x305769);
   g.log([x,1,z],[x,2+hash(i,7)*6,z],1.56,0,0x1c4548,6);
  }
  for(let [x,z,b,r,sc] of [[-6,-4,2,.7,2],[-3.5,-2.7,0,.21,1.24],[6.49,-3.28,0,.18,1.71],[6.9,-5,2,.14,1.25],[-8,-6,0,.7,1.64],[8,-7,1,.2,1.71]]){
   g.place(x,land(x,z),z,0,sc);Art.tree(g,b,r);
  }
  Art.building(g,{x:4.18,y:land(4.18,-4.98),z:-4.98,k:'gate',rot:0});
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
  const buffers=[],dyn=new Mesh(),arm=new Mesh(),fires=[];
  if(lobby){
   if(!still)still=diorama();
   buffers.push(still);eye=[0,1.99,.32+(gpu.soft?0:sin(t*.15)*.1)];yaw=0;pitch=-.027;
   dyn.place(1.636,.649,-3.19,PI+.87+.13*sin(t*.6),1.13);
   Art.hero(dyn,opt.color,.1*sin(t*2),.22+.11*sin(t*1.8),'axe');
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
   yaw=p.yaw;pitch=p.pitch;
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
   if(game.preview)Art.building(dyn,game.preview.n,game.preview.why?6:5,t);
   for(let m of game.mobs){
    dyn.place(m.x,m.y+.22+.123*sin(t*4),m.z,Math.atan2(p.x-m.x,m.z-p.z));
    dyn.gem(0,.59,0,.67,.77,.61,m.flash>0?0xe23557:0x332844);
    for(let j of [-1,1]){
     dyn.gem(.211*j,.69,-.556,.091,.143,.103,0x55ffeb,2,4);
     dyn.log([.335*j,.88,0],[.5*j,1.5,.03],.183,.01,0x9374a2,5);
    }
   }
   for(let v of [third?p:null,game.other])if(v&&distance(p,v)<72){
    dyn.place(v.x,v.y,v.z,v.yaw);
    Art.hero(dyn,v.color,v.moving?sin(v.walk):0,min(1,v.cd*2.6),v.tool);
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
   const swing=sin(clamp(p.cd/(p.tool==='sword'?.43:p.tool==='axe'?.61:.36),0,1)*PI);
   const pos=[min(.37,ratio*.256)-.21*swing,-.284+.128*swing+.017*(p.moving?sin(p.walk):0),-.63-.238*swing];
   arm.origin=eye;arm.axes=[right,up,mul(look,-1)];
   arm.log([.48,-.56,-.23],pos,.164,.084,Art.coats[p.color],7);
   arm.gem(...pos,.095,.1,.117,0xe8a66d);Art.implement(arm,p.tool,pos);
  }
  while(fires.length<16)fires.push(0,0,0,0);
  const env={eye,look,right,up,sun,horizon,day,dusk,light,dist:lobby?94:low?47:69,center:lobby?[0,0,-4]:[p.x,p.y,p.z],rain:wet,focal:[f/ratio,f],time:t,lit:!low,fires};
  gpu.render(env,buffers,dyn.a,arm.a);
  return {rain:wet,day,dusk,loaded:chunks.size};
 }
 return {frame,clear,soft:gpu.soft};
}
if(typeof module!=='undefined')module.exports=Scene;
