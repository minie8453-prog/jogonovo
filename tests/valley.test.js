'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),A=require('../public/arcana'),Sim=require('../public/sim');
const Art=require('../public/models'),Atlas=require('../public/atlasart'),Wild=require('../public/wildlife');
function valley(){
 const s=W.fresh(1154,'Campo'),w=W.make(s.seed),p=s.p;
 w.near(0,0,20,n=>s.cut[n.id]=100);
 const game=Sim(s,w),act=(op,k)=>game.act(p,{op,k,rot:0});
 p.pitch=0;
 p.bag={wood:30,stone:20,fiber:14,iron:4,copper:3,glass:5,clay:4,sand:6};
 const tick=(n,channel=false)=>{for(let i=0;i<n;i++)game.tick(.025,{channel})};
 const target=()=>{const m=A.newMob(8,0,w.height(0,-6),-6);m.stun=60;game.mobs.push(m);return m};
 return {p,s,w,game,tick,target,act};
}
test('Centelha grava na bancada, dispara ao pressionar e mantém 0,5 s de intervalo',()=>{
 const {s,p,target,act,tick}=valley(),m=target();
 p.bag.staff=1;act('tool','staff');act('inscribe','dart');assert.equal(p.known.length,0);
 s.base.bench={k:'bench',id:'bench',x:23,z:-12,y:1,h:1};
 act('inscribe','dart');act('selectSpell','dart');
 assert.equal(p.bag.glass,4);assert.equal(p.spell,'dart');
 tick(20,true);assert.equal(p.casts,1);assert.equal(m.hp,236-19);
 tick(20,true);assert.equal(p.casts,2);assert.equal(m.hp,236-38);
 tick(1,true);assert.equal(p.casts,3);
 tick(49);assert.equal(m.hp,236-57);assert.equal(p.casts,3);
});
test('Arco só consome ao soltar. Carga cheia, curva, impacto e troca de ferramenta',()=>{
 const {p,target,act,tick,game}=valley(),m=target();
 act('craft','bow');assert.equal(p.tool,'bow');
 tick(36,true);act('shoot');assert.equal(game.magic.shots.length,0);
 act('craft','arrow');assert.equal(p.bag.arrow,8);
 tick(16,true);assert.ok(Math.abs(p.pull-.5)<.001);
 act('tool','hand');act('shoot');assert.equal(p.bag.arrow,8);
 act('tool','bow');tick(40,true);assert.equal(p.pull,1);
 act('shoot');act('shoot');assert.equal(p.bag.arrow,7);
 tick(2);assert.ok(game.magic.shots[0].y<p.y+1.55);
 const mesh=new Art.Mesh();
 Atlas.spells(mesh,{p,sim:game,mobs:game.mobs},1,[]);
 assert.ok(mesh.size&&mesh.a.every(Number.isFinite));
 tick(20);assert.equal(m.hp,182);assert.equal(game.magic.shots.length,0);
});
test('A abertura da porta dupla permite a passagem de uma flecha junto à lateral',()=>{
 for(const [k,open,hit] of [['twinDoor',true,true],['twinDoor',false,false],['door',true,false],['copperDoor',true,false],['clayWall',false,false]]){
  const {s,target,act,tick}=valley(),m=target();
  s.base.w={id:'w',k,x:.85,y:1.4,z:-3,h:2.8,rot:0,open};
  act('craft','bow');act('craft','arrow');tick(32,true);act('shoot');tick(14);
  assert.equal(m.hp,hit?182:236,k);
 }
});
test('Cada parede aceita janela, mantém o acabamento no save e restaura o mesmo material',()=>{
 for(const k of W.walls){
  const {s,p,act}=valley();
  s.base.bench={k:'bench',id:'bench',x:73,y:0,z:25,h:1};
  p.pitch=-.5;act('build','floor');act('build',k);act('build','roof');
  const wall=Object.values(s.base).find(o=>o.k===k);
  p.pitch=0;act('build','window');assert.equal(s.base[wall.id].k,'window');
  const saved=JSON.parse(JSON.stringify(s)),loaded=Sim(saved,W.make(saved.seed));
  loaded.act(saved.p,{op:'remove'});assert.deepEqual(saved.base[wall.id],wall);assert.ok(saved.base['r0,-1']);
 }
});
test('Animais do entorno respeitam a semente e acompanham o grupo em regiões distantes',()=>{
 const a=valley(),b=valley();a.tick(32);b.tick(32);assert.deepEqual(a.game.animals,b.game.animals);
 const animals=a.game.animals;assert.ok(animals.some(m=>m.kind==='cow')&&animals.some(m=>m.kind==='hen'));
 const m=animals.find(m=>m.kind==='hen');a.p.x=m.x+.5;a.p.z=m.z;
 a.tick(20);assert.ok(W.distance(m,a.p)>.9);
 for(const kind of ['cow','hen','sheep','deer']){
  const mesh=new Art.Mesh();Wild.model(mesh,{...m,kind},3.6);
  assert.ok(mesh.size>3000&&mesh.a.every(Number.isFinite));
 }
 for(let i=1;i<=5;i++){
  a.p.x=i*140;a.p.z=-78;a.p.y=a.w.height(a.p.x,a.p.z);a.tick(56);
  assert.ok(animals.length<=14&&animals.every(m=>W.distance(m,a.p)<47));
 }
});
test('O passo do monstro segue a distância e congela com a criatura',()=>{
 const {game,tick,w}=valley(),m=A.newMob(6,0,w.height(0,-8),-8);game.mobs.push(m);
 tick(8);assert.ok(m.stride>0&&m.walk>0);const a=m.stride;
 m.frost=3;tick(20);assert.equal(m.stride,a);
});
test('Folhas escuras no modo de compatibilidade preservam os canais de cor à noite',()=>{
 const soft=require('../public/cpu');let pixels;
 const gpu=soft({width:96,height:64,getContext:()=>({
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:f=>pixels=f.data
 })});
 const g=new Art.Mesh();
 g.quad([-3,-3,-1],[3,-3,-1],[3,3,-1],[-3,3,-1],0x010101,10);
 const e={eye:[0,0,0],look:[0,0,-1],right:[1,0,0],up:[0,1,0],sun:[1,0,0],horizon:[0,0,0],light:[0,0,0],day:0,dusk:0,time:1,fires:[],rain:0,dist:40,focal:[1,1]};
 gpu.render(e,[],g.a,[]);
 assert.ok(pixels.every((value,i)=>i%4===3?value===255:value<13));
});
