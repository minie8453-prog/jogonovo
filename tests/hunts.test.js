'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),A=require('../public/arcana'),Sim=require('../public/sim');
const Art=require('../public/models'),Atlas=require('../public/atlasart'),H=require('../public/hunts');

function duel(type){
 const s=W.fresh(1154,'Vale'),w=W.make(1154),p=s.p,sounds=[];
 const sim=Sim(s,w,(_,msg,fx)=>sounds.push(fx)),q=w.regions.nearest(0,0)[type-11];
 Object.assign(p,{x:q.x,y:q.y,z:q.z+2,immune:600});
 const advance=(n,input={})=>{for(let i=0;i<n;i++)sim.tick(.025,input)};
 advance(1);
 return {s,p,w,sim,mobs:sim.mobs,m:sim.mobs.find(m=>m.type===type),sounds,advance};
}
function render(game){
 const g=new Art.Mesh();
 Atlas.spells(g,game,.69,[]);
 assert.ok(g.a.length>0&&g.a.every(Number.isFinite)&&g.halos.every(Number.isFinite));
 return g;
}
test('O anel nasce no impacto e só machuca ao atravessar a posição do viajante',()=>{
 for(const jump of [true,false]){
  const game=duel(14),{p,sim,m,advance,sounds}=game;
  Object.assign(m,{mode:'slam',total:.86,left:.05});
  p.immune=0;advance(1);
  assert.equal(sim.magic.bursts.length,0);
  advance(1);assert.ok(sim.magic.bursts.some(v=>v.k==='surge'));
  assert.ok(sounds.includes('impact-stone'));
  advance(12);assert.equal(p.hp,100);
  assert.ok(render(game).halos.length>0);
  advance(16,{jump});
  assert.equal(p.hp,jump?100:73);
  assert.equal(sounds.includes('hurt'),!jump);
  assert.equal(H.progress(p,1).echo,+jump);
  advance(15);assert.equal(p.hp,jump?100:73);
 }
});
test('Vigia fixa a mira ao saltar, encadeia duas ondas ferido e combina os dois punhos após correr',()=>{
 const {p,sim,m,advance}=duel(14);
 Object.assign(m,{beat:1,left:.01,hp:240});
 advance(28);assert.equal(m.mode,'plunge');
 const z=p.z;p.z-=8;
 advance(42);assert.equal(m.mode,'land');
 assert.ok(Math.abs(m.z-z)<.01);
 advance(38);
 assert.equal(sim.magic.bursts.filter(e=>e.k==='surge').length,2);
 const modes=new Set();
 for(let i=0;i<150;i++){advance(1);modes.add(m.mode)}
 for(const k of ['rush','hook','returnSwing'])assert.ok(modes.has(k),k);
});
for(const type of [12,13])test(A.beasts[type].name+' alterna rugido, sopro em leque, corrida, mordida e salto alto',()=>{
 const game=duel(type),{p,m,advance,sounds,sim}=game;
 const modes=new Set(),kind=type===13?'rime':'cinder',dx=[];
 let highest=0;
 for(let i=0;i<930;i++){
  advance(1);highest=Math.max(m.jump||0,highest);modes.add(m.mode);
  const shot=sim.magic.shots.find(a=>a.k===kind);
  if(!shot)continue;
  if(!dx.length)assert.ok(render(game).halos.length);
  dx.push(shot.vx);
 }
 assert.ok(Math.max(...dx)-Math.min(...dx)>.65);
 assert.ok(highest>=3.2);
 assert.ok(sounds.indexOf(type===13?'roar-ice':'roar-fire')>=0);
 assert.ok(sounds.indexOf(type===13?'frost-breath':'fire-breath')>sounds.indexOf(type===13?'roar-ice':'roar-fire'));
 assert.ok(p.hp>0);
 for(const k of ['circle','leap','bite','dash','breath'])assert.ok(modes.has(k),k);
});
test('Cada conquista paga só uma vez, inclusive ao voltar de uma sessão cooperativa',()=>{
 const {p,sim,m,s,sounds}=duel(12);
 const before=p.xp;
 for(const k of ['ice','ice','ember','energy','dart'])sim.magic.hit(p,m,1,k);
 assert.equal(p.xp,before+65);assert.ok(sounds.includes('pain-12'));
 m.jump=2;sim.magic.hit(p,m,1,'arrow');sim.magic.hit(p,m,1,'arrow');
 assert.equal(p.xp,before+160);
 const v=JSON.parse(JSON.stringify(p));
 const log={runes:['ice','bad'],echo:2,flight:1,seasons:1,coast:[11,12,15]};
 for(let i=0;i<2;i++)H.bringHome(W,v,s.day,log,A.spells);
 assert.deepEqual(H.progress(v,1),{runes:3,flight:1,seasons:0,echo:2,coast:2});
 assert.equal(v.xp,before+350);assert.equal(v.bag.steel,2);
 assert.equal(H.progress({trials:{seasons:1,wolf:12,day:1}},2).seasons,0);
});
test('Canalização das nove escolas usa vértices finitos e luzes independentes',()=>{
 const g=new Art.Mesh();
 for(const spell of Object.keys(A.spells)){
  g.reset();g.place(1,2,3,.57,.8);
  Atlas.channel(g,{spell,charge:.81,k:'staff'},2.8);
  assert.ok(g.a.length&&g.a.every(Number.isFinite));
  assert.ok(g.halos.length&&g.halos.every(Number.isFinite));
  assert.equal(g.halos.length%60,0);
 }
 g.reset();assert.equal(g.halos.length,0);
});
test('Canalização, lançamento e explosão acontecem em ordem, seguidos de voz de dano',()=>{
 const s=W.fresh(1154,'Teste'),w=W.make(s.seed),p=s.p,fx=[];
 w.near(0,0,18,n=>s.cut[n.id]=100);
 Object.assign(p,{tool:'staff',pitch:0,known:['ember'],slots:['ember'],spell:'ember',bag:{staff:1}});
 const sim=Sim(s,w,(_,msg,sound)=>fx.push(sound));
 const m=A.newMob(8,0,p.y,-5);m.stun=10;sim.mobs.push(m);
 for(let j=0;j<90;j++)sim.tick(.025,{channel:true});
 const order=['charge-ember','cast-ember','impact-ember','pain-8'].map(k=>fx.indexOf(k));
 assert.ok(order.every((x,i)=>x>=0&&(!i||x>order[i-1])),fx.join(','));
});
test('As vozes sintetizadas produzem amostras finitas e os estilhaços simultâneos compartilham o som',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),sources=[];
 const param=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({connect(n){return n},start(){},stop(){},frequency:param(),gain:param()});
 class AudioContext{
  constructor(){this.sampleRate=44100;this.currentTime=1}
  createGain(){return node()}
  createBiquadFilter(){return node()}
  createOscillator(){return node()}
  createBufferSource(){const s=node();s.start=()=>sources.push(s.buffer.getChannelData(0));return s}
  createBuffer(c,n){const data=new Float32Array(n);return {getChannelData:()=>data}}
  resume(){return Promise.resolve()}
 }
 const code=fs.readFileSync(require.resolve('../public/sound.js'),'utf8');
 const sound=vm.runInNewContext(code+'\nForestSound()',{AudioContext});
 sound.wake(.6);sources.length=0;
 for(const k of ['hurt','pain-cow','fall-10','roar-fire','roar-ice','roar-stone','impact-ember']){
  const before=sources.length;sound.play(k);assert.ok(sources.length>before);
 }
 sound.play('impact-ice');const n=sources.length;sound.play('impact-ice');assert.equal(sources.length,n);
 assert.ok(sources.every(a=>a.every(Number.isFinite)&&a.some(x=>x!==0)));
});
