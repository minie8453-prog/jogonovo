'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=global.World=require('../public/world'),Sim=require('../public/sim');
const {Party}=require('../public/link'),server=require('../server'),Art=require('../public/models');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function world(s=W.fresh(456,'Vale'),away=false){
 const w=W.make(s.seed,s.protectedAreas,s.avoid,s.shelters);
 return {w,s,p:s.p,sim:Sim(s,w,()=>{},away)};
}
async function until(f){
 for(let i=0;i<120;i++){if(f())return;await wait(15)}
 assert.fail('Tempo excedido em '+String(f));
}
test('Sala de quatro, senha, convite, previsão de salto e mochilas por mundo',async t=>{
 global.window={};const app=server(),raw=global.fetch,links=[];
 await new Promise(done=>app.listen(0,'127.0.0.1',done));
 const url='http://127.0.0.1:'+app.address().port;
 global.fetch=(path,opts)=>{
  const {name}=JSON.parse(opts.body);
  if(name)opts.headers.cookie='avesso_guest='+name[0].repeat(64);
  return raw(url+path,opts);
 };
 function connect(initial){
  let g=initial;
  const link=Party({game:()=>g,clean:String,note(){},save(){},finish(){},start:m=>{
   const s=W.fresh(m.seed,'Vale');s.p=m.p;
   return g=world(s,true);
  }});
  links.push(link);return {link,read:()=>g};
 }
 t.after(async()=>{for(const l of links)l.close();await wait(50);app.closeAllConnections();app.close();global.fetch=raw});
 const own=world(),host=connect(own).link;
 await host.open(true,{seats:4,password:'caju',friendly:true});
 assert.equal(host.capacity,4);assert.equal(own.s.friendly,true);
 const profile=async()=>await (await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'profile',name:'ana'})})).json();
 await host.invite((await profile()).id,'dono');
 assert.equal((await profile()).list[0].code,host.code);
 const attempt=(player,name,password='caju')=>player.link.open(false,{name,password,code:host.code,style:[2,1,3]});
 const a=connect(),b=connect(),c=connect();
 await assert.rejects(attempt(a,'ana','erro'),/senha/);
 await attempt(a,'ana');await assert.rejects(attempt(b,'ana'),/perfil/);
 await attempt(b,'bia');await attempt(c,'cai');
 await assert.rejects(attempt(connect(),'dan'),/ocupado/);
 await until(()=>host.count===4);
 host.step({});
 await until(()=>a.read()&&b.read()&&c.read());
 assert.equal(a.read().company.length,2);
 assert.deepEqual(b.read().company[0].style,[2,1,3]);
 assert.equal(a.read().p.bag.staff,undefined);
 const guest=a.read(),start=guest.p.y,input={jump:true,f:0,a:0,yaw:0,pitch:0};
 a.link.predict(guest,input,.007);input.jump=false;
 a.link.predict(guest,input,.093);
 const jump=guest.p.y;
 assert.ok(jump>start+.4);
 own.sim.guest.bag.stone=8;
 await wait(90);host.step({});
 await until(()=>guest.p.bag.stone===8);
 assert.equal(guest.p.y,jump,'pacote do chão não cancela o salto');
 a.link.step(input);
 await until(()=>host.input().seats[0].drive);
 for(let i=0;i<5;i++)own.sim.tick(.02,{},host.input());
 assert.equal(own.sim.guest.y,jump);
 own.sim.guest.xp=317;own.p.bag.wood=47;
 await wait(90);host.step({});
 await until(()=>guest.p.xp===317);
 assert.equal(guest.p.y,jump,'um passo confirmado não pode rodar duas vezes');
 a.link.close();await until(()=>host.count===3);
 assert.equal(own.sim.members[1].name,'bia');
 host.close();
 const restored=world(JSON.parse(JSON.stringify(own.s))),later=connect(restored).link,friend=connect();
 await later.open(true,{seats:2});await friend.link.open(false,{name:'alice',code:later.code});
 await until(()=>later.connected);later.step({});
 await until(()=>friend.read());
 assert.equal(friend.read().p.xp,317);assert.equal(friend.read().p.bag.stone,8);assert.equal(restored.p.bag.wood,47);
 assert.equal(restored.s.friendly,false);
});
test('Veleiro, navegação, freio, âncora e ciclo de luz independente do movimento',()=>{
 const {s,p,sim,w}=world(W.fresh(1154,'Enseada'));
 Object.assign(p,{x:393,z:180,y:-.94,swim:true,yaw:0});
 assert.ok(w.wet(p.x,p.z));p.bag.cutter=1;
 sim.act(p,{op:'helm'});assert.ok(p.boat?.on);
 const before=s.time;
 for(let i=0;i<50;i++)sim.tick(.02,{f:1,a:.45});
 assert.ok(p.boat.speed>3&&p.boat.yaw>0);assert.ok(p.z<178);
 assert.ok(Math.abs(s.time-before-.5)<.0001);
 for(let i=0;i<50;i++)sim.tick(.02,{jump:true});
 assert.ok(p.boat.speed<.05);sim.act(p,{op:'helm'});assert.equal(p.boat.on,false);
 sim.act(p,{op:'packBoat'});assert.equal(p.boat,null);
});
test('Quatro visuais com silhuetas distintas e acessórios sobrepostos pelo equipamento',()=>{
 const mesh=new Art.Mesh(),sizes=new Set();
 for(let i=0;i<4;i++){
  mesh.reset();Art.hero(mesh,i,0,0,'hand',false,{style:[i,i,i]});
  assert.ok(mesh.a.every(Number.isFinite));sizes.add(mesh.size);
 }
 assert.equal(sizes.size,4);
 for(let i=0;i<4;i++){
  mesh.reset();Art.hero(mesh,2,0,0,'hand',false,{style:[2,1,i],outfit:{head:'helm'}});
  if(i===0)sizes.clear();sizes.add(mesh.size);
 }
 assert.equal(sizes.size,1);
});
test('LOD do horizonte, aliados e veleiro produzem vértices finitos',()=>{
 const Scene=require('../public/scene'),Motion=require('../public/motion');
 global.Art=Art;global.devicePixelRatio=1;
 let far=false;
 global.GPU={create:()=>({upload(a){assert.ok(a.every(Number.isFinite));return {}},render(env,list,actors){
  if(list.some(b=>b.far))far=true;
  assert.ok(actors.every(Number.isFinite));assert.ok(env.eye.every(Number.isFinite));
 },dispose(){}})};
 const scene=Scene({clientWidth:800,clientHeight:500}),g=world();
 Object.assign(g,{mobs:[],motion:Motion.create(),third:true});
 g.sim.seat(1,W.player('Dara'));g.sim.members[1].style=[2,2,2];
 for(let n=0;n<16;n++)scene.frame(n*.03,g,{quality:0},.03);
 assert.ok(far);
 Object.assign(g.p,{x:393,z:180,swim:true,y:-.94});g.p.bag.cutter=1;g.sim.act(g.p,{op:'helm'});
 for(let n=0;n<4;n++){g.third=!!(n%2);scene.frame(1+n*.03,g,{quality:2},.03)}
});
