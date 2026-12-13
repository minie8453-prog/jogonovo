'use strict';
const Simulation = (s,world,emit=()=>{})=>{
 const W=typeof World==='undefined'?require('./world.js'):World;
 const {clamp,key,distance,recipes,tools,build,names,enough,pay,give,level}=W;
 const {sin,cos,hypot,abs,min,max,round,floor,PI}=Math;
 let guest=null, mobs=[],spawn=12;
 let hit=new Map();
 const base=()=>Object.values(s.base);
 const players=()=>guest?[s.p,guest]:[s.p];
 const by=(p,k,r=5)=>base().find(n=>n.k===k&&distance(n,p)<r);
 const say=(p,t,fx='tap')=>emit(p,t,fx);
 const at=(x,z)=>key(round(x/3),round(z/3));
 function ground(x,z){
  const f=s.base['g'+at(x,z)];
  return f?f.y:max(-.94,world.height(x,z));
 }
 function solid(x,z,p){
  let stop=false;
  world.near(x,z,1.5,n=>{
   if(s.cut[n.id]||p.y>n.y+n.h-.12)return;
   let r=n.k==='shop'?1.12:n.k==='tree'?.56:['ore','rock','copperRock'].includes(n.k)?.78:n.k==='crystal'?.56:0;
   if(hypot(n.x-x,n.z-z)<r)stop=true;
  });
  if(stop)return true;
  for(let b of base()){
   if(b.y>p.y+1.8||p.y>b.y+b.h)continue;
   let dx=abs(x-b.x),dz=abs(z-b.z);
   if(b.rot%2)[dx,dz]=[dz,dx];
   if((b.k==='wall'||b.k==='door'&&!b.open)&&dx<1.77&&dz<.39)return true;
   if(b.k==='gate'&&abs(dx-1.22)<.5&&dz<.55)return true;
   if(['beacon','bench','chest'].includes(b.k)&&dx<1&&dz<.76)return true;
  }
  return false;
 }
 function move(p,i,dt){
  const f=clamp(+i.f||0,-1,1),a=clamp(+i.a||0,-1,1),len=hypot(f,a);
  if(Number.isFinite(i.yaw))p.yaw=i.yaw;
  if(Number.isFinite(i.pitch))p.pitch=clamp(i.pitch,-1.47,1.47);
  const run=i.run&&p.energy>1&&len>0&&!p.swim;
  p.energy=clamp(p.energy+(run?-12:8)*dt,0,100);
  let value=(p.swim?2.8:run?8.4:4.85)*dt/max(len,1);
  let dx=(sin(p.yaw)*f+cos(p.yaw)*a)*value,dz=(-cos(p.yaw)*f+sin(p.yaw)*a)*value;
  if(len){
   if(ground(p.x+dx,p.z)<p.y+.68&&!solid(p.x+dx,p.z,p))p.x+=dx;
   if(ground(p.x,p.z+dz)<p.y+.68&&!solid(p.x,p.z+dz,p))p.z+=dz;
   p.walk+=dt*(run?14:9);
  }
  p.moving=!!len;
  let h=ground(p.x,p.z);
  p.swim=h<-.45;
  if(i.jump&&p.y<=h+.01&&p.vy<=0)p.vy=p.swim?3.4:6.7;
  p.vy-=dt*18;p.y+=dt*p.vy;
  if(p.y<=h){p.y=h;p.vy=0}
  let roof=s.base['r'+at(p.x,p.z)];
  if(roof&&p.y>roof.y+.91){p.y=roof.y+.91;p.vy=min(p.vy,0)}
 }
 function target(p,objects=mobs,other=p===s.p?guest:s.p){
  let best=null,score=1e4;
  function consider(n,k=n.k){
   const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz);
   if(d>5.25||n===p)return;
   const forward=dx*sin(p.yaw)-dz*cos(p.yaw),side=abs(dx*cos(p.yaw)+dz*sin(p.yaw));
   const wide=['wall','door','gate','floor','roof','bridge'].includes(k)?1.48:k==='shop'?1:.55;
   if(forward<-.16||side>wide+.12*d)return;
   const y=p.y+1.55+Math.tan(p.pitch)*max(.1,forward);
   const bottom=n.y+(k==='roof'?2.62:0),top=n.y+(n.h||1.85);
   const off=max(0,bottom-y,y-top);
   if(off>.4+.14*d)return;
   const rank=side+off*.8+d*.17+(k==='floor'||k==='bridge'?.68:0);
   if(rank<score){score=rank;best=n}
  }
  world.near(p.x,p.z,5.25,n=>{if(!s.cut[n.id])consider(n)});
  for(let b of base())consider(b);
  for(let m of objects)consider(m);
  if(other)consider(other,'visitor');
  return best;
 }
 function plan(p,k,rot){
  const dist=clamp(1.6/Math.tan(max(.12,-p.pitch)),1.65,5.35);
  const x=round((p.x+sin(p.yaw)*dist)/3)*3,z=round((p.z-cos(p.yaw)*dist)/3)*3,grid=at(x,z);
  const f=s.base['g'+grid],y=world.height(x,z);
  const n={x,y:f?f.y:y,z,k,rot,id:'b'+grid,h:({floor:.14,bridge:.14,wall:2.8,door:2.8,roof:3.96,gate:3.8,beacon:6,bench:1.18,chest:.94,fire:.8})[k]};
  let why='';
  const adj=[[3,0],[-3,0],[0,3],[0,-3]].map(([i,j])=>s.base['g'+at(x+i,z+j)]).filter(Boolean);
  const heights=[-1.48,1.48].flatMap(i=>[-1.48,1.48].map(j=>world.height(x+i,z+j)));
  const high=max(...heights,y),low=min(...heights,y);
  if(k==='wall'||k==='door'){
   const a=rot*PI/2;
   n.x+=round(sin(a))*1.5;n.z-=round(cos(a))*1.5;
   n.id='w'+key(n.x,n.z);
   if(f?.k!=='floor')why='Mire no centro de um piso. R gira a borda.';
  }else if(k==='roof'){
   n.id='r'+grid;
   if(f?.k!=='floor')why='O telhado precisa de piso.';
   else if(!base().some(b=>['wall','door'].includes(b.k)&&distance(n,b)<1.6))why='Coloque uma parede ou porta.';
  }else if(k==='bridge'||k==='floor'){
   n.id='g'+grid;
   n.y=high+.16;
   if(k==='bridge'){
    n.y=max(.38,high+.14);
    if(low>.42||high<0&&!adj.length)why='Comece na margem ou junto a outra ponte.';
   }else if(low<-.05||high-low>1.15)why='Procure chão firme e mais plano.';
   if(s.base['b'+grid])why='Desmonte o objeto primeiro.';
  }else{
   if(!f&&(low<-.06||high-low>1.2))why='Escolha terreno seco ou uma fundação.';
   if((k==='gate'||k==='beacon')&&s.base['r'+grid])why='Precisa de céu aberto.';
   if(distance(n,p)<1.3||players().some(a=>distance(a,n)<1.22))why='Afaste-se um pouco.';
  }
  if(s.base[n.id])why='Espaço já ocupado.';
  world.near(x,z,1.88,o=>{if(!s.cut[o.id]&&o.k!=='twig'&&o.k!=='pebble')why='Limpe a área antes de construir.'});
  if(distance(n,p)>7)why='Chegue mais perto.';
  if(!why)why=need(p,k);
  return {n,why};
 }
 function need(p,k){
  if(tools.includes(k)&&p.bag[k])return 'Você já tem este item.';
  if((k==='gate'||k==='sword'||k==='beacon')&&!by(p,'bench',7))return 'Fique a até 7 m da bancada.';
  if(k==='beacon'&&p.seen.length<5)return 'Descubra os cinco biomas.';
  if(k==='stew'&&!by(p,'fire'))return 'Aproxime-se da fogueira.';
  if(!enough(p,recipes[k]))return 'Faltam materiais.';
  return '';
 }
 function hurt(p,amount){
  if(p.immune>0)return;
  p.hp-=amount;p.immune=.6;say(p,'−'+amount+' de vida','hurt');
  if(p.hp>0)return;
  if(p.raid){p.failed=true;return}
  p.hp=100;p.food=70;p.immune=7;p.vy=0;
  [p.x,p.z]=p.home;p.y=ground(p.x,p.z);
  say(p,'Você voltou ao acampamento.','return');
 }
 function act(p,cmd){
  if(!cmd||typeof cmd!=='object'||p.failed)return;
  const {op,k,idx}=cmd;
  if(op==='tool'&&tools.includes(k)&&(k==='hand'||p.bag[k])){p.tool=k;return}
  if(op==='eat'){
   let item=p.bag.stew?'stew':p.bag.fruit?'fruit':null;
   if(!item)return say(p,'Encontre frutas nos arbustos.');
   p.bag[item]--;p.food=min(100,p.food+(item==='fruit'?24:60));p.hp=min(100,p.hp+(item==='fruit'?6:35));
   return say(p,'Você comeu '+names[item].toLowerCase()+'.','eat');
  }
  if(op==='craft'||op==='build'){
   if(p.raid||!Object.hasOwn(recipes,k)||build.includes(k)!==(op==='build'))return;
   if(op==='build'){
    if(!Number.isInteger(cmd.rot)||cmd.rot<0||cmd.rot>3)return;
    const {n,why}=plan(p,k,cmd.rot);
    if(why)return say(p,why);
    if(k==='chest')n.bag={};
    s.base[n.id]=n;
    if(k==='fire')p.home=[n.x+1.25,n.z];
    if(k==='beacon')s.win=true;
   }else{
    let why=need(p,k);if(why)return say(p,why);
    give(p,k,1);if(tools.includes(k))p.tool=k;
   }
   pay(p,recipes[k]);p.xp+=8;
   say(p,k==='beacon'?'O atlas está completo!':'+ '+names[k],'craft');return;
  }
  const t=target(p);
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
   if(t.k==='floor'&&base().some(b=>b!==t&&distance(b,t)<1.6))return say(p,'Remova o que está sobre o piso.');
   if((t.k==='door'||t.k==='wall')&&base().some(b=>b.k==='roof'&&distance(b,t)<1.6))return say(p,'Remova o telhado antes.');
   delete s.base[t.id];for(let [k,v] of Object.entries(recipes[t.k]))give(p,k,floor(v/2));
   if(t.k==='fire'&&hypot(p.home[0]-t.x,p.home[1]-t.z)<2)p.home=[0,0];
   return say(p,'Peça desmontada.','hit');
  }
  if(op==='use'&&t){
   if(t.k==='door'){if(!p.raid)t.open=!t.open;return say(p,p.raid?'Porta trancada.':'Porta '+(t.open?'aberta':'fechada'))}
   if(t.k==='chest'&&p.raid){
    let v=min(3-(p.loot||0),t.bag.wood||0);
    if(v>0){t.bag.wood-=v;p.loot=(p.loot||0)+v;(p.reserved??=[]).push([t.id,v]);return say(p,'Carga recolhida. Volte ao Tear!','craft')}
    return say(p,'Sem espaço ou sem madeira exposta.');
   }
   if(t.k==='gate'&&p===guest){p.exit=true;return}
   if(t.k==='fire'&&!p.raid){p.home=[t.x+1.25,t.z];return say(p,'Ponto de retorno marcado.')}
  }
  if(!['use','hit'].includes(op)||p.cd>0)return;
  p.cd=p.tool==='sword'?.43:p.tool==='axe'?.61:.36;
  if(!t)return say(p,'','miss');
  if(t===s.p||t===guest||t.k==='mob'){
   if(distance(p,t)>(p.tool==='sword'?3.6:2.9))return say(p,'Chegue mais perto.');
   const dmg=({sword:36,axe:20,pick:12})[p.tool]||6;
   if(t.k==='mob'){
    t.hp-=dmg;t.flash=.16;
    if(t.hp<=0){mobs.splice(mobs.indexOf(t),1);give(p,'glass',1);p.xp+=18;return say(p,'Fiapo desfeito • +1 vidro de lua','craft')}
   }else if(guest?.raid)hurt(t,dmg);else return say(p,'Aliados estão protegidos.');
   return say(p,'−'+dmg,'hit');
  }
  if(s.base[t.id]||t.k==='shop')return;
  if(['ore','copperRock','crystal'].includes(t.k)&&p.tool!=='pick')return say(p,'Equipe a picareta (3).');
  let count=t.k==='tree'&&p.tool!=='axe'?4:t.k==='rock'&&p.tool!=='pick'?3:1;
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
    if(!base().some(b=>hypot(b.x-x,b.z-z)<2))delete s.cut[id];
   }
  }
  if((s.weather-=dt)<=0){s.rain=s.rain?0:1;s.weather=s.rain?35+Math.random()*55:85+Math.random()*240}
  const night=s.time<165||s.time>562;
  for(let p of players()){
   move(p,p===s.p?first:second,dt);p.cd=max(0,p.cd-dt);p.immune-=dt;
   let covered=s.base['r'+at(p.x,p.z)];
   p.food=max(0,p.food-dt*(.06+(p.moving?.048:0)+(s.rain&&!covered?.06:0)));
   if(!p.food&&p.immune<=0){hurt(p,2);p.immune=4}
   if(by(p,'fire',3.6)&&!p.raid)p.hp=min(100,p.hp+dt*4);
   let b=world.biome(p.x,p.z);if(!p.seen.includes(b)){p.seen.push(b);p.xp+=25;say(p,W.biomes[b]+' • +25 XP','craft')}
  }
  if(!night)mobs.length=0;
  if(night&&(spawn-=dt)<=0&&mobs.length<4){
   spawn=16;
   const a=Math.random()*PI*2,x=s.p.x+15*sin(a),z=s.p.z+15*cos(a);
   mobs.push({x,z,y:ground(x,z),k:'mob',h:1.3,hp:48,flash:0});
  }
  for(let m of mobs){
   const p=guest&&distance(guest,m)<distance(s.p,m)?guest:s.p;
   let d=distance(m,p)||.01;
   let step=(by(m,'fire',5)?-2:1.54)*dt/d;
   if(d>1||step<0){
    let x=m.x+(p.x-m.x)*step,z=m.z+(p.z-m.z)*step;
    if(!solid(x,z,m)){m.x=x;m.z=z}
   }
   m.y=ground(m.x,m.z);m.flash-=dt;
   if(d<1.36&&!by(p,'fire',4)&&p.immune<=0){hurt(p,8);p.immune=1.65}
  }
  mobs=mobs.filter(m=>players().some(p=>distance(p,m)<45));
 }
 return {tick,move,act,target,by,ground,plan,need,get mobs(){return mobs},get guest(){return guest},set guest(p){guest=p}};
};
if(typeof module!=='undefined')module.exports=Simulation;
