'use strict';
const Ocean=(()=>{
 const {PI,sin,cos,abs,min,max,hypot,floor,round}=Math;
 const size=816,cap=t=>min(1,max(0,t)),ease=t=>(t=cap(t),t*t*(3-2*t));
 const climates=['Costa dos Ventos','Coroa de Gelo','Terra dos Gigantes','Ilhas do Sol'];
 const labels=['Jardins de coral','Bosque de laminárias','Águas abertas','Fossa noturna','Gruta das lanternas'];
 const species=[
  ['Palhaço-dourado',0,.37],['Anjo de seda',0,.47],['Cirurgião-celeste',0,.43],['Polvo de tinta',0,.73],
  ['Cavalo-folha',1,.52],['Agulha-limão',1,.55],['Lula de vidro',1,.85],
  ['Arraia-templo',2,2.8],['Atum de fita',2,.92],['Baleia-coroa',2,5.7],
  ['Abissal de isca',3,1.98],['Medusa-lua',3,1.36],['Dragão de sal',3,3.9],
  ['Enguia de ônix',4,1.74],['Polvo-fantasma',4,.91],['Peixe-candeia',4,.47]
 ];
 const items={
  trident:['Lança de maré','Ataque em arco de 3 m, 37 de dano. R alterna armas.',{wood:2,stone:2,fiber:2}],
  speargun:['Arpão de mola','Haste retrátil com cabo. Alcance de 19 m, 69 de dano.',{steel:1,bronze:1,fiber:4,wood:2}],
  shellGuard:['Concha de choque','Botão direito • Onda defensiva de 6 m. Protege por quase 2 s e recarrega em 4 s.',{coral:2,pearl:1,kelp:2}],
  fins:['Nadadeira de junco','Pés • Nade 48% mais rápido. Equipe em I.',{fiber:4,wood:1}],
  jets:['Nadadeira de raia','Pés • Dobra a velocidade na água.',{fins:1,kelp:3,bronze:1}],
  lung:['Respirador I','Reserva para 60 s. Volte à superfície para repor o ar.',{glass:1,fiber:4,copper:1}],
  scuba:['Respirador II','Reserva de 115 s. Consome o respirador I na montagem.',{lung:1,steel:1,kelp:3}],
  rebreather:['Respirador III','Circuito fechado de 190 s.',{scuba:1,abyss:2,pearl:1}],
  headlamp:['Lanterna de mergulho','Cabeça • L liga ou desliga. Usa luz de cristal.',{glass:2,copper:2,fiber:2}],
  cell:['Bateria de cobre','Uma célula alimenta o submarino por quatro minutos. Troque com K.',{copper:2,clay:1,glass:1}],
  pod:['Submarino Náutilo','J embarca e desembarca. Com carga, mantém o ar e os faróis. Inclui uma bateria.',{steel:3,bronze:2,glass:3,cell:1}],
  helm:['Elmo de ferro','Cabeça • Absorve 12% do dano. Ocupa o espaço da lanterna.',{steel:1,fiber:2}],
  mail:['Couraça de ferro','Peito • Absorve 23% do dano de ataques.',{steel:3,sail:1}],
  greaves:['Grevas de cobre','Pernas • Absorvem 10% do dano de ataques.',{bronze:2,fiber:3}],
  boots:['Botas reforçadas','Pés • Absorvem 6% do dano. Troque por nadadeiras para explorar.',{steel:1,fiber:2}],
  kelp:['Alga-lâmina','Recolha os brotos dourados nas florestas de algas com E.'],
  abyss:['Prisma abissal','Cristal luminoso das fossas e grutas profundas. Recolha com E.']
 };
 const slots={helm:'head',headlamp:'head',mail:'body',greaves:'legs',boots:'feet',fins:'feet',jets:'feet',lung:'tank',scuba:'tank',rebreather:'tank'};
 const slotNames={head:'Cabeça',body:'Peito',legs:'Pernas',feet:'Pés',tank:'Respiração'};
 const wear=[...Object.keys(slots),'pod','trident','speargun','shellGuard'],diving=Object.keys(items).slice(0,11),armor=['helm','mail','greaves','boots'];
 const charge=240;
 const worn=(p,id)=>p.outfit?.[slots[id]]===id&&p.bag?.[id]>0;
 const capacity=p=>worn(p,'rebreather')?190:worn(p,'scuba')?115:worn(p,'lung')?60:26;
 const defense=p=>armor.reduce((a,k,i)=>a+(worn(p,k)?[12,23,10,6][i]:0),0);
 const powered=p=>!!(p.pilot&&p.battery>0);
 const lit=p=>powered(p)||(worn(p,'headlamp')&&!p.dark);
 function map(seed,W,shelters=[]){
  const {noise,hash,mix}=W,islands=new Map(),centers=new Map();
  const climate=(i,j)=>!i&&!j?0:i===1&&!j?1:!i&&j===1?2:i===-1&&!j?3:1+floor(hash(i,j,seed+8731)*3);
  function continent(i,j){
   const id=i+','+j;
   if(!centers.has(id)){
    if(centers.size>96)centers.clear();
    const k=climate(i,j);
    centers.set(id,{x:i*size,z:j*size,r:!i&&!j?217:198+54*hash(i,j,seed+5724),k,title:climates[k]});
   }
   return centers.get(id);
  }
  function shore(x,z){
   const i=round(x/size),j=round(z/size),q=continent(i,j);
   const a=abs(x-q.x),b=abs(z-q.z);
   if(max(a,b)<112)return 68;
   let d=q.r-(a**3.3+b**3.3)**(1/3.3)+48*(noise(x/81,z/81,seed+644)-.5)+16*(noise(x/27,z/27,seed+938)-.5);
   for(const [X,Z] of shelters)if(abs(x-X)<60&&abs(z-Z)<60)d=max(d,45-hypot(x-X,z-Z));
   return d;
  }
  function vault(i,j){
   const x=i*size+368+round(hash(i,j,seed+899)*32),z=j*408+157+round(hash(i,j,seed+491)*26);
   return {x,z,y:j%2?-48:-34,id:'vault'+i+','+j,kind:'vault',title:j%2?'Santuário sem Sol':'Gruta das Lanternas'};
  }
  const nearby=(x,z)=>vault(round((x-384)/size),round((z-170)/408));
  function islet(i,j){
   const id=i+','+j;if(islands.has(id))return islands.get(id);
   const x=102*i+51+round((hash(i,j,seed+5127)-.5)*23),z=102*j+51+round((hash(i,j,seed+3984)-.5)*23);
   const r=14+hash(i,j,seed+5441)*14,c=nearby(x,z);
   const ok=hash(i,j,seed+3581)<.55&&shore(x,z)<-61&&hypot(x-c.x,z-c.z)>r+37;
   const k=hash(i,j,seed+730)>.72?1:hash(i,j,seed+732)>.7?2:3;
   const obj=ok?{x,z,r,k,id,kind:'islet',title:['','Ilha de Quartzo','Ilha dos Cedros','Ilha das Palmeiras'][k]}:null;
   if(islands.size>280)islands.clear();islands.set(id,obj);return obj;
  }
  const local=(x,z)=>islet(floor(x/102),floor(z/102));
  function floorAt(x,z,base){
   const d=shore(x,z);
   if(d>30)return base;
   const n=noise(x/15,z/15,seed+774),w=noise(x/51,z/51,seed+657);
   const sand=d*(d>0?.135:.238)+min(1,abs(d)/9)*(n-.5)*1.4;
   if(d>=0)return mix(sand,base,ease((d-9)/21));
   let y=mix(sand,-35-24*w-9*n,ease((-d-19)/77));
   const island=local(x,z);
   if(island){
    const a=x-island.x,b=z-island.z,r=hypot(a,b),k=island.r-r+4.2*(n-.5);
    const h=k*(k<4?.287:.42)+ease((k-3)/9)*(island.k===1?8:4)*w;
    y=mix(y,h,ease((min(51-abs(x-102*floor(x/102)-51),51-abs(z-102*floor(z/102)-51)))/9)*ease((k+17)/12));
   }
   const c=nearby(x,z),v=hypot(x-c.x,z-c.z);
   if(v<39)y=mix(y,c.y,ease((39-v)/24));
   return y;
  }
  function route(x,z){
   const i=round(x/size),j=round(z/size),dest=[];
   for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    const q=continent(a,b);
    if(a===i&&b===j&&shore(x,z)>0)continue;
    dest.push({...q,kind:'main'+a+','+b});
   }
   const dist=q=>hypot(x-q.x,z-q.z),order=(a,b)=>dist(a)-dist(b);
   const small=[],chosen=[];
   for(let a=floor(x/102)-5;a<=floor(x/102)+5;a++)for(let b=floor(z/102)-5;b<=floor(z/102)+5;b++){
    const island=islet(a,b);if(island)small.push(island);
   }
   for(const q of dest.sort(order))if(!chosen.some(v=>v.k===q.k)&&chosen.length<3)chosen.push(q);
   for(const q of dest)if(!chosen.includes(q)&&chosen.length<3)chosen.push(q);
   return [nearby(x,z),small.sort(order)[0],...chosen].filter(Boolean);
  }
  function coast(x,z){
   const island=shore(x,z)<0?local(x,z):null;
   return island&&hypot(x-island.x,z-island.z)<island.r+8?island:continent(round(x/size),round(z/size));
  }
  function roof(x,z,r=0){
   const c=nearby(x,z),a=abs(c.x-x),b=abs(c.z-z);
   if(a>7.4+r||b>10+r||shore(c.x,c.z)>0)return null;
   const h=6.7+.56*cos((z-c.z)*.87);
   return {top:c.y+10.6-.073*a*a,bottom:c.y+(a+r>5.7?-.8:h-.102*(a+r)**2),c};
  }
  function blocked(x,y,z,r=0){const b=roof(x,z,r);return !!b&&y+r>b.bottom&&y-r<b.top}
  function cave(x,y,z){const b=roof(x,z);return !!b&&y<=b.bottom+.1}
  return {shore,continent,climate,coast,floorAt,nearby,route,local,roof,blocked,cave};
 }
 function ready(p){
  const o=p.outfit||{};p.outfit={};
  for(const k of Object.keys(slots))if(o[slots[k]]===k&&p.bag[k])p.outfit[slots[k]]=k;
  p.air=Number.isFinite(p.air)?max(0,min(capacity(p),p.air)):capacity(p);
  p.battery=p.bag.pod?max(0,min(charge,+p.battery||0)):0;
  p.pilot=!!(p.bag.pod&&p.pilot);
  if(!p.bag.pod||!p.moored||![p.moored.x,p.moored.y,p.moored.z].every(Number.isFinite))p.moored=null;
  p.logs=Array.isArray(p.logs)?[...new Set(p.logs.filter(k=>Number.isInteger(k)&&species[k]))]:[];
 }
 function equip(p,k,auto=false){
  if(!Object.hasOwn(slots,k)||!p.bag[k])return;
  const slot=slots[k],old=p.outfit[slot];
  if(auto&&old&&p.bag[old])return;
  if(k===old&&!auto)delete p.outfit[slot];else p.outfit[slot]=k;
  if(k==='headlamp')p.dark=false;
  p.air=p.dive?min(p.air,capacity(p)):capacity(p);
 }
 const hostile=[10,12,13];
 const eye=p=>p.y+1.55;
 const dist=(p,v)=>hypot(v.x-p.x,v.y-eye(p),v.z-p.z);
 function field(W,w,s){
  const cache=new Map(),hash=(x,z,n)=>W.hash(x,z,w.seed+n);
  const pools=[[0,1,2,0,2,3],[4,5,6],[7,8,8,8,9],[10,11,12,11]];
  const school=[6,4,7,1,2,5,2,1,4,1,1,3,1,1,1,6];
  function tiles(i,j){
   const id=i+','+j;
   if(cache.has(id))return cache.get(id);
   if(cache.size>380)cache.clear();
   const groups=[],loot=[],tile={groups,loot};
   cache.set(id,tile);
   const x=8*i+1+6*hash(i,j,748),z=8*j+1+6*hash(i,j,749),h=w.height(x,z);
   const kelp=h<-6&&h>=-17;
   if(h<-.94&&w.wet(x,z)){
    const n=hash(i,j,750),k=h>-6?0:kelp?1:h<-26?3:2;
    if(n<(k===0?.9:k===1?.82:.55)&&!w.ocean.roof(x,z,1.8)){
     const a=pools[k],kind=a[floor(hash(i,j,752)*a.length)];
     groups.push({x,z,y:h+min(-h*.56,kind===3?.51:1+hash(i,j,753)*(k===3?11:4)),kind,phase:n*19});
    }
    if(h<-24&&hash(i,j,774)<.35)groups.push({x,z,y:-8-10*n,kind:n<.18?7:n<.94?8:9,phase:8*n});
   }
   for(let l=0;l<3;l++){
    const X=i*8+hash(i,j,764+l)*8,Z=j*8+hash(i,j,769+l)*8,H=w.height(X,Z);
    if(H>-.9||!w.wet(X,Z)||w.ocean.roof(X,Z))continue;
    const a=hash(i,j,780+l);
    const kind=H> -6?(a<.23?'coral':a<.31?'pearl':a<.42?'kelp':null):
     H> -17?(a<.49?'kelp':a<.63?'copper':null):a<.18?'copper':a<.31?'pearl':a<.42&&H< -27?'abyss':null;
    if(kind)loot.push({kind,x:X,y:H+.36,z:Z,id:'tide'+id+':'+l});
   }
   return tile;
  }
  let resident=new WeakMap();
  const state=new Map();
  function injure(f,damage,stun=1.16){
   const status={hp:f.hp-damage,hit:s.time,day:s.day,stun};
   state.set(f.id,status);resident=new WeakMap();
   if(state.size>192)state.delete(state.keys().next().value);
   return status.hp;
  }
  function sample(p,force=false){
   const list={fish:[],loot:[]};
   if(!p.swim&&!p.pilot&&!p.dive)return list;
   const prev=resident.get(p),t=s.time;
   if(!force&&prev&&abs(prev.t-t)<.057&&hypot(p.x-prev.x,p.z-prev.z,p.y-prev.y)<.55)return prev.list;
   const X=floor(p.x/8),Z=floor(p.z/8),depth=eye(p);
   const add=q=>{if((s.taken?.[q.id]||0)<=s.day&&dist(p,q)<28)list.loot.push(q)};
   function shoal(g){
    const {x,z,y,kind,phase}=g,inside=kind>=13;
    if(hypot(x-p.x,z-p.z,y-depth)>35)return;
    const scale=species[kind][2],slow=[11,3,4,14].includes(kind);
    const radius=inside?1.56:kind===9?7.4:scale>1.9?4.1:slow?.81:2.2;
    const turn=t*(slow?.26:kind===9?.185:.49)+phase;
    for(let a=0;a<school[kind];a++){
     const v=turn+.16*a,r=radius*(.82+.061*a),X=x+r*sin(v)+.44*sin(a*1.7),Z=z+r*.78*cos(v)+.47*cos(a*3.4);
     const bed=w.height(X,Z);
     if(bed> -max(.94,scale*.6)||!w.wet(X,Z))continue;
     let Y=max(bed+.22+scale*.28,min(-.46,y+.31*sin(t*.94+a+phase)+.29*cos(a*4)));
     if(w.ocean.blocked(X,Y,Z,scale*.28)||inside!==w.ocean.cave(X,Y,Z))continue;
     const d=hypot(p.x-X,p.z-Z,depth-Y);
     if(d>31||d>16&&scale<.7&&a>1)continue;
     const id='fish'+round(x*10)+','+round(z*10)+':'+kind+':'+a;
     if(s.taken?.[id]>s.day)continue;
     const hit=state.get(id),age=hit?.day===s.day?t-hit.hit:Infinity;
     const hp=age<35?hit.hp:kind===12?188:kind===10?115:kind===13?83:round(17+scale*11);
     const flee=age<(hit?.stun||0),attack=hostile.includes(kind)&&!flee;
     let xx=X,zz=Z,yy=Y,yaw=Math.atan2(-cos(v),-.78*sin(v));
     if(d<10&&(flee||attack&&d>1.05)){
      const lunge=flee?-2.5*sin(PI*age/hit.stun):min(d-.72,3.6)*ease((10-d)/4)*(.55+.45*sin(2.9*t+phase));
      const f=lunge/max(.1,d),x2=X+(p.x-X)*f,y2=Y+(depth-Y)*f,z2=Z+(p.z-Z)*f;
      if(y2>=w.height(x2,z2)+.49&&y2<=-.42&&!w.ocean.blocked(x2,y2,z2,.35)&&inside===w.ocean.cave(x2,y2,z2)){xx=x2;yy=y2;zz=z2;yaw=Math.atan2(X-p.x,p.z-Z)+(flee?PI:0)}
     }
     list.fish.push({id,x:xx,y:yy,z:zz,kind,yaw,phase:phase+a*1.3,scale,d:hypot(xx-p.x,zz-p.z,yy-depth),hp,flee,flash:age<.16});
    }
   }
   for(let i=X-4;i<=X+4;i++)for(let j=Z-4;j<=Z+4;j++){
    if(hypot(i*8+4-p.x,j*8+4-p.z)>36)continue;
    const block=tiles(i,j);
    for(const a of block.loot)add(a);
    for(const g of block.groups)shoal(g);
   }
   const q=w.ocean.nearby(p.x,p.z);
   if(W.distance(q,p)<42){
    for(let i=0;i<3;i++){
     add({kind:'abyss',x:q.x+2*sin(i*2),z:q.z+(i-1)*5,y:q.y+.59,id:q.id+':'+i});
     shoal({kind:13+i,x:q.x,z:q.z+4*(i-1),y:q.y+2.6+.98*sin(i*3),phase:4*i});
    }
   }
   resident.set(p,{list,t,x:p.x,y:p.y,z:p.z});return list;
  }
  function recent(p){
   const out=[];
   if(p.swim&&state.size)for(const f of sample(p).fish){
    const h=state.get(f.id);if(h?.day===s.day&&s.time-h.hit<35)out.push([f.id,h.hp,h.hit,h.stun]);
   }
   return out;
  }
  function receive(rows){
   if(!Array.isArray(rows))return;
   state.clear();resident=new WeakMap();
   for(const row of rows.slice(0,80))if(Array.isArray(row)){
    const [id,hp,hit,stun]=row;
    if(typeof id==='string'&&id.startsWith('fish')&&[hp,hit,stun].every(Number.isFinite))state.set(id,{hp,hit,stun,day:s.day});
   }
  }
  return {sample,injure,recent,receive};
 }
 function create(W,w,s,say,hurt,away,mobs,magic,players){
  s.taken??={};
  const life=field(W,w,s);
  const close=p=>p.moored&&dist(p,p.moored)<3.7;
  function space(x,y,z,r){return w.wet(x,z)&&y>=w.height(x,z)+r&&!w.ocean.blocked(x,y,z,r)}
  function clear(p,v){
   const n=dist(p,v);
   for(let i=.35;i<n-.25;i+=.42){
    const x=p.x+(v.x-p.x)*i/n,z=p.z+(v.z-p.z)*i/n,y=eye(p)+(v.y-eye(p))*i/n;
    if(!space(x,y,z,.035))return false;
   }
   return true;
  }
  function focus(p){
   const {fish,loot}=life.sample(p),a=cos(p.pitch),dx=a*sin(p.yaw),dz=-a*cos(p.yaw),dy=sin(p.pitch);
   let best=null,score=1e4;
   function aim(v,op,reach,r){
    const x=v.x-p.x,y=v.y-eye(p),z=v.z-p.z,d=dist(p,v);
    if(d>reach)return;
    const facing=dx*x+dy*y+dz*z,err=Math.sqrt(max(0,d*d-facing*facing));
    if((facing<0||err>r+d*.093)&&!(op==='harvest'&&d<1.55))return;
    const rank=err+d*.094+(op==='scan'?1.2:0);
    if(rank>=score||!clear(p,v))return;
    best={op,v};score=rank;
   }
   for(const q of loot)aim(q,'harvest',p.pilot?4.4:3.3,.78);
   for(const v of fish)aim(v,'scan',12,.55+v.scale*.25);
   return best;
  }
  function control(p,op,k){
   if(op==='wear'){
    if(!Object.hasOwn(slots,k)||!p.bag[k])return;
    equip(p,k);
    return say(p,W.names[k]+(worn(p,k)?' • equipado':' • retirado'),'hinges');
   }
   if(op==='lamp'){
    if(!worn(p,'headlamp'))return say(p,'Equipe a lanterna na cabeça em I • Vestir.');
    p.dark=!p.dark;return say(p,p.dark?'Lanterna desligada.':'Lanterna ligada.','hinges');
   }
   if(op==='battery'){
    if(!p.bag.pod||!p.bag.cell)return say(p,'Fabrique o submarino e uma bateria extra em C • Mergulho.');
    if(p.moored&&!close(p))return say(p,'Aproxime-se do Náutilo para trocar a bateria.');
    if(p.battery>charge-1)return say(p,'A bateria está cheia.');
    p.bag.cell--;p.battery=charge;return say(p,'Bateria nova • 4 min de autonomia','power');
   }
   if(op==='pod'){
    if(!p.bag.pod)return say(p,'Fabrique o Náutilo em C • Mergulho.');
    if(p.pilot){
     p.moored={x:p.x,y:eye(p),z:p.z,yaw:p.yaw};p.pilot=false;
     for(const a of [PI/2,-PI/2,PI,0]){
      const x=p.x+sin(p.yaw+a)*1.86,z=p.z-cos(p.yaw+a)*1.86;
      if(space(x,eye(p),z,.62)){p.x=x;p.z=z;break}
     }
     return say(p,'Desembarque • J volta ao submarino.','hatch');
    }
    if(p.moored&&!close(p))return say(p,'Submarino a '+round(dist(p,p.moored))+' m. Recolha em I • Vestir.');
    if(!p.battery)return say(p,'Sem energia. K instala uma bateria de cobre.');
    const {x,z}=p.moored||p,y=p.moored?.y??min(-1.23,eye(p));
    if(!p.moored&&!p.swim||!space(x,y,z,1.12))return say(p,'Entre na água e procure pelo menos 3 m de profundidade.');
    Object.assign(p,{x,z,y:y-1.55,moored:null,pilot:true,swim:true,dive:true,vy:0,hook:null,charge:0,pull:0});
    return say(p,'Náutilo • Propulsão ligada','power');
   }
   if(op==='recall'){
    if(p.moored&&!p.pilot){p.moored=null;say(p,'Náutilo recolhido. Carga preservada.','hatch')}
    return;
   }
   if(op!=='observe'||!p.swim)return;
   const pick=focus(p);
   if(!pick){
    if(close(p))return control(p,'pod');
    return say(p,'Aponte para um animal ou um recurso do fundo.');
   }
   const {v}=pick;
   if(pick.op==='scan'){
    if(p.logs.includes(v.kind))return say(p,species[v.kind][0]+' • Já está no diário.','ping');
    p.logs.push(v.kind);p.xp+=18;
    const reward=p.logs.length===8?'pearl':p.logs.length===16?'abyss':null;
    if(reward)W.give(p,reward,3);
    say(p,species[v.kind][0]+' • +18 XP'+(reward?' • +3 '+W.names[reward]:''),'ping');
   }else if(!p.raid){
    if(s.taken[v.id]>s.day)return;
    s.taken[v.id]=s.day+2;W.give(p,v.kind,1);p.xp+=5;life.sample(p,true);
    say(p,'+1 '+W.names[v.kind]+' • +5 XP','harvest');
   }
  }
  function move(p,i,dt){
   if(!p.swim&&!p.pilot&&p.y>-.41)return false;
   const bed=w.height(p.x,p.z);
   if(!p.pilot&&(!w.wet(p.x,p.z)||bed>-.52||p.y>-.36)){
    p.dive=false;p.swim=false;return false;
   }
   const motor=powered(p),delta=+!!i.jump- +!!i.down;
   let forward=W.clamp(+i.f||0,-1,1),side=W.clamp(+i.a||0,-1,1),Y=eye(p);
   const submerged=Y<-.04||p.pilot||i.down;
   let rise=delta||(submerged?sin(p.pitch)*forward:0);
   if(!delta&&submerged)forward*=cos(p.pitch);
   if(!motor&&p.pilot)forward=side=rise=0;
   const speed=(motor?10.6:worn(p,'jets')?5.9:worn(p,'fins')?4.32:2.92)*(p.slow>0?.49:1);
   const scale=speed*dt/max(1,hypot(side,forward,rise)),r=p.pilot?1.12:.55;
   p.slow=max(0,(p.slow||0)-dt);
   const x=p.x+(forward*sin(p.yaw)+side*cos(p.yaw))*scale,z=p.z+(-forward*cos(p.yaw)+side*sin(p.yaw))*scale;
   const hi=p.pilot?-1.22:.61;
   const level=max(bed+r,min(hi,Y+scale*rise));
   if(!p.pilot&&!i.down&&level>=-.04)Y=min(.61,level+dt*2.2);
   else if(!w.ocean.blocked(p.x,level,p.z,r))Y=level;
   function tryMove(X,Z){
    const h=w.height(X,Z),b=s.base['g'+W.key(round(X/3),round(Z/3))];
    if(b&&Y+1.15>b.y&&Y-.64<b.y+.1)return false;
    if(Y>0&&!p.pilot&&h>-.52&&h<.32){p.x=X;p.z=Z;p.y=h;p.vy=0;p.swim=false;p.dive=false;return true}
    if(!space(X,Y,Z,r))return false;
    p.x=X;p.z=Z;return true;
   }
   p.swim=true;
   if(!tryMove(x,z)&&!tryMove(x,p.z))tryMove(p.x,z);
   if(!p.swim)return true;
   const d=hypot(forward,side,rise);
   p.y=Y-1.55;p.dive=Y<-.04;p.hook=null;p.vy=0;p.grace=0;p.buffer=0;
   p.jumpHeld=!!i.jump;p.gliding=false;p.walk+=dt*(d?6:1);p.moving=d>.05;p.energy=min(100,p.energy+dt*5);
   return true;
  }
  const shots=[],effects=[],speed={trident:.57,speargun:1.22,sonar:1.03};
  const tide=(p,k,d)=>effects.push({x:p.x,y:eye(p),z:p.z,k,r:d,t:.57});
  const available=p=>['trident','speargun'].filter(k=>p.bag[k]);
  function weapon(p){return p.pilot?'sonar':p.bag[p.marineTool]&&available(p).includes(p.marineTool)?p.marineTool:available(p)[0]}
  function foes(p){
   const rival=players().find(v=>v!==p&&v.swim&&(p.raid||v.raid));
   const target=rival?[{x:rival.x,y:eye(rival)-.22,z:rival.z,scale:1.24,rival}]:[];
   return [...target,...life.sample(p).fish,...mobs.filter(m=>m.type===11||m.type===15).map(m=>({x:m.x,y:m.y+.41,z:m.z,scale:1.5,m}))];
  }
  function strike(p,f,damage){
   if(f.rival){hurt(f.rival,damage);return}
   if(f.m){if(f.m.hp>0){f.m.stun=.65;magic.hit(p,f.m,damage)}return}
   if((s.taken[f.id]||0)>s.day)return;
   const hit=life.injure(f,damage);
   effects.push({x:f.x,y:f.y,z:f.z,k:'hit',t:.57,r:1.34});
   if(hit>0){say(p,species[f.kind][0]+' • '+hit+' PV','wetHit');return}
   s.taken[f.id]=s.day+2;
   if(!p.raid){
    W.give(p,'meat',1);p.xp+=hostile.includes(f.kind)?19:5;
    if(hostile.includes(f.kind))W.give(p,'abyss',1);
   }
   say(p,species[f.kind][0]+(p.raid?'':hostile.includes(f.kind)?' • +1 carne e +1 prisma':' • +1 carne'),'wetHit');
  }
  function combat(p,op){
   if(!p.swim)return;
   const k=weapon(p);
   if(op==='change'){
    if(p.pilot)return;
    const list=available(p);
    p.marineTool=list[(list.indexOf(k)+1)%list.length]||'';
    return say(p,p.marineTool?W.names[p.marineTool]:'Fabrique uma lança em C • Mergulho.');
   }
   if(op==='ward'){
    if(p.wardCD>0)return;
    if(p.pilot&&p.battery<6)return say(p,'Carga insuficiente. Troque a bateria com K.');
    if(!p.pilot&&p.energy<30)return say(p,'Recupere 30 de fôlego.');
    const radius=p.pilot?8:p.bag.shellGuard?6:3.25;
    if(p.pilot)p.battery-=6;else p.energy-=30;
    p.ward=p.pilot?2:p.bag.shellGuard?1.92:.78;p.wardCD=p.bag.shellGuard?4:6;
    tide(p,'ward',radius);
    for(const v of foes(p))if(dist(p,v)<radius&&clear(p,v)){
     if(v.rival){if(!v.rival.ward&&!powered(v.rival))v.rival.slow=max(v.rival.slow||0,1.3)}
     else if(v.m){v.m.stun=p.ward+.55;v.m.wind=0}
     else life.injure(v,0,p.ward+1.28);
    }
    return say(p,'','ward');
   }
   if(p.seaCD>0)return;
   if(!k)return say(p,'C • Mergulho para fabricar uma lança. Botão direito para repelir.');
   if(p.pilot&&p.battery<3)return say(p,'Sonar sem carga. Troque a bateria com K.');
   p.seaCD=speed[k];
   const dx=sin(p.yaw)*cos(p.pitch),dy=sin(p.pitch),dz=-cos(p.yaw)*cos(p.pitch);
   if(k==='speargun'){
    shots.push({x:p.x,y:eye(p),z:p.z,dx,dy,dz,guest:p!==s.p,life:19});
    say(p,'','harpoon');return;
   }
   if(p.pilot){p.battery-=3;tide(p,'sonar',10)}
   say(p,'',p.pilot?'sonar':'lance');
   for(const f of foes(p)){
    const x=f.x-p.x,y=f.y-eye(p),z=f.z-p.z,d=dist(p,f);
    if(d>(p.pilot?10:3.1)+.24*f.scale||x*dx+y*dy+z*dz<d*(p.pilot?.25:.55)-.26||!clear(p,f))continue;
    strike(p,f,p.pilot?51:37);
   }
  }
  function advance(dt,guest){
   for(let n=effects.length-1;n>=0;n--)if((effects[n].t-=dt)<=0)effects.splice(n,1);
   for(let n=shots.length-1;n>=0;n--){
    const q=shots[n],p=q.guest?guest:s.p;
    if(!p||!p.swim){shots.splice(n,1);continue}
    const targets=foes(p);
    for(let rest=dt*24;rest>0&&q.life>0;rest-=.13){
     const d=min(.13,rest);q.x+=d*q.dx;q.y+=d*q.dy;q.z+=d*q.dz;q.life-=d;
     if(q.y>.82||!space(q.x,q.y,q.z,.04)){q.life=0;break}
     const f=targets.find(v=>hypot(q.x-v.x,q.y-v.y,q.z-v.z)<.41+v.scale*.32);
     if(f){strike(p,f,69);q.life=0;break}
    }
    if(q.life<=0)shots.splice(n,1);
   }
  }
  function tick(p,dt){
   for(const k of ['wardCD','ward','seaCD'])p[k]=max(0,(p[k]||0)-dt);
   if(p.pilot&&p.battery>0){
    const before=p.battery;p.battery=max(0,p.battery-dt);
    if(before>=30&&p.battery<30)say(p,'Carga baixa • K troca a bateria.','ping');
    if(!p.battery)say(p,'Sem energia! K troca a bateria ou J desembarca.','alarm');
   }
   if(!p.swim&&!p.pilot)p.dive=false;
   if(!p.dive||powered(p))p.air=min(capacity(p),p.air+dt*(powered(p)?26:16));
   else{
    const before=p.air;p.air=max(0,p.air-dt);
    if(before>=12&&p.air<12)say(p,'Pouco ar! Segure Espaço para subir.','alarm');
    if(!p.air&&p.immune<=0){hurt(p,9,true);p.immune=1.05}
   }
   if(!p.dive||p.pilot||p.immune>0||p.ward>0)return;
   for(const v of life.sample(p).fish)if(!v.flee&&hostile.includes(v.kind)&&v.d<1.15+v.scale*.36&&clear(p,v)){
    hurt(p,v.kind===12?17:11);p.immune=max(p.immune,1.88);break;
   }
  }
  return {...life,focus,control,move,tick,close,combat,advance,shots,effects,weapon};
 }
 return {size,items,slots,slotNames,wear,diving,armor,climates,labels,species,map,capacity,charge,lit,powered,worn,defense,ready,equip,create};
})();
if(typeof module!=='undefined')module.exports=Ocean;
