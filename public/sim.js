'use strict';
const Simulation = (s,world,emit=()=>{},away=false)=>{
 const W=typeof World==='undefined'?require('./world.js'):World;
 const design=typeof Planning==='undefined'?require('./planning.js'):Planning;
 const {clamp,key,distance,recipes,tools,build,names,enough,pay,give,level}=W;
 const {sin,cos,hypot,abs,min,max,round,floor,PI}=Math;
 const A=typeof Arcana==='undefined'?require('./arcana'):Arcana;
 const marine=W.V.sea;marine.ready(s.p);
 A.ready(s.p);s.victories??={};s.discovered??={};
 const members=[];let mobs=[];s.friendly=false;
 let hit=new Map(),contactId=0;
 function contact(p,t){
  if(!t||!Number.isFinite(t.x+t.y+t.z))return;
  p.contact={id:++contactId,k:t.k,x:t.x,y:t.y,z:t.z,h:t.h,mat:t.mat,col:t.col};
 }
 const base=()=>Object.values(s.base);
 const players=()=>[s.p,...members.filter(Boolean)];
 function seat(n,p){
  const old=members[n];
  if(old){
   const index=players().indexOf(old);
   for(const m of mobs)for(const flag of ['carry','pin']){
    if(m[flag]===index)delete m[flag];else if(m[flag]>index)m[flag]--;
   }
   for(const q of [...sea.shots,...magic.shots])if(q.seat===old.seat)q.life=0;
  }
  members[n]=p;
  if(p){p.seat=n+1;A.ready(p);marine.ready(p)}
 }
 const by=(p,k,r=5)=>base().find(n=>n.k===k&&distance(n,p)<r);
 const say=(p,t,fx='tap')=>emit(p,t,fx);
 const at=(x,z)=>key(round(x/3),round(z/3));
 const legacy=s.soil==null||s.preFrontier;delete s.preFrontier;
 s.soil??={};world.apply(s.soil,s.base);
 const builder=design(s,world,W,players,need);
 const {plan,panel,pad,loose,footprint,nearBox}=builder;
 const fauna=(typeof Wildlife==='undefined'?require('./wildlife'):Wildlife).create(W,world,players,solid,ground,s);
 const magic=A.play(W,world,s,players,by,solid,ground,mobs,say,hurt,target,fauna);
 const sea=marine.create(W,world,s,say,hurt,away,mobs,magic,players);
 // Só o anfitrião credita os pequenos materiais cobertos pela peça confirmada.
 function clearLoose(p,b){
  if(!pad(b)&&!loose(b.k))return '';
  const box=footprint(b),items={};
  world.near(b.x,b.z,3.05,n=>{
   if(s.cut[n.id]||!['twig','pebble'].includes(n.k))return;
   if(!nearBox(box,n.x,n.z,n.k==='twig'?.67:.461))return;
   const k=n.k==='twig'?'wood':'stone';
   s.cut[n.id]=s.day+4;give(p,k,2);items[k]=(items[k]||0)+2;
  });
  return Object.entries(items).map(([k,v])=>'  ·  +'+v+' '+names[k]).join('');
 }
 if(!away)for(const b of base())clearLoose(s.p,b);
 // A versão antiga usava outra distribuição. Preserve as bases e o ponto de retorno.
 if(legacy&&!away)for(const b of [...base(),{k:'arrival',x:s.p.x,z:s.p.z}]){
  const box=footprint(b,.14);
  world.near(b.x,b.z,3.45,n=>{
   if(!s.cut[n.id]&&n.k!=='shop'&&nearBox(box,n.x,n.z,n.k==='tree'?.58:.81))s.cut[n.id]=s.day+1;
  });
 }
 function ground(x,z,y=Infinity){
  const f=s.base['g'+at(x,z)];
  return f?f.y:world.wet(x,z)?max(-.94,world.height(x,z)):world.local(x,z)?world.bounds(x,z,y)[0]:world.height(x,z);
 }
 function solid(x,z,p){
  if(world.regions.cavern(x,z)?.wall)return true;
  let stop=false;
  if(world.local(x,z)&&world.bounds(x,z,p.y)[1]<p.y+1.78)return true;
  world.near(x,z,4.63,n=>{
   if(s.cut[n.id]||p.y>n.y+n.h-.12)return;
   if(n.k==='cottage'&&abs(x-n.x)<3.08&&abs(z-n.z)<3.08)stop=true;
   if(n.k==='well'&&hypot(x-n.x,z-n.z)<1.44||['sage','smith','sign'].includes(n.k)&&hypot(x-n.x,z-n.z)<.8)stop=true;
   let r=n.k==='shop'?1.12:n.k==='tree'?.56:['ore','rock','copperRock'].includes(n.k)?.78:n.k==='crystal'?.56:0;
   if(hypot(n.x-x,n.z-z)<r)stop=true;
  });
  if(stop)return true;
  for(let b of base()){
   if(b.y>p.y+1.8||p.y>b.y+b.h)continue;
   let dx=abs(x-b.x),dz=abs(z-b.z);
   if(b.rot%2)[dx,dz]=[dz,dx];
   if(panel(b)&&dx<1.77&&dz<.39&&(!W.opening(b)||dx>W.opening(b)-.16))return true;
   if(b.k==='gate'&&abs(dx-1.22)<.5&&dz<.55)return true;
   if(['beacon','bench','chest','lamp','forge','altar'].includes(b.k)&&nearBox(footprint(b),x,z,.202))return true;
  }
  return false;
 }
 function grapple(p){
  if(p.hook){p.hook=null;return}
  if(!p.bag.hook||p.gripped||p.pinned||p.energy<18||p.hookWait>0)return say(p,'O arpéu precisa de 18 de fôlego e 2 s de descanso.');
  const u=sin(p.yaw)*cos(p.pitch),v=-cos(p.yaw)*cos(p.pitch),h=sin(p.pitch);
  for(let d=.4;d<=24;d+=.18){
   const x=p.x+u*d,z=p.z+v*d,y=p.y+1.46+h*d;
   const rock=world.inside(x,y,z)||world.regions.cavern(x,z)?.wall;
   let found=rock||base().some(b=>y>b.y&&y<b.y+b.h&&nearBox(footprint(b),x,z,.09));
   world.near(x,z,.48,n=>{if(!s.cut[n.id]&&['tree','rock','ore'].includes(n.k)&&y>=n.y&&y<n.y+n.h)found=true});
   if(!found)continue;
   if(d<2.2)break;
   p.energy-=18;p.hook={x,y,z,time:1.57};p.hookWait=2;
   return say(p,'Arpéu preso · H para soltar','draw');
  }
  say(p,'Mire em uma superfície entre 2 e 24 m.');
 }
 function move(p,i,dt){
  const f=clamp(+i.f||0,-1,1),a=clamp(+i.a||0,-1,1),len=hypot(f,a);
  if(Number.isFinite(i.yaw))p.yaw=i.yaw;
  if(Number.isFinite(i.pitch))p.pitch=clamp(i.pitch,-1.47,1.47);
  p.hookWait=max(0,(p.hookWait||0)-dt);p.punch=max(0,(p.punch||0)-dt);
  if(p.boat?.on)return sea.sail(p,i,dt);
  if(p.gripped||p.pinned){p.hook=null;p.gliding=false;p.vy=0;p.grace=p.buffer=0;p.moving=false;return}
  if(p.toss>0){
   const travel=dt*p.toss*24;
   p.toss=max(0,p.toss-dt);
   const x=p.x+p.tx*travel,z=p.z+p.tz*travel;
   if(!solid(x,z,p)&&ground(x,z,p.y)<p.y+.28){p.x=x;p.z=z}
  }
  if(!p.toss&&sea.move(p,i,dt))return;
  const onGround=p.vy<=0&&p.y<=ground(p.x,p.z,p.y)+.045;
  p.grace=onGround?.134:max(0,(p.grace||0)-dt);
  if(i.jump&&!p.jumpHeld)p.buffer=.152;
  else p.buffer=max(0,(p.buffer||0)-dt);
  p.jumpHeld=!!i.jump;
  if(p.grace>0&&p.buffer>0&&p.vy<=0){
   p.vy=p.swim?3.4:6.7;p.grace=p.buffer=0;
  }
  if(p.hook){
   const q=p.hook,dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y-1.15,D=hypot(dx,dz,dy),v=min(.87,18*dt/max(.3,D));
   const x=p.x+dx*v,z=p.z+dz*v,y=p.y+dy*v;
   if((q.time-=dt)<0||D<1.14||solid(x,z,{y})||ground(x,z,y)>y+.2||y+1.78>min(world.bounds(x,z,y)[1],world.regions.cavern(x,z)?.ceiling??Infinity)||s.base['r'+at(x,z)]&&y>s.base['r'+at(x,z)].y+.9){
    p.hook=null;p.vy=dy>0?3.4:0;
   }else{Object.assign(p,{x,y,z,vy:0,gliding:false,swim:false});return}
  }
  p.gliding=!!(p.bag.glider&&i.jump&&!onGround&&p.vy<-.8&&p.energy>1&&!p.swim&&!p.exhausted);
  if(p.gliding&&p.energy<2)p.exhausted=true;
  if(onGround)p.exhausted=false;
  const run=!p.gliding&&i.run&&p.energy>1&&len>0&&!p.swim;
  p.energy=clamp(p.energy+(p.gliding?-9:run?-12:p.bag.mantle?14:8)*dt,0,100);
  let value=(p.gliding?10:p.swim?2.8:run?8.4:4.85)*dt/max(len,1);
  if(p.slow>0){value*=.36;p.slow=max(0,p.slow-dt)}
  let dx=(sin(p.yaw)*f+cos(p.yaw)*a)*value,dz=(-cos(p.yaw)*f+sin(p.yaw)*a)*value;
  if(len){
   // Limite pelo gradiente, independente do tamanho do passo ou da taxa de quadros.
   const traverse=(x,z)=>{
    const here=ground(p.x,p.z,p.y),to=ground(x,z,p.y);
    const step=s.base['g'+at(x,z)]||s.base['g'+at(p.x,p.z)];
    if(to>p.y+(step?.59:.21)||solid(x,z,p))return;
    if(!step&&to>here+1.02*hypot(x-p.x,z-p.z)+.00001&&to>p.y+.00001)return;
    p.x=x;p.z=z;
   };
   const X=p.x,Z=p.z;traverse(X+dx,Z+dz);
   if(X===p.x&&Z===p.z){traverse(X+dx,Z);traverse(p.x,Z+dz)}

   p.walk+=dt*(run?14:9);
  }
  p.moving=!!len;
  let h=ground(p.x,p.z,p.y);
  p.swim=h<-.45&&world.wet(p.x,p.z);
  if(onGround&&len&&p.vy<=0&&p.y-h<.37)p.y=h;
  const ceiling=min(world.regions.cavern(p.x,p.z)?.ceiling??Infinity,world.local(p.x,p.z)?world.bounds(p.x,p.z,p.y)[1]:Infinity);
  p.vy-=dt*18;if(p.gliding)p.vy=max(-2.12,p.vy);p.y+=dt*p.vy;
  if(p.y+1.78>ceiling){p.y=ceiling-1.78;p.vy=min(0,p.vy)}
  if(p.y<=h){
   const speed=-p.vy;p.y=h;p.vy=0;p.gliding=false;
   if(!away&&!p.swim&&speed>12.3&&p.immune<3){
    p.immune=0;hurt(p,round(min(115,(speed*speed/36-4)*7)*(p.bag.mantle?.5:1)));
   }
  }
  let roof=s.base['r'+at(p.x,p.z)];
  if(roof&&p.y>roof.y+.91){p.y=roof.y+.91;p.vy=min(p.vy,0)}
 }
 function target(p,objects=mobs,other=null,company=[]){
  if(p.gripped){
   const bat=objects.find(m=>m.carry!=null&&distance(p,m)<.9);
   if(bat)return bat;
  }
  let best=null,score=1e4;
  function consider(n,k=n.k){
   if(n.k==='cottage')return;
   const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz);
   if(d>5.25||n===p)return;
   const forward=dx*sin(p.yaw)-dz*cos(p.yaw),side=abs(dx*cos(p.yaw)+dz*sin(p.yaw));
   const wide=['smith','sage'].includes(k)?.92:(W.panels.includes(k)||['gate','floor',...W.roofs,'bridge'].includes(k))?1.48:k==='shop'?1:.55;
   if(forward<-.16||side>wide+.12*d)return;
   const y=p.y+1.55+Math.tan(p.pitch)*max(.1,forward);
   const bottom=n.y+(W.roofs.includes(k)?2.62:0),top=n.y+(n.h||1.85);
   const off=max(0,bottom-y,y-top);
   if(off>.4+.14*d)return;
   if(pad(n)&&off>.22)return;
   const rank=side+off*.8+d*.17+(pad(n)?.96:0);
   if(rank<score){score=rank;best=n}
  }
  world.near(p.x,p.z,5.25,n=>{if(!s.cut[n.id])consider(n)});
  const wall=builder.hitWall(p,5.25);
  for(let b of base())if(!panel(b))consider(b);
  if(wall&&!wall.node.open&&(!best||distance(p,best)>wall.dist-.02))best=wall.node;
  if(wall?.node.open&&!best)best=wall.node;
  for(let m of objects)consider(m);
  if(!best||!['axe','pick','hammer','shovel'].includes(p.tool))for(let m of fauna.animals)if(!wall||distance(p,m)<wall.dist)consider(m);
  if(other)consider(other,'visitor');
  for(const v of company)if(v)consider(v,'visitor');
  for(const v of players())if(v!==p&&v!==other)consider(v,'visitor');
  if((p.tool==='staff'||p.tool==='bow')&&!best){
   let closest=34;
   const slope=Math.tan(p.pitch);
   for(const foe of objects){
    const dx=foe.x-p.x,dz=foe.z-p.z,d=dx*sin(p.yaw)-dz*cos(p.yaw);
    if(d<=0||d>=closest||abs(dx*cos(p.yaw)+dz*sin(p.yaw))>.75)continue;
    const y=p.y+1.55+slope*d-foe.y;
    if(y>=0&&y<foe.h+.33){closest=d;best=foe}
   }
  }
  if(['shovel','pick','hammer'].includes(p.tool)){
   const ray=world.groundRay(p,5.2);
   if(ray&&(!best||!s.base[best.id]&&distance(p,best)>ray.dist+.53))return ray;
  }
  return best;
 }
 function mine(p,t,fill=false){
  if(p.raid)return say(p,'Escavação protegida durante invasões.');
  const {gx:x,gz:z,d}=t;
  if(hypot(p.x-x,p.z-z)>5.72||abs(t.y-p.y)>4.9)return say(p,'Chegue mais perto do solo.');
  if(world.land.precinct(x,z)||base().some(b=>nearBox(footprint(b),x,z,1.04)))return say(p,'Solo protegido pela construção.');
  let blocked=false;
  world.near(x,z,2.4,n=>{
   if(!s.cut[n.id]&&((n.k==='shop')||distance({x,z},n)<1.04&&['rock','tree','ore','copperRock','crystal'].includes(n.k)))blocked=true;
  });
  if(blocked)return say(p,'Libere o solo antes de escavar.');
  if(world.river(x,z)<.67)return say(p,'Afaste-se um pouco da água.');
  if(fill){
   if(p.tool!=='shovel'||!d&&!world.local(x,z))return say(p,'Use a pá em uma escavação.');
   const item=['soil','sand','clay','stone'].find(k=>p.bag[k]>0);
   if(!item)return say(p,'Recolha terra ou pedra para aterrar.');
   if(players().some(q=>hypot(q.x-x,q.z-z)<.7&&q.y+1.8>t.y&&q.y<t.y+1.28&&world.bounds(q.x,q.z,q.y)[1]<Infinity))return say(p,'Saia da cavidade para aterrar.');
   if(!world.scoop(x,z,true,t.y))return say(p,'Mire no centro da escavação.');
   p.bag[item]--;return say(p,'Aterro • −1 '+names[item],'earth');
  }
  if(t.kind==='bed')return say(p,'Rocha matriz • limite de profundidade.');
  if(t.kind==='soft'&&p.tool!=='shovel')return say(p,t.label+' • Equipe a pá (6).');
  if(t.kind==='hard'&&!['pick','hammer'].includes(p.tool))return say(p,t.label+' • Use a picareta (3).');
  const loot={};let next=t;
  for(let j=0;j<(p.tool==='hammer'?2:1);j++){
   const l=next;
   if(l.kind==='bed'||l.kind!==t.kind)break;
   if(!world.scoop(l.gx,l.gz,false,l.y))break;
   if(!l.fill)p.xp+=l.mat==='diamond'?18:l.mat==='stone'||l.kind==='soft'?1:5;
   const count=['iron','copper'].includes(l.mat)?2:1;
   give(p,l.mat,count);loot[l.mat]=(loot[l.mat]||0)+count;
   next=world.groundRay(p,5.2);
   if(!next||next.kind!==t.kind||hypot(next.x-x,next.z-z,next.y-t.y)>.88)break;
  }
  if(!Object.keys(loot).length)return;
  next??=world.layer(x,z);
  const msg=Object.entries(loot).map(([id,n])=>'+'+n+' '+names[id]).join(' · ');
  say(p,msg+'  •  '+(next.meters??next.d*.5).toLocaleString('pt-BR')+' m  ·  '+next.label,t.kind==='soft'?t.mat==='sand'?'sand':'earth':t.mat==='stone'?'stone':'vein');
 }
 function need(p,k){
  if((tools.includes(k)||W.V.wear.includes(k)||k==='mantle')&&p.bag[k])return 'Você já tem este item.';
  if(W.advanced.includes(k)&&!by(p,'bench',Infinity)&&!s.sharedBench)return 'Construa uma bancada para liberar.';
  if(k==='beacon'&&p.seen.length<5)return 'Descubra os cinco biomas.';
  if(['steel','bronze'].includes(k)&&!by(p,'forge',4.5))return 'Aproxime-se da forja.';
  if(['roast','tonic','stew','jam'].includes(k)&&!by(p,'fire'))return 'Aproxime-se da fogueira.';
  if(!enough(p,recipes[k]))return 'Faltam materiais.';
  return '';
 }
 function hurt(p,amount,internal=false){
  if(p.immune>0||!internal&&p.swim&&(p.ward>0||marine.powered(p)))return;
  if(!internal)amount=round(amount*(100-marine.defense(p))*.1)/10;
  p.hp=round((p.hp-amount)*10)/10;p.immune=.6;say(p,'−'+amount.toLocaleString('pt-BR')+' de vida','hurt');
  if(p.hp>0)return;
  if(p.raid){p.failed=true;return}
  p.pinned=0;p.hook=null;p.gripped=false;p.toss=0;p.charge=0;p.hp=100;p.food=70;p.immune=7;p.vy=0;
  if(p.boat)Object.assign(p.boat,{on:false,speed:0,rudder:0});
  p.pilot=false;p.dive=false;p.swim=false;p.air=marine.capacity(p);
  [p.x,p.z]=p.home;p.y=ground(p.x,p.z,p.y);
  say(p,'Você voltou ao acampamento.','return');
 }
 function act(p,cmd){
  if(!cmd||typeof cmd!=='object'||p.failed)return;
  const {op,k,idx}=cmd;
  if(p.pinned){if(op==='struggle')magic.escape(p);return}
  if(op==='helm'||op==='packBoat')return sea.helm(p,op==='packBoat');
  if(p.boat?.on&&!['eat','wear','lamp','craft','tool','style'].includes(op))return;
  if(['ward','change','marineHit','draw','release','cancelDraw'].includes(op))return sea.combat(p,op);
  if(['wear','lamp','pod','recall','battery','observe'].includes(op))return sea.control(p,op,k);
  if(p.swim&&(op==='hit'||op==='shoot'))return sea.combat(p,'marineHit');
  if((p.dive||p.pilot)&&['build','fill','grapple','use','remove','trade','store'].includes(op))return;
  if(op==='grapple')return grapple(p);
  if(op==='style'&&Object.hasOwn(W.V.gear,k)&&p.bag[k]){
   const id=W.V.gear[k];p[id+'Style']=k;p.tool=id;p.pull=0;return;
  }
  if(['temper','selectSpell','bind','inscribe','learn'].includes(op))return magic.action(p,op,k);
  if(op==='shoot')return magic.shoot(p);
  if(op==='hit'&&['staff','bow'].includes(p.tool))return;
  if(op==='tool'&&tools.includes(k)&&(k==='hand'||p.bag[k])){p.pull=0;p.charge=0;p.tool=k;if(cmd.basic&&['sword','bow'].includes(k))p[k+'Style']='';return}
  if(op==='eat'){
   let item=W.foods.includes(k)&&p.bag[k]?k:W.food(p);
   if(!item)return say(p,'Encontre frutas nos arbustos.');
   p.bag[item]--;p.food=min(100,p.food+({fruit:24,stew:60,jam:45,roast:58,tonic:6})[item]);p.hp=min(100,p.hp+({fruit:6,stew:35,jam:10,roast:20,tonic:42})[item]);
   if(item==='jam')p.energy=100;
   return say(p,'Você comeu '+names[item].toLowerCase()+'.','eat');
  }
  if(op==='craft'||op==='build'){
   if(p.raid||!Object.hasOwn(recipes,k)||build.includes(k)!==(op==='build'))return;
   let gathered='';
   if(op==='build'){
    if(!Number.isFinite(cmd.rot)||cmd.rot<0||cmd.rot>=4||!loose(k)&&!Number.isInteger(cmd.rot))return;
    const {n,why}=plan(p,k,cmd.rot);
    if(why)return say(p,why);
    if(k==='chest')n.bag={};
    s.base[n.id]=n;contact(p,n);gathered=clearLoose(p,n);
    if(pad(n))world.apply(s.soil,s.base);
    if(k==='fire')p.home=[n.x+1.25,n.z];
    if(k==='beacon')s.win=true;
   }else{
    let why=need(p,k);if(why)return say(p,why);
    give(p,k,k==='arrow'?8:1);if(tools.includes(k))p.tool=k;
    if(Object.hasOwn(W.V.gear,k)){
     const id=W.V.gear[k];p.bag[id]=1;p[id+'Style']=k;p.tool=id;
    }
   }
   pay(p,recipes[k]);p.xp+=8;
   if(Object.hasOwn(marine.slots,k))marine.equip(p,k,true);
   if(['speargun','trident'].includes(k))p.marineTool=k;
   if(k==='pod')p.battery=marine.charge;
   say(p,k==='beacon'?'O atlas está completo!':(k==='arrow'?'+8 ':'+ ')+names[k]+gathered,'craft');return;
  }
  const t=target(p);
  if(op==='fill'){
   if(p.cd>0)return;
   if(t?.k!=='ground'||p.tool!=='shovel')return say(p,'Mire com a pá no solo escavado.');
   p.cd=.32;contact(p,t);return mine(p,t,true);
  }
  if(op==='trade'&&t?.k==='shop'&&Number.isInteger(idx)){
   let deal=W.trades(t,s.day)[idx];
   const qty=cmd.qty===undefined?1:cmd.qty;
   if(!deal||!Number.isInteger(qty)||qty<1||qty>99)return;
   if(cmd.day!==undefined&&cmd.day!==s.day)return say(p,'As ofertas do dia mudaram.');
   const cost=Object.fromEntries(Object.entries(deal[0]).map(([id,count])=>[id,count*qty]));
   if(!enough(p,cost))return say(p,'Faltam materiais.');
   pay(p,cost);give(p,deal[1],deal[2]*qty);
   say(p,'Troca concluída • +'+(deal[2]*qty)+' '+names[deal[1]],'craft');return;
  }
  if(op==='store'&&t?.k==='chest'&&W.things.includes(k)&&!p.raid){
   const a=cmd.take?t:p,b=cmd.take?p:t;
   if(k==='cutter')return say(p,'O veleiro acompanha o piloto.');
   if(k==='pod')return say(p,'O submarino acompanha o piloto.');
   if(a===p&&marine.worn(p,k))return say(p,'Retire o equipamento antes de guardar.');
   if(a.bag[k]>0){a.bag[k]--;give(b,k,1);say(p,names[k]+' transferido.')}
   return;
  }
  if(op==='remove'&&t&&s.base[t.id]&&p===s.p){
   if(t.k==='chest'&&Object.values(t.bag).some(v=>v>0))return say(p,'Esvazie o baú antes.');
   if(t.k==='gate'&&members.some(Boolean))return say(p,'Há uma visita em curso.');
   if(pad(t)&&base().some(b=>builder.under(b,t)))return say(p,'Remova o que está sobre o piso.');
   if(t.k==='window'){
    t.k=W.walls.includes(t.finish)?t.finish:'wall';delete t.finish;give(p,'fiber',1);return say(p,'Janela retirada. Parede restaurada.','wood');
   }
   if(builder.detaches(t))return say(p,'Esse trecho ficaria sem apoio. Desmonte o telhado a partir da borda.');
   delete s.base[t.id];if(pad(t))world.apply(s.soil,s.base);for(let [k,v] of Object.entries(recipes[t.k]))give(p,k,floor(v/2));
   if(t.k==='fire'&&hypot(p.home[0]-t.x,p.home[1]-t.z)<2)p.home=[0,0];
   return say(p,'Peça desmontada.','hit');
  }
  if(op==='use'&&t){
   if(W.doors.includes(t.k)){if(!p.raid)t.open=!t.open;return say(p,p.raid?'Porta trancada.':'Porta '+(t.open?'aberta':'fechada'),p.raid?'tap':'hinges')}
   if(t.k==='chest'&&p.raid){
    let v=min(3-(p.loot||0),t.bag.wood||0);
    if(v>0){t.bag.wood-=v;p.loot=(p.loot||0)+v;(p.reserved??=[]).push([t.id,v]);return say(p,'Carga recolhida. Volte ao Tear!','craft')}
    return say(p,'Sem espaço ou sem madeira exposta.');
   }
   if(t.k==='gate'&&p!==s.p){p.exit=true;return}
   if(t.k==='fire'&&!p.raid){p.home=[t.x+1.25,t.z];return say(p,'Ponto de retorno marcado.')}
  }
  if(!['use','hit'].includes(op)||p.cd>0)return;
  if(['staff','bow'].includes(p.tool)&&(t?.k==='mob'||players().includes(t)))return say(p,'Segure o clique para lançar.');
  p.cd=({sword:p.swordStyle==='saber'?.32:.43,axe:.61,hammer:.76,staff:.58,shovel:.44})[p.tool]||.36;
  if(!t)return say(p,'','miss');
  if(t.k!=='animal'&&t.k!=='mob')contact(p,t);
  if(t.k==='ground')return mine(p,t);
  if(t.k==='animal'){
   if(op!=='hit'||distance(p,t)>3.1)return say(p,'Aproxime-se para caçar.');
   return fauna.hit(t,p,p.tool==='sword'?A.melee(p):p.tool==='axe'?20:7,say);
  }
  if(players().includes(t)||t.k==='mob'){
   if(distance(p,t)>(p.tool==='sword'?3.6:2.9))return say(p,'Chegue mais perto.');
   const dmg=({sword:A.melee(p),axe:20,pick:12,hammer:28,shovel:9})[p.tool]||6;
   if(t.k==='mob'){if(p.tool==='sword'&&p.swordStyle==='winterBlade')t.chill=2;return magic.hit(p,t,dmg)}
   if(p.raid||t.raid||s.friendly)hurt(t,dmg);else return say(p,'Aliados estão protegidos.');
   return say(p,'−'+dmg,'hit');
  }
  if(s.base[t.id]||t.k==='shop')return;
  if(['rock','ore','copperRock','crystal'].includes(t.k)&&!['pick','hammer'].includes(p.tool))return say(p,'Equipe a picareta (3).');
  let count=t.k==='tree'&&p.tool!=='axe'?4:1;
  let left=count-(hit.get(t.id)||0)-1;
  if(left>0){hit.set(t.id,count-left);return say(p,names[t.k]+' • mais '+left,'hit')}
  let drops=({shell:{coral:2},tree:{wood:5,fiber:2},twig:{wood:2},pebble:{stone:2},rock:{stone:5},ore:{iron:3,stone:1},crystal:{glass:2},copperRock:{copper:3},bush:{fruit:3,fiber:1}})[t.k];
  if(!drops)return;
  s.cut[t.id]=s.day+(t.k==='bush'?1:4);hit.delete(t.id);
  p.xp+=4;for(let k in drops)give(p,k,drops[k]);
  say(p,Object.entries(drops).map(([k,v])=>'+'+v+' '+names[k]).join('   '),'harvest');
 }
 function tick(dt,first={},second={}){
  W.advanceTime(s,dt);
  if(s.time>=720-1e-8){
   s.time=max(0,s.time-720);s.day++;hit.clear();
   for(const k in s.taken)if(s.taken[k]<=s.day)delete s.taken[k];
   for(let id in s.cut)if(s.cut[id]<=s.day){
    const [x,z]=id.split(',').map(a=>Number(a)/10);
    if(!base().some(b=>nearBox(footprint(b),x,z,.84))&&abs(world.height(x,z)-world.natural(x,z))<.51)delete s.cut[id];
   }
  }
  if((s.weather-=dt)<=0){s.rain=s.rain?0:1;s.weather=s.rain?35+Math.random()*55:85+Math.random()*240}
  const night=s.time<165||s.time>562;
  for(let p of players()){
   const input=p===s.p?first:second.seats?.[p.seat-1]||second;
   if(p!==s.p&&typeof input.drive==='function')input.drive(move,p,dt);
   else move(p,input,dt);
   p.cd=max(0,p.cd-dt);p.immune-=dt;
   sea.tick(p,dt);magic.cast(p,input.channel&&!p.boat?.on,dt);
   let covered=s.base['r'+at(p.x,p.z)];
   p.food=max(0,p.food-dt*(.06+(p.moving?.048:0)+(s.rain&&!covered?.06:0)));
   if(!p.food&&p.immune<=0){hurt(p,2,true);p.immune=4}
   if(by(p,'fire',3.6)&&!p.raid)p.hp=min(100,p.hp+dt*4);
   const region=world.regions.zone(p.x,p.z);
   if(region&&!s.discovered[region.kind]){
    s.discovered[region.kind]=true;p.xp+=35;say(p,W.V.biomes[region.kind]+' · +35 XP','craft');
   }
   let b=world.biome(p.x,p.z);if(!p.seen.includes(b)){p.seen.push(b);p.xp+=25;say(p,W.biomes[b]+' • +25 XP','craft')}
  }
  sea.advance(dt,members[0]);magic.tick(dt,night);fauna.tick(dt,night);
 }
 return {sea,fauna,tick,move,act,target,by,ground,plan,need,magic,animals:fauna.animals,get mobs(){return mobs},members,seat,get guest(){return members[0]||null},set guest(p){seat(0,p)}};
};
if(typeof module!=='undefined')module.exports=Simulation;
