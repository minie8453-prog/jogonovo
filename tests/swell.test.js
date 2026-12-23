'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const W=require('../public/world'),Sim=require('../public/sim'),Art=require('../public/models');
const Motion=require('../public/motion'),Marine=require('../public/marine');
function setup(seed=1154){
 const w=W.make(seed),s=W.fresh(seed,'Sal'),p=s.p,sim=Sim(s,w);
 const dive=(q,h=q.y)=>Object.assign(p,{x:q.x,z:q.z,y:h-1.55,pitch:0,yaw:0,dive:true,swim:true});
 return {s,w,p,sim,dive,act:op=>sim.act(p,{op})};
}
test('Descer pelo poço, ficar sob a pedra, bloquear um arpão e voltar ao centro',()=>{
 for(const seed of [1154,42313,905]){
  const {sim,w,p,dive,act}=setup(seed);
  const route=w.ocean.route(0,0).filter(q=>q.pocket);
  assert.equal(route.length,2);
  for(const q of route){
   dive(q,q.y+1);
   const {x,y,z}=q;
   assert.ok(!w.ocean.blocked(x,y,z,1.12));
   assert.ok(w.height(x+4,z)<y-4.6);
   const move=(i,n)=>{for(let j=0;j<n;j++)sim.sea.move(p,i,1/40)};
   move({down:true},74);move({a:1},53);
   assert.ok(w.ocean.cave(p.x,p.y+1.55,p.z));
   assert.equal(w.ocean.zone(p.x,p.y+1.55,p.z,w.height(p.x,p.z)),q.deep?10:9);
   move({jump:true},40);
   assert.ok(p.y+1.55<y-1.35);
   p.bag.speargun=1;p.seaCD=0;p.pitch=1.47;
   act('marineHit');assert.equal(sim.sea.shots.length,1);sim.sea.advance(.22);
   assert.equal(sim.sea.shots.length,0);
   move({a:-1},53);move({jump:true},75);
   assert.ok(p.y+1.55>y+.5);
  }
 }
});
test('Correntes, entradas e ilhas preservam múltiplos abrigos em setores distantes',()=>{
 for(const [x,z] of [[0,0],[2448,-816],[-1632,4896]]){
  const {w}=setup(905),rocks=w.ocean.refuges(x,z,445);
  assert.ok(rocks.filter(q=>q.deep).length>4&&rocks.filter(q=>!q.deep).length>4);
  for(const q of rocks){
   assert.ok(w.wet(q.x,q.z));
   assert.ok(w.height(q.x,q.z)<q.y-4.7);
   assert.ok(w.ocean.blocked(q.x+4,q.y-.5,q.z,.1));
  }
 }
});
test('Carga do arpão é calculada na simulação. Cancelar ou trocar impede um disparo residual',()=>{
 const {sim,p,w,act,dive}=setup();dive(w.ocean.passage(400,0));
 Object.assign(p.bag,{speargun:1,trident:1});p.marineTool='speargun';
 act('draw');sim.sea.tick(p,.56);assert.equal(p.seaDraw,.5);
 act('ward');act('release');assert.equal(sim.sea.shots.length,0);
 act('draw');act('change');act('release');assert.equal(p.marineTool,'trident');assert.equal(sim.sea.shots.length,0);
 act('change');act('draw');sim.sea.tick(p,2.15);
 assert.equal(p.seaDraw,1);assert.equal(sim.sea.shots.length,0);
 act('release');act('release');assert.equal(sim.sea.shots.length,1);
 assert.equal(sim.sea.shots[0].life,30);assert.equal(p.seaPower,1);
 assert.equal(p.priming,'');assert.equal(p.seaDraw,0);
});
test('A estocada carregada alcança um alvo a quatro metros e respeita as regras da sala',()=>{
 const {p,sim,act,dive,w}=setup();dive(w.ocean.passage(400,0));
 const rival=sim.guest={...W.player('Visita'),x:p.x,y:p.y,z:p.z-4,swim:true,dive:true,raid:true,immune:0};
 p.bag.trident=1;act('marineHit');assert.equal(rival.hp,100);
 sim.sea.tick(p,.7);act('draw');sim.sea.tick(p,.73);act('release');
 assert.equal(rival.hp,33);
 sim.sea.tick(p,.7);rival.raid=false;rival.immune=0;act('draw');sim.sea.tick(p,.73);act('release');
 assert.equal(rival.hp,33);
});
test('Peixe abatido deixa uma reação visível temporária e uma única recompensa',()=>{
 const {p,w,s,sim,dive,act}=setup();
 const q=w.ocean.sites(0,0).garden;dive(q,-2.4);p.bag.speargun=1;
 const f=sim.sea.sample(p,true).fish.find(a=>a.kind===1&&a.d<9);
 assert.ok(f);const dx=f.x-p.x,dz=f.z-p.z;
 p.yaw=Math.atan2(dx,-dz);p.pitch=Math.atan2(f.y-p.y-1.55,Math.hypot(dx,dz));
 act('draw');sim.sea.tick(p,1.2);act('release');sim.sea.advance(.34);
 assert.equal(p.bag.meat,1);assert.equal(sim.sea.effects.filter(v=>v.dead).length,1);
 assert.ok(!sim.sea.sample(p,true).fish.some(v=>v.id===f.id));
 const g=new Art.Mesh();Marine.life(g,{w,p,s,sim},1,false,33);assert.ok(g.a.every(Number.isFinite));
 sim.sea.advance(2);assert.equal(sim.sea.effects.length,0);
});
test('Animal terrestre reage ao impacto e permanece visível durante a queda, sem poder sofrer dano extra',()=>{
 const {p,sim}=setup();sim.tick(.025);
 const a=sim.animals[0],say=()=>{};assert.ok(a);
 sim.fauna.hit(a,p,3,say);assert.ok(a.flinch>0&&a.hp>0);
 sim.fauna.hit(a,p,95,say);assert.equal(sim.animals.includes(a),false);
 const amount=p.bag.meat;sim.fauna.hit(a,p,95,say);assert.equal(amount,p.bag.meat);
 assert.equal(sim.fauna.impacts.filter(f=>f.dead).length,1);
 for(let i=0;i<85;i++)sim.fauna.tick(.025,false);
 assert.equal(sim.fauna.impacts.length,0);
});
test('Poses de todas as ferramentas, comida, magias e armas submersas geram braços e vértices válidos',()=>{
 const g=new Art.Mesh(),p={...W.player(),spell:'ice',charge:1,pull:.8,hasArrow:true};
 for(const k of [...W.tools,...W.foods,'dart']){
  p.tool=k==='dart'?'staff':k;
  const a=Motion.create(),b=Motion.create();
  assert.equal(Motion.begin(a,k),true);Motion.update(a,p,{},.14);
  Motion.receive(b,p,JSON.parse(JSON.stringify(Motion.snapshot(a,p,{}))),.012);
  const q=Motion.pose(b,p,3);assert.ok(q.wrist);assert.equal(q.k,p.tool);
  g.reset();g.place();Art.hero(g,1,q.step,q.swing,q.k,false,q);assert.ok(g.a.every(Number.isFinite),k);
 }
 for(const k of ['trident','speargun'])for(const dive of [true,false])for(const cd of [0,.03,.22,.44]){
  const a={...p,swim:true,dive,seaStroke:k,seaCD:cd,seaPower:1,guardPose:.27};
  const q=Motion.swimmer({},a,k,1.7);
  g.reset();g.place();Art.hero(g,1,q.step,0,k,false,q);assert.ok(g.a.every(Number.isFinite));
  assert.ok(q.left&&q.wrist&&q.marine);
 }
});

test('Sala local troca poses de ambos os jogadores, carga e reações pelo canal HTTP',async t=>{
 const server=require('../server')();await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port;
 let now=0;
 function connection(local){
  const ctx=vm.createContext({World:W,ProximityVoice:require('../public/voice'),performance:{now:()=>now},
   window:{},fetch:(path,options)=>fetch(url+path,options)});
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../public/link.js'),'utf8'),ctx);
  const session=ctx.Link({game:()=>local,clean:s=>s,save(){},finish(){},note(){},
   start:m=>local=setup(m.seed)});
  return {session,read:()=>local};
 }
 const hostGame=setup(),host=connection(hostGame),guest=connection(null);
 const a=host.session,b=guest.session;
 t.after(async()=>{b.close();a.close();server.closeAllConnections();server.close()});
 const wait=async predicate=>{
  for(let i=0;i<180&&!predicate();i++)await new Promise(ok=>setTimeout(ok,8));
  assert.ok(predicate(),'mensagem da sala não recebida');
 };
 hostGame.s.base.g={k:'gate',id:'g',x:0,y:1.4,z:0};
 await a.open(true,{public:false});await b.open(false,{code:a.code,name:'Iara',color:1});await wait(()=>a.connected);
 const p=hostGame.p,sim=hostGame.sim,q=hostGame.w.ocean.passage(400,0);
 sim.tick(.025);const animal=sim.animals[0];assert.ok(animal);
 hostGame.dive(q);p.bag.speargun=1;hostGame.act('draw');sim.sea.tick(p,.56);
 const state=Motion.create();Motion.begin(state,'pick');Motion.update(state,p,{},.112);
 sim.tick(.025);sim.fauna.hit(animal,p,3,()=>{});
 now+=200;a.step({pose:Motion.snapshot(state,p,{})});await wait(()=>!!guest.read()?.other);
 const seen=guest.read().other;
 assert.equal(seen.pose.k,'pick');assert.equal(seen.marineTool,'speargun');assert.ok(seen.seaDraw>.48);
 assert.ok(!seen.bag);assert.equal(guest.read().impacts[0].m.id,animal.id);
 const v=sim.guest;Object.assign(v,{x:q.x,y:p.y,z:q.z+6,swim:true,dive:true});v.bag.trident=1;
 const visit=Motion.create();Motion.begin(visit,'axe');Motion.update(visit,v,{},.18);
 b.command({op:'draw'});b.step({pose:Motion.snapshot(visit,v,{})});
 await wait(()=>a.input().pose?.k==='axe');
 assert.equal(v.priming,'trident');sim.sea.tick(v,.8);
 now+=200;b.command({op:'release'});b.step({pose:Motion.snapshot(visit,v,{})});
 await wait(()=>v.seaStroke==='trident');assert.equal(v.seaPower,1);
 now+=200;hostGame.act('release');a.step({});
 await wait(()=>guest.read().other.salvo===1);
 assert.equal(guest.read().spears.length,1);
 assert.equal(guest.read().p.seaStroke,'trident');
});
