'use strict';
// Protocolo de dois lugares. No convite privado, tenta DataChannel em paralelo.
// Enquanto o canal não abre, ou em invasões, há uma caixa HTTP temporária.
function Link(api){
 let token='',pc,channel,remote={},lastInput=0,next=0,seen='',turn=0,remoteTurn=-1;
 let actionLog=[],pending=0,closed=false,notes=[];
 const L={host:false,direct:false,raid:false,code:'',public:false,end:0,connected:false};
 async function post(op,extra={}){
  const res=await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,token,...extra}),keepalive:op==='leave'});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Não foi possível conectar.');return data;
 }
 function mail(payload){return post('send',{payload}).catch(()=>{})}
 const Voice=typeof module!=='undefined'?require('./voice'):ProximityVoice;
 L.voice=Voice(()=>L.host,mail,api.note);
 function send(payload){
  if(closed)return;
  if(L.direct&&channel?.readyState==='open'){
   try{channel.send(JSON.stringify(payload));return}catch{L.direct=false}
  }
  pending++;mail(payload).finally(()=>pending--);
 }
 function unplug(){
  L.voice.stop(false);
  if(channel){channel.onclose=null;channel.close()}channel=null;pc?.close();pc=null;L.direct=false;
 }
 function hook(ch){
  channel=ch;
  ch.onopen=()=>{L.direct=true;seen=''};
  ch.onclose=()=>{L.direct=false;seen=''};
  ch.onmessage=e=>{try{if(e.data.length<=48000)incoming(JSON.parse(e.data))}catch{}};
 }
 async function rtc(signal){
  if(L.raid||!window.RTCPeerConnection||closed)return;
  try{
   if(!pc){
    pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
    pc.ondatachannel=e=>hook(e.channel);
    pc.onicecandidate=e=>{if(e.candidate)mail({signal:{ice:e.candidate}})};
   }
   if(signal?.ice){await pc.addIceCandidate(signal.ice);return}
   if(signal?.sdp){
    await pc.setRemoteDescription(signal.sdp);
    if(L.host)return;
    await pc.setLocalDescription(await pc.createAnswer());
   }else if(L.host){
    hook(pc.createDataChannel('tear'));await pc.setLocalDescription(await pc.createOffer());
   }else return;
   await mail({signal:{sdp:pc.localDescription}});
  }catch{/* O transporte HTTP permanece disponível. */}
 }
 function undo(g,v){
  for(let [id,n] of v?.reserved||[]){
   if(g.s.base[id])World.give(g.s.base[id],'wood',n);
   else World.give(g.p,'wood',n);
  }
  if(v)v.reserved=[];
 }
 function depart(success=false){
  let g=api.game(),v=g?.sim.guest;
  if(g&&v){
   if(!success)undo(g,v);
   g.sim.guest=null;g.other=null;api.save();
  }
  L.connected=false;L.end=0;unplug();seen='';remote={};notes=[];remoteTurn=-1;
 }
 function visitor(msg){
  let g=api.game(),gate=g.sim.by(g.p,'gate',Infinity);
  if(!gate){close();return}
  L.raid=msg.raid;L.end=msg.raid?Date.now()+240000:0;
  let v=World.player(api.clean(msg.name),Number.isInteger(msg.color)&&msg.color>=0&&msg.color<5?msg.color:1);
  v.x=gate.x;v.z=gate.z;v.y=g.sim.ground(v.x,v.z);v.home=[v.x,v.z];v.raid=L.raid;
  v.bag={...(L.raid?{trident:1}:{}),axe:1,pick:1,shovel:1,staff:1,fruit:3};v.tool='axe';
  g.sim.guest=v;g.other=v;L.connected=true;
  if(!L.raid){api.note('Seu amigo atravessou o Tear.','return');rtc()}
  else g.flicker=performance.now()+8000;
  next=0;;
 }
 function incoming(m){
  if(closed||!m||typeof m!=='object')return;
  if(m.voice){L.voice.receive(m.voice);return}
  if(m.signal){if(!L.raid)rtc(m.signal);return}
  let g=api.game();
  if(m.end&&!L.host){
   api.finish(m.ok===true?World.clamp(Math.floor(Number(m.loot)||0),0,3):0,m.ok?'Você voltou pelo Tear.':'O tempo da passagem acabou.',m.ok&&!L.raid?m.reward:null);
   return;
  }
  if(!L.host){
   if(/[<>&]|__proto__/.test(JSON.stringify(m)))return;
   if(!m.p||!m.owner||!m.p.bag||!Array.isArray(m.p.seen)||!Array.isArray(m.p.home)||!World.tools.includes(m.p.tool))return;
   if(![m.p.x,m.p.y,m.p.z,m.owner.x,m.owner.y,m.owner.z,m.time,m.day,m.seed,m.p.xp,m.p.food,m.p.hp,m.p.energy].every(x=>Number.isFinite(x)&&Math.abs(x)<1e10))return;
   if(m.map&&(!m.map.base||!m.map.cut||!World.validSoil(m.map.soil)||!World.validAreas(m.map.shelters)||!World.validAreas(m.map.avoid)||!World.validAreas(m.map.protectedAreas)||!Object.values(m.map.base).every(n=>n&&World.build.includes(n.k)&&Number.isFinite(n.x)&&Number.isFinite(n.z)&&Number.isFinite(n.y))))return;
  }
  if(!Number.isSafeInteger(m.turn)||m.turn<=remoteTurn)return;
  remoteTurn=m.turn;
  if(L.host){
   let v=g?.sim.guest;
   if(!v||!m.input||v.exit||v.failed)return;
   let i=m.input;
   remote={pose:i.pose,a:Number(i.a)||0,f:Number(i.f)||0,run:!!i.run,jump:!!i.jump,down:!!i.down,channel:!!i.channel,yaw:Number(i.yaw)||0,pitch:Number(i.pitch)||0};
   lastInput=performance.now();v.yaw=remote.yaw;v.pitch=World.clamp(remote.pitch,-1.47,1.47);
   if(Array.isArray(m.commands))for(let cmd of m.commands.slice(0,4)){
    if(cmd&&typeof cmd.op==='string'&&(!cmd.k||typeof cmd.k==='string'))g.sim.act(v,cmd);
   }
  }else if(m.p&&m.owner&&Array.isArray(m.mobs)){
   if(!g){
    if(!m.map)return;
    g=api.start(m);L.connected=true;
   }
   if(m.map){
    g.s.taken=m.map.taken||{};g.s.base=m.map.base;g.s.cut=m.map.cut;g.s.soil=m.map.soil||{};g.s.sharedBench=!!m.map.bench;
    g.w?.apply(g.s.soil,g.s.base);
   }
   Object.assign(g.s,{victories:m.victories||{},discovered:m.discovered||{},time:m.time,rain:m.rain,day:m.day});
   let view=[g.p.yaw,g.p.pitch];
   Object.assign(g.p,m.p);[g.p.yaw,g.p.pitch]=view;
   g.sim?.sea?.receive(m.wounds);g.wakes=m.wakes||[];g.impacts=m.impacts||[];g.spears=m.spears||[];g.other=m.owner;g.mobs=m.mobs;g.animals=m.animals||[];if(g.sim?.animals)g.sim.animals.splice(0,g.sim.animals.length,...g.animals);g.shots=m.shots||[];g.bursts=m.bursts||[];L.end=m.left?Date.now()+m.left:0;
   for(let [msg,fx] of m.notes||[])api.note(String(msg).slice(0,120),fx);
  }
 }
 async function poll(){
  try{
   while(!closed){
    let messages=await post('poll');
    if(closed)return;
    for(let m of messages){
     if(m.type==='closed')throw Error('O anfitrião fechou a passagem.');
     if(m.type==='left'&&L.host){if(L.connected)depart();continue}
     if(m.type==='joined'&&L.host)visitor(m);
     if(m.type==='data')incoming(m.payload);
    }
   }
  }catch(e){if(!closed)api.finish(0,'Conexão encerrada. Seu mundo local foi preservado.')}
 }
 function step(input){
  if(L.voice.on){const g=api.game();L.voice.update(g?.p,g?.other,api.volume?.()??1)}
  if(!L.connected||closed||performance.now()<next||pending>2)return;
  next=performance.now()+(L.direct?60:125);
  const g=api.game();
  if(!L.host){send({input,turn:++turn,commands:actionLog.splice(0,4)});return}
  const p=g.sim.guest;if(!p)return;
  if(p.failed||p.exit||L.end&&Date.now()>L.end){
   let ok=!!p.exit&&!p.failed&&(!L.end||Date.now()<L.end);
   const reward=ok&&!L.raid?{...p.bag,batteryLeft:p.battery,logs:p.logs,trials:p.trials,known:p.known,tempered:!!p.tempered,fruit:Math.max(0,(p.bag.fruit||0)-3),xp:p.xp}:null;
   mail({end:true,ok,loot:p.loot||0,reward});depart(ok);return;
  }
  const {time,rain,day,seed,title,base,cut}=g.s;
  const owner={pose:input.pose,contact:g.p.contact,vy:g.p.vy,hasArrow:g.p.bag.arrow>0,marineTool:g.sim.sea.weapon(g.p)||'',
   shell:!!g.p.bag.shellGuard,seaCD:g.p.seaCD,seaPower:g.p.seaPower,seaStroke:g.p.seaStroke,priming:g.p.priming,seaDraw:g.p.seaDraw,
   guardPose:g.p.guardPose,salvo:g.p.salvo,pitch:g.p.pitch,pilot:g.p.pilot,moored:g.p.moored,swim:g.p.swim,dive:g.p.dive,outfit:g.p.outfit,dark:g.p.dark,battery:g.p.battery,gliding:g.p.gliding,hook:g.p.hook,punch:g.p.punch,pinned:g.p.pinned,bowStyle:g.p.bowStyle,swordStyle:g.p.swordStyle,pull:g.p.pull,released:g.p.released,charge:g.p.charge,spell:g.p.spell,casts:g.p.casts,tempered:g.p.tempered,x:g.p.x,y:g.p.y,z:g.p.z,yaw:g.p.yaw,moving:g.p.moving,walk:g.p.walk,cd:g.p.cd,tool:g.p.tool,color:g.p.color,name:g.p.name,hp:g.p.hp};
  let map={taken:g.s.taken||{},shelters:g.s.shelters||[],avoid:g.s.avoid||[],protectedAreas:g.s.protectedAreas||[],base:{},cut:{},soil:{},bench:!!g.sim.by(p,'bench',Infinity)};
  for(const [id,pair] of Object.entries(g.s.soil||{})){
   const [x,z]=id.split(',').map(Number);
   if(Math.hypot(x-p.x,z-p.z)<57)map.soil[id]=pair;
  }
  for(let [id,b] of Object.entries(base))if(World.distance(b,p)<52)map.base[id]=b;
  for(let [id,value] of Object.entries(cut)){
   const [x,z]=id.split(',').map(Number);
   if(Math.hypot(x/10-p.x,z/10-p.z)<68)map.cut[id]=value;
  }
  let signature=JSON.stringify(map),changed=signature!==seen||turn%27===0;
  if(signature.length>39000){api.finish(0,'Região muito grande para o modo online.');return}
  if(changed)seen=signature;
  send({turn:++turn,victories:g.s.victories,discovered:g.s.discovered,time,rain,day,seed,title,owner,p,wounds:g.sim.sea?.recent(p),wakes:g.sim.sea?.effects,impacts:g.sim.fauna?.impacts,spears:g.sim.sea?.shots,mobs:g.sim.mobs,animals:g.sim.animals,shots:g.sim.magic.shots,bursts:g.sim.magic.bursts,notes:notes.splice(0,6),left:L.end?L.end-Date.now():0,map:changed?map:null});
 }
 function close(){
  if(closed)return;
  closed=true;if(L.host)depart();else unplug();
  L.voice.destroy();if(token)post('leave').catch(()=>{});
 }
 async function open(host,params){
  L.host=host;L.public=!!params.public;L.raid=!!params.raid;
  const r=await post(host?'open':'join',params);
  token=r.token;L.code=r.code||'';
  if(closed){post('leave').catch(()=>{});return}
  poll();
 }
 return Object.assign(L,{open,close,step,command:c=>{if(actionLog.length<12)actionLog.push(c)},notify:(m,f)=>{if(notes.length<12)notes.push([m,f])},input:()=>performance.now()-lastInput<480?remote:{}});
}
if(typeof module!=='undefined')module.exports=Link;
