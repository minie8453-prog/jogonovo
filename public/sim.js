'use strict';
const Simulation = (s,world,emit=()=>{},away=false)=>{
 const W=typeof World==='undefined'?require('./world.js'):World;
 const design=typeof Planning==='undefined'?require('./planning.js'):Planning;
 const {clamp,key,distance,recipes,tools,build,names,enough,pay,give,level}=W;
 const {sin,cos,hypot,abs,min,max,round,floor,PI}=Math;
 const A=typeof Arcana==='undefined'?require('./arcana'):Arcana;
 A.ready(s.p);
 let guest=null,mobs=[];
 let hit=new Map();
 const base=()=>Object.values(s.base);
 const players=()=>guest?[s.p,guest]:[s.p];
 const by=(p,k,r=5)=>base().find(n=>n.k===k&&distance(n,p)<r);
 const say=(p,t,fx='tap')=>emit(p,t,fx);
 const at=(x,z)=>key(round(x/3),round(z/3));
 const legacy=s.soil==null||s.preFrontier;delete s.preFrontier;
 s.soil??={};world.apply(s.soil,s.base);
 const builder=design(s,world,W,players,need);
 const {plan,panel,pad,loose,footprint,nearBox}=builder;
 const fauna=(typeof Wildlife==='undefined'?require('./wildlife'):Wildlife).create(W,world,players,solid,ground);
 const magic=A.play(W,world,s,players,by,solid,ground,mobs,say,hurt,target);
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
   if(['beacon','bench','chest','lamp'].includes(b.k)&&nearBox(footprint(b),x,z,.202))return true;
  }
  return false;
 }
 function move(p,i,dt){
  const f=clamp(+i.f||0,-1,1),a=clamp(+i.a||0,-1,1),len=hypot(f,a);
  if(Number.isFinite(i.yaw))p.yaw=i.yaw;
  if(Number.isFinite(i.pitch))p.pitch=clamp(i.pitch,-1.47,1.47);
  if(p.gripped){p.vy=0;p.grace=p.buffer=0;p.moving=false;return}
  if(p.toss>0){
   const travel=dt*p.toss*24;
   p.toss=max(0,p.toss-dt);
   const x=p.x+p.tx*travel,z=p.z+p.tz*travel;
   if(!solid(x,z,p)&&ground(x,z,p.y)<p.y+.28){p.x=x;p.z=z}
  }
  const onGround=p.vy<=0&&p.y<=ground(p.x,p.z,p.y)+.045;
  p.grace=onGround?.134:max(0,(p.grace||0)-dt);
  if(i.jump&&!p.jumpHeld)p.buffer=.152;
  else p.buffer=max(0,(p.buffer||0)-dt);
  p.jumpHeld=!!i.jump;
  if(p.grace>0&&p.buffer>0&&p.vy<=0){
   p.vy=p.swim?3.4:6.7;p.grace=p.buffer=0;
  }
  const run=i.run&&p.energy>1&&len>0&&!p.swim;
  p.energy=clamp(p.energy+(run?-12:8)*dt,0,100);
  let value=(p.swim?2.8:run?8.4:4.85)*dt/max(len,1);
  if(p.slow>0){value*=.36;p.slow=max(0,p.slow-dt)}
  let dx=(sin(p.yaw)*f+cos(p.yaw)*a)*value,dz=(-cos(p.yaw)*f+sin(p.yaw)*a)*value;
  if(len){
   if(ground(p.x+dx,p.z,p.y)<p.y+.68&&!solid(p.x+dx,p.z,p))p.x+=dx;
   if(ground(p.x,p.z+dz,p.y)<p.y+.68&&!solid(p.x,p.z+dz,p))p.z+=dz;
   p.walk+=dt*(run?14:9);
  }
  p.moving=!!len;
  let h=ground(p.x,p.z,p.y);
  p.swim=h<-.45&&world.wet(p.x,p.z);
  if(onGround&&len&&p.vy<=0&&p.y-h<.37)p.y=h;
  const ceiling=world.local(p.x,p.z)?world.bounds(p.x,p.z,p.y)[1]:Infinity;
  p.vy-=dt*18;p.y+=dt*p.vy;
  if(p.y+1.78>ceiling){p.y=ceiling-1.78;p.vy=min(0,p.vy)}
  if(p.y<=h){p.y=h;p.vy=0}
  let roof=s.base['r'+at(p.x,p.z)];
  if(roof&&p.y>roof.y+.91){p.y=roof.y+.91;p.vy=min(p.vy,0)}
 }
 function target(p,objects=mobs,other=p===s.p?guest:s.p){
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
   const wide=['smith','sage'].includes(k)?.92:(W.panels.includes(k)||['gate','floor','roof','bridge'].includes(k))?1.48:k==='shop'?1:.55;
   if(forward<-.16||side>wide+.12*d)return;
   const y=p.y+1.55+Math.tan(p.pitch)*max(.1,forward);
   const bottom=n.y+(k==='roof'?2.62:0),top=n.y+(n.h||1.85);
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
  if(other)consider(other,'visitor');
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
  if(tools.includes(k)&&p.bag[k])return 'Você já tem este item.';
  if(W.advanced.includes(k)&&!by(p,'bench',Infinity)&&!s.sharedBench)return 'Construa uma bancada para liberar.';
  if(k==='beacon'&&p.seen.length<5)return 'Descubra os cinco biomas.';
  if((k==='stew'||k==='jam')&&!by(p,'fire'))return 'Aproxime-se da fogueira.';
  if(!enough(p,recipes[k]))return 'Faltam materiais.';
  return '';
 }
 function hurt(p,amount){
  if(p.immune>0)return;
  p.hp=round((p.hp-amount)*10)/10;p.immune=.6;say(p,'−'+amount.toLocaleString('pt-BR')+' de vida','hurt');
  if(p.hp>0)return;
  if(p.raid){p.failed=true;return}
  p.gripped=false;p.toss=0;p.charge=0;p.hp=100;p.food=70;p.immune=7;p.vy=0;
  [p.x,p.z]=p.home;p.y=ground(p.x,p.z,p.y);
  say(p,'Você voltou ao acampamento.','return');
 }
 function act(p,cmd){
  if(!cmd||typeof cmd!=='object'||p.failed)return;
  const {op,k,idx}=cmd;
  if(['temper','selectSpell','bind','inscribe','learn'].includes(op))return magic.action(p,op,k);
  if(op==='shoot')return magic.shoot(p);
  if(op==='hit'&&['staff','bow'].includes(p.tool))return;
  if(op==='tool'&&tools.includes(k)&&(k==='hand'||p.bag[k])){p.pull=0;p.charge=0;p.tool=k;return}
  if(op==='eat'){
   let item=W.foods.includes(k)&&p.bag[k]?k:W.food(p);
   if(!item)return say(p,'Encontre frutas nos arbustos.');
   p.bag[item]--;p.food=min(100,p.food+({fruit:24,stew:60,jam:45})[item]);p.hp=min(100,p.hp+({fruit:6,stew:35,jam:10})[item]);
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
    s.base[n.id]=n;gathered=clearLoose(p,n);
    if(pad(n))world.apply(s.soil,s.base);
    if(k==='fire')p.home=[n.x+1.25,n.z];
    if(k==='beacon')s.win=true;
   }else{
    let why=need(p,k);if(why)return say(p,why);
    give(p,k,k==='arrow'?8:1);if(tools.includes(k))p.tool=k;
   }
   pay(p,recipes[k]);p.xp+=8;
   say(p,k==='beacon'?'O atlas está completo!':(k==='arrow'?'+8 ':'+ ')+names[k]+gathered,'craft');return;
  }
  const t=target(p);
  if(op==='fill'){
   if(p.cd>0)return;
   if(t?.k!=='ground'||p.tool!=='shovel')return say(p,'Mire com a pá no solo escavado.');
   p.cd=.32;return mine(p,t,true);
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
   if(a.bag[k]>0){a.bag[k]--;give(b,k,1);say(p,names[k]+' transferido.')}
   return;
  }
  if(op==='remove'&&t&&s.base[t.id]&&p===s.p){
   if(t.k==='chest'&&Object.values(t.bag).some(v=>v>0))return say(p,'Esvazie o baú antes.');
   if(t.k==='gate'&&guest)return say(p,'Há uma visita em curso.');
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
   if(t.k==='gate'&&p===guest){p.exit=true;return}
   if(t.k==='fire'&&!p.raid){p.home=[t.x+1.25,t.z];return say(p,'Ponto de retorno marcado.')}
  }
  if(!['use','hit'].includes(op)||p.cd>0)return;
  if(['staff','bow'].includes(p.tool)&&(t?.k==='mob'||t===s.p||t===guest))return say(p,'Segure o clique para lançar.');
  p.cd=({sword:.43,axe:.61,hammer:.76,staff:.58,shovel:.44})[p.tool]||.36;
  if(!t)return say(p,'','miss');
  if(t.k==='ground')return mine(p,t);
  if(t===s.p||t===guest||t.k==='mob'){
   if(distance(p,t)>(p.tool==='sword'?3.6:2.9))return say(p,'Chegue mais perto.');
   const dmg=({sword:A.melee(p),axe:20,pick:12,hammer:28,shovel:9})[p.tool]||6;
   if(t.k==='mob')return magic.hit(p,t,dmg);
   if(guest?.raid)hurt(t,dmg);else return say(p,'Aliados estão protegidos.');
   return say(p,'−'+dmg,'hit');
  }
  if(s.base[t.id]||t.k==='shop')return;
  if(['rock','ore','copperRock','crystal'].includes(t.k)&&!['pick','hammer'].includes(p.tool))return say(p,'Equipe a picareta (3).');
  let count=t.k==='tree'&&p.tool!=='axe'?4:1;
  let left=count-(hit.get(t.id)||0)-1;
  if(left>0){hit.set(t.id,count-left);return say(p,names[t.k]+' • mais '+left,'hit')}
  let drops=({tree:{wood:5,fiber:2},twig:{wood:2},pebble:{stone:2},rock:{stone:5},ore:{iron:3,stone:1},crystal:{glass:2},copperRock:{copper:3},bush:{fruit:3,fiber:1}})[t.k];
  if(!drops)return;
  s.cut[t.id]=s.day+(t.k==='bush'?1:4);hit.delete(t.id);
  p.xp+=4;for(let k in drops)give(p,k,drops[k]);
  say(p,Object.entries(drops).map(([k,v])=>'+'+v+' '+names[k]).join('   '),'harvest');
 }
 function tick(dt,first={},second={}){
  s.time+=dt;
  if(s.time>=720){
   s.time-=720;s.day++;hit.clear();
   for(let id in s.cut)if(s.cut[id]<=s.day){
    const [x,z]=id.split(',').map(a=>Number(a)/10);
    if(!base().some(b=>nearBox(footprint(b),x,z,.84))&&abs(world.height(x,z)-world.natural(x,z))<.51)delete s.cut[id];
   }
  }
  if((s.weather-=dt)<=0){s.rain=s.rain?0:1;s.weather=s.rain?35+Math.random()*55:85+Math.random()*240}
  const night=s.time<165||s.time>562;
  for(let p of players()){
   move(p,p===s.p?first:second,dt);p.cd=max(0,p.cd-dt);p.immune-=dt;
   magic.cast(p,(p===s.p?first:second).channel,dt);
   let covered=s.base['r'+at(p.x,p.z)];
   p.food=max(0,p.food-dt*(.06+(p.moving?.048:0)+(s.rain&&!covered?.06:0)));
   if(!p.food&&p.immune<=0){hurt(p,2);p.immune=4}
   if(by(p,'fire',3.6)&&!p.raid)p.hp=min(100,p.hp+dt*4);
   let b=world.biome(p.x,p.z);if(!p.seen.includes(b)){p.seen.push(b);p.xp+=25;say(p,W.biomes[b]+' • +25 XP','craft')}
  }
  magic.tick(dt,night);fauna.tick(dt,night);
 }
 return {tick,move,act,target,by,ground,plan,need,magic,animals:fauna.animals,get mobs(){return mobs},get guest(){return guest},set guest(p){guest=p;if(p)A.ready(p)}};
};
if(typeof module!=='undefined')module.exports=Simulation;
