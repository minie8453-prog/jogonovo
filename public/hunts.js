'use strict';
// A simulação do anfitrião decide o contato de cada golpe, inclusive em cooperação.
const Hunts=(()=>{
 const {sin,cos,atan2,PI,hypot,abs,max,min}=Math;
 const smooth=t=>t*t*(3-2*t);
 const trials=[
  ['runes','Três escolas','Acerte criaturas com três magias diferentes.',3,65,'glass',3],
  ['flight','Tiro impossível','Acerte um lobo no ar com uma flecha.',1,95,'arrow',24],
  ['echo','Eco da gruta','Salte por cima de duas ondas do Vigia.',2,115,'steel',2],
  ['seasons','Duas estações','Derrote Umbra e Neval no mesmo dia do jogo.',2,170,'frostHeart',1],
  ['coast','Sentinelas da maré','Vença o caranguejo e a raia do arquipélago.',2,75,'pearl',2]
 ];
 function progress(p,day){
  const a=p.trials||{};
  return {runes:a.runes?.length||0,flight:+!!a.flight,echo:a.echo||0,
   seasons:a.seasons===2?2:a.day===day?1:0,coast:a.coast?.length||0};
 }
 function reward(W,p,row){
  p.xp+=row[4];W.give(p,row[5],row[6]);
 }
 // Ao voltar do cooperativo, considere só os feitos novos. Uma estação isolada
 // pertence ao calendário daquele mundo e não conta no mundo de origem.
 function bringHome(W,p,day,log,spells){
  if(!log||typeof log!=='object')return;
  const old=progress(p,day),a=p.trials??={};
  for(const k of ['coast','runes']){
   if(!Array.isArray(log[k]))continue;
   const valid=k==='coast'?[11,15]:Object.keys(spells);
   a[k]=Array.from(new Set([...(a[k]||[]),...log[k].filter(x=>valid.includes(x))])).slice(0,k==='coast'?2:3);
  }
  if(log.flight===1)a.flight=1;
  if(log.echo===1||log.echo===2)a.echo=min(2,(a.echo||0)+log.echo);
  if(log.seasons===2)a.seasons=2;
  const now=progress(p,day);
  for(const r of trials)if(old[r[0]]<r[3]&&now[r[0]]>=r[3])reward(W,p,r);
 }
 function create({W,s,world,players,beasts,say,hurt,burst,rock,clearPath,project}){
  const waves=new Set(),second=new Set(),struck=new WeakMap();
  const sound=(m,key,range=32)=>{
   for(const p of players())if(W.distance(m,p)<range)say(p,'',key);
  };
  function award(p,k,value){
   if(!p||p.raid)return;
   const a=p.trials??={},row=trials.find(r=>r[0]===k);
   if(progress(p,s.day)[k]>=row[3])return;
   if(k==='runes'||k==='coast'){
    const ids=a[k]??=[];if(ids.includes(value))return;ids.push(value);
   }else if(k==='seasons'){
    a.seasons=a.day===s.day&&a.wolf!==value?2:1;a.day=s.day;a.wolf=value;
   }else a[k]=(a[k]||0)+1;
   if(progress(p,s.day)[k]===row[3]){
    if(p!==s.p)return say(p,row[1]+' · Volte pelo Tear para guardar a conquista.','return');
    reward(W,p,row);
    say(p,row[1]+' · +'+row[4]+' XP · '+row[6]+' × '+W.names[row[5]],'return');
   }
  }
  function wave(m){
   const v={x:m.x,y:m.base,z:m.z,r:20,len:2.05,t:2.05,k:'surge'};
   waves.add({v,passed:new Set()});burst(v,v.k,v.len,v.r);
   sound(m,'impact-stone');
  }
  function advance(dt){
   for(const item of second)if((item.wait-=dt)<=0){
    if(item.boss.hp>0)wave(item);second.delete(item);
   }
   for(const a of waves){
    const {v,passed}=a,from=v.r*(1-v.t/v.len);v.t-=dt;
    const radius=v.r*(1-v.t/v.len);
    for(const p of players()){
     const d=W.distance(v,p);
     if(passed.has(p)||d<from-.45||d>radius+.33)continue;
     passed.add(p);
     if(!world.regions.cavern(p.x,p.z)?.ceiling||!clearPath({...v,y:v.y+.41},{...p,y:p.y+.58}))continue;
     const h=p.y-v.y;
     if(h>.64&&h<2.5&&!p.hook&&!p.gliding&&abs(p.vy)>.001)award(p,'echo');
     else if(h<=.64&&h>-.9)hurt(p,27);
    }
    if(v.t<=0)waves.delete(a);
   }
  }
  function duel(m,p,dt,frozen){
   const stone=m.type===14,ice=m.type===13,b=beasts[m.type],fury=m.hp<b.hp*.45;
   const d=W.distance(m,p)||.001,dx=(p.x-m.x)/d,dz=(p.z-m.z)/d;
   const face=(speed=10,a=atan2(-dx,dz))=>{
    const delta=a-(m.yaw??a);
    m.yaw=(m.yaw??a)+atan2(sin(delta),cos(delta))*min(1,dt*speed);
   };
   if(frozen)return;
   const range=stone?9.8:12.4,side=m.beat%2?1:-1;
   function next(mode,duration){
    m.lastMove=m.mode;m.mode=mode;m.total=m.left=duration;m.u=0;struck.set(m,new Set());
   }
   const rest=(delay=.83)=>next('watch',delay*(fury?.66:1));
   function lock(x,z){
    const r=hypot(x-m.ox,z-m.oz),f=min(1,range/(r||1));
    m.tx=m.ox+(x-m.ox)*f;m.tz=m.oz+(z-m.oz)*f;
    m.ax=m.x;m.az=m.z;
   }
   function move(u,hop=0,arc=0){
    const x=m.x,z=m.z,k=sin(PI*u);
    m.x=m.ax+(m.tx-m.ax)*u+arc*k*(m.tz-m.az);
    m.z=m.az+(m.tz-m.az)*u-arc*k*(m.tx-m.ax);
    m.stride=(m.stride||0)+hypot(m.x-x,m.z-z)*(stone?1.93:1.65);
    m.jump=4*u*(1-u)*hop;m.y=m.base+m.jump;
   }
   function contact(radius,damage,facing=-1,slow=0){
    if(!struck.has(m))struck.set(m,new Set());
    for(const v of players()){
     const r=W.distance(v,m)||.001;
     if(r>radius||abs(v.y-m.y)>2.46||struck.get(m).has(v))continue;
     if((-(v.x-m.x)*sin(m.yaw)+(v.z-m.z)*cos(m.yaw))/r<facing)continue;
     if(!clearPath({...m,y:m.y+1.42},{...v,y:v.y+.9}))continue;
     struck.get(m).add(v);hurt(v,damage);
     if(slow)v.slow=max(v.slow||0,slow);
    }
   }
   if(hypot(p.x-m.ox,p.z-m.oz)>(stone?12.58:24)){
    if(m.mode!=='watch')rest(1.2);
    m.x+=(m.ox-m.x)*dt*1.4;m.z+=(m.oz-m.z)*dt*1.4;
    m.y=m.base;m.hp=min(b.hp,m.hp+dt*34);m.jump=0;m.run=0;m.high=false;return;
   }
   const old=m.u||0; m.left=max(0,m.left-dt);m.u=min(1,1-m.left/(m.total||1.37));
   const u=m.u,end=!m.left;
   const running=['rush','dash','circle'].includes(m.mode);
   m.run=(m.run||0)+((running?1:0)-(m.run||0))*min(1,dt*11);
   if(m.mode==='watch'){
    face();if(!end)return;
    const n=m.beat++;
    if(stone){
     if(n%4===1||n%4===3){next('heave',fury?.6:.84);sound(m,'roar-stone');return}
     if(n%4===2){
      if(d>4.3){next('brace',.59);sound(m,'grind');return}
      next('hook',.85);return;
     }
     if(d>4.7){next('throw',fury?.8:1.07);sound(m,'grind')}
     else next('slam',.86);
    }else if(n%5===0){
     lock(m.x-dz*side*4.9-dx*1.5,m.z+dx*side*4.9-dz*1.5);
     next('evade',fury?.36:.53);
    }else if(n%5===1){
     next(ice?'blizzard':'howl',1.02);sound(m,ice?'roar-ice':'roar-fire');
    }else if(n%5===2){
     next('snarl',.72);sound(m,ice?'snarl-ice':'snarl-fire');
    }else if(n%5===3){
     lock(p.x+dx*2.1,p.z+dz*2.1);next('crouch',.49);m.high=true;
     sound(m,ice?'roar-ice':'roar-fire');
    }else{
     lock(p.x-dz*side*5-dx*2.5,p.z+dx*side*5-dz*2.5);
     next('circle',max(.76,W.distance(m,{x:m.tx,z:m.tz})/10));
    }
    return;
   }
   if(m.mode==='throw'){
    face();if(end){
     for(let i=-1;i<=1;i++)rock(m,p,'boulder',i*.21);
     sound(m,'grind');rest(.54);
    }
   }else if(m.mode==='heave'){
    face();if(end){
     lock(p.x,p.z);next('plunge',1.04);sound(m,'gust');
    }
   }else if(m.mode==='plunge'){
    // A mira fica fixa no momento em que o Vigia sai do chão.
    move(smooth(u),2.37);if(end){
     contact(2.37,36);wave(m);
     burst(m,'quake',.45,2.35);
     if(fury)second.add({x:m.x,z:m.z,base:m.base,boss:m,wait:.92});
     next('land',.61);
    }
   }else if(m.mode==='land'){
    if(end)rest(.55);
   }else if(m.mode==='brace'||m.mode==='snarl'){
    face();if(end){
     lock(p.x+dx*3.2,p.z+dz*3.2);
     next(stone?'rush':'dash',max(.42,hypot(m.x-m.tx,m.z-m.tz)/(stone?12:16)));
     sound(m,stone?'grind':'gust');
    }
   }else if(m.mode==='rush'||m.mode==='dash'){
    move(u*u*(2-u));
    contact(stone?2.28:2.42,stone?23:19);
    if(end){next(stone?'hook':'bite',stone?.83:.68);sound(m,stone?'grind':'wolf-bite')}
   }else if(m.mode==='hook'||m.mode==='bite'||m.mode==='returnSwing'){
    if(u<.55)face(14);
    if(u>.5&&old<=.5)sound(m,'gust');
    if(u>.52&&u<.85)contact(stone?4.25:3.68,stone?24:18,-.16,ice?.75:0);
    if(end){
     if(m.mode==='hook')next('returnSwing',.81);
     else rest(.8);
    }
   }else if(m.mode==='slam'){
    face();if(end){
     contact(2.14,32);burst(m,'quake',.53,2.6);wave(m);next('land',.54);
    }
   }else if(m.mode==='circle'){
    move(smooth(u),0,.19*side);
    face(14,atan2(m.ax-m.tx,m.tz-m.az)+.45*side*(1-2*u));
    if(end)next('snarl',.52);
   }else if(m.mode==='evade'){
    face();move(smooth(u),.86);if(end){
     lock(p.x,p.z);next('crouch',fury?.38:.59);
    }
   }else if(m.mode==='crouch'){
    face();
    if(end){next('leap',m.high?.94:.72);sound(m,'gust')}
   }else if(m.mode==='leap'){
    move(u,m.high?3.24:2.46);
    if(end){
     burst(m,ice?'ice':'quake',.52,m.high?3.6:2.75);
     contact(m.high?3.6:2.75,m.high?32:b.hit,-1,ice?1.48:0);
     sound(m,ice?'impact-ice':'pounce');m.high=false;next('land',.36);
    }
   }else if(m.mode==='blizzard'||m.mode==='howl'){
    face();
    if(end){
     if(ice){
      for(let i=-3;i<=3;i++)rock(m,p,'shard',i*.18);
      sound(m,'cast-ice');
     }else{
      burst(m,'mend',.88,5.7);contact(5.7,12,-1,1.46);
     }
     m.direction=m.yaw;m.pulse=0;next('breath',fury?1.88:1.55);
     sound(m,ice?'frost-breath':'fire-breath');
    }
   }else if(m.mode==='breath'){
    m.yaw=m.direction+side*.87*sin(2*u*PI);
    m.pulse-=dt;
    if(m.pulse<=0){
     m.pulse+=.083;
     const vx=-sin(m.yaw),vz=cos(m.yaw),h=1.99+.051*sin(m.clock*2.94);
     const slope=-min(.46,1.18/max(2.6,d-2.66)),f=1/hypot(1,slope);
     project({k:ice?'rime':'cinder',x:m.x+vx*2.82,y:m.y+h,z:m.z+vz*2.82,
      vx:vx*f,vy:slope*f,vz:vz*f,speed:18,enemy:true,life:14,damage:ice?16:21});
    }
    if(end){m.direction=null;rest(1.01)}
   }
  }
  return {award,advance,duel,sound};
 }
 return {create,trials,progress,bringHome};
})();
if(typeof module!=='undefined')module.exports=Hunts;
