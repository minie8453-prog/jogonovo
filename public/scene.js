'use strict';
function Scene(canvas){
 const Motion=typeof module!=='undefined'?require('./motion.js'):globalThis.AvessoMotion;
 const Atlas=typeof module!=='undefined'?require('./atlasart'):AtlasArt;
 const gpu=GPU.create(canvas);
 const {hash,clamp,mix,distance,SIZE}=World;
 const {Mesh,tint,blend,add,mul,unit,cross}=Art;
 const {PI,sin,cos,min,max,abs,sqrt,hypot,floor}=Math;
 const TAU=PI*2,palette=[0x63764b,0x455c3e,0x556860,0xa7754c,0x435f4e];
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
   if(typeof col==='function'){
    const face=(u,v,w,ca,cb,cc)=>{
     g.tri(u,v,w,ca,8);g.data.set(cb,g.size-14);g.data.set(cc,g.size-4);
    };
    const A=tint(col(a),.784),C=tint(col(c),.784),D=col(d);
    face(mid,a,c,tint(col(mid),.416),A,C);
    face(a,b,d,A,col(b),D);face(a,d,c,A,D,C);
   }else{
    g.tri(mid,a,c,tint(col,.552),8);g.quad(a,b,d,c,tint(col,.787),8);
   }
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
 // Recorta uma face no nível da água. O mesmo algoritmo revela os estratos da escavação.
 function clip(poly,level,below,axis=1){
  const out=[];
  let prev=poly[poly.length-1];
  for(const v of poly){
   let a=prev[axis]-level,b=v[axis]-level;
   if(a*b<0)out.push(v.map((p,j)=>mix(p,prev[j],b/(b-a))));
   if(below?b<=0:b>=0)out.push(v);
   prev=v;
  }
  return out;
 }
 function waterFace(g,face){
  if(face.every(a=>a[1]>.02))return;
  let sub=clip(face,.023,true);
  for(const [level,id,c] of [[-.097,4,0xd2e3d6],[-.41,13,0x76a59a],[-1000,1,0x37686c]]){
   if(sub.length<3)break;
   const row=clip(sub,level,false);
   const flat=row.map(([x,h,z])=>[x,0,z]);
   for(let i=2;i<flat.length;i++){
    g.tri(flat[0],flat[i-1],flat[i],c,id);
    const start=g.size-30;
    // O canal vermelho armazena a profundidade interpolada.
    for(const [u,n] of [0,i-1,i].entries())g.data[start+u*10+6]=max(0,-row[n][1]);
   }
   sub=clip(sub,level,true);
  }
 }
 function strata(g,w,face,soil){
  const verts=face[0].length===4?face:face.map(([x,y,z])=>[x,y,z,w.amount(x,z)]);
  const point=verts.reduce((p,q)=>p[3]>q[3]?p:q);
  if(!point[3])return false;
  let rest=verts;
  const low=min(...verts.map(p=>p[3]));
  const draw=(poly,col)=>{
   for(let i=2;i<poly.length;i++)g.tri(poly[0],poly[i-1],poly[i],col,14);
  };
  for(let h=0;h<=Math.ceil(point[3])&&rest.length>=3;h++){
   if(h+.5<low)continue;
   const l=w.layer(point[0],point[2],h);
   const poly=clip(rest,h+.5,true,3);
   if(poly.length>=3){
    const c=h===0?soil:tint(l.col,(h%2?.99:.905)*(1-.012*h));
    draw(poly,c);
    if(['iron','glass','copper','diamond'].includes(l.mat)){
     const mul=clip(clip(poly,h-.08,false,3),h+.143,true,3);
     const color={diamond:0x7deafe,glass:0x70c6c0,iron:0xb4b6be,copper:0xc77a51}[l.mat];
     draw(mul.map(([x,y,z,d])=>[x,y+.016,z,d]),color);
    }
   }
   rest=clip(rest,h+.5,false,3);
  }
  return true;
 }
 function terrain(w,cx,cz,s,detail,viewer,low){
  const g=region.reset(),X=cx*SIZE,Z=cz*SIZE;
  const surfaces=Array.from({length:13},(_,i)=>Array.from({length:13},(_,j)=>{
   const x=X+i*2,z=Z+j*2,h=w.plane(x,z),t=w.biome(x,z),bed=w.natural(x,z);
   const l=World.noise(x/8,z/8,w.seed)*.73+World.noise(x/2.8,z/2.8,w.seed+19)*.27;
   let c=blend(palette[t],[0x9d925d,0x807849,0x7e8176,0xccac7d,0x6c7656][t],l);
   const rock=World.noise(x/13,z/13,w.seed+431);
   if(w.rocky(x,z))c=blend(c,t===3?0x986b50:0x7b7770,.88);
   if(w.land.precinct(x,z,15)){
    const v=w.land.precinct(x,z),dx=abs(v.x-x),dz=abs(v.z-z);
    if(dx<2.2||dz<2.3||dx<9&&dz<7)c=blend(c,0x9e825e,.81);
    else c=blend(c,0x6d7550,.64);
   }
   let rough=World.noise(x/3.72,z/3.72,w.seed+234);
   if(rough>.619)c=blend(c,t===3?0xb58661:0x917551,(rough-.619)*1.84);
   if(bed<.86)c=blend(c,bed<.084?0x6a7163:0xc9af80,clamp(1.32-bed*1.54,0,1));
   if(bed>22||bed>10&&t===2)c=blend(c,0xd1d5ca,clamp((bed-10)*.54,0,1));
   return {p:[x,h,z],q:[x,bed,z],c:tint(c,.834+.291*l),dug:w.depth(x,z)>0,bed};
  }));
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   const a=surfaces[i][j],b=surfaces[i+1][j],c=surfaces[i+1][j+1],d=surfaces[i][j+1],x=a.p[0]+1,z=a.p[2]+1;
   const y=(a.p[1]+c.p[1])/2,r=hash(x,z,381+w.seed),t=w.biome(x,z);
   const col=blend(a.c,c.c,.5),cut=a.dug||b.dug||c.dug||d.dug;
   if(w.fine(x,z)){
    // Somente a área alterada usa a malha fina de colisão.
    const patch=Array.from({length:11},(_,u)=>Array.from({length:11},(_,v)=>{
     const X=x-1+u/5,Z=z-1+v/5;
     return [X,w.elev(X,Z),Z,w.amount(X,Z)];
    }));
    for(let u=0;u<10;u++)for(let v=0;v<10;v++){
     const A=patch[u][v],B=patch[u+1][v],C=patch[u+1][v+1],D=patch[u][v+1];
     for(const tri of [[A,C,B],[A,D,C]]){
      if(!strata(g,w,tri,col))g.tri(...tri,col,8);
     }
    }
    for(const tri of [[a,c,b],[a,d,c]])if(tri.some(q=>q.bed<.027))waterFace(g,tri.map(q=>q.q));
    continue;
   }
   for(const tri of [[a,c,b],[a,d,c]]){
    if(!cut||!strata(g,w,tri.map(v=>v.p),col)){
     g.tri(tri[0].p,tri[1].p,tri[2].p,col,8);
     for(let v=0;v<3;v++)g.data.set(tri[v].c,g.size-24+10*v);
    }
    if(tri.some(v=>v.bed<.027))waterFace(g,tri.map(v=>v.q));
   }
   if(cut||w.land.precinct(x,z,14)||!detail||y<.042||s.base['g'+World.key(Math.round(x/3),Math.round(z/3))])continue;
   const green=tint(col,.757+r*.237);
   if(t===3||y<.67){
    if(r<.254)g.gem(x,y+.014,z,.163,.081,.118,t===3?0x976545:0x7d7163,0,5);
    if(y>.104&&y<.43&&r>.32){
     for(let l=0;l<7;l++){
      const u=x+.287*sin(l*4),v=z+.217*cos(l*4),h=w.height(u,v);
      const tip=[u+.137*sin(l),h+.421+.31*hash(i,l,j),v+.072];
      g.tri([u-.042,h-.021,v],[u+.041,h-.021,v],tip,l%2?0x77805a:0x657145,3);
      if(l%3===1)g.gem(...tip,.028,.109,.024,0x90663d,3,4);
     }
    }
    continue;
   }
   const meadow=World.noise(x/6,z/6,w.seed+2);
   if(r<.194){
    for(let f=1;f<=7;f++){
     const a=x+.69*sin(f*5),b=z+.84*cos(f*3.7),h=w.height(a,b)+.016;
     g.tri([a-.091,h,b-.04],[a+.159,h,b+.024],[a+.056,h+.004,b+.069],tint(col,f%2?.776:1.119),8);
    }
   }
   const count=meadow>.51?5:2;
   for(let f=0;f<count;f++){
    const dx=x+(hash(x,f+z,52)-.5)*1.95,dz=z+(hash(x,z,f+50)-.5)*1.94,dy=w.height(dx,dz)-.026;
    const H=(.114+r*.31)*(.52+meadow);
    for(let l=-2;l<=2;l++){
     const u=dx+.027*l;
     g.tri([u-.027,dy,dz+.037*l],[u+.033,dy,dz+.017*l],[u+.113*l+.016,dy+H*(1-.18*abs(l)),dz-.042],l%2?green:tint(col,1.21),3);
    }
    if(r>.774&&meadow>.424&&f%2===0){
     const bloom=t===1?0xd48c88:r>.893?0xd2a353:0xe8dfc7;
     for(let k=0;k<5;k++){
      const A=k*TAU/5;
      g.tri([dx,dy+H-.042,dz],[dx+.083*sin(A),dy+H+.023,dz+.083*cos(A)],[dx+.045*cos(A),dy+H+.009,dz-.059*sin(A)],bloom,3);
     }
     g.gem(dx,dy+H,dz,.032,.026,.032,0xbf944b,0,4);
    }
   }
  }
  // As bordas da sombra usam a cor interpolada do chão debaixo de cada vértice.
  const groundColor=([x,y,z])=>{
   const u=clamp((x-X)/2,0,11.999),v=clamp((z-Z)/2,0,11.999),i=floor(u),j=floor(v);
   const a=u-i,b=v-j,A=surfaces[i][j].c,B=surfaces[i+1][j+1].c,C=(a>b?surfaces[i+1][j]:surfaces[i][j+1]).c;
   return A.map((c,k)=>c*(1-max(a,b))+B[k]*min(a,b)+C[k]*abs(a-b));
  };
  for(let n of w.chunk(cx,cz)){
   if(s.cut[n.id])continue;
   if(Atlas.landmark(g,n,detail))continue;
   if(detail){
    const r=({shop:1.83,tree:1.68,bush:1.08,twig:.53,pebble:.489,crystal:.86})[n.k]||1.14;
    if(!w.fine(n.x,n.z)&&!w.depth(Math.round(n.x/2)*2,Math.round(n.z/2)*2))shade(g,n.x,n.z,r,w.height,groundColor);
    Art.node(g,n,n.k==='tree'&&distance(n,viewer)>(low?13:22)?'mid':true);
   }else if(n.k==='tree')Art.node(g,n,false);
  }
  return gpu.upload(g.a);
 }
 function diorama(){
  let g=new Mesh();
  const land=(x,z)=>.71+.063*x+.055*z+min(0,z+4)*.4+max(0,abs(x)-6)*.14;
  for(let x=-24;x<24;x++)for(let z=-18;z<6;z++){
   let h=land(x,z),r=hash(x,z,0);
   g.quad([x,h,z],[x,land(x,z+1),z+1],[x+1,land(x+1,z+1),z+1],[x+1,land(x+1,z),z],tint(h<.23?0xb18a56:0x697345,.78+.38*r));
   if(h<.61){
    const a=[x,h,z],b=[x+1,land(x+1,z),z],c=[x+1,land(x+1,z+1),z+1],d=[x,land(x,z+1),z+1];
    waterFace(g,[a,b,c]);waterFace(g,[a,c,d]);
   }
   if(h>.22&&r>.14)for(let j=0;j<11;j++){
    let X=x+hash(x,j,z),Z=z+hash(z,j,x+54),Y=land(X,Z);
    let ht=.105+hash(j,z,x)*.32;
    g.tri([X-.052,Y-.03,Z],[X+.059,Y-.03,Z],[X+.104,Y+ht,Z],tint(0x879256,.47+.57*r),3);
    if(j===0&&r>.72)g.gem(X,Y+ht,Z,.094,.07,.082,0xffc644,0,4);
   }
  }
  g.quad([-85,0,-18],[85,0,-18],[85,0,-89],[-85,0,-89],[2,0,0],1);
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
  shade(g,1.636,-3.19,.84,land,0x70754a);shade(g,.553,-2.48,1.09,land,0x70754a);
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
     w.near(x,z,3.65,n=>{
      if(s.cut[n.id])return;
      const h=y-n.y,d=hypot(n.x-x,n.z-z);
      if(n.k==='cottage'&&d<3.6&&h<5.7||n.k==='tree'&&h<7&&d<(h>1.8?2.5:.48)||n.k==='shop'&&d<1.7&&h<3)blocked=true;
     });
     if(blocked||w.height(x,z)+.32>y||game.sim.ground(x,z)>y||Object.values(s.base).some(b=>(b.k==='wall'||b.k==='window'||b.k==='roof'||b.k==='door'&&!b.open)&&hypot(b.x-x,b.z-z)<1.53&&b.y+b.h>y))break;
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
    const refreshTrees=b&&detail&&b.detail&&d<33&&hypot(b.focusX-p.x,b.focusZ-p.z)>(low?10:16);
    if((!b||refreshTrees||b.stamp!==w.stamp(i,j)||b.detail!==detail&&abs(d-(low?34:49))>3)&&(d<22||budget>0)){
     if(b)gpu.dispose(b);budget--;
     b=terrain(w,i,j,s,detail,p,low);
     Object.assign(b,{i,j,detail,focusX:p.x,focusZ:p.z,stamp:w.stamp(i,j),mask:w.chunk(i,j).filter(n=>s.cut[n.id]).map(n=>n.id).join('/')});chunks.set(id,b);
    }
    if(b){b.near=d<42;b.show=show;buffers.push(b)}
   }
   if(p.tool==='torch')fires.push(p.x,p.y+1.72,p.z,5+sin(t*8)*.31);
   for(let b of Object.values(s.base)){
    if(distance(b,p)>75)continue;
    if(game.preview?.replace?.id===b.id)continue;
    Art.building(dyn,b,0,t,w.height);
    if((b.k==='fire'||b.k==='gate'||b.k==='beacon')&&distance(b,p)<14&&fires.length<16)
     fires.push(b.x,b.y+1.46,b.z,b.k==='gate'?-4:4.3+sin(t*7)*.46);
   }
   if(!low)flock(dyn,p.x+21*sin(t*.137),p.y+12.978,p.z-19*cos(t*.137),t);
   if(game.preview){
    let {n,why}=game.preview;
    Art.building(dyn,n,why?6:5,t,w.height);
    // As cantoneiras marcam o quadrado de encaixe de 3 m.
    const col=why?0xff6045:0x5cffca;
    if(['bench','chest','fire'].includes(n.k)){
     dyn.place(n.x,n.y+.06,n.z,n.rot*PI/2);
     const [W,D]=n.k==='bench'?[1.05,.635]:n.k==='chest'?[.783,.586]:[.839,.839];
     for(const j of [-1,1]){
      dyn.log([W*j,0,D],[W*j,0,-D],.022,.022,col,4,2);
      dyn.log([-W,0,D*j],[W,0,D*j],.022,.022,col,4,2);
     }
     dyn.tri([-.153,0,-D-.05],[.153,0,-D-.05],[0,.018,-D-.304],col,2);
    }else if(n.k!=='window'){
    const X=Math.round(n.x/3)*3,Z=Math.round(n.z/3)*3;
    dyn.place();
    for(let j of [-1,1])for(let l of [-1,1]){
     const pt=(x,z)=>[x,max(n.y,w.height(x,z))+.073,z];
     let x=X+1.47*j,z=Z+1.47*l;
     dyn.log(pt(x,z),pt(x-.42*j,z),.028,.012,col,4,2);
     dyn.log(pt(x,z),pt(x,z-.42*l),.028,.012,col,4,2);
    }
    }
   }
   if(!game.preview&&['shovel','hammer','pick'].includes(p.tool)){
    const hit=game.sim.target(p,game.mobs,game.other);
    if(hit?.k==='ground'){
     const good=hit.kind==='soft'?p.tool==='shovel':hit.kind==='hard'&&p.tool!=='shovel';
     const col=good?0xdac899:0xc7805b;
     dyn.place();
     for(let i=0;i<16;i++){
      const pt=a=>{const x=hit.gx+.524*sin(a),z=hit.gz+.524*cos(a);return [x,w.height(x,z)+.041,z]};
      dyn.log(pt(i*TAU/16),pt((i+.71)*TAU/16),.012,.01,col,4,2);
     }
    }
   }
   for(let m of game.mobs)Atlas.beast(dyn,m,p,t);
   Atlas.spells(dyn,game,t,fires);
   for(let v of [third?p:null,game.other])if(v&&distance(p,v)<72){
    if(!v.swim&&v.y-w.height(v.x,v.z)<.1)shade(dyn,v.x,v.z,.59,w.height,palette[w.biome(v.x,v.z)]);
    dyn.place(v.x,v.y,v.z,v.yaw);
    const q=Motion.pose(v===p?game.motion:game.remoteMotion,v,t);
    Art.hero(dyn,v.color,q.step,q.swing,q.k,false,q);
   }
   for(let a of game.motion?.particles||[]){
    const age=game.motion.clock-a.start,r=.053*(1-age/a.life);
    dyn.place(a.x+a.vx*age,a.y+a.vy*age-5*age*age,a.z+a.vz*age,age*12);
    dyn.gem(0,0,0,r*.65,r*1.44,r*.69,a.col,a.wood||a.soil?0:2,3);

   }
  }
  if(!lobby&&wet>.04){
   // Salpicos posicionados no chão e ondulações no rio, com oclusão 3D.
   dyn.place();
   const centerX=Math.round(p.x/9)*9,centerZ=Math.round(p.z/9)*9;
   for(let j=0;j<(low?68:172)*wet;j++){
    const x=centerX+25*hash(j,746)-12,z=centerZ+25*hash(873,j)-12;
    const dx=x-p.x,dz=z-p.z;
    if(dx*sin(yaw)-dz*cos(yaw)<-.6||hypot(dx,dz)>12.5)continue;
    const grid=World.key(Math.round(x/3),Math.round(z/3));
    if(s.base['r'+grid])continue;
    const water=w.wet(x,z)&&!s.base['g'+grid];
    const y=water?.051:game.sim.ground(x,z)+.034,u=(t*(water?1.2:2.44)+j*.637)%1;
    if(water){
     const L=.082+u*.325;
     for(let i=0;i<8;i++){
      const pt=(k,r)=>[x+sin(k*PI/4)*r,y,z+cos(k*PI/4)*r];
      dyn.tri(pt(i,L),pt(i+1,L),pt(i+1,L+.023*(1-u)),0xabc3c0);
     }
    }else{
     const h=.154*4*u*(1-u);
     for(let side of [-1,1])dyn.tri([x+side*.094*u,y+h,z],[x+side*.13*u,y+h+.019,z],[x+side*.11*u,y+.69*h,z+.021],0xadbab4);
    }
   }
  }
  const look=[sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)],right=[cos(yaw),0,sin(yaw)],up=cross(right,look);
  const a=lobby?.178:(s.time/720-.25)*PI*2,day=clamp(.56+sin(a)*2.52,0,1),dusk=max(0,1-abs(sin(a))*2.66);
  const sun=lobby?unit([.201,.235,-1]):unit([cos(a)*.72,max(.085,abs(sin(a))),-cos(a)*.76]);
  wet=mix(wet,!lobby&&s.rain?1:0,min(1,dt*.57));
  let horizon=blend(blend(0x3b4860,0xc5d5da,day),0xe7b085,dusk*.932);
  if(lobby)horizon=blend(0xf98967,0xffc673,.48);
  horizon=blend(horizon,0x73818a,wet*.81);
  let light=tint(blend([1,.97,.83],[1.3,.65,.31],dusk),(.21+day*.86)*(1-wet*.76));
  const f=lobby?min(1.68,ratio*1.08):1.32;
  if(!lobby&&!third){
   const q=Motion.pose(game.motion,p,t);
   if(game.snack&&q.k==='hand'&&!game.motion?.cycle&&World.food(p)){
    q.k=World.food(p);q.xyz=[.406,-.33,-.791];q.rot=[0,-.18,-.22];
   }
   arm.origin=eye;arm.axes=[right,up,mul(look,-1)];
   q.xyz[0]*=min(1,ratio/1.38);
   if(!p.swim&&!game.part&&q.k!=='hand'){
    if(!opt.low)Motion.trail(arm,q,ratio);
    Art.implement(arm,q.k,q.xyz,q.rot,q.k==='sword'?.84:1,t,q);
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
