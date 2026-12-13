'use strict';
const test=require('node:test'),ok=require('node:assert/strict');
const W=global.World=require('../public/world'), Sim=require('../public/sim');
const Link=require('../public/link'),server=require('../server');
function prep(seed=456){
 const s=W.fresh(seed,'Meu vale'),w=W.make(seed),g=Sim(s,w);
 return {s,w,g,p:s.p};
}
function advance(g,time,i={}){for(let j=0;j<Math.round(time*50);j++)g.tick(.02,i)}
test('mesma semente no quadrante negativo, regiões descartadas e cinco biomas',()=>{
 const a=W.make(298),b=W.make(298),nodes=a.chunk(-2,-3);
 ok.deepEqual(nodes,b.chunk(-2,-3));ok.notDeepEqual(nodes,W.make(491).chunk(-2,-3));
 let set=new Set();
 for(let i=-200;i<200;i++){a.chunk(i,-1);set.add(a.biome(i*14,13*i));ok.equal(a.elev(2*i,0),a.height(2*i,0))}
 ok.ok(a.cache.size<=150);ok.deepEqual(a.chunk(-2,-3),nodes);ok.equal(set.size,5);
});
test('cem sementes viáveis. Coleta sem ferramenta, machado e XP',()=>{
 for(let i=1;i<=100;i++){
  const {g,p,s,w}=prep(i);ok.equal(g.target(p).k,'twig');
  g.act(p,{op:'use'});advance(g,.5);
  p.yaw=.424;p.pitch=-.48;ok.equal(g.target(p).k,'pebble');
  g.act(p,{op:'use'});g.act(p,{op:'craft',k:'axe'});ok.equal(p.tool,'axe');
  ok.equal(p.bag.stone,1);ok.equal(Object.keys(s.cut).length,2);ok.equal(p.xp,16);
  advance(g,.52);p.yaw=-.55;p.pitch=-.12;p.z=-1;
  ok.equal(g.target(p).k,'tree');g.act(p,{op:'hit'});ok.equal(p.bag.wood,5);
  let kinds=new Set();w.near(0,0,12,o=>kinds.add(o.k));
  for(let k of ['shop','ore','crystal','bush'])ok.ok(kinds.has(k),k+' ausente na semente '+i);
 }
});
test('validação de custos, piso, encaixe, suporte, persistência e passagem do dia',()=>{
 const {s,g,p}=prep();p.pitch=-.5;
 g.act(p,{op:'build',k:'floor',rot:0});ok.equal(Object.keys(s.base).length,0);
 g.act(p,{op:'use'});p.bag={wood:30,stone:15,fiber:10,glass:5,iron:3};
 for(let k of ['floor','wall','roof'])g.act(p,{op:'build',k,rot:0});
 ok.equal(Object.keys(s.base).length,3);ok.equal(p.bag.wood,23);
 g.act(p,{op:'build',k:'wall',rot:0});ok.equal(p.bag.wood,23);
 ok.ok(Math.abs(g.ground(0,-3)-1.56)<.0001);
 advance(g,2,{f:1});ok.ok(p.z>-4.5);
 const copy=JSON.parse(JSON.stringify(s));ok.deepEqual(copy.base,s.base);
 s.time=719.9;s.weather=.1;advance(g,.2);ok.equal(s.rain,1);ok.equal(s.day,2);
});
test('rio e nado, gravidade, mercador e fabricação de espada',()=>{
 const {g,w,p,s}=prep();p.x=16;p.z=0;advance(g,1);ok.ok(p.swim);
 p.x=0;p.y=1.4;advance(g,.12,{jump:true});ok.ok(p.y>1.4);advance(g,1);ok.equal(p.y,1.4);
 p.x=-8;p.z=-6;p.pitch=-.15;W.give(p,'wood',4);g.act(p,{op:'trade',idx:0});ok.equal(p.bag.fruit,5);
 p.bag={iron:3,wood:5};g.act(p,{op:'craft',k:'sword'});ok.ok(!p.bag.sword);
 s.base.b={k:'bench',x:-5,z:-6,y:w.height(-5,-6),h:1};g.act(p,{op:'craft',k:'sword'});ok.equal(p.tool,'sword');
});
test('aliados, invasões, dano e saque limitado',()=>{
 const {s,p,g}=prep();let v=g.guest=W.player('Nina');p.pitch=0;v.z=-1.52;v.immune=0;p.tool='axe';
 g.act(p,{op:'hit'});ok.equal(v.hp,100);
 v.raid=true;p.cd=0;g.act(p,{op:'hit'});ok.equal(v.hp,80);
 s.base.c={k:'chest',id:'c',x:0,y:1.4,z:-3,h:.94,bag:{wood:10}};
 v.pitch=-.58;v.yaw=0;s.cut['-1,-23']=1;
 g.act(v,{op:'use'});g.act(v,{op:'use'});ok.equal(v.loot,3);ok.equal(s.base.c.bag.wood,7);
});
test('modelos, câmera e malhas sem vértices inválidos',()=>{
 const A=require('../public/models'),g=new A.Mesh();
 for(let i=0;i<5;i++){A.hero(g,i,1,.3,W.tools[i]);A.tree(g,i,.62)}
 for(let k of W.build)A.building(g,{x:0,y:1,z:0,rot:1,k});
 ok.ok(g.a.length>2000&&g.a.every(Number.isFinite));
});
test('dois clientes HTTP, convite, movimento, isolamento, saída e invasão',async t=>{
 global.window={};const app=server();await new Promise(done=>app.listen(0,'127.0.0.1',done));
 const origin='http://127.0.0.1:'+app.address().port;
 const raw=global.fetch;
 global.fetch=(path,opts)=>raw(origin+path,opts);
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 let {s,w,p,g}=prep(),joined=null,passed=false;
 s.base.gate={k:'gate',x:0,y:1.4,z:3,rot:0,h:3.8};
 let owner={s,p,w,sim:g};
 let api={game:()=>owner,clean:String,note(){},finish(){},save(){}};
 const host=Link(api),visitor=()=>Link({...api,game:()=>joined,start:m=>joined={p:m.p,w:W.make(m.seed),s:{base:m.map.base,cut:m.map.cut}},finish:()=>{passed=true}});
 const ally=visitor(),raid=visitor(),pub=Link(api);
 t.after(async()=>{for(let l of [ally,host,raid,pub])l.close();await wait(50);app.closeAllConnections();app.close();global.fetch=raw});
 ok.equal((await fetch('/health')).status,200);
 ok.equal((await fetch('/server.js')).status,404);
 w.edit(4,4,3);
 await host.open(true,{public:false});
 await ok.rejects(raid.open(false,{raid:true}));
 await ally.open(false,{code:host.code,name:'Nita',color:3});
 await wait(80);host.step({});await wait(90);ok.ok(joined);
 ok.equal(joined.w.depth(4,4),3);w.edit(4,4,2);
 ally.step({f:1,yaw:0,pitch:0});await wait(60);g.tick(.05,{},host.input());ok.ok(g.guest.z<3);
 await wait(120);host.step({});await wait(95);ok.equal(joined.w.depth(4,4),5);
 ally.close();await wait(80);ok.equal(g.guest,null);
 host.close();joined=null;await pub.open(true,{public:true});await raid.open(false,{raid:true});
 await wait(80);pub.step({});await wait(90);ok.ok(joined.p.raid);
 await wait(90);g.guest.exit=true;pub.step({});await wait(90);ok.ok(passed);ok.equal(g.guest,null);
});
test('do chão ao Tear, sem itens extras',()=>{
 const {s,w,p,g}=prep(1154);
 function use(k,x,z){
  let arr=[];w.near(0,0,15,n=>{if(n.k===k&&!s.cut[n.id])arr.push(n)});
  arr.sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));
  const t=arr[0];p.x=t.x;p.z=t.z+2;p.y=w.height(p.x,p.z);p.yaw=0;
  p.pitch=Math.atan2(t.y+Math.min(.95,t.h/2)-p.y-1.55,2);p.cd=0;
  ok.equal(g.target(p)?.k,k);g.act(p,{op:'use'});
 }
 use('twig',0,-3);use('pebble',1,-2);g.act(p,{op:'craft',k:'axe'});
 use('tree',-3,-5);use('tree',4,-5);use('bush',-2.8,-1.3);
 use('pebble',-1.72,-3.03);use('rock',3,-3);ok.ok(!p.bag.pick);
 g.act(p,{op:'craft',k:'pick'});ok.equal(p.tool,'pick');use('rock',3,-3);use('rock',-3,4);use('ore',-6,-5);use('pebble',2.45,1.82);use('crystal',8,-5);
 p.x=0;p.z=0;p.pitch=-.55;p.y=w.height(0,0);
 for(let [k,yaw] of [['fire',0],['bench',Math.PI/2],['gate',-Math.PI/2]]){
  p.yaw=yaw;ok.equal(g.plan(p,k,0).why,'',k+' • '+g.plan(p,k,0).why);g.act(p,{op:'build',k,rot:0});ok.ok(g.by(p,k));
 }
 ok.equal(g.target(p).k,'gate');
});
test('modo 3D de compatibilidade renderiza profundidade e os dois lados do plano próximo',()=>{
 const Soft=require('../public/cpu');
 let data;
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData:frame=>data=frame.data};
 const gpu=Soft({width:120,height:100,getContext:()=>ctx});
 const g=new (require('../public/models').Mesh)();
 g.tri([0,1,-1],[-1,-1,-1],[1,-1,-1],0x00ff00,2);
 g.tri([0,1,-2],[-1,-1,-2],[1,-1,-2],0xff0000,2);
 g.tri([1,1,1],[2,1,-1],[1,-1,-3],0x222222);
 let env={eye:[0,0,0],look:[0,0,-1],right:[1,0,0],up:[0,1,0],sun:[1,1,0],horizon:[1,.9,.7],light:[1,1,1],day:1,dusk:0,time:0,fires:[],rain:0,dist:40,focal:[1,1]};
 gpu.render(env,[],g.a,[]);
 ok.deepEqual([...data.slice(24240,24244)],[0,255,0,255]);
});
