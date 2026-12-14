'use strict';
// As ações de magia e os impactos são resolvidos pelo anfitrião.
const Arcana=(()=>{
 const {sin,cos,PI,floor,max,min,abs,hypot,round}=Math;
 const spells={
  energy:{name:'Pulso',color:'#e5bbff',time:1.8,damage:86.4,cd:1,desc:'Energia pura. Sempre disponível, sem ocupar espaço.'},
  ice:{name:'Geada',color:'#82eaff',time:2,damage:59,cd:4,desc:'Uma lança atravessa a fileira. Congela por 3 s, causa mais 5 de dano por segundo e deixa os alvos lentos por 2 s.',cost:{glass:2,stone:3}},
  ember:{name:'Bola de fogo',color:'#ff9059',time:1.65,damage:72,cd:3,desc:'Explode ao tocar o alvo ou o chão. A onda de fogo causa 52 de dano aos demais alvos em um raio de 2,8 m.',cost:{copper:2,wood:3}},
  storm:{name:'Tempestade',color:'#ffe387',time:5,damage:132,cd:30,radius:5,desc:'Uma chuva de raios cai no círculo de 5 m de raio. Mire no solo ou em uma criatura.',cost:{iron:3,copper:1,bronze:1}},
  mend:{name:'Seiva',color:'#94efaf',time:1.7,damage:0,cd:9,radius:3.6,desc:'Raízes envolvem as criaturas em um raio de 3,6 m. Prendem por 6 s e interrompem o ataque.',cost:{fruit:5,fiber:4}},
  gale:{name:'Rajada',color:'#9ab8ff',time:1.25,damage:48,cd:4,desc:'Um leque de vento empurra e atordoa os inimigos à frente, até 8 m.',cost:{fiber:3,glass:1}},
  bloom:{name:'Aurora',color:'#ffd0ab',time:1.7,damage:0,cd:12,desc:'Consome uma fruta e restaura 38 de vida. Um aliado a até 5 m recupera 19.',cost:{fruit:4,fiber:2,glass:1}},
  dart:{name:'Centelha',color:'#82ffe1',time:0,damage:19,cd:.5,desc:'Mantenha o clique pressionado para lançar dois dardos de luz por segundo.',cost:{glass:1,copper:1,fiber:2}},
  well:{name:'Vórtice',color:'#ca9bff',time:2.3,damage:32,cd:14,radius:4.6,desc:'Atrai as criaturas para o centro por 2 s. Combine com a bola de fogo.',cost:{iron:2,glass:3,pearl:1}}
 };
 const runes=Object.keys(spells).slice(1);
 const beasts=[
  {name:'Lebre de espinhos',hp:56,speed:2.2,hit:7,spell:'gale',gift:'fiber'},
  {name:'Mariposa de âmbar',hp:49,speed:1.9,hit:8,spell:'mend',gift:'fruit'},
  {name:'Guardião de quartzo',hp:146,speed:1.21,hit:16,spell:'ice',gift:'iron'},
  {name:'Escorpião de cobre',hp:78,speed:1.8,hit:11,spell:'ember',gift:'copper'},
  {name:'Sapo de névoa',hp:86,speed:1.55,hit:9,spell:'storm',gift:'glass'},
  {name:'Fiapo',hp:48,speed:1.64,hit:8,spell:'dart',gift:'glass'},
  {name:'Espadachim do poente',hp:122,speed:3.14,hit:17,spell:'gale',gift:'iron',range:2.54,wind:.59,delay:1.88},
  {name:'Morcego-rei',hp:168,speed:3.5,hit:14,spell:'bloom',gift:'glass',range:6.6,wind:.58,delay:3.85},
  {name:'Golem de basalto',hp:236,speed:1.16,hit:24,spell:'well',gift:'iron',range:3.4,wind:1.1,delay:3.5},
  {name:'Bruxa do brejo',hp:102,speed:2.15,hit:13,spell:'storm',gift:'glass',range:14,wind:.94,delay:3.25},
  {name:'Chacal das dunas',hp:69,speed:5.3,hit:9,spell:'ember',gift:'copper',range:1.82,wind:.23,delay:1.4},
  {name:'Caranguejo da maré',hp:96,speed:2.18,hit:12,gift:'pearl',spell:'gale',range:1.95,wind:.41,delay:2.1},
  {name:'Umbra, a Raiz Errante',hp:720,speed:4,hit:25,gift:'seal',spell:'mend'},
  {name:'Neval, Presa de Inverno',hp:885,speed:4,hit:28,gift:'frostHeart',spell:'ice'},
  {name:'Vigia de Ônix',hp:1040,speed:1,hit:31,gift:'core',spell:'well'},
  {name:'Raia de âmbar',hp:84,speed:3.52,hit:12,gift:'coral',spell:'storm',wind:.81,range:3.23,delay:3.5}
 ];
 function species(b,rock,night,u){
  if(rock&&u<.52)return 8;
  if(u>.97)return [3,0,6,9,1][b];
  if(night&&u<.12)return 5;
  if(night&&u<.44&&(b===1||b===2||b===4))return 7;
  return u<.54?b:[6,7,2,10,9][b];
 }
 const forge={diamond:1,iron:3,glass:1};
 function ready(p){
  if(!Array.isArray(p.known))p.known=[];
  if(!Array.isArray(p.slots))p.slots=[];
  p.known=[...new Set(p.known.filter(k=>runes.includes(k)))];
  p.slots=[...new Set(p.slots.filter(k=>p.known.includes(k)))].slice(0,4);
  if(!p.slots.includes(p.spell))p.spell='energy';
  p.pinned=0;p.punch=0;p.hook=null;p.gliding=false;
  p.charge=0;p.pull=0;p.latch=false;p.castCD=0;p.slow=0;p.gripped=false;p.toss=0;
  p.cool=Object.fromEntries(Object.keys(spells).map(k=>[k,max(0,min(spells[k].cd,Number(p.cool?.[k])||0))]));
 }
 const melee=p=>p.swordStyle==='saber'?43:p.swordStyle==='winterBlade'?72:p.tempered?56:36;
 const tier=k=>['dart','ice','ember'].includes(k)?1:['mend','gale','bloom'].includes(k)?2:3;
 const newMob=(type,x,y,z)=>({x,y,z,k:'mob',type,h:[1.23,1.78,2.25,1.23,1.23,1.23,2.35,1.19,3.27,2.35,1.38,1.16,3.35,3.35,4.06,1.12][type],hp:beasts[type].hp,flash:0,clock:0,phase:Math.random()*6,timer:1.92});
 function play(W,world,s,players,by,solid,ground,mobs,say,hurt,target,fauna){
  let shots=[],bursts=[],spawn=9;
  function learn(p,k){
   p.known.push(k);
   if(p.slots.length<4)p.slots.push(k);
   say(p,'Feitiço aprendido • '+spells[k].name+'  ·  I para configurar','craft');
  }
  function action(p,op,k){
   if(op==='temper'){
    if(p.raid||target(p)?.k!=='smith'||p.tempered||!p.bag.sword||!W.enough(p,forge))return;
    W.pay(p,forge);p.tempered=true;p.swordStyle='';p.tool='sword';p.xp+=45;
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
   if(op==='inscribe'&&tier(k)>1&&!by(p,'altar',4.5))return say(p,'Aproxime-se da mesa de feitiços.');
   if(op==='inscribe'&&!by(p,'altar',4.5)&&!by(p,'bench',Infinity))return say(p,'Construa uma bancada para gravar runas.');
   const cost=op==='learn'?{glass:3}:spells[k].cost;
   if(!W.enough(p,cost))return say(p,'Faltam materiais.');
   W.pay(p,cost);learn(p,k);
  }
  function hit(p,m,dmg){
   if(m.hp<=0)return;
   const b=beasts[m.type]||beasts[5];
   if(m.carry!=null)drop(m);
   if(m.pin!=null)release(m);
   m.hp-=dmg;m.flash=.19;
   if(m.hp>0)return say(p,b.name+'  ·  −'+dmg.toLocaleString('pt-BR'),'hit');
   const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);
   if(m.den){
    s.victories[m.region]=s.day;
    for(const v of players())if(!v.raid&&W.distance(m,v)<38){
     W.give(v,b.gift,1);v.xp+=180;
     say(v,b.name+' vencido · '+W.names[b.gift]+' · +180 XP','return');
    }
    return;
   }
   W.give(p,b.gift,1);p.xp+=m.type===2?33:18;
   if(!p.raid&&!p.known.includes(b.spell)&&Math.random()<.27)return learn(p,b.spell);
   say(p,b.name+'  ·  +1 '+W.names[b.gift],'craft');
  }
  function burst(q,k,len=.48,r=1){
   bursts.push({x:q.x,y:q.y,z:q.z,k,t:len,len,r,yaw:q.yaw||0});
  }
  function aimArea(p,enemies=mobs){
   const f=cos(p.pitch),x=sin(p.yaw)*f,z=-cos(p.yaw)*f,y=sin(p.pitch);
   let q;
   for(let d=.5;d<26;d+=.25){
    q={x:p.x+x*d,y:p.y+1.55+y*d,z:p.z+z*d};
    const a=enemies.find(m=>W.distance(m,q)<.82&&q.y>=m.y&&q.y<=m.y+m.h+.23);
    if(a&&!cover(q))return {x:a.x,y:ground(a.x,a.z)+.06,z:a.z};
    if(cover(q)){q.x-=x*.28;q.z-=z*.28;break}
   }
   return {x:q.x,y:ground(q.x,q.z)+.06,z:q.z};
  }
  function clearPath(a,b){
   const d=hypot(b.x-a.x,b.y-a.y,b.z-a.z);
   for(let t=.21/d;t<1-.1/d;t+=.22/d)
    if(cover({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}))return false;
   return true;
  }
  function zone(p,k,q){
   const spec=spells[k],r=spec.radius;
   burst(q,k,k==='storm'?.94:k==='well'?2:1.14,r);
   const near=m=>W.distance(m,q)<=r&&abs(m.y-q.y)<5&&clearPath({...q,y:q.y+.52},{...m,y:m.y+m.h*.5});
   for(const m of [...mobs])if(near(m)){
    if(k==='mend'){m.root=6;m.wind=0;m.rush=0;drop(m)}
    if(k==='well'){m.pull=2;m.cx=q.x;m.cz=q.z}
    if(spec.damage)hit(p,m,spec.damage);
   }
   const other=p===s.p?players()[1]:s.p;
   if(players()[1]?.raid&&other&&near({...other,h:1.8})){
    if(k==='mend')other.slow=3;
    else hurt(other,spec.damage);
   }
  }
  function shoot(p){
   if(p.tool!=='bow'||!p.bag.bow||!p.bag.arrow||!p.pull||p.swim||p.cd>0||p.gripped)return;
   const f=cos(p.pitch),u=p.pull,quick=p.bowStyle==='reedBow',deep=p.bowStyle==='tideBow';
   shots.push({x:p.x,y:p.y+1.55,z:p.z,vx:sin(p.yaw)*f,vy:sin(p.pitch),vz:-cos(p.yaw)*f,
    k:'arrow',guest:p!==s.p,life:deep?60:42,speed:deep?23+u*23:16+u*18,damage:round(quick?14+27*u:deep?25+59*u:18+36*u)});
   p.released=u;p.pull=0;p.bag.arrow--;p.cd=quick?.23:deep?.59:.39;p.releases=(p.releases||0)+1;
   say(p,'','loose');
  }
  function cast(p,held,dt){
   if(p.pinned)held=false;
   p.castCD=max(0,(p.castCD||0)-dt);
   for(const key in p.cool)p.cool[key]=max(0,p.cool[key]-dt);
   if(p.tool==='bow'&&held&&p.bag.bow&&p.bag.arrow>0&&!p.swim&&!p.gripped&&p.cd<=0){
    if(!p.pull)say(p,'','draw');
    p.pull=min(1,(p.pull||0)+dt/(p.bowStyle==='reedBow'?.48:p.bowStyle==='tideBow'?1.12:.8));
   }else p.pull=0;
   if(!held||p.tool!=='staff'||!p.bag.staff||p.swim){p.charge=0;p.latch=false;return}
   const k=p.slots.includes(p.spell)?p.spell:'energy',spec=spells[k];
   if(p.castCD>1e-6||p.cool[k]>1e-6||p.latch||p.cd>.001)return;
   if(k==='dart'){
    const f=cos(p.pitch);
    shots.push({x:p.x,y:p.y+1.55,z:p.z,vx:sin(p.yaw)*f,vy:sin(p.pitch),vz:-cos(p.yaw)*f,k,guest:p!==s.p,life:26});
    p.castCD=spec.cd;p.cool[k]=spec.cd;p.cd=.12;p.casts=(p.casts||0)+1;
    say(p,'','cast-dart');return;
   }
   if(!p.charge){
    if(k==='bloom'&&!p.bag.fruit){p.latch=true;return say(p,'Aurora precisa de uma fruta.')}
    say(p,'','charge-'+k);
   }
   p.charge+=dt;
   if(p.charge+1e-8<spec.time)return;
   p.charge=0;p.castCD=1;p.cool[k]=spec.cd;p.cd=.25;p.latch=true;p.casts=(p.casts||0)+1;
   say(p,'','cast-'+k);
   if(k==='bloom'){
    if(!p.bag.fruit)return;
    p.bag.fruit--;
    for(const a of players())if(a===p||!p.raid&&!a.raid&&W.distance(a,p)<=5){
     a.hp=min(100,a.hp+(a===p?38:19));burst(a,k,1.22);
    }
    return;
   }
   if(spec.radius)return zone(p,k,aimArea(p));
   if(k==='gale'){
    burst({...p,y:p.y+1},k,.55,8);
    for(const m of [...mobs,...(players()[1]?.raid?players().filter(a=>a!==p):[])]){
     const d=W.distance(p,m)||.01,dx=(m.x-p.x)/d,dz=(m.z-p.z)/d;
     if(d>8||dx*sin(p.yaw)-dz*cos(p.yaw)<.73||!clearPath({...p,y:p.y+1.5},{...m,y:m.y+.68}))continue;
     if(m.k!=='mob'){hurt(m,spec.damage);continue}
     drop(m);m.stun=.85;m.push=.27;m.dx=dx;m.dz=dz;hit(p,m,spec.damage);
    }
    return;
   }
   const f=cos(p.pitch);
   shots.push({x:p.x,y:p.y+1.55,z:p.z,vx:sin(p.yaw)*f,vy:sin(p.pitch),vz:-cos(p.yaw)*f,k,guest:p!==s.p,life:k==='ice'?22:34});
  }
  function cover(q){
   const cave=world.regions.cavern(q.x,q.z);
   if(cave?.wall||cave?.ceiling<q.y||world.inside(q.x,q.y-.038,q.z))return true;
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
    if(W.roofs.includes(b.k)){if(h>2.7)return true;continue}
    if(W.panels.includes(b.k)){
     const a=b.rot%2?dz:dx,breadth=b.rot%2?dx:dz;
     if(a>1.54||breadth>.17||a<W.opening(b)&&h<2.34||b.k==='window'&&a<.64&&h>1.12&&h<2.04)continue;
     return true;
    }
   }
   return false;
  }
  const tagged=new WeakMap(),cold=new WeakMap();
  function impact(q,p,m){
   if(q.k==='arrow'){
    if(m)hit(p,m,q.damage);
    else say(p,'','thud');
    burst(q,'arrow',.25,.36);return;
   }
   const k=q.k,dmg=spells[k].damage;
   burst(q,k,k==='ember'?.68:.36,k==='ember'?2.8:1);
   if(m){
    if(k==='ice'){
     m.frost=3;m.chill=5;m.wind=0;m.rush=0;drop(m);
     cold.set(m,{p,left:3,time:0});
    }
    hit(p,m,dmg);
   }
   if(k==='ember'){
    const victim=players()[1]?.raid?players().filter(a=>a!==p):[];
    for(const a of [...mobs,...victim]){
     const Y=a.y+min(.98,(a.h||1.8)*.55);
     if(m===a||hypot(q.x-a.x,q.y-Y,q.z-a.z)>2.8||!clearPath(q,{...a,y:Y}))continue;
     if(a.k==='mob')hit(p,a,52);else hurt(a,52);
    }
   }
  }
  function fly(dt){
   for(const a of bursts)a.t-=dt;
   bursts=bursts.filter(a=>a.t>0);
   for(const q of shots){
    const [owner,visitor]=players(),p=q.guest?visitor:owner;
    if(!p){q.life=0;continue}
    const seen=tagged.get(q)||new Set();tagged.set(q,seen);
    for(let rest=dt*(q.speed||(q.enemy?9:q.k==='ember'?18:q.k==='dart'?31:24));rest>0&&q.life>0;rest-=.12){
     const step=min(.12,rest);
     if(q.k==='arrow')q.vy-=10*step/(q.speed*q.speed);
     q.life-=step;q.x+=step*q.vx;q.y+=step*q.vy;q.z+=step*q.vz;
     if(cover(q)||q.life<=0){
      q.x-=step*q.vx;q.y-=step*q.vy;q.z-=step*q.vz;
      if(q.enemy)burst(q,q.k==='boulder'?'quake':q.k==='shard'?'ice':'hex');else impact(q,p,null);
      q.life=0;break;
     }
     if(q.enemy){
      for(const a of players())if(W.distance(q,a)<.53&&q.y>=a.y&&q.y<=a.y+1.88){
       if(!by(a,'fire',4)&&!world.land.precinct(a.x,a.z,17))hurt(a,13);
       if(q.k==='shard')a.slow=2.55;
      burst(q,q.k==='boulder'?'quake':q.k==='shard'?'ice':'hex');q.life=0;break;
      }
      continue;
     }
     if(q.k==='arrow'){
      const animal=fauna.animals.find(m=>W.distance(q,m)<(m.h>1?.7:.42)&&q.y>=m.y&&q.y<m.y+m.h+.15);
      if(animal){fauna.hit(animal,p,q.damage,say);burst(q,'arrow',.25,.36);q.life=0;break}
     }
     const ice=q.k==='ice';
     for(const m of [...mobs]){
      if(seen.has(m)||q.y<m.y-.09||q.y>m.y+m.h+.34)continue;
      const d=W.distance(q,m);
      if(d<(m.den?1.54:ice?.83:m.type===2||m.type===8?.93:.68)){
       seen.add(m);impact(q,p,m);
       if(!ice){q.life=0;break}
      }else if(ice&&d<1.15)m.chill=max(m.chill||0,2);
     }
     const r=q.guest?owner:visitor;
     if(q.life>0&&visitor?.raid&&r&&!seen.has(r)&&W.distance(q,r)<.5&&q.y>=r.y&&q.y<r.y+1.94){
      seen.add(r);hurt(r,q.damage??spells[q.k].damage);if(ice)r.slow=3;
      if(q.k==='ember')impact(q,p,null);else burst(q,q.k);
      if(!ice)q.life=0;
     }
    }
   }
   shots=shots.filter(q=>q.life>0);
  }
  function drop(m,toss=false){
   if(m.carry==null)return;
   const p=players()[m.carry];delete m.carry;m.lift=0;m.timer=4;
   if(!p)return;
   p.gripped=false;p.vy=toss?2.8:0;
   if(toss){p.toss=.42;p.tx=m.dx;p.tz=m.dz;say(p,'O morcego soltou você!','gust')}
  }
  function protectedAt(a){
   return by(a,'fire',4.8)||world.land.precinct(a.x,a.z,17);
  }
  function spawnPack(dt,night,party){
   if((spawn-=dt)>0)return;
   spawn=night?8+Math.random()*7:13+Math.random()*10;
   if(mobs.length>=(night?7:4))return;
   const p=party[floor(Math.random()*party.length)];
   if(!night&&hypot(p.x,p.z)<26)return;
   for(let j=0;j<9;j++){
    const angle=Math.random()*2*PI,L=15+Math.random()*9,x=p.x+L*sin(angle),z=p.z+L*cos(angle);
    const region=world.regions.zone(x,z);
    if(region?.k||world.land.precinct(x,z,23)||world.wet(x,z)||by({x,z},'fire',6))continue;
    const nearby=mobs.filter(a=>hypot(a.x-x,a.z-z)<18);
    if(nearby.some(a=>hypot(a.x-x,a.z-z)<4)||nearby.length>=3)continue;
    const b=world.biome(x,z),rock=world.rocky(x,z);
    let type=region?11:species(b,rock,night,Math.random());
    const kinds=[...new Set(nearby.map(a=>a.type))];
    if(kinds.length>=2&&!kinds.includes(type))continue;
    if(kinds.includes(7)&&type===7||kinds.includes(8)&&type===8)continue;
    const m=newMob(type,x,ground(x,z)+(type===7?2:0),z);
    if(!solid(x,z,m)){mobs.push(m);break}
   }
  }
  function attack(m,p,d,dx,dz){
   const b=beasts[m.type];
   m.recover=.46;m.timer=b.delay||2.7;
   if(m.type===15){
    burst(m,'storm',.57,3.2);say(p,'','call-15');
    for(const v of players())if(v.swim&&W.distance(v,m)<3.2){hurt(v,b.hit);v.slow=1.35}
    return;
   }
   if(m.type===8&&m.throwing){
    m.throwing=false;rock(m,p);say(p,'','quake');return;
   }
   if(m.type===9){
    const y=m.y+1.77,dy=p.y+1.08-y,len=hypot(d,dy);
    shots.push({x:m.x,y,z:m.z,vx:dx*d/len,vy:dy/len,vz:dz*d/len,k:'hex',life:21,enemy:true});
    return say(p,'','hex');
   }
   if(m.type===7){m.dx=dx;m.dz=dz;m.rush=.49;m.dove=true;return}
   if(m.type===8){burst(m,'quake',.65,3.4);say(p,'','quake')}
   if(d>(b.range||1.45)||abs(p.y-m.y)>2.5||p.immune>0||!clearPath({...m,y:m.y+1},{...p,y:p.y+1}))return;
   if(m.type===10&&!p.swim&&!p.gripped&&!p.pinned&&p.y-m.y<.48&&d<1.65&&Math.random()<.47){
    p.pinned=6;p.hook=null;p.pull=0;p.charge=0;
    m.pin=players().indexOf(p);m.biting=0;m.tap=0;m.biteTime=.4;
    p.yaw=Math.atan2(m.x-p.x,p.z-m.z);p.pitch=.14;
    return say(p,'Chacal! Clique 6 vezes para escapar.','call-10');
   }
   hurt(p,b.hit);p.immune=max(p.immune,1.25);
   if(m.type===4||m.type===8)p.slow=1.58;
  }
  function release(m,counter=false){
   const victim=players()[m.pin];delete m.pin;m.timer=3.7;m.wind=0;
   if(!victim)return;
   victim.pinned=0;victim.immune=max(victim.immune,1.35);
   if(counter){
    victim.punch=.59;m.stun=1.8;m.push=.21;
    m.dx=sin(victim.yaw);m.dz=-cos(victim.yaw);
    hit(victim,m,21);say(victim,'Você escapou!','counter');
   }else say(victim,'Mordida interrompida','gust');
  }
  function escape(p){
   const m=mobs.find(q=>q.pin!=null&&players()[q.pin]===p);
   if(!m){p.pinned=0;return}
   if(m.tap>0)return;
   m.tap=.083;if(--p.pinned<=0)release(m,true);else say(p,'','hit');
  }
  function rock(m,p,k='boulder',offset=0){
   const from=m.y+(k==='boulder'?2.33:1.65),dy=p.y+.92-from;
   const theta=Math.atan2(p.x-m.x,p.z-m.z)+offset,d=W.distance(m,p),L=hypot(d,dy)||1;
   shots.push({x:m.x,y:from,z:m.z,vx:sin(theta)*d/L,vy:dy/L,vz:cos(theta)*d/L,k,life:28,speed:k==='boulder'?12:15,enemy:true});
  }
  function guardians(party){
   for(const p of party){
    const q=world.regions.zone(p.x,p.z);if(!q)continue;
    const d=W.distance(q,p);
    if(q.k===0){
     if(p.swim&&!mobs.some(m=>m.type===15)&&!(s.rayWait>0)){
     for(let n=0;n<8;n++){
      const x=p.x+11*sin(n*.785),z=p.z+11*cos(n*.785);
      if(world.wet(x,z)&&world.regions.zone(x,z)?.k===0){
       s.rayWait=34;mobs.push(newMob(15,x,-.34,z));break;
      }
     }
    }
    if(d<18&&!mobs.some(m=>m.type===11)&&!(s.crabWait>0)){
      s.crabWait=20;mobs.push(newMob(11,q.x+2,ground(q.x+2,q.z),q.z));
     }
     continue;
    }
    const inside=q.k===3?d<12.35:d<21;
    if(!inside||s.victories[q.kind]===s.day||mobs.some(m=>m.den===q.id))continue;
    const m=newMob(11+q.k,q.x,q.y,q.z-4);
    Object.assign(m,{den:q.id,region:q.kind,ox:q.x,oz:q.z,base:q.y,mode:'watch',left:1.37,beat:0});
    mobs.push(m);say(p,beasts[m.type].name+' despertou','call-'+m.type);
   }
  }
  function duel(m,p,dt,frozen){
   const stone=m.type===14,ice=m.type===13,b=beasts[m.type],range=stone?10.4:13;
   const d=W.distance(p,m)||.01,dx=(p.x-m.x)/d,dz=(p.z-m.z)/d;
   const face=()=>{
    const a=Math.atan2(-dx,dz),delta=a-(m.yaw??a);
    m.yaw=(m.yaw??a)+Math.atan2(sin(delta),cos(delta))*min(1,dt*12);
   };
   if(frozen)return;
   if(hypot(p.x-m.ox,p.z-m.oz)>(stone?12.6:24)){
    m.mode='watch';m.left=1;m.x+=(m.ox-m.x)*dt*1.4;m.z+=(m.oz-m.z)*dt*1.4;m.y=m.base;
    m.hp=min(b.hp,m.hp+dt*34);m.jump=0;return;
   }
   const next=(mode,t)=>{m.mode=mode;m.total=m.left=t;m.u=0};
   m.left=max(0,m.left-dt);m.u=1-m.left/(m.total||1.37);m.jump=0;
   const fury=m.hp<b.hp*.42;
   function mark(x,z){
    const R=hypot(x-m.ox,z-m.oz),f=min(1,range/(R||1));
    m.tx=m.ox+(x-m.ox)*f;m.tz=m.oz+(z-m.oz)*f;m.ax=m.x;m.az=m.z;
   }
   if(m.mode==='watch'){
    face();
    if(m.left)return;
    m.beat++;
    const side=m.beat%2?1:-1;
    if(stone){
     mark(p.x,p.z);next(d>4.7?'throw':'slam',1.16);
    }else if(m.beat%3===0){next(ice?'blizzard':'howl',1.35);say(p,'','call-'+m.type)}
    else{
     mark(m.x-dz*side*4.8-dx*1.7,m.z+dx*side*4.8-dz*1.7);
     next('evade',fury?.39:.54);
    }
   }else if(m.mode==='evade'||m.mode==='leap'){
    const leap=m.mode==='leap',f=m.u*m.u*(3-2*m.u);
    if(!leap)face();
    m.x=m.ax+(m.tx-m.ax)*f;m.z=m.az+(m.tz-m.az)*f;
    m.jump=sin(PI*m.u)*(leap?2.42:.86);m.y=m.base+m.jump;
    m.stride=(m.stride||0)+dt*11;
    if(!m.left){
     if(!leap){mark(p.x,p.z);next('crouch',fury?.42:.69)}
     else{
      burst(m,ice?'ice':'quake',.54,2.8);
      for(const v of players())if(W.distance(m,v)<2.8&&abs(v.y-m.y)<2.5){
       hurt(v,b.hit);if(ice)v.slow=1.9;
      }
      next('watch',fury?.75:1.21);
     }
    }
   }else if(m.mode==='crouch'){
    face();if(!m.left)next('leap',.72);
   }else{
    face();if(m.left)return;
    if(m.mode==='blizzard'){
     for(let i=-3;i<=3;i++)rock(m,p,'shard',i*.185);
     burst(m,'ice',.75,4);
    }else if(m.mode==='howl'){
     burst(m,'mend',.92,6);
     for(const v of players())if(W.distance(m,v)<6){v.slow=2.7;hurt(v,14)}
    }else if(m.mode==='throw'){
     for(let i=-1;i<=1;i++)rock(m,p,'boulder',i*.21);
    }else{
     burst(m,'quake',.67,5.3);
     for(const v of players())if(W.distance(v,m)<5.3&&v.y-m.y<.87)hurt(v,32);
    }
    next('watch',fury?.8:1.53);
   }
  }
  function tick(dt,night){
   fly(dt);
   const party=players();
   s.rayWait=max(0,(s.rayWait||0)-dt);s.crabWait=max(0,(s.crabWait||0)-dt);guardians(party);
   spawnPack(dt,night,party);
   for(const m of [...mobs]){
    const b=beasts[m.type]||beasts[5],bat=m.type===7,mage=m.type===9;
    const p=party.length===2&&W.distance(party[1],m)<W.distance(party[0],m)?party[1]:party[0];
    const d=W.distance(m,p)||.01;
    if(d>46||!night&&m.type===5){drop(m);mobs.splice(mobs.indexOf(m),1);continue}
    const frost=cold.get(m);
    if(frost){
     frost.time+=dt;
     if(frost.time>=1-1e-6){
      frost.time-=1;if(!--frost.left)cold.delete(m);
      hit(party.includes(frost.p)?frost.p:p,m,5);if(m.hp<=0)continue;
     }
    }
    for(const key of ['root','chill','frost','stun','recover','rush','pull','push','flash','timer'])m[key]=max(0,(m[key]||0)-dt);
    const frozen=m.frost||m.root||m.stun;
    if(!frozen)m.clock+=dt;
    const safe=protectedAt(m)||protectedAt(p);
    if(m.den){duel(m,p,dt*(m.chill?.5:1),frozen);continue}
    if(m.pin!=null){
     const v=party[m.pin];m.biting+=dt;m.tap-=dt;m.biteTime-=dt;
     if(!v?.pinned||frozen||m.biting>5.5||v.failed||safe||W.distance(m,v)>2.2){release(m);continue}
     m.yaw=v.yaw;m.x=v.x+sin(v.yaw)*1.11;m.z=v.z-cos(v.yaw)*1.11;
     if(m.biteTime<=0){hurt(v,6);m.biteTime=.81}
     continue;
    }
    if(m.carry!=null){
     const v=party[m.carry];
     if(!v||v.failed||!v.gripped||safe||frozen||v.immune>3){drop(m);continue}
     m.lift+=dt;
     const h=v.y+dt*7.1;
     if(cover({x:v.x,z:v.z,y:h+2.1})||m.lift>1.05){drop(m,true);continue}
     v.y=h;v.vy=0;m.y=h+1.73;m.x=v.x;m.z=v.z;continue;
    }
    const dx=(p.x-m.x)/d,dz=(p.z-m.z)/d;
    const aim=Math.atan2(-dx,dz);
    if(!frozen){
     const turn=aim-(m.yaw??aim);
     m.yaw=(m.yaw??aim)+Math.atan2(sin(turn),cos(turn))*min(1,dt*(m.type===8?5:12));
    }
    if(frozen){m.throwing=false;m.wind=0;m.rush=0;m.dove=false}
    else if(m.wind>0){
     m.wind=max(0,m.wind-dt);
     if(!m.wind&&!safe)attack(m,p,d,dx,dz);
    }else if(!safe&&!m.timer&&m.type===8&&d>=4.25&&d<=19&&clearPath({...m,y:m.y+2.3},{...p,y:p.y+1})){
     m.throwing=true;m.wind=b.wind;
    }else if(!safe&&!m.timer&&d<(b.range||1.45)-(bat?0:.12)){
     m.wind=b.wind||.27;
     if(bat)say(p,'','bat');
    }
    let speed=safe?-2.25:m.wind||m.recover?0:b.speed;
    if(mage&&!safe&&!m.wind&&!m.recover)speed=d<5?-1.8:d<10?0:speed;
    if(m.type===0||m.type===4)speed*=.28+1.75*max(0,sin(m.clock*5));
    if(m.chill)speed*=.34;
    if(!safe&&d<(bat?2.9:mage?0:b.range?b.range*.66:1)&&speed>0)speed=0;
    let a=m.type===1?sin(m.clock*3)*.84:bat?.31*sin(m.clock*2):0;
    let vx=speed*(dx*cos(a)-dz*sin(a)),vz=speed*(dz*cos(a)+dx*sin(a));
    if(bat&&m.rush){vx=m.dx*14;vz=m.dz*14}
    if(frozen)vx=vz=0;
    if(m.pull&&!m.root){vx=(m.cx-m.x)*2.2;vz=(m.cz-m.z)*2.2}
    if(m.push&&!m.root){vx=m.dx*14;vz=m.dz*14}
    const x=m.x+vx*dt,z=m.z+vz*dt;
    const moved=(vx||vz)&&!solid(x,z,m)&&(m.type===15?world.wet(x,z)&&world.regions.zone(x,z)?.k===0:!world.wet(x,z)||[1,4,5,7].includes(m.type));
    if(moved){
     m.stride=(m.stride||0)+hypot(x-m.x,z-m.z)*(m.type===8?3.5:m.type===10?2.74:3.94);
     m.x=x;m.z=z;
    }
    if(!frozen)m.walk=(m.walk||0)+((moved?1:0)-(m.walk||0))*min(1,dt*10);
    if(bat&&!frozen)m.wing=(m.wing||0)+dt*(m.carry!=null?16:10);
    const groundY=ground(m.x,m.z);
    if(m.type===15)m.y=-.32+.082*sin(m.clock*3);else if(!bat)m.y=groundY;
    else{
     const altitude=m.root?.06:m.rush?.66:1.91+.34*sin(m.clock*3);
     if(!m.frost)m.y+=min(1,dt*(m.rush?12:5))*(groundY+altitude-m.y);
     if(!m.rush)m.dove=false;
     if(m.dove&&W.distance(m,p)<1.48&&!safe&&abs(m.y-p.y)<2.08&&p.immune<=0&&!p.gripped&&clearPath({...m,y:m.y+.35},{...p,y:p.y+1.2})){
      m.dove=false;m.rush=0;
      const grab=Math.random()<.32&&!p.swim&&!p.toss;
      hurt(p,b.hit);p.immune=max(p.immune,1.4);
      if(grab&&!p.pinned&&!p.failed&&p.immune<3){
       m.carry=party.indexOf(p);m.lift=0;p.gripped=true;
       say(p,'Agarrado! Acerte o morcego para escapar.','bat');
      }
     }
    }
   }
  }
  return {action,escape,cast,shoot,tick,hit,aimArea,get shots(){return shots},get bursts(){return bursts}};
 }
 return {play,tier,ready,spells,runes,forge,beasts,species,newMob,melee};
})();
if(typeof module!=='undefined')module.exports=Arcana;
