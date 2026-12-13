'use strict';
// As ações de magia e os impactos são resolvidos pelo anfitrião.
const Arcana=(()=>{
 const {sin,cos,PI,floor,max,min,abs,hypot,round}=Math;
 const spells={
  energy:{name:'Pulso',color:'#e5bbff',time:1.8,damage:86.4,desc:'Energia pura. Sempre disponível, sem ocupar espaço.'},
  ice:{name:'Geada',color:'#82eaff',time:2,damage:59,desc:'Congela por 3 s a criatura atingida.',cost:{glass:2,stone:3}},
  ember:{name:'Brasa',color:'#ff9059',time:1.65,damage:72,desc:'Explode no impacto. Atinge criaturas a até 3,5 m.',cost:{copper:2,wood:3}},
  storm:{name:'Faísca',color:'#ffe387',time:1.45,damage:62,desc:'O raio salta para outra criatura a até 6 m.',cost:{iron:3,copper:1}},
  mend:{name:'Seiva',color:'#94efaf',time:1.7,damage:0,desc:'Consome uma fruta e recupera 38 de vida.',cost:{fruit:5,fiber:4}},
  gale:{name:'Rajada',color:'#9ab8ff',time:1.25,damage:48,desc:'Empurra e atordoa a criatura atingida.',cost:{fiber:3,glass:1}}
 };
 const runes=Object.keys(spells).slice(1);
 const beasts=[
  {name:'Lebre de espinhos',hp:56,speed:2.2,hit:7,spell:'gale',gift:'fiber'},
  {name:'Mariposa de âmbar',hp:49,speed:1.9,hit:8,spell:'mend',gift:'fruit'},
  {name:'Guardião de quartzo',hp:146,speed:1.21,hit:16,spell:'ice',gift:'iron'},
  {name:'Escorpião de cobre',hp:78,speed:1.8,hit:11,spell:'ember',gift:'copper'},
  {name:'Sapo de névoa',hp:86,speed:1.55,hit:9,spell:'storm',gift:'glass'},
  {name:'Fiapo',hp:48,speed:1.64,hit:8,spell:'ice',gift:'glass'}
 ];
 const forge={diamond:1,iron:3,glass:1};
 function ready(p){
  if(!Array.isArray(p.known))p.known=[];
  if(!Array.isArray(p.slots))p.slots=[];
  p.known=[...new Set(p.known.filter(k=>runes.includes(k)))];
  p.slots=[...new Set(p.slots.filter(k=>p.known.includes(k)))].slice(0,4);
  if(!p.slots.includes(p.spell))p.spell='energy';
  p.charge=0;p.latch=false;p.castCD=0;p.slow=0;
 }
 const melee=p=>p.tempered?56:36;
 const newMob=(type,x,y,z)=>({x,y,z,k:'mob',type,h:type===2?2.25:type===1?1.78:1.23,hp:beasts[type].hp,flash:0,clock:0,phase:Math.random()*6,timer:1.92});
 function play(W,world,s,players,by,solid,ground,mobs,say,hurt,target){
  let shots=[],bursts=[],spawn=9;
  function learn(p,k){
   p.known.push(k);
   if(p.slots.length<4)p.slots.push(k);
   say(p,'Feitiço aprendido • '+spells[k].name+'  ·  I para configurar','craft');
  }
  function action(p,op,k){
   if(op==='temper'){
    if(p.raid||target(p)?.k!=='smith'||p.tempered||!p.bag.sword||!W.enough(p,forge))return;
    W.pay(p,forge);p.tempered=true;p.tool='sword';p.xp+=45;
    return say(p,'Espada de diamante • 56 de dano','vein');
   }
   if(op==='selectSpell'){
    if(k==='energy'||p.slots.includes(k)){p.spell=k;p.charge=0;p.latch=false;say(p,'Feitiço ativo • '+spells[k].name,'tap')}
    return;
   }
   if(!runes.includes(k))return;
   if(op==='bind'&&p.known.includes(k)){
    if(p.slots.includes(k)){
     p.slots=p.slots.filter(q=>q!==k);
     if(p.spell===k){p.spell='energy';p.charge=0}
    }else if(p.slots.length<4)p.slots.push(k);
    else return say(p,'Retire um feitiço para liberar espaço.');
    return say(p,'Feitiços atualizados.');
   }
   if(p.raid||p.known.includes(k))return;
   if(op==='learn'&&target(p)?.k!=='sage')return;
   if(op==='inscribe'&&!by(p,'bench',Infinity))return say(p,'Construa uma bancada para gravar runas.');
   const cost=op==='learn'?{glass:3}:spells[k].cost;
   if(!W.enough(p,cost))return say(p,'Faltam materiais.');
   W.pay(p,cost);learn(p,k);
  }
  function hit(p,m,dmg){
   if(m.hp<=0)return;
   const b=beasts[m.type]||beasts[5];
   m.hp-=dmg;m.flash=.19;
   if(m.hp>0)return say(p,b.name+'  ·  −'+dmg.toLocaleString('pt-BR'),'hit');
   const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);
   W.give(p,b.gift,1);p.xp+=m.type===2?33:18;
   if(!p.raid&&!p.known.includes(b.spell)&&Math.random()<.27)return learn(p,b.spell);
   say(p,b.name+'  ·  +1 '+W.names[b.gift],'craft');
  }
  function burst(q,k,end=null){
   bursts.push({x:q.x,y:q.y,z:q.z,k,t:.38,end});
  }
  function cast(p,held,dt){
   p.castCD=max(0,(p.castCD||0)-dt);
   if(!held||p.tool!=='staff'||!p.bag.staff||p.swim){p.charge=0;p.latch=false;return}
   if(p.castCD>0||p.latch||p.cd>.001)return;
   const k=p.slots.includes(p.spell)?p.spell:'energy',spec=spells[k];
   if(!p.charge){
    if(k==='mend'&&!p.bag.fruit){p.latch=true;return say(p,'Seiva precisa de uma fruta.')}
    say(p,'','channel');
   }
   p.charge+=dt;
   if(p.charge+1e-8<spec.time)return;
   p.charge=0;p.castCD=1;p.cd=.25;p.latch=true;p.casts=(p.casts||0)+1;
   if(k==='mend'){
    if(!p.bag.fruit)return;
    p.bag.fruit--;p.hp=min(100,p.hp+38);burst({...p,y:p.y+1.24},k);
    return say(p,'Seiva • vida restaurada','cast');
   }
   const f=cos(p.pitch);
   shots.push({x:p.x,y:p.y+1.55,z:p.z,vx:sin(p.yaw)*f,vy:sin(p.pitch),vz:-cos(p.yaw)*f,k,guest:p!==s.p,life:34});
   say(p,'','cast');
  }
  function cover(q){
   if(q.y<=world.height(q.x,q.z)+.038)return true;
   const v=world.land.precinct(q.x,q.z);
   if(v&&[[6,-9],[-7,-7],[11,3],[-11,5]].some(([a,b])=>max(abs(q.x-v.x-a),abs(q.z-v.z-b))<2.9&&q.y<v.y+5.3))return true;
   let obstacle=false;
   world.near(q.x,q.z,1.4,o=>{
    if(s.cut[o.id]||q.y<o.y)return;
    const r=o.k==='tree'&&q.y<o.y+3?.315:
     ['rock','ore','copperRock','crystal'].includes(o.k)&&q.y<o.y+o.h?.63:0;
    if(r&&W.distance(o,q)<r)obstacle=true;
   });
   if(obstacle)return true;
   for(const b of Object.values(s.base)){
    const dx=abs(b.x-q.x),dz=abs(b.z-q.z),h=q.y-b.y;
    if(max(dx,dz)>1.69)continue;
    if(b.k==='floor'||b.k==='bridge'){if(h<.12&&h>-.32)return true;continue}
    if(h<0||h>b.h)continue;
    if(b.k==='roof'){if(h>2.7)return true;continue}
    if(['wall','door','window'].includes(b.k)){
     const a=b.rot%2?dz:dx,breadth=b.rot%2?dx:dz;
     if(a>1.54||breadth>.17||b.open&&a<.56||b.k==='window'&&a<.64&&h>1.12&&h<2.04)continue;
     return true;
    }
   }
   return false;
  }
  function impact(q,p,m){
   const k=q.k,dmg=spells[k].damage;
   burst(q,k);
   if(m){
    if(k==='ice')m.frost=3;
    if(k==='gale'){m.frost=.82;m.push=.27;m.dx=q.vx;m.dz=q.vz}
    hit(p,m,dmg);
   }
   if(k==='ember'||k==='storm'&&m){
    for(const a of [...mobs]){
     if(m===a||hypot(q.x-a.x,q.y-a.y-.9,q.z-a.z)>(k==='ember'?3.5:6))continue;
     const end={x:a.x,y:a.y+.88,z:a.z};
     if(k==='storm')burst(q,k,end);
     hit(p,a,k==='storm'?46:44);
     if(k==='storm')break;
    }
   }
  }
  function fly(dt){
   for(const a of bursts)a.t-=dt;
   bursts=bursts.filter(a=>a.t>0);
   for(const q of shots){
    const [owner,visitor]=players(),p=q.guest?visitor:owner;
    if(!p){q.life=0;continue}
    for(let rest=dt*24;rest>0&&q.life>0;rest-=.125){
     const step=min(.125,rest);
     q.life-=step;q.x+=step*q.vx;q.y+=step*q.vy;q.z+=step*q.vz;
     if(cover(q)){impact(q,p,null);q.life=0;break}
     const m=mobs.find(a=>hypot(q.x-a.x,q.z-a.z)<(a.type===2?.91:.68)&&q.y>a.y&&q.y<a.y+a.h+.34);
     if(m){impact(q,p,m);q.life=0;break}
     const r=q.guest?owner:visitor;
     if(visitor?.raid&&r&&W.distance(q,r)<.43&&q.y>=r.y&&q.y<r.y+1.94){
      hurt(r,spells[q.k].damage);if(q.k==='ice')r.slow=2;
      burst(q,q.k);q.life=0;
     }
    }
   }
   shots=shots.filter(q=>q.life>0);
  }
  function tick(dt,night){
   fly(dt);
   const party=players();
   if((spawn-=dt)<=0){
    spawn=night?10+Math.random()*8:16+Math.random()*14;
    if(mobs.length<(night?6:3)){
     const p=party[floor(Math.random()*party.length)];
     for(let j=0;j<6;j++){
      const angle=Math.random()*2*PI,L=15+Math.random()*7,x=p.x+L*sin(angle),z=p.z+L*cos(angle);
      if(!night&&hypot(p.x,p.z)<26||world.land.precinct(x,z,23)||world.wet(x,z)||by({x,z},'fire',6))continue;
      const type=night&&Math.random()<.27?5:world.biome(x,z);
      const m=newMob(type,x,ground(x,z),z);
      if(!solid(x,z,m)){mobs.push(m);break}
     }
    }
   }
   for(let j=mobs.length-1;j>=0;j--){
    const m=mobs[j],b=beasts[m.type]||beasts[5];
    const p=party.length===2&&W.distance(party[1],m)<W.distance(party[0],m)?party[1]:party[0];
    let d=W.distance(m,p)||.01;
    if(d>46||!night&&m.type===5){mobs.splice(j,1);continue}
    m.frost=max(0,(m.frost||0)-dt);m.flash-=dt;
    m.clock=(m.clock||0)+dt;m.timer=(m.timer||0)-dt;
    const safe=by(m,'fire',5)||world.land.precinct(m.x,m.z,18);
    const attack=m.timer<=0&&!safe&&d<10&&!m.frost;
    if(attack){m.timer=3.7;m.rush=.62}
    m.rush=max(0,(m.rush||0)-dt);
    let speed=safe?-2.25:m.rush&&m.type!==2?b.speed*2.57:b.speed;
    if(m.type===0||m.type===4)speed*=.2+1.72*max(0,sin(m.clock*5));
    const a=m.type===1?sin(m.clock*3)*.84:0;
    const dx=(p.x-m.x)/d,dz=(p.z-m.z)/d;
    if(m.push>0||!m.frost&&(d>.94||safe)){
     const x=m.x+(m.push>0?m.dx*14:speed*(dx*cos(a)-dz*sin(a)))*dt;
     const z=m.z+(m.push>0?m.dz*14:speed*(dz*cos(a)+dx*sin(a)))*dt;
     if(!solid(x,z,m)&&(!world.wet(x,z)||[1,4,5].includes(m.type))) {m.x=x;m.z=z}
    }
    m.push=max(0,(m.push||0)-dt);
    m.y=ground(m.x,m.z);
    if(!m.frost&&!safe&&!by(p,'fire',4)&&!world.land.precinct(p.x,p.z,17)&&d<(m.type===2?1.98:1.38)&&abs(p.y-m.y)<2.3&&p.immune<=0){
     hurt(p,b.hit);p.immune=1.62;if(m.type===4)p.slow=1.58;
    }
   }
  }
  return {action,cast,tick,hit,get shots(){return shots},get bursts(){return bursts}};
 }
 return {play,ready,spells,runes,forge,beasts,newMob,melee};
})();
if(typeof module!=='undefined')module.exports=Arcana;
