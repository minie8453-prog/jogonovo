'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),A=require('../public/arcana'),Sim=require('../public/sim');
const Art=require('../public/models'),Atlas=require('../public/atlasart');
function setup(){
 const s=W.fresh(1154,'Boa Aurora'),w=W.make(s.seed),p=s.p,g=Sim(s,w);
 const advance=(steps,input={})=>{for(let j=0;j<steps;j++)g.tick(.025,input)};
 return {s,w,p,g,advance};
}
test('saída de uma descida permite pular, com tolerância na borda e sem salto duplo',()=>{
 const {p,g,w}=setup();
 const slope=w.height;
 w.height=(x,z)=>1.4+.31*z;
 g.move(p,{f:1},.025);
 assert.equal(p.y,w.height(p.x,p.z));
 g.move(p,{jump:true,f:1},.025);assert.ok(p.vy>6);
 for(let j=0;j<16;j++)g.move(p,{jump:true,f:1},.025);
 assert.ok(p.vy<0);
 g.move(p,{jump:false},.025);g.move(p,{jump:true},.025);assert.ok(p.vy<0);
 Object.assign(p,{z:0,y:1.4,vy:0,jumpHeld:false,buffer:0});
 w.height=(x,z)=>z<-.1?.28:1.4;
 g.move(p,{f:1},.025);g.move(p,{f:1,jump:true},.025);
 assert.ok(p.vy>6);w.height=slope;
});
test('impactos separados pela mira no mesmo quadrado e restauração sem deslocamento',()=>{
 const {s,w,p,g}=setup();p.tool='shovel';p.pitch=-1.21;p.x=.319;p.z=.98;
 const first=g.target(p);assert.equal(first.k,'ground');
 assert.ok(Math.abs(first.gx-.319)<.001&&first.gz>.38&&first.gz<.42);
 g.act(p,{op:'hit'});assert.ok(w.height(first.x,first.z)<1);
 assert.equal(w.height(first.x+1.22,first.z),1.4);
 p.x=1.57;p.cd=0;const second=g.target(p);g.act(p,{op:'hit'});
 assert.ok(w.height(second.x,second.z)<1);assert.equal(Object.keys(s.soil).length,2);
 const next=W.make(s.seed);next.apply(JSON.parse(JSON.stringify(s.soil)));
 assert.ok(W.validSoil(s.soil));
 for(let x=-.7;x<3;x+=.077)assert.equal(w.height(x,.45),next.height(x,.45));
});
test('diamante só em profundidade. Extração real e melhoria da espada com o ferreiro',()=>{
 const {s,w,p,g,advance}=setup();p.x=-2;p.z=-1.829;p.pitch=-1.46;
 p.bag={shovel:1,pick:1,sword:1,glass:1,iron:4};
 for(let i=0;i<19;i++){
  const hit=g.target(Object.assign(p,{tool:'pick'}));
  assert.equal(hit.k,'ground');if(i<12)assert.notEqual(hit.mat,'diamond');
  p.tool=hit.kind==='soft'?'shovel':'pick';g.act(p,{op:'hit'});advance(20);
 }
 assert.ok(p.bag.diamond>0);
 const before=p.bag.diamond;g.act(p,{op:'temper'});assert.ok(!p.tempered);
 const v=w.land.nearest(0,0);
 Object.assign(p,{x:v.x-6,z:v.z+1,y:v.y,yaw:0,pitch:-.17});
 assert.equal(g.target(p).k,'smith');
 g.act(p,{op:'temper'});g.act(p,{op:'temper'});
 assert.equal(p.bag.diamond,before-1);assert.equal(A.melee(p),56);
 const copy=JSON.parse(JSON.stringify(s));Sim(copy,W.make(s.seed));assert.equal(A.melee(copy.p),56);
});
test('as vilas contêm quatro casas, dois ofícios e poço. Lagos e serras são reproduzíveis',()=>{
 for(let seed=1;seed<=25;seed++){
  const w=W.make(seed),v=w.land.nearest(0,0),l=w.land.lake(0,0),buildings=[];
  assert.ok(v&&v.name&&w.wet(l.x,l.z));w.near(v.x,v.z,16,n=>buildings.push(n));
  assert.equal(buildings.filter(n=>n.k==='cottage').length,4);
  for(let k of ['sage','smith','well'])assert.ok(buildings.some(n=>n.k===k));
  assert.deepEqual(v,W.make(seed).land.nearest(0,0));
 }
 const w=W.make(1154);assert.ok(w.height(-150,6)>25);assert.equal(w.height(0,0),1.4);
});
test('Pulso demora mais que três animações da espada, viaja e causa 20% a mais que dois cortes',()=>{
 const {g,p,advance}=setup(),M=require('../public/motion');
 p.bag.staff=1;p.tool='staff';p.pitch=0;
 const m=A.newMob(2,0,1.4,-8);m.frost=5;g.mobs.push(m);
 assert.ok(A.spells.energy.time>M.tracks.sword.length*3);
 advance(71,{channel:true});assert.equal(g.magic.shots.length,0);
 advance(1,{channel:true});assert.equal(g.magic.shots.length,1);assert.equal(m.hp,146);assert.equal(p.castCD,1);
 advance(15);assert.ok(Math.abs(m.hp-(146-2*36*1.2))<.001);
 advance(23,{channel:true});assert.equal(p.charge,0);
 advance(4,{channel:true});assert.ok(p.charge>0);
});
test('Geada exige 2 s contínuos. Liberar antes cancela. Parede detém o projétil',()=>{
 const {g,p,advance,s}=setup();
 Object.assign(p,{tool:'staff',pitch:0,known:['ice'],slots:['ice'],spell:'ice'});p.bag.staff=1;
 const m=A.newMob(2,0,1.4,-10);g.mobs.push(m);
 advance(65,{channel:true});advance(1);assert.equal(p.charge,0);
 advance(79,{channel:true});assert.equal(g.magic.shots.length,0);
 advance(1,{channel:true});assert.equal(g.magic.shots[0].k,'ice');advance(14);
 assert.ok(m.frost>2.4);assert.equal(m.hp,87);
 s.base.b={k:'wall',x:0,z:-1.5,y:1.4,h:2.8,rot:0};
 advance(33);advance(80,{channel:true});advance(10);assert.equal(m.hp,72); // somente os três pulsos da primeira lança
});
test('livro de quatro espaços, troca, custo da escriba e persistência',()=>{
 const {s,w,p,g}=setup();const v=w.land.nearest(0,0);
 Object.assign(p,{x:v.x+6,z:v.z-1,y:v.y,yaw:0,pitch:-.17,bag:{glass:19,stone:3}});
 assert.equal(g.target(p).k,'sage');
 g.act(p,{op:'inscribe',k:'ice'});assert.deepEqual(p.known,[]);
 s.base.bench={k:'bench',x:0,z:0,y:1.4,h:1.4};g.act(p,{op:'inscribe',k:'ice'});
 p.bag.glass++;for(let k of A.runes)g.act(p,{op:'learn',k});
 assert.equal(p.known.length,7);assert.equal(p.slots.length,4);assert.equal(p.bag.glass,0);
 g.act(p,{op:'selectSpell',k:'gale'});assert.equal(p.spell,'energy');
 g.act(p,{op:'bind',k:'ice'});g.act(p,{op:'bind',k:'gale'});g.act(p,{op:'selectSpell',k:'gale'});
 const copy=JSON.parse(JSON.stringify(s));Sim(copy,W.make(s.seed));
 assert.equal(copy.p.spell,'gale');assert.deepEqual(copy.p.slots,p.slots);
 g.act(p,{op:'bind',k:'gale'});assert.equal(p.spell,'energy');
});
test('geometria de cada criatura, da vila e do carregamento é finita',()=>{
 const {p,w}=setup(),g=new Art.Mesh(),v=w.land.nearest(0,0);
 for(let i=0;i<A.beasts.length;i++)Atlas.beast(g,A.newMob(i,0,0,-2),p,.68);
 w.near(v.x,v.z,18,n=>Atlas.landmark(g,n,true));
 Atlas.channel(g,{k:'staff',spell:'ice',charge:.815},2);
 assert.ok(g.a.length>6000&&g.a.every(Number.isFinite));
});
