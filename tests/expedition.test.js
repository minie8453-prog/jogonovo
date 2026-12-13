'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),Sim=require('../public/sim');
function fixture(){
 const s=W.fresh(1154,'Campo'),w=W.make(s.seed),p=s.p;
 const sounds=[],g=Sim(s,w,(_,msg,fx)=>sounds.push(fx));
 function use(tool,op='hit'){
  p.tool=tool;g.act(p,{op});
  for(let i=0;i<34;i++)g.tick(.025);
 }
 function build(k,rot=0){
  const preview=g.plan(p,k,rot);
  assert.equal(preview.why,'',k+' '+preview.why);
  g.act(p,{op:'build',k,rot});return s.base[preview.n.id];
 }
 function clear(){
  w.near(0,0,20,n=>s.cut[n.id]=100);
  p.bag={wood:80,fiber:22,iron:8,glass:5,copper:5,stone:40};p.pitch=-.5;
 }
 return {s,p,g,w,use,build,clear,sounds};
}
test('camadas, sons, profundidade máxima e persistência dos veios',()=>{
 const {s,p,g,w,use,sounds}=fixture();
 p.pitch=-1.46;Object.assign(p.bag,{shovel:1,pick:1,hammer:1});
 use('pick');assert.equal(w.depth(0,0),0);
 for(let i=0;i<5;i++)use('shovel');
 assert.equal(p.bag.soil,3);assert.equal(p.bag.clay,1);assert.equal(w.depth(0,0),4);
 assert.equal(g.target(p).kind,'hard');
 use('pick');use('hammer');assert.equal(w.depth(0,0),8);
 assert.equal(g.target(p).mat,'iron');use('hammer');
 assert.equal(p.bag.iron,4);assert.equal(w.depth(0,0),11);
 for(const name of ['stone','earth','vein'])assert.ok(sounds.includes(name));
 assert.ok(w.stamp(0,0)&&w.stamp(-1,-1));
 const copy=JSON.parse(JSON.stringify(s)),restore=W.make(copy.seed);
 Sim(copy,restore);
 assert.equal(restore.height(0,0),w.height(0,0));assert.deepEqual(restore.layer(0,0),w.layer(0,0));
 for(let i=0;i<9;i++)use('hammer');
 assert.equal(w.depth(0,0),24);assert.equal(w.layer(0,0).kind,'bed');assert.equal(p.swim,false);
 assert.ok(W.validSoil(s.soil));assert.ok(!W.validSoil({'1,2':[5,4]}));
});
test('aterro não duplica minério ou XP e uma invasão não altera o solo',()=>{
 const {p,w,use}=fixture();
 p.pitch=-1.46;p.bag={shovel:1,soil:3};w.edit(0,0,9);p.y=w.height(0,0);
 use('shovel','fill');assert.equal(w.depth(0,0),8);assert.equal(w.layer(0,0).label,'Aterro');
 use('shovel');assert.equal(w.depth(0,0),9);
 assert.deepEqual(p.bag,{shovel:1,soil:3});assert.equal(p.xp,0);
 p.raid=true;use('shovel','fill');use('pick');assert.equal(w.depth(0,0),9);
});
test('fundação mantém a altura vizinha e reverte o talude ao desmontar',()=>{
 const {s,p,w,g,build,clear}=fixture();clear();
 const floor=build('floor');
 // Abaixa o terreno no lado de fora da fundação que será estendida.
 w.edit(0,-6,5);const depth=w.height(0,-6);
 const neighbor=build('floor');
 assert.equal(neighbor.z,floor.z-3);assert.equal(neighbor.y,floor.y);assert.ok(neighbor.y>depth+2);
 assert.equal(g.ground(0,-6),floor.y);assert.equal(w.height(0,-6),depth);
 assert.equal(build('wall').y,floor.y);
 const slope=W.make(1154),y=slope.height(-52,-36);
 slope.apply({}, {f:{x:-51,z:-36,y:y-1,k:'floor'}});
 assert.ok(slope.height(-52,-36)<y-1);
 slope.apply({},{});assert.equal(slope.height(-52,-36),y);
 assert.equal(Object.keys(s.base).length,3);
});
test('a janela transforma a parede, mantém a cobertura e volta a ser parede com X',()=>{
 const {s,p,g,build,clear}=fixture();clear();
 assert.match(g.need(p,'window'),/bancada/);
 s.base.bench={k:'bench',id:'bench',x:81,y:0,z:35,h:1};
 build('floor');const wall=build('wall');build('roof');p.pitch=0;
 const frame=build('window');assert.deepEqual(frame,{...wall,k:'window'});
 assert.ok(g.plan(p,'window').why);assert.equal(Object.keys(s.base).length,4);
 g.act(p,{op:'remove'});assert.deepEqual(s.base[wall.id],wall);
 assert.equal(s.base['r0,-1'].k,'roof');
});
test('baú gira fora da grade e rejeita sobreposição, parede e colocação através dela',()=>{
 const {p,g,s,build,clear}=fixture();clear();
 s.base.bench={k:'bench',id:'bench',x:-28,y:0,z:25,h:1};
 build('floor');build('wall');
 p.pitch=-.338;assert.match(g.plan(p,'chest',.33).why,/parede/);
 p.pitch=0;assert.match(g.plan(p,'chest',.33).why,/parede/);
 p.pitch=-.53;p.yaw=.14;
 const n=build('chest',.33);assert.equal(n.rot,.33);assert.ok(n.x>.3&&n.x<.4);
 p.yaw+=.08;assert.match(g.plan(p,'chest',.6).why,/objeto/);
 const wood=p.bag.wood;g.act(p,{op:'build',k:'chest',rot:.6});assert.equal(p.bag.wood,wood);
});
test('distritos separam mascates, jazidas de superfície são raras e solos variam',()=>{
 const w=W.make(1154),shops=[],materials=new Set();
 let ore=0,rocks=0;
 for(let x=-12;x<12;x++)for(let z=-12;z<12;z++){
  for(const n of w.chunk(x,z)){
   if(n.k==='shop')shops.push(n);
   if(n.k==='ore'||n.k==='copperRock')ore++;
   if(n.k==='rock')rocks++;
  }
  materials.add(w.layer(x*24,z*24).mat);
 }
 assert.ok(shops.length>3&&shops.length<20);
 for(let a of shops)for(let b of shops)if(a!==b)assert.ok(W.distance(a,b)>76);
 assert.ok(ore>1&&ore<rocks*.25);assert.ok(materials.has('soil')&&materials.has('sand'));
});
test('versões antigas preservam estruturas e mochila ao adotar o terreno editável',()=>{
 const s=W.fresh(88,'Antigo');delete s.soil;
 const w=W.make(s.seed),tree=w.chunk(-1,-1).find(n=>n.k==='tree');
 s.base.bench={id:'bench',k:'bench',x:tree.x,y:tree.y,z:tree.z,h:1};
 Sim(s,w);assert.deepEqual(s.soil,{});assert.ok(s.base.bench&&s.cut[tree.id]);assert.equal(s.p.bag.fruit,2);
});
test('piso recolhe galhos e pedras que atravessariam as tábuas uma única vez',()=>{
 const {p,s,g,w}=fixture();
 g.act(p,{op:'build',k:'floor',rot:0});assert.deepEqual(s.cut,{});
 g.act(p,{op:'use'});assert.equal(p.bag.wood,2);
 g.act(p,{op:'build',k:'floor',rot:0});
 assert.equal(p.bag.wood,0);assert.equal(p.bag.stone,4);assert.ok(s.base['g0,-1']);
 const saved=JSON.parse(JSON.stringify(s));Sim(saved,W.make(saved.seed));
 assert.equal(saved.p.bag.stone,4);
 const prev={...saved,cut:{},p:W.player()};
 Sim(prev,W.make(prev.seed));assert.equal(prev.p.bag.stone,4);assert.equal(prev.p.bag.wood,2);
 w.near(0,-3,1.86,n=>{if(n.k==='twig'||n.k==='pebble')assert.ok(s.cut[n.id])});
});
