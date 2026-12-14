'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),A=require('../public/arcana'),Sim=require('../public/sim');
const Art=require('../public/models'),Atlas=require('../public/atlasart');
function match(){
 const s=W.fresh(1154,'Ilha'),w=W.make(s.seed),p=s.p,events=[];
 const sim=Sim(s,w,(p,msg,fx)=>events.push(fx));
 w.near(0,0,18,n=>s.cut[n.id]=100);p.immune=0;p.pitch=0;
 const advance=(n,input={})=>{for(let i=0;i<n;i++)sim.tick(.025,input)};
 const act=(op,k,rot=0)=>sim.act(p,{op,k,rot});
 return {s,p,w,sim,events,advance,act};
}
test('Os seis telhados encaixam entre si e mantêm a orientação',()=>{
 for(const [i,k] of W.roofs.entries()){
  const {s,p,act}=match();
  for(let j=-2;j<=0;j++){
   const id='g0,'+j;s.base[id]={id,x:0,z:j*3,y:1.6,k:'floor',h:.14,rot:0};
  }
  s.base['w0,-7.5']={id:'w0,-7.5',x:0,z:-7.5,y:1.6,k:'wall',rot:0,h:2.8};
  Object.assign(p,{y:1.6,pitch:Math.atan(-1.55/5.25),bag:{wood:16,stone:6,copper:2,fiber:6}});
  act('build',k,3);assert.equal(s.base['r0,-2']?.k,k);
  p.pitch=Math.atan(1.25/3);act('build',W.roofs[(i+1)%6],1);
  assert.equal(s.base['r0,-1']?.rot,1);assert.equal(s.base['r0,-2'].rot,3);
 }
});
test('Oficina desconta o minério, restringe a mesa por nível e concede o manto',()=>{
 const {s,p,act}=match();
 p.bag={iron:8,copper:6,wood:6,glass:4,fruit:9,fiber:5,stone:3,pearl:2};
 s.base.b={k:'bench',x:3,z:0};
 act('craft','steel');assert.equal(p.bag.iron,8);
 s.base.f={k:'forge',x:-3,z:0};
 act('craft','steel');act('craft','bronze');
 assert.equal(p.bag.iron,6);assert.equal(p.bag.copper,4);assert.equal(p.bag.wood,4);
 act('inscribe','ice');act('inscribe','mend');act('inscribe','storm');
 assert.deepEqual(p.known,['ice']);
 s.base.a={k:'altar',x:0,z:3};act('inscribe','mend');act('inscribe','storm');
 assert.deepEqual(p.known,['ice','mend','storm']);assert.equal(p.bag.bronze,0);
 act('craft','mantle');assert.ok(!p.bag.mantle);
 Object.assign(p.bag,{core:1,seal:1,frostHeart:1});act('craft','mantle');
 assert.equal(p.bag.mantle,1);assert.equal(p.bag.seal,0);
});
test('Armas compartilham o atalho, com atributos e receitas próprios',()=>{
 const {s,p,sim,act}=match();s.base.b={k:'bench',x:3,z:0};
 p.bag={wood:10,fiber:9,steel:7,bronze:1,coral:3,frostHeart:1,glass:2,pearl:2,sail:1,arrow:2};
 for(const [k,v] of [['saber',43],['winterBlade',72]]){
  act('craft',k);assert.equal(A.melee(p),v);
 }
 for(const [k,v] of [['reedBow',41],['tideBow',84]]){
  act('craft',k);p.cd=0;p.pull=1;act('shoot');assert.equal(sim.magic.shots.at(-1)?.damage,v);
 }
 act('style','saber');assert.equal(p.tool,'sword');assert.equal(A.melee(p),43);
 sim.act(p,{op:'tool',k:'sword',basic:true});assert.equal(A.melee(p),36);
});
test('Dano de queda, som de impacto, manto, planador e inclinação limite',()=>{
 const landing=(gear={})=>{
  const {p,advance,events}=match();p.y+=9;p.bag=gear;
  advance(215,{jump:!!gear.glider});return [100-p.hp,events];
 };
 const [damage,events]=landing();assert.ok(damage>22&&events.includes('hurt'));
 assert.ok(Math.abs(landing({mantle:1})[0]-damage/2)<=1);
 assert.equal(landing({glider:1})[0],0);
 const {p,w,sim}=match();w.height=(x,z)=>1.4-z*1.29;
 for(let i=0;i<20;i++)sim.move(p,{f:1},.025);
 assert.equal(p.z,0);
 w.height=(x,z)=>1.4-z*.53;
 for(let i=0;i<20;i++)sim.move(p,{f:1},.025);
 assert.ok(p.z< -2&&p.y>2);
});
test('O arpéu consome fôlego, puxa e pode ser solto',()=>{
 const {p,s,act,advance}=match();
 s.base.w={id:'w',k:'wall',x:0,z:-11,y:1.4,rot:0,h:2.8};
 act('grapple');assert.ok(!p.hook);
 p.bag.hook=1;act('grapple');assert.ok(p.hook);assert.equal(p.energy,82);
 advance(6);assert.ok(p.z< -2);act('grapple');assert.equal(p.hook,null);
 act('grapple');assert.ok(!p.hook);
});
test('O chacal solta com seis cliques e contra-ataque ou dano de um aliado',()=>{
 for(const rescue of [false,true]){
  const {p,sim,advance,act,events}=match();
  const m=A.newMob(10,0,p.y,-1.2);m.timer=0;sim.mobs.push(m);
  const old=Math.random;try{Math.random=()=>.01;advance(12)}finally{Math.random=old}
  assert.equal(p.pinned,6);
  advance(17);assert.ok(p.hp<100);
  if(rescue){
   sim.guest=W.player();sim.magic.hit(sim.guest,m,6);assert.equal(p.punch,0);
  }else{
   for(let i=0;i<6;i++){act('struggle');advance(4)}
   assert.ok(p.punch>0&&events.includes('counter'));assert.equal(m.hp,48);
  }
  assert.equal(p.pinned,0);assert.equal(m.pin,undefined);
 }
});
test('O golem atira de longe e o morcego carrega a mais de sete metros',()=>{
 const {p,sim,advance}=match();
 const m=A.newMob(8,0,p.y,-9);m.timer=0;sim.mobs.push(m);
 advance(3);assert.ok(m.throwing);advance(43);assert.equal(sim.magic.shots[0]?.k,'boulder');
 advance(35);assert.ok(p.hp<100);
 const bat=A.newMob(7,0,p.y+2,0);
 bat.carry=0;bat.lift=0;bat.dx=1;bat.dz=0;sim.mobs.splice(0,1,bat);p.gripped=true;
 const y=p.y;advance(43);assert.ok(!p.gripped&&p.y>y+7);
});
test('Arquipélago, mudanças de mundo e proteção de construções antigas',()=>{
 const {p,w,sim,advance}=match(),q=w.regions.nearest(0,0)[0];
 assert.equal(q.islands.length,8);assert.equal(w.regions.zone(q.x,q.z).kind,'sea');
 const safe=W.make(1154,[],[[q.x,q.z]]);assert.equal(safe.regions.zone(q.x,q.z),null);
 Object.assign(p,{x:q.x,z:q.z,y:w.height(q.x,q.z)});advance(2);
 assert.ok(sim.mobs.some(m=>m.type===11));assert.ok(sim.animals.some(m=>m.kind==='maca'));
 for(let i=16;i<39;i++)if(w.wet(q.x+i,q.z)&&w.height(q.x+i,q.z)<-.8){p.x=q.x+i;p.y=-.94;break}
 advance(3);assert.ok(sim.mobs.some(m=>m.type===15));
});
test('A caça rende carne uma vez por animal e o assado recupera fome',()=>{
 const {p,s,sim,advance,act}=match();advance(1);
 const a=sim.animals.find(m=>m.kind==='hen');assert.ok(a);
 Object.assign(a,{x:p.x,y:p.y,z:p.z-1.6});p.tool='sword';p.pitch=-.52;
 act('hit');assert.equal(p.bag.meat,1);assert.equal(s.hunted[a.id],s.day+2);
 p.bag.wood=1;s.base.f={k:'fire',x:-3,z:0};act('craft','roast');assert.equal(p.bag.roast,1);
 p.food=1;act('eat','roast');assert.equal(p.food,59);
});
for(const type of [12,13,14])test(A.beasts[type].name+' • arena, ataques sinalizados e troféu diário',()=>{
 const {w,p,s,sim,advance}=match();
 const q=w.regions.nearest(0,0)[type-11];Object.assign(p,{x:q.x,y:q.y,z:q.z+6,immune:600});
 w.near(q.x,q.z,21,n=>assert.notEqual(n.k,'shop'));
 if(type===14){
  assert.ok(w.regions.cavern(q.x+14,q.z).wall);
  assert.ok(w.regions.cavern(q.x,q.z+19).ceiling);
 }
 advance(1);
 const m=sim.mobs.find(m=>m.den);assert.equal(m.type,type);
 const moves=new Set();let highest=0,shot=0;
 for(let i=0;i<550;i++){
  advance(1);highest=Math.max(highest,m.y-m.base);shot=Math.max(shot,sim.magic.shots.length);
  if(!moves.has(m.mode)){
   moves.add(m.mode);const g=new Art.Mesh();Atlas.beast(g,m,p,i/40);
   assert.ok(g.a.length>4000&&g.a.every(Number.isFinite));
  }
 }
 if(type===14)assert.ok(moves.has('throw')&&shot>=3);
 else{
  assert.ok(moves.has('evade')&&moves.has('leap')&&highest>2.3);
  assert.ok(moves.has(type===12?'howl':'blizzard'));if(type===13)assert.ok(shot>=7);
 }
 sim.magic.hit(p,m,2000);advance(1);assert.equal(s.victories[q.kind],s.day);
 assert.equal(p.bag[A.beasts[type].gift],1);assert.ok(!sim.mobs.some(m=>m.den));
 s.day++;advance(1);assert.ok(sim.mobs.some(m=>m.den));
});
