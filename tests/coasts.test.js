'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),Ocean=W.V.sea,Marine=require('../public/marine');
const Sim=require('../public/sim'),Art=require('../public/models');
function sea(seed=1154){
 const w=W.make(seed),s=W.fresh(seed),sim=Sim(s,w);
 const route=w.ocean.route(0,0),find=kind=>route.find(q=>q.kind===kind);
 const visit=q=>Object.assign(s.p,{x:q.x,z:q.z,y:q.y+1,swim:true,dive:true});
 return {w,s,sim,find,visit};
}
test('Plataforma rasa com relevo, transição de profundidade e canal aberto por continente',()=>{
 for(const seed of [1154,128,3155,84311]){
  const {w}=sea(seed);
  for(const [x,z] of [[0,0],[2448,-1632],[-29376,34272]]){
   const targets=w.ocean.route(x,z);
   assert.equal(new Set(targets.map(q=>q.kind)).size,targets.length);
   const reef=targets.find(q=>q.kind==='reef'),samples=[];
   for(let i=-16;i<=16;i+=2)for(let j=-16;j<=16;j+=2)samples.push(w.height(reef.x+i,reef.z+j));
   assert.ok(samples.filter(y=>y<-.7&&y> -11).length>200);
   assert.ok(Math.max(...samples)-Math.min(...samples)>1.6);
   const forest=targets.find(q=>q.kind==='forest');
   assert.ok(w.height(forest.x,forest.z)< -10);
   const lane=targets.find(q=>q.kind==='crossing');
   assert.ok(lane);
   for(let dz=-36;dz<=36;dz+=3)assert.ok(w.height(lane.x,lane.z+dz)< -23);
  }
 }
});
test('Arcos, lanternas e caldeiras têm teto sólido, duas entradas e moradores distintos',()=>{
 const {w,sim,find,visit}=sea();
 for(const [kind,zone,ids] of [['grotto',7,[18,3]],['vault',4,[13,14,15]],['volcano',6,[19,20]]]){
  const q=find(kind),p=visit(q);
  for(let dz=-12;dz<=12;dz++){
   const z=q.z+dz;
   assert.ok(w.height(q.x,z)<q.y+1.7);
   assert.ok(!w.ocean.blocked(q.x,q.y+3,z,1.12));
   assert.equal(w.ocean.cave(q.x,q.y+3,z),Math.abs(dz)<=10);
  }
  assert.ok(w.ocean.blocked(q.x,q.y+8,q.z));
  assert.equal(w.ocean.zone(p.x,p.y+1.55,p.z,w.height(p.x,p.z)),zone);
  const local=sim.sea.sample(p,true).fish.filter(v=>w.ocean.cave(v.x,v.y,v.z));
  assert.deepEqual(new Set(local.map(v=>v.kind)),new Set(ids));
 }
});
test('Um peixe-boi por enseada e uma baleia por canal, sem duplicação ou salto de posição',()=>{
 const {w,s,sim,find,visit}=sea();
 for(const [kind,k] of [['meadow',16],['crossing',9]]){
  const p=visit(find(kind)),path=[];
  for(let t=0;t<=60;t++){
   s.time=210+t;
   const animals=sim.sea.visible(p,140).fish.filter(v=>v.kind===k);
   assert.equal(animals.length,1);
   const f=animals[0];
   assert.ok(f.y>w.height(f.x,f.z)&&f.y<0);
   if(path.length)assert.ok(W.distance(path.at(-1),f)<4.5);
   path.push(f);
  }
  assert.equal(new Set(path.map(v=>v.id)).size,1);
  assert.ok(W.distance(path[0],path.at(-1))<.001);
  if(k===9)assert.ok(Math.max(...path.map(v=>v.z))-Math.min(...path.map(v=>v.z))>71);
 }
});
test('Peixes simples nos rasos, lulas nas algas e monstros de magma longe da praia',()=>{
 const {sim,visit,find}=sea();
 for(const [kind,expected] of [['reef',[0,1,2,3]],['forest',[4,5,6]],['meadow',[3,16,17]]]){
  const p=visit(find(kind)),ids=sim.sea.sample(p,true).fish.filter(v=>v.d<25).map(v=>v.kind);
  assert.deepEqual(new Set(ids),new Set(expected));
 }
});
test('A ampliação da visão não altera o alcance do jogador nem o diário de partidas antigas',()=>{
 const {sim,visit,find}=sea(),p=visit(find('crossing'));
 const q=Ocean.graphics({quality:3});
 p.x-=64;
 const close=sim.sea.sample(p,true),far=sim.sea.visible(p,q.creatureRange);
 assert.ok(!close.fish.some(f=>f.kind===9));
 assert.ok(far.fish.some(f=>f.kind===9&&f.d>50));
 assert.equal(sim.sea.sample(p),close);
 p.logs=Array.from({length:16},(_,i)=>i);Ocean.ready(p);
 assert.equal(p.logs.length,16);assert.equal(Ocean.species.length,22);
});
test('Perfis têm distâncias crescentes e respeitam os limites do horizonte e do modo compatível',()=>{
 let prev=null;
 for(const quality of [0,1,2,3]){
  const config=Ocean.graphics({quality});
  if(prev)for(const [name] of Ocean.ranges)assert.ok(config[name]>prev[name]);
  prev=config;
 }
 assert.equal(Ocean.graphics({quality:2}).creatureRange,102);
 const c=Ocean.graphics({quality:3,viewRange:56,detailRange:24});
 assert.equal(c.treeRange,24);assert.equal(c.creatureRange,56);assert.equal(c.reefRange,56);
 const low=Ocean.graphics({quality:3,creatureRange:150,reefRange:120,viewRange:160},true);
 assert.ok(low.viewRange<=76&&low.reefRange<=36&&low.creatureRange<=42);
});
test('A floresta de laminárias conserva a altura nas três distâncias, usando menos triângulos ao longe',()=>{
 const sizes=[];
 for(const level of [0,1,2]){
  const g=new Art.Mesh();
  Marine.garden(g,0,-20,0,.08,.86,level,1,.8);
  const heights=g.a.filter((v,i)=>i%10===1);
  assert.ok(g.a.every(Number.isFinite)&&Math.max(...heights)>-4&&Math.max(...heights)<0);
  sizes.push(g.a.length);
 }
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2]);
});
