'use strict';
function Scene(canvas){
 const Motion=typeof module!=='undefined'?require('./motion.js'):globalThis.AvessoMotion;
 const Atlas=typeof module!=='undefined'?require('./atlasart'):AtlasArt;
 const Out=typeof module!=='undefined'?require('./outlands'):Outlands;
 const Wild=typeof module!=='undefined'?require('./wildlife'):Wildlife;
 const MarineArt=typeof module!=='undefined'?require('./marine'):Marine;
 const Oceanic=World.V.sea;
 const gpu=GPU.create(canvas);
 const {hash,clamp,mix,distance,SIZE}=World;
 const {Mesh,tint,blend,add,mul,unit,cross}=Art;
 const {PI,sin,cos,min,max,abs,sqrt,hypot,floor}=Math;
 const TAU=PI*2,palette=[0x66853d,0x30573c,0x536c62,0xb57545,0x37694f];
 const changing=new Mesh(330000),hands=new Mesh(45000),region=new Mesh(330000),waterMesh=new Mesh(36000);
 let turn=0,spin=0;
 let chunks=new Map(),lastQuality,lastWorld,wet=0,still,revision='';
 function clear(){doors.clear();clearGrass();for(let b of chunks.values())gpu.dispose(b);chunks.clear()}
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
 // Quatro células por eixo no horizonte. As bordas mantêm os mesmos vértices
 // de 2 m do terreno próximo para as duas malhas se encontrarem sem fendas.
 function horizonMesh(w,cx,cz,s){
  const g=region.reset(),water=waterMesh.reset(),cache=new Map();
  let above=false;
  function vertex(i,j){
   const id=i*25+j;
   if(!cache.has(id)){
    const x=cx*SIZE+i,z=cz*SIZE+j,h=w.plane(x,z);
    if(h>-.1)above=true;
    cache.set(id,{p:[x,h,z],q:[x,w.natural(x,z),z]});
   }
   return cache.get(id);
  }
  for(let i=0;i<24;i+=6)for(let j=0;j<24;j+=6){
   const mid=vertex(i+3,j+3),[x,h,z]=mid.p,b=w.biome(x,z);
   const c=h<-.12?0x537878:h<.73?0xccb282:h>22||b===2&&h>10?0xc7d4ce:w.rocky(x,z)?0x78776e:palette[b];
   const ring=[];
   for(const [u,v,dx,dz,edge] of [[i,j,0,1,i===0],[i,j+6,1,0,j===18],[i+6,j+6,0,-1,i===18],[i+6,j,-1,0,j===0]]){
    for(let k=0;k<6;k+=edge?2:6)ring.push(vertex(u+dx*k,v+dz*k));
   }
   for(let k=0;k<ring.length;k++){
    const a=ring[k],d=ring[(k+1)%ring.length];
    g.tri(mid.p,a.p,d.p,c,h<.73?19:16+b);
    if(Math.min(mid.q[1],a.q[1],d.q[1])<.027)waterFace(water,[mid.q,a.q,d.q]);
   }
  }
  for(const n of w.chunk(cx,cz)){
   if(s.cut[n.id])continue;
   if(n.k==='tree'){
    const f=.83+n.r*.39,h=n.b===3?3:n.b===2?6:4.9;
    g.place(n.x,n.y,n.z,0,f);
    g.log([0,-.82,0],[0,h,0],.24,.115,0x503831,4);
    if(n.b!==3)g.gem(0,h-.35,0,1.94,n.b===2?3.01:2.1,1.87,[0x507040,0x28513a,0x46706b,0x74734c,0x35604f][n.b],0,5);
   }else if(n.k==='shop'||n.k==='cottage')Atlas.landmark(g,n,false);
  }
  const block=gpu.upload(g.a);block.above=above;
  if(water.size)block.water=gpu.upload(water.a);
  return block;
 }
 // Silhuetas para além do limite dos modelos articulados.
 function silhouette(g,v,t,animal){
  const fly=v.type===7||v.type===1,stone=v.type===8,biped=stone||v.type===6||v.type===9;
  const h=animal?(v.kind==='hen'?.49:1.28):stone?2.56:biped?1.84:fly?1:v.type===10?1.12:.84;
  const c=animal?(v.kind==='hen'?0xe0c7a4:0x805642):[0x8f6744,0xd6943f,0x708084,0x9a5035,0x457662,0x8d74bc,0x5f5265,0x392d47,0x5d5c63,0x683866,0x91583a,0xb9674d][v.type]||0x637275;
  g.place(v.x,v.y,v.z,v.yaw||0,h);
  g.gem(0,.48,0,biped?.278:.33,.338,biped?.193:.52,c,0,4);
  g.gem(0,biped?.864:.69,biped?-.043:-.407,.18,.195,.216,tint(c,1.24),0,4);
  for(let j of [-1,1]){
   if(fly)g.tri([0,.49,.31],[0,.62,-.34],[j*1.32,.69+.36*sin(8*t),.13],c);
   else g.log([j*.14,.31,0],[j*.166,0,.088*j],.107,.065,0x3d3235,4);
  }
  g.place();
 }
 function terrain(w,cx,cz,s,detail,viewer,low,treeRange,reefLevel){
  const water=waterMesh.reset(),g=region.reset(),X=cx*SIZE,Z=cz*SIZE;
  const rockColor=new Map();
  // Só as faces que atravessam a divisa entre estratos precisam de recorte.
  function digFace(tri,col){
   const [a,b,c]=tri;
   const d=Math.round(a[3]);
   if(d!==Math.round(b[3])||d!==Math.round(c[3]))return strata(g,w,tri,col);
   if(!d)return g.tri(a,b,c,col,8);
   const x=Math.round(a[0]/2)*2,z=Math.round(a[2]/2)*2,id=x+','+z+','+d;
   let color=rockColor.get(id);
   if(!color){
    const layer=w.layer(x,z,d);
    if(['iron','glass','copper','diamond'].includes(layer.mat))color='vein';
    else color=tint(layer.col,(d%2?.99:.905)*(1-.012*d));
    rockColor.set(id,color);
   }
   if(color==='vein')strata(g,w,tri,col);
   else g.tri(a,b,c,color,14);
  }
  const surfaces=Array.from({length:13},(_,i)=>Array.from({length:13},(_,j)=>{
   const x=X+i*2,z=Z+j*2,h=w.plane(x,z),t=w.biome(x,z),bed=w.natural(x,z);
   const l=World.noise(x/8,z/8,w.seed)*.73+World.noise(x/2.8,z/2.8,w.seed+19)*.27;
   let c=blend(palette[t],[0x9ea553,0x6f8c3e,0x7e8176,0xccac7d,0x6c7656][t],l);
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
   const area=w.regions.zone(x,z);
   if(area){
    const d=hypot(x-area.x,z-area.z);
    const tone=area.k===0?(bed<1.53?0xd4b57e:0x65925e):area.k===1?0x396149:area.k===2?0xbaccdb:0x635c6b;
    c=blend(c,tone,clamp((area.r-d)/9,0,.91));
   }
   if(bed<-.14){
    const habitat=w.ocean.habitat(x,z,bed);
    const sand=[0xe3d2a3,0x548d75,0x426b86,0x233756,0x354758,0x9fba7c,0x53344b,0x648e91,0x548081][habitat];
    c=blend(sand,habitat===6?0x211f35:0x426264,clamp(rock*.87+.43*rough-.33,0,.77));
   }
   else if(bed<1.1&&w.ocean.shore(x,z)<11)c=blend(c,0xe4c891,.87);
   else if(bed>1.1&&hypot(x,z)>165&&w.ocean.coast(x,z).k===1)c=blend(c,0xc6e0ef,.76);
   return {p:[x,h,z],q:[x,bed,z],c:tint(c,.834+.291*l),dug:w.depth(x,z)>0,bed};
  }));
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   const a=surfaces[i][j],b=surfaces[i+1][j],c=surfaces[i+1][j+1],d=surfaces[i][j+1],x=a.p[0]+1,z=a.p[2]+1;
   const y=(a.p[1]+c.p[1])/2,r=hash(x,z,381+w.seed),t=w.biome(x,z);
   const col=blend(a.c,c.c,.5),cut=a.dug||b.dug||c.dug||d.dug;
   if(w.local(x,z)){
    w.shell(x-1,z-1,tri=>digFace(tri,col));
    for(const tri of [[a,c,b],[a,d,c]])if(tri.some(q=>q.bed<.027))waterFace(water,tri.map(q=>q.q));
    continue;
   }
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
    for(const tri of [[a,c,b],[a,d,c]])if(tri.some(q=>q.bed<.027))waterFace(water,tri.map(q=>q.q));
    continue;
   }
   for(const tri of [[a,c,b],[a,d,c]]){
    if(!cut||!strata(g,w,tri.map(v=>v.p),col)){
     g.tri(tri[0].p,tri[1].p,tri[2].p,col,y<.67||w.rocky(x,z)?(y<.67?19:21):16+t);
     for(let v=0;v<3;v++)g.data.set(tri[v].c,g.size-24+10*v);
    }
    if(tri.some(v=>v.bed<.027))waterFace(water,tri.map(v=>v.q));
   }
   if(!cut&&y<-.55&&reefLevel>=0&&!w.ocean.roof(x,z,2)&&w.wet(x,z)){
    const u=x+1.49*(hash(x,z,833+w.seed)-.5),v=z+1.49*(hash(x,z,719+w.seed)-.5);
    const h=w.height(u,v),zone=w.ocean.habitat(u,v,h);
    const patch=clamp(2.3*World.noise(u/9,v/9,w.seed+734)-.66,0,1);
    if(h<-.57)MarineArt.garden(g,u,h,v,r,hash(x,z,578+w.seed),reefLevel,zone,patch);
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
    if(!low&&!w.local(n.x,n.z)&&!w.fine(n.x,n.z)&&!w.depth(Math.round(n.x/2)*2,Math.round(n.z/2)*2))shade(g,n.x,n.z,r,w.height,groundColor);
    if(!Out.node(g,n,true))Art.node(g,n,n.k==='tree'&&distance(n,viewer)>treeRange?'mid':true);
   }else if(n.k==='tree'&&!Out.node(g,n,false))Art.node(g,n,false);
   else if(['ore','copperRock','rock','crystal','shop','shell'].includes(n.k)){
    const size=n.k==='shop'?1.35:n.k==='shell'?.46:.83;
    g.gem(n.x,n.y+.23*size,n.z,size,size*.85,size,({crystal:0x66bfcc,shop:0xbd714c,shell:0xcc6445,copperRock:0x896657})[n.k]||0x777d7d);
   }
  }
  // A borda do poço é estática e pertence ao lote que contém o seu centro.
  if(water.a.length)for(const q of w.ocean.refuges(X+SIZE*.5,Z+SIZE*.5,SIZE*.72)){
   if(floor(q.x/SIZE)===cx&&floor(q.z/SIZE)===cz)MarineArt.refuge(g,q);
  }
  const block=gpu.upload(g.a);
  block.above=surfaces.some(row=>row.some(v=>v.p[1]>-.1));
  if(water.a.length)block.water=gpu.upload(water.a);
  return block;
 }
 // Pequenos lotes independentes do terreno evitam reconstruir árvores ao mudar o nível de detalhe.
 const grass=new Map(),doors=new Map();
 function clearGrass(){for(const b of grass.values())gpu.dispose(b);grass.clear()}
 // Composição de folhas dobradas, flores em espiga e ramos de sombra.
 function herbs(g,kind,b,variant){
  const colors=[0xffdd85,0xff8790,0xa9bcff,0xff7149,0xe7b5fe];
  const tone=variant?[0xfff8d5,0xffce71,0xe7dffd,0xffc857,0x98e5ef][b]:colors[b];
  const leaf=(o,az,L,H,width,c)=>{
   const u=sin(az)*L,v=cos(az)*L;
   const tip=[o[0]+u,o[1]+H,o[2]+v],mid=[o[0]+u*.49,o[1]+H*.63+width*.51,o[2]+v*.49];
   for(const j of [-1,1]){
    let edge=[mid[0]+j*width*cos(az),mid[1]-width*.42,mid[2]-j*width*sin(az)];
    const col=j===1?c:tint(c,.76);
    g.tri(o,edge,mid,col,3);g.tri(mid,edge,tip,col,3);
   }
  };
  if(kind==='shrub'){
   for(let l=0;l<7;l++){
    const a=l*2.4,x=.34*sin(a),z=.34*cos(a),h=.43+.13*cos(l*3.26);
    g.tri([0,0,0],[.044,0,.012],[x,h,z],0x604928,3);
    for(let i=1;i<=5;i++){
     const o=[x*i*.184,h*i*.184,z*i*.184];
     leaf(o,a+(i%2?1:-1)*1.04,.232,.13,.102,blend(0x244e36,b===4?0x6caa88:0x9bb647,i*.161));
    }
   }
  }else if(kind==='fern'){
   for(let l=0;l<6;l++){
    const a=l*2.4,x=sin(a),z=cos(a),h=.28+.09*cos(l);
    for(let i=0;i<6;i++){
     const u=i/6,v=u+1/6,o=[x*u*.55,h*sin(u*2.36),z*u*.55],tip=[x*v*.55,h*sin(v*2.36),z*v*.55];
     const c=blend(0x2b6745,0x9fbf59,u);
     g.tri(o,[o[0]+.018*z,o[1],o[2]-.018*x],tip,c,3);
     for(const j of [-1,1])g.tri(o,tip,[tip[0]+j*z*(.113-.076*u),tip[1]+.028,tip[2]-j*x*(.113-.076*u)],c,3);
    }
   }
  }else if(kind==='spike'){
   for(let k=0;k<3;k++){
    const x=.09*k,z=(k%2)*.08,h=.61-.07*k;
    g.tri([x-.014,0,z],[x+.014,0,z],[x,h,z],0x527544,3);
    for(let i=0;i<7;i++){
     let a=2.4*i;
     if(i<2)leaf([x,.12,z],a,.18,.19,.041,0x73934b);
     else g.gem(x+.029*sin(a),h-.24+.034*i,z+.026*cos(a),.038,.059,.037,i>5?blend(tone,0xffffff,.27):tone,3,4);
    }
   }
  }else{
   const desert=b===3,h=desert?.24:.39;
   if(desert)for(let i=0;i<13;i++)leaf([0,0,0],i*2.4,.31-i*.018,.12+i*.011,.067,i%2?0x65947c:0x91a577);
   else for(let j=0;j<3;j++)leaf([0,.09,0],j*2.4,.18,.11,.042,0x85a44b);
   g.tri([-.014,0,0],[.014,0,0],[0,h,0],0x658437,3);
   for(let l=0;l<8;l++)leaf([0,h,0],l*.785,.112,variant?.032:.078,.039,tone);
   g.gem(0,h+.025,0,.046,.034,.046,0xf5a53c,3,5);
  }
 }

 function meadowTile(w,s,X,Z,level){
  const g=region.reset(),seed=w.seed+981;
  for(let i=X;i<X+6;i++)for(let j=Z;j<Z+6;j++){
   const area=w.regions.zone(i,j);
   if(area?.k===3||area?.k===2||area?.k===1&&hypot(i-area.x,j-area.z)<12||area?.k===0&&w.height(i,j)<1.36)continue;
   const type=area?area.k===1?1:0:w.biome(i,j);
   if(w.land.precinct(i,j,13)||w.local(i,j)||w.fine(i,j)||w.depth(i,j))continue;
   const rock=w.rocky(i,j),lush=World.noise(i/5,j/5,seed);
   const forest=type===1||type===4,r0=hash(i,j,seed+194);
   if(level&&r0<(type===3?.057:rock?.047:forest?.51:.216)){
    const x=i+hash(i,j,seed+83),z=j+hash(i,j,seed+91),y=w.height(x,z);
    if(y>.21&&!s.base['g'+World.key(Math.round(x/3),Math.round(z/3))]){
     const kind=type===3?'bloom':forest&&r0>.33?'shrub':forest&&r0>.174?'fern':type===2||lush>.536?'spike':'bloom';
     const variant=hash(i,j,seed+87)>.48;
     g.place(x,y-.022,z,11*r0,(.56+.68*hash(i,j,seed+12))*(forest?1.21:1));
     g.piece('flora-'+kind+type+variant,m=>herbs(m,kind,type,variant));g.place();
    }
   }
   if(type===3)continue;
   const n=([1,4,7][level]+floor(lush*level*2.5)+(forest?level+1:0))*(rock?.16:1);
   const col=blend([0x64813a,0x387140,0x4e7860,0xaa9457,0x347254][type],type===1?0x90ab4b:0xb0b859,lush*.84);
   for(let k=0;k<n;k++){
    const rnd=v=>hash(i*39+k,j*41+v,seed),r=rnd(0);
    if(n<1&&r>=n)continue;
    const x=i+rnd(1),z=j+rnd(2),y=w.height(x,z)-.021;
    if(y<.51||s.base['g'+World.key(Math.round(x/3),Math.round(z/3))])continue;
    const height=(.127+.219*r)*(.63+lush*.89)*(forest?1.28:1),h=rock?height*.61:height;
    const c=tint(col,.81+.38*rnd(3)),dark=tint(c,.62),tip=blend(c,0xd9d97c,.32);
    for(let l=0;l<(level===2?5:level===1?4:3);l++){
     const a=2.4*l+r*7,dx=sin(a),dz=cos(a),off=.029*l;
     const x0=x+off*dx,z0=z+off*dz,H=h*(1-l*.108),spread=H*(.13+l*.168);
     const d=level===2?.021:level===1?.038:.064;
     const root=[x0-d*dz,y,z0+d*dx],side=[x0+d*dz,y,z0-d*dx];
     const peak=[x0+spread*dx+.032,y+H,z0+spread*dz];
     if(level!==2){g.tri(root,side,peak,c,3);continue}
     const bend=[x0+spread*.28*dx,y+H*.59,z0+spread*.28*dz];
     const L=[bend[0]-d*.63*dz,bend[1],bend[2]+d*.63*dx],R=[bend[0]+d*.63*dz,bend[1],bend[2]-d*.63*dx];
     g.tri(root,side,L,dark,3);g.tri(side,R,L,c,3);g.tri(L,R,peak,tip,3);
    }
    if(!level||rock)continue;
    if(k===0&&r<.19){
     // Rosetas com lâmina dobrada e nervura central.
     for(let l=0;l<9;l++){
      const a=l*2.4+r*5,dx=sin(a),dz=cos(a),D=.29+.18*sin(l*.54),H=.29+.119*cos(a);
      const stem=[x,y,z],heart=[x+dx*D*.48,y+H,z+dz*D*.48],end=[x+dx*D,y+H*.77,z+dz*D];
      for(const side of [-1,1]){
       const rim=[heart[0]+side*dz*.069,heart[1]-.049,heart[2]-side*dx*.069];
       const green=side===1?0x48773a:0x76a447;
       g.tri(stem,rim,heart,green,3);g.tri(heart,rim,end,green,3);
      }
     }
    }else if(r>.979&&lush>.47){
     const H=y+h+.124,bloom=type===1?0xe98a94:rnd(7)>.54?0xffbd52:0xfff4c6;
     g.tri([x-.012,y,z],[x+.012,y,z],[x,H,z],0x59893b,3);
     for(let l=0;l<5;l++){
      const a=l*1.257;
      g.tri([x,H,z],[x+.089*sin(a),H+.058,z+.089*cos(a)],[x+.066*sin(a+.92),H+.029,z+.066*cos(a+.92)],bloom,3);
     }
    }
   }
  }
  return gpu.upload(g.a);
 }
 function pasture(w,s,eye,yaw,quality,ratio,buffers,radius){
  const X=floor(eye[0]/6),Z=floor(eye[2]/6),limit=Math.ceil(radius/6);
  const tasks=[],forward=sin(yaw),north=-cos(yaw),fov=1.07*ratio/1.32;
  for(const [id,b] of grass)if(abs(b.i-X)>limit||abs(b.j-Z)>limit){gpu.dispose(b);grass.delete(id)}
  for(let i=X-limit;i<=X+limit;i++)for(let j=Z-limit;j<=Z+limit;j++){
   const dx=i*6+3-eye[0],dz=j*6+3-eye[2],d=hypot(dx,dz),ahead=dx*forward+dz*north;
   if(d>radius+3||ahead< -5||abs(dx*north-dz*forward)>max(0,ahead)*fov+7)continue;
   const level=d<([4,8,11,13][quality])?2:d<radius*.74?1:0;
   tasks.push({i,j,d,level});
  }
  let budget=grass.size?2:5;
  for(const {i,j,d,level} of tasks.sort((a,b)=>a.d-b.d)){
   const id=World.key(i,j),stamp=w.stamp(floor(i/4),floor(j/4));
   let b=grass.get(id);
   if(b&&b.stamp!==stamp){gpu.dispose(b);grass.delete(id);b=null}
   if((!b||b.level!==level)&&budget>0){
    if(b)gpu.dispose(b);
    b=meadowTile(w,s,6*i,6*j,level);
    Object.assign(b,{i,j,stamp,level,near:false,show:true});grass.set(id,b);budget--;
   }
   if(b)buffers.push(b);
  }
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
  const {quality,viewRange:horizonRange,detailRange,treeRange,creatureRange,reefRange,grassRange,meshRange}=Oceanic.graphics(opt,gpu.soft);
  const lobby=!game,low=quality===0,high=quality>=2;
  if(game?.sim.fauna)game.sim.fauna.sight=creatureRange;
  let p=game?.p,w=game?.w,s=game?.s,eye,yaw,pitch,third=game?.third;
  const config=[quality,horizonRange,detailRange,treeRange,reefRange].join(',');
  const rw=canvas.clientWidth,rh=canvas.clientHeight,ratio=rw/rh;
  const density=clamp((opt.scale||[87,96,100,100][quality])/100,.55,1)*(gpu.soft?min(1,(opt.low?570:840)/rw,540/rh):min(devicePixelRatio||1,(low?1050:high?2160:1620)/rw,low?.84:high?1.45:1.08));
  if(canvas.width!==floor(rw*density)||canvas.height!==floor(rh*density)){canvas.width=floor(rw*density);canvas.height=floor(rh*density)}
  const buffers=[],dyn=changing.reset(),arm=hands.reset(),fires=[];
  if(lobby){
   if(!still)still=diorama();
   buffers.push(still);eye=[0,1.99,.32+(gpu.soft?0:sin(t*.15)*.1)];yaw=0;pitch=-.027;
   flock(dyn,4+sin(t*.134)*9,8.64,-22,t);
   spin+=Math.min(1,dt*7)*(turn-spin);
   dyn.place(1.636,.649,-3.19,PI+.87+spin+.13*sin(t*.6),1.13);
   Art.hero(dyn,opt.color,0,0,'torch',false,{style:opt.style,time:t,wrist:[.435,.123+.033*sin(t*1.9),-.264],angles:[.03,-.15,.024*sin(t*2)]});
   Art.building(dyn,{x:.553,y:.591,z:-2.48,k:'fire',rot:0},0,t);
   fires.push(.553,1.44,-2.48,1.47+.19*sin(t*7),4.18,2,-4.88,-1.8);
   for(let j=0;j<55;j++){
    let a=t*.8+j*5.157,h=(j*.712+t*.54)%2.5;
    dyn.place(.55+sin(a)*h*.34,.92+h,-2.56+.23*cos(a*2));
    dyn.gem(0,0,0,.014,.024,.014,0xffc554,2,3);
   }
  }else{
   if(w!==lastWorld||config!==lastQuality){lastQuality=config;clear();lastWorld=w;revision=''}
   let version=Object.keys(s.cut).length+'.'+s.day;
   if(version!==revision){
    for(let [id,b] of chunks)if(b.mask!==w.chunk(b.i,b.j).filter(n=>s.cut[n.id]).map(n=>n.id).join('/')){gpu.dispose(b);chunks.delete(id)}
    revision=version;
   }
   yaw=p.yaw;pitch=p.pitch+(game.motion?.kick||0);
   eye=[p.x,p.y+1.55+(p.moving?.044*sin(p.walk):0),p.z];
   if(game.correction){
    for(let i=0;i<3;i++)eye[i]+=game.correction[i]*=Math.exp(-dt*18);
   }
   if(p.pinned||p.punch){
    third=false;eye[1]=p.y+.531+(p.punch?.42*(1-p.punch/.59):.025*sin(t*14));pitch=.228+.047*sin(t*11);
   }
   if(p.boat?.on){
    yaw=p.boat.yaw+(game.pan||0);
    pitch=clamp(p.pitch,-1.04,.79);
    if(third){
     pitch=clamp(pitch,-.86,-.16);
     const range=10.6*cos(pitch);
     eye=[p.x-range*sin(yaw),2.34-10.6*sin(pitch),p.z+range*cos(yaw)];
    }else{
     MarineArt.boatPose(dyn,p.boat,t,()=>{eye=dyn.pt([0,2.16,.16])});
    }
   }else if(third){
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
     if(w.regions.cavern(x,z)?.wall||y>(w.regions.cavern(x,z)?.ceiling??Infinity)||blocked||w.inside(x,y-.32,z)||(p.dive?w.ocean.blocked(x,y,z,.26)||y>-.08:game.sim.ground(x,z,y-.32)>y)||Object.values(s.base).some(b=>(World.panels.includes(b.k)&&!b.open||World.roofs.includes(b.k))&&hypot(b.x-x,b.z-z)<1.53&&b.y+b.h>y))break;
     eye=[x,y,z];armLength=a;
    }
    if(armLength<1.15){eye=[p.x,p.y+1.55,p.z];third=false}
    else{
     const sx=target[0]-eye[0],sz=target[2]-eye[2];
     yaw=Math.atan2(sx,-sz);pitch=Math.atan2(target[1]-eye[1],hypot(sx,sz));
    }
   }
   const cx=floor(p.x/SIZE),cz=floor(p.z/SIZE),rad=Math.ceil((horizonRange+12)/SIZE);
   for(let [id,b] of chunks)if(abs(b.i-cx)>rad||abs(b.j-cz)>rad){gpu.dispose(b);chunks.delete(id)}
   let todo=[];
   for(let i=cx-rad;i<=cx+rad;i++)for(let j=cz-rad;j<=cz+rad;j++){
    let id=World.key(i,j),dx=(i+.5)*SIZE-eye[0],dz=(j+.5)*SIZE-eye[2],d=hypot(dx,dz);
    let detail=d<detailRange,show=d<horizonRange+19&&(d<28||sin(yaw)*dx-cos(yaw)*dz>-.12*d-15);
    if(!show&&d>min(horizonRange+12,creatureRange+17))continue;
    const priority=d+(!show&&d>35?70:0)+(chunks.has(id)&&d>36?23:0);
    todo.push({i,j,id,d,show,detail,priority});
   }
   let budget=chunks.size?[2,3,4,5][quality]:6;
   for(let {i,j,id,d,show,detail} of todo.sort((a,b)=>a.priority-b.priority)){
    let b=chunks.get(id);
    // Histerese nas transições para evitar recarregar uma região ao oscilar na borda.
    const within=(level,r)=>d<r+(b?.reefLevel>=level?3:0);
    const reefLevel=!within(0,reefRange+12)?-1:!low&&within(2,high?31:24)?2:within(1,low?22:high?55:40)?1:0;
    const far=d>max(detailRange+12,reefRange+14,low?56:92)+(b?.far?-3:3);
    const reefChange=b?.water&&b.reefLevel!==reefLevel;
    const refreshTrees=b&&detail&&b.detail&&d<treeRange+12&&hypot(b.focusX-p.x,b.focusZ-p.z)>(low?10:16);
    if((!b||b.far!==far||reefChange||refreshTrees||b.stamp!==w.stamp(i,j)||b.detail!==detail&&abs(d-detailRange)>3)&&(d<22||budget>0)){
     if(b)gpu.dispose(b);budget--;
     b=far?horizonMesh(w,i,j,s):terrain(w,i,j,s,detail,p,low,treeRange,reefLevel);
     Object.assign(b,{i,j,far,detail,reefLevel,focusX:p.x,focusZ:p.z,stamp:w.stamp(i,j),mask:w.chunk(i,j).filter(n=>s.cut[n.id]).map(n=>n.id).join('/')});chunks.set(id,b);
    }
    if(b){b.near=d<42;b.reflect=d<min(horizonRange,[0,58,84,110][quality]);b.show=show;buffers.push(b)}
   }
   if(!p.dive&&opt.grass!==false)pasture(w,s,eye,yaw,quality,ratio,buffers,grassRange);
   const area=w.regions.zone(p.x,p.z);
   game.lands??=w.regions.nearest(p.x,p.z);
   if(!game.focus||distance(p,game.focus)>100){game.focus={x:p.x,z:p.z};game.lands=w.regions.nearest(p.x,p.z)}
   for(const q of game.lands)if(q.k&&distance(p,q)<horizonRange+21)Out.den(dyn,q,t);
   if(area?.k===3&&distance(p,area)<23){
    fires.push(area.x,area.y+3.2,area.z,-3.85,area.x,area.y+2,area.z+16,-4.7);
   }
   if(area?.k===2)for(let i=0;i<(low?45:154);i++){
    const x=p.x+hash(i,22)*22-11+.34*sin(t+i),z=p.z+hash(24,i)*22-11,y=p.y+10-((i*.531+t*.92)%11);
    dyn.place(x,y,z);dyn.gem(0,0,0,.024,.032,.024,0xe5f8ff,2,3);
   }
   if(p.tool==='torch')fires.push(p.x,p.y+1.72,p.z,5+sin(t*8)*.31);
   for(let b of Object.values(s.base)){
    if(distance(b,p)>horizonRange+4)continue;
    if(game.preview?.replace?.id===b.id)continue;
    if(World.doors.includes(b.k)){
     const pos=doors.get(b.id)??0,open=pos+clamp((b.open?1:0)-pos,-dt*3.3,dt*3.3);
     doors.set(b.id,open);Art.building(dyn,{...b,angle:open*open*(3-2*open)},0,t,w.height);
    }else if(b.k==='lamp'){
     const glow=clamp((.18-sin((s.time/720-.25)*TAU))*4,0,1);
     Art.building(dyn,{...b,glow},0,t,w.height);
     if(glow&&distance(b,p)<13&&fires.length<16)fires.push(b.x,b.y+1.94,b.z,4.36*glow);
    }else Art.building(dyn,b,0,t,w.height);
    if(['forge','altar'].includes(b.k)&&distance(b,p)<11&&fires.length<16)fires.push(b.x,b.y+1.44,b.z,b.k==='forge'?3.6:-2.5);
    if((b.k==='fire'||b.k==='gate'||b.k==='beacon')&&distance(b,p)<14&&fires.length<16)
     fires.push(b.x,b.y+1.46,b.z,b.k==='gate'?-4:4.3+sin(t*7)*.46);
   }
   if(!low)flock(dyn,p.x+21*sin(t*.137),p.y+12.978,p.z-19*cos(t*.137),t);
   if(game.preview){
    let {n,why}=game.preview;
    Art.building(dyn,n,why?6:5,t,w.height);
    // As cantoneiras marcam o quadrado de encaixe de 3 m.
    const col=why?0xff6045:0x5cffca;
    if(['bench','chest','fire','lamp','forge','altar'].includes(n.k)){
     dyn.place(n.x,n.y+.06,n.z,n.rot*PI/2);
     const [W,D]=n.k==='bench'?[1.05,.635]:n.k==='lamp'?[.33,.33]:n.k==='chest'?[.783,.586]:[.839,.839];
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
     const n=hit.normal,u=unit(cross(n,abs(n[1])>.9?[1,0,0]:[0,1,0])),v=cross(n,u);
     const pt=a=>[hit.x,hit.y,hit.z].map((x,i)=>x+.045*n[i]+.305*(sin(a)*u[i]+cos(a)*v[i]));
     for(let i=0;i<16;i++){
      dyn.log(pt(i*TAU/16),pt((i+.71)*TAU/16),.012,.01,col,4,2);
     }
    }
   }
   for(const animal of (game.away?game.animals:game.sim.animals)||[]){
    const d=distance(p,animal);
    if(d>creatureRange||(animal.x-eye[0])*sin(yaw)-(animal.z-eye[2])*cos(yaw)<-2)continue;
    if(d>meshRange){silhouette(dyn,animal,t,true);continue}
    if(!low&&d<15)shade(dyn,animal.x,animal.z,animal.kind==='hen'?.345:.78,w.height,palette[w.biome(animal.x,animal.z)]);
    Wild.model(dyn,animal,t);
   }
   for(const event of (game.away?game.impacts:game.sim.fauna?.impacts)||[]){
    const {m,dx,dz,dead}=event,u=1-event.left/event.life;
    if(distance(p,m)>creatureRange)continue;
    const stone=event.enemy&&[2,5,8,14].includes(m.type);
    if(dead&&event.enemy){
     const first=dyn.size;
     Atlas.beast(dyn,{...m,flash:0,wind:0,stun:1,root:0},p,t);
     const angle=min(1,u*2.19)**2*1.49,c=cos(angle),s=sin(angle);
     const fade=1-clamp((u-.74)/.26,0,1)**2;
     for(let i=first;i<dyn.size;i+=10){
      const x=dyn.data[i]-m.x,y=dyn.data[i+1]-m.y,z=dyn.data[i+2]-m.z;
      const along=dx*x+dz*z,change=along*(c-1)+y*s;
      dyn.data[i]=m.x+(x+dx*change)*fade;
      dyn.data[i+1]=m.y+max(-.16,y*c-along*s)*fade-.41*u;
      dyn.data[i+2]=m.z+(z+dz*change)*fade;
     }
    }else if(dead)Wild.model(dyn,{...m,run:0,flinch:0,fall:u},t);
    dyn.place();
    const a=min(1,u*event.life/.59);
    if(a<1)for(let j=0;j<13;j++){
     const h=.044*(1-a)*(.73+.28*cos(j));
     dyn.gem(m.x+a*(.42*dx+.47*sin(j*5)),m.y+m.h*.48+a*(.82+.57*cos(j))-a*a*1.29,
      m.z+a*(.42*dz+.47*cos(j*5)),h,h*.87,h*1.43,stone?0x98aeaf:j%2?0xc54242:0x842739,7,5);
    }
   }
   for(let m of game.mobs){
    const d=distance(p,m);
    if(!m.den&&(d>creatureRange||(m.x-eye[0])*sin(yaw)-(m.z-eye[2])*cos(yaw)<-3))continue;
    if(!m.den&&d>meshRange){silhouette(dyn,m,t,false);continue}
    if(m.den){
     if(m.y<=m.base+.1)shade(dyn,m.x,m.z,2.34,w.height,0x323343);
     if(fires.length<16)fires.push(m.x,m.y+1.67,m.z,m.type===12?1.73:m.type===13?-1.18:1.93);
    }
    Atlas.beast(dyn,m,p,t);
   }
   for(const v of [p,game.other])if(v){
    if(v.gliding){dyn.place(v.x,v.y+2.14,v.z,v.yaw);Out.sail(dyn)}
    if(v.hook){
     dyn.place();const end=[v.hook.x,v.hook.y,v.hook.z];
     dyn.log([v.x+.24*cos(v.yaw),v.y+1.17,v.z+.24*sin(v.yaw)],end,.019,.023,0xfac77d,5);
     dyn.gem(...end,.102,.126,.102,0x88d8fc,9);
    }
   }
   Atlas.spells(dyn,game,t,fires);
   MarineArt.life(dyn,game,t,low,creatureRange);
   // Amortecimento visual do colega. A mira e a simulação usam a posição real.
   const extra=game.away?game.company||[]:game.sim.members.slice(1);
   const prevTeam=game.others||{},team=game.others={};
   const squad=extra.filter(Boolean).map(v=>{
    const prev=prevTeam[v.seat],motion=prev?.motion||Motion.create();
    Motion.receive(motion,v,v.pose,dt);
    let pose=v;
    if(prev&&!v.boat?.on&&prev.v.swim===v.swim&&distance(prev.v,v)<4){
     const u=1-Math.exp(-dt*18),a=prev.v,angle=v.yaw-a.yaw;
     pose={...v,x:mix(a.x,v.x,u),y:mix(a.y,v.y,u),z:mix(a.z,v.z,u),yaw:a.yaw+Math.atan2(sin(angle),cos(angle))*u};
    }
    team[v.seat]={v:pose,motion};
    return pose;
   });
   let peer=game.other;
   if(peer){
    const prev=game.peerPose;
    if(prev&&distance(prev,peer)<4&&prev.swim===peer.swim&&!peer.boat?.on){
     const f=1-Math.exp(-dt*18);
     peer={...peer,x:mix(prev.x,peer.x,f),y:mix(prev.y,peer.y,f),z:mix(prev.z,peer.z,f),
      yaw:prev.yaw+Math.atan2(sin(peer.yaw-prev.yaw),cos(peer.yaw-prev.yaw))*f};
    }
    game.peerPose={x:peer.x,y:peer.y,z:peer.z,yaw:peer.yaw,swim:peer.swim};
   }else game.peerPose=null;
   for(let v of [third?p:null,peer,...squad])if(v&&distance(p,v)<72){
    if(!v.swim&&v.y-w.height(v.x,v.z)<.1)shade(dyn,v.x,v.z,.59,w.height,palette[w.biome(v.x,v.z)]);
    if(v.boat?.on){
     const b=v.boat,a=-b.rudder*.77;
     const hand=j=>[j*.297*cos(a),.262+j*.297*sin(a),-.545];
     MarineArt.boatPose(dyn,b,t,()=>dyn.joint([0,.64,0],0,0,0,()=>Art.hero(dyn,v.color,0,0,'hand',false,{time:t,wrist:hand(1),left:hand(-1),style:v.style,outfit:v.outfit})));
     continue;
    }
    if(v.pilot){
     dyn.place(v.x,v.y+1.55,v.z,v.yaw);
     dyn.joint([0,0,0],0,.33*(v.pitch||0),.046*sin(1.72*t),()=>MarineArt.pod(dyn,t,Oceanic.powered(v)));continue;
    }
    dyn.place(v.x,v.y,v.z,v.yaw);
    const q=Motion.pose(v===p?game.motion:v===peer?game.remoteMotion:team[v.seat].motion,v,t);
    q.style=v.style;q.outfit=v.outfit;q.dark=v.dark;
    if(v.swim){
     const tool=v.bag?game.sim.sea.weapon(v):v.marineTool;
     Motion.swimmer(q,v,tool,t);
     if(v.dive){
      dyn.joint([0,1.34,.518],0,-1.14+(v.pitch||0)*.61,0,()=>dyn.joint([0,-.76,0],0,0,0,()=>Art.hero(dyn,v.color,q.step,0,q.k,false,q)));
     }else Art.hero(dyn,v.color,q.step,0,q.k,false,q);
    }else Art.hero(dyn,v.color,q.step,q.swing,q.k,false,q);
   }
   for(const motion of [game.motion,game.remoteMotion])for(let a of motion?.particles||[]){
    const age=motion.clock-a.start,r=.053*(1-age/a.life);
    dyn.place(a.x+a.vx*age,a.y+a.vy*age-5*age*age,a.z+a.vz*age,age*12);
    dyn.gem(0,0,0,r*.65,r*1.44,r*.69,a.col,a.wood||a.soil?0:2,3);

   }
  }
  if(!lobby&&!p.dive&&wet>.04&&!w.regions.cavern(p.x,p.z)?.ceiling&&w.regions.zone(p.x,p.z)?.k!==2){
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
  const a=lobby?.178:(s.time/720-.25)*TAU,alt=sin(a),east=cos(a);
  const day=clamp(.67+alt*2.44,0,1),dusk=max(0,1-abs(alt-.04)*2.28);
  // A órbita é inclinada para que nem ao meio-dia a projeção das sombras se anule.
  const moon=alt<-.12,side=moon?-1:1;
  const sun=lobby?unit([.201,.235,-1]):unit([side*(east*.72-alt*.21),max(.016,alt*side),side*(-east*.76-alt*.199)]);
  wet=mix(wet,!lobby&&s.rain?1:0,min(1,dt*.57));
  let horizon=blend(blend(0x304373,0x91c5df,day),east<0?0xfa8b79:0xffba78,dusk*.964);
  if(lobby)horizon=blend(0xf98967,0xffc673,.48);
  horizon=blend(horizon,0x69788d,wet*.78);
  const phase=moon?0:clamp(.94+alt*6,0,1);
  const light=tint(blend([.37,.55,.99],blend([.914,.873,.732],[1.72,.884,.454],dusk),phase),(.65+day*.39)*(1-wet*.72)*clamp(abs(alt+.12)*9,.05,1));
  // Pólen e poeira flutuam em coordenadas do mundo, ocultados pela profundidade.
  if(!lobby&&!p.dive&&wet<.77&&!s.base['r'+World.key(Math.round(p.x/3),Math.round(p.z/3))]){
   const motes=low?48:high?176:112;
   dyn.place();
   const wrap=(d,v)=>d+v-18*floor((d+v+9)/18);
   for(let i=1;i<=motes;i++){
    const dx=wrap(18*hash(i,37)-eye[0],.105*t+.42*sin(i+t*.41));
    const dz=wrap(18*hash(48,i)-eye[2],.36*sin(t*.57-i));
    const y=p.y+hash(812,i)*5.6+.28*cos(t*.82+i),d=dx*look[0]+dz*look[2];
    if(d<.85||d>8.9)continue;
    const r=(.006+.009*(.5+.5*cos(1.3*t+i*4)))*min(1,d*.5,9-d)*(1-wet);
    const pt=(u,v)=>[eye[0]+dx+u*right[0]*r,y+v*r,eye[2]+dz+u*right[2]*r];
    dyn.quad(pt(0,1.3),pt(1,0),pt(0,-1.3),pt(-1,0),moon?0x9ad3f5:i%2?0xf7d589:0xffedba,2);
   }
  }
  const f=lobby?min(1.68,ratio*1.08):1.32;
  if(!lobby&&!third&&!p.boat?.on){
   const q=Motion.pose(game.motion,p,t);
   if(game.snack&&q.k==='hand'&&!game.motion?.cycle&&World.food(p)){
    q.k=World.food(p);q.xyz=[.406,-.33,-.791];q.rot=[0,-.18,-.22];
   }
   arm.origin=eye;arm.axes=[right,up,mul(look,-1)];
   q.xyz[0]*=min(1,ratio/1.38);
   if(p.punch||p.pinned){
    const f=p.punch?sin((1-p.punch/.59)*PI):.05*sin(t*18);
    for(const j of [-1,1]){
     const reach=j===1?f:0,x=j*(.274-reach*.249),y=-.216+reach*.208,z=-.462-.29*reach;
     arm.log([j*.37,-.59,-.2],[x,y,z],.122,.083,0x34605d,8);
     arm.ball(x,y,z,.098,.115,.111,0xcd8e62);
     for(let i=0;i<4;i++)arm.ball(x-.064+i*.042,y+.046,z-.057,.031,.065,.044,0xe8b080);
    }
   }else if(p.swim&&!game.part&&game.sim.sea){
    const tool=game.sim.sea.weapon(p);
    if(p.pilot){
     for(const j of [-1,1]){
      arm.thread([[.58*j,-.36,-.52],[.636*j,-.316,-.57],[.717*j,-.068,-.627],[.693*j,.276,-.636],[.413*j,.437,-.649]],[.044,.046,.036,.029,.031],0x172f44,8);
      arm.log([.21*j,-.436,-.63],[.6*j,-.368,-.573],.046,.043,0xcb8132,8);
     }
    }else if(tool){
     const m=Motion.marine(p,tool,t);
     arm.joint(m.xyz,...m.rot,()=>MarineArt.gear(arm,tool,t,m),.69);
    }
    if(p.guardPose>0&&!p.pilot&&p.bag.shellGuard){
     const u=sin(PI*p.guardPose/.62);
     arm.joint([-.34+.188*u,-.68+.566*u,-.561],.12,.29,.32,()=>MarineArt.gear(arm,'shellGuard',t),.54);
    }
   }else if(!p.swim&&!game.part&&q.k!=='hand'){
    if(!opt.low)Motion.trail(arm,q,ratio);
    Art.implement(arm,q.k,q.xyz,q.rot,q.k==='sword'?.84:1,t,q);
   }
  }
  while(fires.length<16)fires.push(0,0,0,0);
  const zone=lobby?0:w.regions.zone(p.x,p.z)?.k;
  const hue=lobby?0xffbe83:zone===1?0x7de4ba:zone===2?0x9fcfff:zone===3?0x7773a1:
   [0x9fd6ce,0x86d4bc,0xacccf2,0xffcd96,0x80dacf][w.biome(p.x,p.z)]||0xa2d5e9;
  const veil=blend(blend(blend(0x484782,hue,day),0xffad8d,dusk*.79),0x788aa4,wet*.73);
  const dive=!lobby&&eye[1]<-.035&&w.wet(eye[0],eye[2])?max(.1,-eye[1]):0;
  const ceiling=dive&&w.ocean.cave(...eye)?w.ocean.chamber(eye[0],eye[2]):null;
  const caveLight=!ceiling?0:ceiling.hot?2:ceiling.kind==='grotto'||ceiling.pocket&&!ceiling.deep?.46:1;
  const diveInfo=[dive,!lobby&&Oceanic.lit(p)?p.pilot?2:1:0,caveLight];
  // Alinhe o centro do mapa de sombras a texels inteiros no plano da luz.
  const center=lobby?[0,0,-4]:[p.x,p.y,p.z];
  if(!lobby&&!low&&opt.shadows!==false){
   const u=unit(cross([0,1,0],sun)),v=cross(sun,u),pitch=46/1024;
   for(const axis of [u,v]){
    const along=axis.reduce((s,x,i)=>s+center[i]*x,0),snap=Math.round(along/pitch)*pitch-along;
    for(let i=0;i<3;i++)center[i]+=snap*axis[i];
   }
  }
  const env={mirror:lobby||opt.reflections===false?0:[0,448,704,896][quality],diveInfo,veil,eye,look,right,up,sun,horizon,day,dusk,phase,light,shafts:lobby||low||opt.rays===false?0:high?11:6,dist:lobby?94:horizonRange,center,rain:wet,focal:[f/ratio,f],time:t,lit:!low&&opt.shadows!==false,fires};
  gpu.render(env,buffers,dyn.a,arm.a,dyn.halos,arm.halos);
  return {rain:wet,day,dusk,loaded:chunks.size,env};
 }
 return {frame,clear,turn:()=>turn+=PI,soft:gpu.soft};
}
if(typeof module!=='undefined')module.exports=Scene;
