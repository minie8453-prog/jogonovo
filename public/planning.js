'use strict';
// Unidades em metros. A rotação é expressa em quartos de volta, inclusive fracionários.
function Planning(s,w,W,players,need){
 const {sin,cos,abs,min,max,round,hypot,PI}=Math;
 const {key,clamp,distance}=W,base=()=>Object.values(s.base);
 const grid=(x,z)=>key(round(x/3),round(z/3)),panel=b=>W.panels.includes(b.k);
 const pad=b=>b.k==='floor'||b.k==='bridge',loose=k=>['bench','chest','fire','lamp','altar','forge'].includes(k);
 const size={altar:[.94,.64],forge:[.92,.81],lamp:[.32,.32],chest:[.714,.533],bench:[.971,.58],fire:[.782,.777],beacon:[1.16,1.16],gate:[1.61,.385],wall:[1.5,.143],window:[1.5,.17],door:[1.5,.145],shop:[1.55,1.05]};
 function footprint(b,margin=0){
  let [a,d]=size[b.k]||(panel(b)?[1.5,.17]:pad(b)?[1.49,1.49]:[.75,.75]);
  let r=(b.rot||0)*PI/2;
  return {x:b.x,z:b.z,u:[cos(r),sin(r)],v:[-sin(r),cos(r)],a:a+margin,d:d+margin};
 }
 function overlaps(a,b){
  const dot=(p,q)=>p[0]*q[0]+p[1]*q[1],delta=[a.x-b.x,a.z-b.z];
  const extent=(p,u)=>p.a*abs(dot(u,p.u))+p.d*abs(dot(u,p.v));
  return [a.u,a.v,b.u,b.v].every(u=>abs(dot(delta,u))<extent(a,u)+extent(b,u)-.0001);
 }
 function nearBox(b,x,z,r){
  const dx=x-b.x,dz=z-b.z;
  return hypot(max(0,abs(dx*b.u[0]+dz*b.u[1])-b.a),max(0,abs(dx*b.v[0]+dz*b.v[1])-b.d))<r;
 }
 function hitWall(p,range=6){
  let closest=null,depth=range;
  const dx=sin(p.yaw),dz=-cos(p.yaw);
  for(const b of base()){
   if(!panel(b))continue;
   const side=b.rot%2,D=side?dx:dz;
   if(abs(D)<.001)continue;
   const t=(side?b.x-p.x:b.z-p.z)/D,h=p.y+1.55+Math.tan(p.pitch)*t-b.y;
   if(t<=.05||t>=depth||h<-.1||h>2.87)continue;
   const u=abs(side?p.z+dz*t-b.z:p.x+dx*t-b.x);
   if(u<=1.52){closest=b;depth=t}
  }
  return closest?{node:closest,dist:depth}:null;
 }
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 function edge(x,z){return abs(x)>abs(z)?(x<0?3:1):(z<0?0:2)}
 function aim(p){
  const dx=sin(p.yaw),dz=-cos(p.yaw),slope=Math.tan(p.pitch);
  const reach=5.55,ray=w.groundRay(p,reach);
  let t=ray?.dist??reach;
  if(slope<-.035)for(const b of base()){
   if(!pad(b))continue;
   const h=(b.y-p.y-1.55)/slope;
   if(h>.24&&h<t&&abs(p.x+dx*h-b.x)<1.505&&abs(p.z+dz*h-b.z)<1.505)t=h;
  }
  t=clamp(t,.7,reach);
  return {x:p.x+dx*t,z:p.z+dz*t,dx,dz,t};
 }
 function corners(n){
  const b=footprint(n);
  return [-1,1].flatMap(i=>[-1,1].map(j=>[b.x+i*b.a*b.u[0]+j*b.d*b.v[0],b.z+i*b.a*b.u[1]+j*b.d*b.v[1]]));
 }
 // Cada componente do telhado deve ter ao menos uma borda apoiada.
 function anchored(start,skip=null){
  const seen=new Set([start.id]),queue=[start];
  for(let n of queue){
   for(const [dx,dz] of dirs){
    const edge=s.base['w'+key(n.x+1.5*dx,n.z+1.5*dz)];
    if(edge&&edge!==skip&&panel(edge)&&abs(n.y-edge.y)<.08)return true;
    const b=s.base['r'+grid(n.x+3*dx,n.z+3*dz)];
    if(b&&b!==skip&&!seen.has(b.id)&&abs(b.y-n.y)<.08){seen.add(b.id);queue.push(b)}
   }
  }
  return false;
 }
 function detaches(b){
  return (panel(b)||W.roofs.includes(b.k))&&base().some(q=>q!==b&&W.roofs.includes(q.k)&&
   (panel(b)?distance(q,b)<1.6:abs(distance(q,b)-3)<.01)&&!anchored(q,b));
 }
 function plan(p,k,rot=0){
  let {x:ax,z:az,dx,dz,t}=aim(p);
  const wall=hitWall(p);
  let x=round(ax/3)*3,z=round(az/3)*3,site=s.base['g'+grid(x,z)];
  let why='',tip='',replace=null;
  if(k==='window'){
   const b=wall?.node;
   if(W.walls.includes(b?.k))replace=b;
   else why='Mire em uma parede pronta.';
   const n=b?{...b,k,...(b.k==='wall'?{}:{finish:b.k})}:{k,x,y:w.height(x,z),z,rot:0,h:2.8};
   if(!why)why=need(p,k);
   return {n,why,replace,tip:'Clique para abrir a janela'};
  }
  if(W.roofs.includes(k)){
   // Mira no forro ou na beirada, inclusive quando estamos sob o telhado.
   const slope=Math.tan(p.pitch);
   if(slope>.08){
    let best=6.4;
    for(const q of base()){
     if(q.k!=='floor')continue;
     const d=(q.y+2.8-p.y-1.55)/slope;
     const X=p.x+dx*d,Z=p.z+dz*d;
     if(d>0&&d<best&&max(abs(X-q.x),abs(Z-q.z))<=1.5){
      best=d;ax=X;az=Z;x=q.x;z=q.z;site=q;
     }
    }
   }
   if(s.base['r'+grid(x,z)]){
    const a=ax-x,b=az-z,face=edge(hypot(a,b)>.55?a:dx,hypot(a,b)>.55?b:dz);
    x+=3*dirs[face][0];z+=3*dirs[face][1];
    site=s.base['g'+grid(x,z)];
   }
  }
  if(k==='floor'||k==='bridge'){
   if(site){
    const a=ax-x,b=az-z;
    const face=edge(hypot(a,b)>.74?a:dx,hypot(a,b)>.74?b:dz);
    x+=3*dirs[face][0];z+=3*dirs[face][1];
    tip='Encaixar na borda';
   }
  }else if(W.panels.includes(k)||W.roofs.includes(k)){
   if(!site){
    let f=base().filter(q=>q.k==='floor'&&max(abs(q.x-ax),abs(q.z-az))<2.04)
      .sort((a,b)=>hypot(a.x-ax,a.z-az)-hypot(b.x-ax,b.z-az))[0];
    if(f){site=f;x=f.x;z=f.z}
   }
  }else if(loose(k)){x=ax;z=az}
  const code=grid(x,z),foundation=s.base['g'+code],y=w.height(x,z);
  const n={x,z,y:foundation?.y??y,k,rot,id:'b'+code,h:W.panels.includes(k)?2.8:W.roofs.includes(k)?4.02:({altar:1.79,forge:2.65,lamp:2.42,floor:.14,bridge:.14,wall:2.8,door:2.8,roof:3.96,gate:3.8,beacon:7,bench:1.24,chest:1.07,fire:1})[k]};
  if(panel(n)){
   const near=max(abs(ax-x),abs(az-z))>.61;
   const side=((near?edge(ax-x,az-z):0)+rot)%4;
   n.rot=side;n.x+=dirs[side][0]*1.5;n.z+=dirs[side][1]*1.5;
   n.id='w'+key(n.x,n.z);
   if(foundation?.k!=='floor')why='Mire no piso ou em sua borda.';
   else tip='Encaixar na borda • R para trocar';
   if(!why&&W.doors.includes(k)){
    const angle=n.rot*PI/2,sweep={...footprint(n),x:n.x-sin(angle)*.63,z:n.z+cos(angle)*.63,a:k==='twinDoor'?1.32:.74,d:.79};
    if(base().some(b=>!panel(b)&&!pad(b)&&!W.roofs.includes(b.k)&&overlaps(sweep,footprint(b))))why='Deixe espaço para abrir a porta.';
   }
  }else if(W.roofs.includes(k)){
   n.id='r'+code;
   if(foundation?.k!=='floor')why='O telhado precisa de piso.';
   else if(!anchored(n))why='Encaixe em um telhado vizinho ou em uma parede.';
   else tip='Cobrir piso • encaixe pela borda';
   if(base().some(b=>['gate','beacon'].includes(b.k)&&grid(b.x,b.z)===code))why='O monumento precisa de céu aberto.';
  }else if(pad(n)){
   n.id='g'+code;
   const adj=dirs.map(([a,b])=>s.base['g'+grid(x+a*3,z+b*3)]).filter(Boolean);
   const levels=corners(n).map(([a,b])=>w.height(a,b)).concat(y);
   const low=min(...levels),high=max(...levels);
   n.y=adj[0]?.y??max(k==='bridge'?.38:-Infinity,high+.16);
   if(adj.length){
    tip='Alinhado ao piso vizinho';
    if(adj.some(b=>abs(b.y-n.y)>.07))why='Os pisos vizinhos estão em níveis diferentes.';
    if(high>n.y+3.1)why='Escave um pouco da encosta para alinhar.';
   }
   if(k==='bridge'){
    if(low>.46||high<0&&!adj.length)why='Comece na margem ou junto à ponte.';
   }else if(w.wet(x,z))why='Use uma ponte para cruzar a água.';
  }else{
   if(loose(k)){
    n.id='p'+key(round(x*100),round(z*100));
    tip='Posição livre • Segure R para girar';
   }
   const feet=corners(n).map(([a,b])=>{
    const pad=s.base['g'+grid(a,b)];
    return pad?pad.y:w.height(a,b);
   });
   const low=min(...feet,n.y),high=max(...feet,n.y);
   if(!foundation&&w.wet(x,z))why='Escolha terreno seco ou um piso.';
   if(high-low>(loose(k)?.5:1.14))why='Procure terreno mais plano ou use um piso.';
   n.y=high;
   if(['gate','beacon'].includes(k)&&s.base['r'+code])why='Precisa de céu aberto.';
   if(wall&&wall.dist<t-.03)why='Há uma parede na frente.';
   if(players().some(a=>nearBox(footprint(n),a.x,a.z,.36)))why='Afaste-se um pouco.';
  }
  const area=w.regions.zone(n.x,n.z);
  if(area?.k&&hypot(n.x-area.x,n.z-area.z)<(area.k===3?24:14))why='Área do guardião. Construa fora do círculo.';
  if(s.base[n.id])why='Espaço já ocupado.';
  if(!why&&!W.roofs.includes(k)){
   const box=footprint(n,.048);
   for(let b of base()){
    if(W.roofs.includes(b.k)||pad(b)||b.y+b.h<n.y-.23||b.y>n.y+n.h+.1)continue;
    if((pad(n)||panel(n))&&panel(b))continue;
    if(overlaps(box,footprint(b))){why=panel(b)?'Deixe espaço entre o objeto e a parede.':'Outro objeto ocupa este lugar.';break}
    if(W.doors.includes(b.k)&&!panel(n)&&!pad(n)){
     const a=b.rot*PI/2,arc={...b,x:b.x-sin(a)*.63,z:b.z+cos(a)*.63};
     if(b.k==='twinDoor'?overlaps({...arc,...footprint(arc),a:1.32,d:.79},box):nearBox(box,arc.x,arc.z,.87)){why='Deixe espaço para abrir a porta.';break}
    }
   }
   w.near(n.x,n.z,3.95,o=>{
    if(s.cut[o.id]||o.k==='twig'||o.k==='pebble')return;
    if(nearBox(box,o.x,o.z,({shop:1.55,tree:.38,bush:.62,crystal:.49})[o.k]||.81))why='Limpe a área antes de construir.';
   });
  }
  if(w.land.precinct(n.x,n.z,18))why='Construa fora da praça da vila.';
  if(distance(n,p)>7.65)why='Chegue mais perto.';
  if(!why)why=need(p,k);
  return {n,why,tip};
 }
 function under(b,f){return b!==f&&(panel(b)?distance(f,b)<1.6:W.roofs.includes(b.k)?distance(f,b)<.1:!pad(b)&&overlaps(footprint(b),footprint(f)))}
 return {plan,pad,panel,loose,footprint,nearBox,hitWall,under,detaches};
}
if(typeof module!=='undefined')module.exports=Planning;
