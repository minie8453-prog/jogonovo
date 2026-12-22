'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../public/world'),Sim=require('../public/sim'),O=W.V.sea;
function ocean(){
 const s=W.fresh(1154,'Mares'),p=s.p,w=W.make(s.seed),sim=Sim(s,w),c=w.ocean.nearby(0,0);
 const act=(op,k)=>sim.act(p,{op,k});
 const go=(t,input={})=>{for(let i=0;i<Math.round(40*t);i++)sim.tick(.025,input)};
 const aim=v=>{const x=v.x-p.x,y=v.y-p.y-1.55,z=v.z-p.z;p.pitch=Math.atan2(y,Math.hypot(x,z));p.yaw=Math.atan2(x,-z)};
 function enter(z=0){Object.assign(p,{x:c.x,z:c.z+z,y:c.y+1.55,swim:true,dive:true,pitch:0,yaw:0})}
 return {s,w,sim,p,c,act,go,aim,enter,sea:sim.sea};
}
test('Travessias repetíveis e profundas, ilhas e continentes nas duas direções',()=>{
 for(const seed of [1154,88,64331]){
  const w=W.make(seed),sea=w.ocean;
  assert.equal(sea.coast(O.size,0).k,1);
  assert.equal(sea.coast(0,O.size).k,2);
  assert.deepEqual(sea.route(0,0),W.make(seed).ocean.route(0,0));
  for(const [x,z] of [[0,0],[O.size*4,O.size*-3],[-O.size*36,O.size*42]]){
   const island=sea.route(x,z).find(q=>q.kind==='islet');
   assert.ok(island&&w.height(island.x,island.z)>0);
   const c=sea.nearby(x,z);
   assert.ok(w.wet(c.x,c.z)&&w.height(c.x,c.z)<-30);
   const line=Array.from({length:204},(_,i)=>w.height(x+4*i,z));
   assert.ok(Math.min(...line)<-35&&line.filter(h=>h<0).length>48);
  }
 }
});
test('Caminhar da praia até o mar, mergulhar, recuperar ar e sair da água',()=>{
 const {p,sim,go}=ocean();
 Object.assign(p,{x:204,y:sim.ground(204,125),z:125,yaw:Math.PI/2,pitch:0});
 go(6,{f:1});assert.ok(p.swim&&!p.dive);
 go(1,{down:true});assert.ok(p.dive&&p.air<26);
 go(2,{jump:true});assert.equal(p.air,26);assert.ok(!p.dive);
 go(6,{f:-1});assert.ok(!p.swim&&p.y>0);
});
test('Equipar, substituir, melhorar e salvar respirador, nadadeiras, luz e armaduras',()=>{
 const {s,p,act,sim}=ocean();
 function craft(k){
  Object.entries(W.recipes[k]).forEach(([id,n])=>p.bag[id]=n);
  assert.equal(sim.need(p,k),'');act('craft',k);assert.equal(p.bag[k],1);
 }
 for(const k of ['trident','fins','lung','headlamp'])craft(k);
 assert.equal(O.capacity(p),60);assert.ok(O.lit(p));
 act('lamp');assert.ok(!O.lit(p));act('lamp');
 assert.ok(sim.need(p,'helm').includes('bancada'));s.sharedBench=true;
 for(const k of ['helm','mail','greaves','boots','jets','scuba'])craft(k);
 assert.equal(p.bag.fins,0);assert.ok(O.worn(p,'jets')&&O.lit(p));
 assert.equal(O.capacity(p),115);
 craft('rebreather');assert.equal(O.capacity(p),190);
 act('wear','helm');act('wear','boots');assert.equal(O.defense(p),51);assert.ok(!O.lit(p));
 act('wear','headlamp');assert.equal(O.defense(p),39);
 const copy=JSON.parse(JSON.stringify(s));Sim(copy,W.make(copy.seed));assert.ok(O.lit(copy.p)&&O.capacity(copy.p)===190);
 act('wear','rebreather');assert.equal(p.air,26);
});
test('Náutilo tem colisão no teto e acesso pelas bocas, consome carga, estaciona e aceita outra célula',()=>{
 const {s,p,w,sea,c,go,act}=ocean();
 s.sharedBench=true;
 Object.assign(p.bag,W.recipes.pod);
 act('craft','pod');assert.equal(p.battery,240);assert.equal(p.bag.cell,0);
 Object.assign(p,{x:c.x,y:-.94,z:c.z,swim:true,yaw:0,pitch:0});
 act('pod');go(3,{down:true});assert.ok(p.pilot&&p.y>c.y+9);
 go(1.25,{f:-1});go(.82,{down:true});go(1.25,{f:1});
 assert.ok(w.ocean.cave(p.x,p.y+1.55,p.z));assert.equal(p.air,26);
 const before=p.battery;act('marineHit');act('ward');assert.equal(before-p.battery,9);assert.equal(sea.weapon(p),'sonar');
 p.battery=.5;go(1);assert.ok(!O.powered(p)&&p.air<26);
 const y=p.y;go(.3,{down:true});assert.equal(p.y,y);
 p.bag.cell=1;act('battery');assert.ok(O.powered(p));assert.equal(p.bag.cell,0);
 act('pod');assert.ok(!p.pilot&&sea.close(p));act('pod');assert.ok(p.pilot&&!p.moored);
 act('pod');act('recall');assert.ok(!p.moored&&!p.pilot);
});
test('Sem ar, o dano passa pela armadura e pela defesa, mas não pela imunidade de renascimento',()=>{
 const {p,sea,enter,act}=ocean();enter();
 Object.assign(p,{immune:0,air:0});p.bag.helm=1;act('wear','helm');act('ward');
 sea.tick(p,.025);assert.equal(p.hp,91);sea.tick(p,.025);assert.equal(p.hp,91);
 p.hp=1;p.immune=0;sea.tick(p,.025);assert.ok(!p.dive&&!p.swim&&p.hp===100&&p.air===26);
});
test('Defesa sem arma, concha e repouso entre pulsos de repulsão',()=>{
 const {p,enter,act,sea}=ocean();enter();p.energy=100;
 act('ward');assert.equal(p.wardCD,6);assert.equal(p.energy,70);act('ward');assert.equal(p.energy,70);
 p.wardCD=0;p.bag.shellGuard=1;act('ward');
 assert.equal(p.wardCD,4);assert.equal(sea.effects.at(-1).r,6);assert.ok(p.ward>1.8);
 assert.ok(sea.sample(p,true).fish.some(v=>v.flee));
});
test('Arpão com tempo de voo, dano, bloqueio de tiro duplo e lança de alcance curto',()=>{
 const {p,enter,act,aim,sea,s}=ocean();enter(-.5);
 Object.assign(p.bag,{speargun:1,trident:1});
 act('change');assert.equal(sea.weapon(p),'speargun');
 const target=sea.sample(p,true).fish.find(v=>v.kind===13);
 aim(target);act('marineHit');act('marineHit');assert.equal(sea.shots.length,1);
 for(let i=0;i<13;i++)sea.advance(.025);
 assert.equal(sea.shots.length,0);assert.equal(sea.sample(p,true).fish.find(f=>f.id===target.id).hp,14);
 act('change');assert.equal(sea.weapon(p),'trident');p.seaCD=0;
 const v=sea.sample(p,true).fish.find(f=>f.id===target.id);
 p.x=v.x;p.z=v.z+1.7;aim(v);act('marineHit');
 assert.equal(s.taken[v.id],s.day+2);assert.equal(p.bag.abyss,1);
});
test('Diário não duplica XP, coleta esgota o cristal e a caverna tem fauna própria',()=>{
 const {p,enter,sea,act,aim,s,c,go}=ocean();enter();
 const lives=sea.sample(p,true);
 assert.equal(new Set(lives.fish.filter(v=>v.kind>=13).map(v=>v.kind)).size,3);
 aim(lives.fish.find(v=>v.kind===13));act('observe');act('observe');
 assert.deepEqual(p.logs,[13]);assert.equal(p.xp,18);
 p.x=c.x;p.z=c.z-4;p.y=c.y-.26;
 const crystal=sea.sample(p,true).loot.find(v=>v.kind==='abyss'&&v.z===c.z-5);
 aim(crystal);act('observe');assert.equal(p.bag.abyss,1);assert.equal(s.taken[crystal.id],s.day+2);
 assert.ok(!sea.sample(p,true).loot.some(v=>v.id===crystal.id));
 s.day++;s.time=719.99;go(.025);assert.ok(sea.sample(p,true).loot.some(v=>v.id===crystal.id));
});
test('O mergulho protege aliados e restringe o dano entre jogadores às invasões',()=>{
 const {p,sim,sea,enter,act}=ocean();enter(7);p.bag.trident=1;
 const ally=Object.assign(W.player(),{x:p.x,y:p.y,z:p.z-1.7,immune:0,dive:true,swim:true});
 sim.guest=ally;
 act('marineHit');assert.equal(ally.hp,100);
 ally.raid=true;sim.act(ally,{op:'ward'});p.seaCD=0;
 act('marineHit');assert.equal(ally.hp,100);
 ally.ward=0;p.seaCD=0;act('marineHit');assert.equal(ally.hp,63);
 assert.ok(!sea.shots.length);
});
test('Ferimentos e repulsão chegam à simulação do visitante sem trafegar os cardumes',()=>{
 const a=ocean(),b=ocean();a.enter();b.enter();
 const eel=a.sea.sample(a.p,true).fish.find(v=>v.kind===13);
 a.sea.injure(eel,37);const wounds=a.sea.recent(a.p);
 assert.equal(wounds.length,1);
 b.sea.receive(JSON.parse(JSON.stringify(wounds)));
 const f=b.sea.sample(b.p).fish.find(v=>v.id===eel.id);
 assert.equal(f.hp,46);assert.ok(f.flee);
});
test('Malhas animadas das 16 espécies e todos os itens têm coordenadas finitas',()=>{
 const Marine=require('../public/marine'),Art=require('../public/models');
 const g=new Art.Mesh();
 for(const [k,[,,scale]] of O.species.entries()){
  for(const t of [0,.43]){g.reset();Marine.creature(g,{kind:k,x:1,y:2,z:3,d:2,yaw:0,phase:0,scale},t,false);assert.ok(g.a.length>99&&g.a.every(Number.isFinite))}
 }
 for(const k of [...Object.keys(O.items),'pearl','copper','coral']){
  g.reset();Marine.gear(g,k,1);assert.ok(g.a.length>99&&g.a.every(Number.isFinite));
 }
});
