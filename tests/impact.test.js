'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const World=require('../public/world'),A=require('../public/arcana'),Simulation=require('../public/sim');
const Atlas=require('../public/atlasart'),Art=require('../public/models');
function match(k='energy'){
 const s=World.fresh(1154,'Teste'),w=World.make(s.seed),p=s.p,notes=[];
 w.near(0,0,30,n=>s.cut[n.id]=100);
 Object.assign(p,{tool:'staff',pitch:0,immune:0,spell:k,known:A.runes,slots:k==='energy'?[]:[k],bag:{staff:1,fruit:2,wood:90,fiber:80}});
 const sim=Simulation(s,w,(_,txt,sound)=>notes.push(sound));
 function mob(x,z,type=8,still=true){
  let m=A.newMob(type,x,w.height(x,z)+(type===7?1.92:0),z);
  if(still)m.stun=60;
  sim.mobs.push(m);return m;
 }
 const wait=(n,channel=false)=>{for(let i=0;i<n;i++)sim.tick(.025,{channel})};
 const cast=()=>wait(Math.max(1,Math.round(A.spells[k].time*40)),true);
 return {s,p,w,sim,mob,wait,cast,notes};
}
test('Tempestade só aos 5 s, área de 5 m e recarga individual persistente de 30 s',()=>{
 const {p,s,sim,mob,wait}=match('storm');
 const a=mob(0,-5),b=mob(4,-5),c=mob(5.2,-5);
 wait(199,true);assert.equal(a.hp,236);
 wait(1,true);assert.equal(a.hp,104);assert.equal(b.hp,104);assert.equal(c.hp,236);assert.equal(p.cool.storm,30);
 const copy=JSON.parse(JSON.stringify(s));Simulation(copy,World.make(s.seed));assert.equal(copy.p.cool.storm,30);
 wait(41);wait(202,true);assert.equal(p.charge,0);assert.equal(p.casts,1);
 sim.act(p,{op:'selectSpell',k:'energy'});wait(1);wait(72,true);assert.equal(p.casts,2);
 sim.act(p,{op:'selectSpell',k:'storm'});wait(884);assert.ok(p.cool.storm>0);wait(1);assert.ok(p.cool.storm<.00001);
});
test('Geada atravessa a fileira, congela, desacelera e dá 3 × 5 extras por alvo',()=>{
 const {mob,cast,wait}=match('ice');
 const a=mob(0,-3),b=mob(.34,-6),c=mob(2,-4);
 cast();wait(14);assert.ok(a.frost>2&&b.frost>2);assert.equal(b.hp,177);
 wait(40);assert.equal(a.hp,172);
 wait(80);assert.equal(a.hp,162);assert.equal(b.hp,162);assert.equal(c.hp,236);
 assert.ok(!b.frost&&b.chill>1);wait(84);assert.equal(b.chill,0);assert.equal(b.hp,162);
});
test('Bola de fogo alcança cinco inimigos próximos e poupa os distantes',()=>{
 const {mob,cast,wait}=match('ember');
 const pack=[mob(0,-4),mob(1.4,-4),mob(-1.4,-4),mob(0,-5.2),mob(1.4,-5)],out=mob(3.4,-4);
 cast();wait(13);assert.equal(pack[0].hp,164);
 for(const m of pack.slice(1))assert.equal(m.hp,184);
 assert.equal(out.hp,236);
});
test('Seiva prende por seis segundos e interrompe ataques. Aurora cura os dois viajantes',()=>{
 const {p,mob,cast,wait}=match('mend');
 const m=mob(0,-6,6,false);
 cast();const z=m.z;
 assert.ok(m.root>5.9);wait(221);assert.equal(m.z,z);assert.equal(p.hp,100);
 wait(35);assert.ok(!m.root);
 const other=match('bloom');other.sim.guest=World.player();other.p.hp=25;other.sim.guest.hp=50;
 other.cast();assert.equal(other.p.hp,63);assert.equal(other.sim.guest.hp,69);assert.equal(other.p.bag.fruit,1);
});
test('Vórtice agrupa e Rajada empurra apenas no leque frontal',()=>{
 const a=match('well'),m=a.mob(0,-5),n=a.mob(3,-5);a.cast();a.wait(55);assert.ok(World.distance(m,n)<.5);
 const b=match('gale'),f=b.mob(0,-3),back=b.mob(0,3);
 b.cast();b.wait(12);assert.ok(f.z< -5&&f.stun);assert.equal(back.hp,236);
});
test('Morcego dá o bote, agarra, solta no ar e permite escapar com um golpe',()=>{
 const prev=Math.random;
 try{
  for(const escape of [false,true]){
   Math.random=()=>.01;
   const {mob,p,wait,sim,w}=match(),bat=mob(0,-4,7,false);bat.timer=.01;
   wait(40);assert.ok(p.gripped);assert.ok(p.y>w.height(0,0));assert.equal(p.hp,86);
   if(escape){
    p.tool='sword';sim.act(p,{op:'hit'});assert.ok(!p.gripped);assert.equal(bat.hp,132);
   }else{
    wait(39);assert.ok(!p.gripped&&p.toss>0&&p.y>4);
    wait(44);assert.ok(p.z>1.4);assert.equal(p.y,w.height(p.x,p.z));
   }
  }
 }finally{Math.random=prev}
});
test('Espada e golem antecipam o golpe. Bruxa dispara à distância e a parede bloqueia',()=>{
 for(const type of [6,8]){
  const {mob,wait,p}=match(),m=mob(0,-2,type,false);m.timer=0;
  wait(7);assert.equal(p.hp,100);assert.ok(m.wind>0);wait(40);assert.equal(p.hp,100-A.beasts[type].hit);
 }
 for(const blocked of [false,true]){
  const {mob,wait,p,s,sim}=match(),m=mob(0,-8,9,false);m.timer=0;
  if(blocked)s.base.w={k:'wall',x:0,z:-3,y:1.4,h:2.8,rot:0};
  wait(43);assert.ok(sim.magic.shots[0].enemy);wait(46);assert.equal(p.hp,blocked?100:87);
 }
 assert.equal(A.species(2,true,false,.34),8);
 assert.equal(A.species(3,false,false,.76),10);
 assert.equal(A.species(4,false,false,.68),9);
});
test('Telhado cobre um vão sem parede, reduzindo o risco de perder o último apoio',()=>{
 const {s,p,sim}=match();
 for(let i=-1;i<=1;i++)for(let j=-2;j<=0;j++){
  const key=i+','+j;s.base['g'+key]={id:'g'+key,x:i*3,z:j*3,y:1.6,k:'floor',h:.14,rot:0};
 }
 const wall={id:'w0,-7.5',x:0,z:-7.5,y:1.6,k:'wall',rot:0,h:2.8};
 s.base[wall.id]=wall;
 p.y=1.6;p.pitch=Math.atan(-1.55/3);
 assert.ok(sim.plan(p,'roof').why);
 p.pitch=Math.atan(-1.55/5.25);sim.act(p,{op:'build',k:'roof',rot:0});
 assert.ok(s.base['r0,-2']);p.pitch=Math.atan(1.25/3);
 const next=sim.plan(p,'roof');assert.equal(next.why,'');assert.equal(next.n.id,'r0,-1');
 sim.act(p,{op:'build',k:'roof',rot:0});assert.ok(s.base['r0,-1']);
 const plan=require('../public/planning')(s,World.make(1154),World,()=>[p],()=>'');
 assert.ok(plan.detaches(wall));assert.ok(plan.detaches(s.base['r0,-2']));assert.ok(!plan.detaches(s.base['r0,-1']));
});
test('Corte horizontal local respeita a mira, o teto, as bordas e a restauração',()=>{
 const {w,s,p,sim}=match();
 for(let j=0;j<8;j++)w.scoop(0,0);
 assert.ok(Math.abs(1.4-w.height(0,0)-8*.625)<.01);
 p.y=w.height(0,0);p.tool='pick';
 const a=sim.target(p);assert.equal(a.kind,'hard');assert.ok(a.normal[2]>.9);
 const before=w.height(.01,-.84);sim.act(p,{op:'hit'});
 const b=sim.target(p);assert.ok(b.dist-a.dist>.60&&b.dist-a.dist<.65);
 assert.equal(w.height(.01,-.84),before);assert.ok(!w.inside(0,a.y,-.85)&&w.inside(0,a.y+.72,-.85));
 const copy=JSON.parse(JSON.stringify(s)),restored=World.make(s.seed);restored.apply(copy.soil);
 assert.ok(World.validSoil(copy.soil));assert.equal(restored.groundRay(p).gz,b.gz);
 const mesh=new Art.Mesh();w.shell(0,-2,tri=>mesh.tri(...tri,0xff6622));
 assert.ok(mesh.size>3000&&mesh.a.every(Number.isFinite));
});
test('As nove magias têm áudio, formas de carga e efeitos finitos, inclusive ao usar o cajado em rede',()=>{
 const sounds=new Set();
 for(const k of Object.keys(A.spells)){
  const {p,w,sim,mob,cast,wait,notes}=match(k),mesh=new Art.Mesh();
  const m=mob(0,-4);
  Atlas.channel(mesh,{k:'staff',spell:k,charge:.61},.5);
  cast();sounds.add(notes.find(name=>name==='cast-'+k));
  Atlas.spells(mesh,{p,sim,w},1,[]);wait(9);
  Atlas.spells(mesh,{p,sim,w,away:true,shots:sim.magic.shots,bursts:sim.magic.bursts},1.1,[]);
  Atlas.beast(mesh,m,p,1);
  assert.ok(mesh.a.length>900&&mesh.a.every(Number.isFinite),k);
 }
 assert.equal(sounds.size,9);assert.ok(!sounds.has(undefined));
});
