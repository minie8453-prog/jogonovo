'use strict';
// Protocolo de dois lugares. No convite privado, tenta DataChannel em paralelo.
// Enquanto o canal não abre, ou em invasões, há uma caixa HTTP temporária.
function Link(api,index=0){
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
  let g=api.game(),v=g?.sim.members[index];
  if(g&&v){
   if(!success)undo(g,v);
   g.sim.seat(index,null);g.other=g.sim.guest;api.save();
  }
  queue=[];credit=received=ack=applied=0;stream=false;lastInput=0;
  L.connected=false;L.end=0;unplug();seen='';remote={};notes=[];remoteTurn=-1;
 }
 function visitor(msg){
  let g=api.game(),gate=g.sim.by(g.p,'gate',Infinity);
  if(!gate&&!L.coop){close();return}
  L.raid=msg.raid;L.end=msg.raid?Date.now()+240000:0;
  let v=World.player(api.clean(msg.name),Number.isInteger(msg.color)&&msg.color>=0&&msg.color<5?msg.color:1);
  if(L.coop){
   if(!/^[a-f0-9]{64}$/.test(msg.identity)){close();return}
   const crew=g.s.crew??={},saved=crew[msg.identity];
   if(saved){
    v={...saved,pinned:0,gripped:false,toss:0,hook:null,charge:0,priming:null,name:v.name,color:v.color,exit:false,failed:false,immune:4,vy:0,jumpHeld:false};
   }else{
    const start=gate||g.p;
    v.x=start.x;v.z=start.z;v.y=g.sim.ground(v.x,v.z);
    if(!gate){v.x+=index===1?-1.1:1.1;v.z+=index===2?1.35:0}
    if(g.w.wet(v.x,v.z)&&g.w.height(v.x,v.z)<-.52){v.swim=true;v.y=-.94}
    else v.y=g.sim.ground(v.x,v.z);
    v.home=[...g.p.home];
   }
   v.raid=false;crew[msg.identity]=v;
  }else{
   v.x=gate.x;v.z=gate.z;v.y=g.sim.ground(v.x,v.z);v.home=[v.x,v.z];v.raid=L.raid;
   v.bag={...(L.raid?{trident:1}:{}),axe:1,pick:1,shovel:1,staff:1,fruit:3};v.tool='axe';
  }
  v.style=msg.style;g.sim.seat(index,v);g.other=g.sim.guest;L.connected=true;
  if(!L.raid){api.save();api.note('Seu amigo entrou no mundo.','return');rtc()}
  else g.flicker=performance.now()+8000;
  next=0;
 }
 // Passos de 20 ms. O dono reconhece só o que simulou, não o que recebeu.
 // Um pacote atrasado não pode desfazer um salto já previsto na outra tela.
 const stepTime=.02;
 let frames=[],queue=[],acc=0,credit=0,seq=0,ack=0,received=0,stream=false,applied=0,serial=0;
 const decode=([id,f,a,b,yaw,pitch])=>({id,f,a,jump:!!(b&1),run:!!(b&2),down:!!(b&4),yaw,pitch});
 let latched=false;
 function predict(g,i,dt){
  latched||=i.jump;acc+=dt;
  while(acc>=stepTime-1e-9){
   acc-=stepTime;
   const row=[++seq,i.f,i.a,(latched||i.jump?1:0)|(i.run?2:0)|(i.down?4:0),i.yaw,i.pitch];
   latched=false;frames.push(row);
   if(frames.length>75)frames.shift();
   g.sim.move(g.p,decode(row),stepTime);
  }
 }
 function enqueue(rows){
  if(!Array.isArray(rows)||!rows.length)return;
  stream=true;
  for(const row of rows.slice(0,36)){
   if(!Array.isArray(row)||row.length!==6||!row.every(Number.isFinite))continue;
   const id=row[0];
   if(!Number.isSafeInteger(id)||id<=received||Math.abs(row[4])>1e7)continue;
   if(queue.length>=36)break;
   received=id;queue.push(decode(row));
  }
 }
 function drive(move,p,dt){
  credit=Math.min(.32,credit+dt);
  while(queue.length&&credit>=stepTime-1e-9){
   const row=queue.shift();
   move(p,row,stepTime);ack=row.id;credit-=stepTime;
  }
  // Continua a gravidade se uma aba perdeu a conexão.
  if(performance.now()-lastInput>600&&!queue.length){move(p,{},dt);credit=0}
 }
 function reconcile(g,m){
  const p=g.p,old=[p.x,p.y,p.z],view=[p.yaw,p.pitch],aboard=p.boat?.on;
  Object.assign(p,m.p);
  if(Number.isSafeInteger(m.ack)){
   frames=frames.filter(r=>r[0]>m.ack);
   if(g.sim?.move)for(const row of frames)g.sim.move(p,decode(row),stepTime);
  }
  if(!p.boat?.on&&!aboard)[p.yaw,p.pitch]=view;
  const shift=[p.x,p.y,p.z].map((x,i)=>old[i]-x+(g.correction?.[i]||0));
  g.correction=Math.hypot(...shift)<1.35&&!p.boat?.on&&!p.dive?shift:null;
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
   let v=g?.sim.members[index];
   if(!v||!m.input||v.exit||v.failed)return;
   let i=m.input;
   remote={pose:i.pose,a:Number(i.a)||0,f:Number(i.f)||0,run:!!i.run,jump:!!i.jump,down:!!i.down,channel:!!i.channel,yaw:Number(i.yaw)||0,pitch:Number(i.pitch)||0};
   lastInput=performance.now();enqueue(m.steps);
   const pose=i.pose;
   v.pose=pose&&Number.isInteger(pose.id)&&typeof pose.k==='string'&&pose.k.length<24&&Number.isFinite(pose.u)?
    {id:pose.id,k:pose.k,u:pose.u,back:!!pose.back,run:!!pose.run}:null;
   if(!v.boat?.on)v.yaw=remote.yaw;
   v.pitch=World.clamp(remote.pitch,-1.47,1.47);
   if(Array.isArray(m.commands))for(let cmd of m.commands.slice(0,4)){
    if(!Number.isSafeInteger(cmd?.serial)||cmd.serial!==applied+1)continue;
    applied++;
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
   Object.assign(g.s,{victories:m.victories||{},discovered:m.discovered||{},time:m.time,tide:m.tide,rain:m.rain,day:m.day});
   actionLog=actionLog.filter(c=>c.serial>(m.applied||0));
   g.company=Array.isArray(m.company)?m.company.slice(0,2):[];g.s.friendly=!!m.friendly;
   reconcile(g,m);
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
  if(L.voice.on){const g=api.game();L.voice.update(g?.p,L.host?g?.sim.members[index]:g?.other,api.volume?.()??1)}
  if(!L.connected||closed||performance.now()<next||pending>2)return;
  next=performance.now()+(L.direct?39:75);
  const g=api.game();
  if(!L.host){send({input,turn:++turn,steps:frames.slice(0,36),commands:actionLog.slice(0,4)});return}
  const p=g.sim.members[index];if(!p)return;
  if(p.failed||p.exit||L.end&&Date.now()>L.end){
   let ok=!!p.exit&&!p.failed&&(!L.end||Date.now()<L.end);
   const reward=ok&&!L.raid&&!L.coop?{...p.bag,batteryLeft:p.battery,logs:p.logs,trials:p.trials,known:p.known,tempered:!!p.tempered,fruit:Math.max(0,(p.bag.fruit||0)-3),xp:p.xp}:null;
   mail({end:true,ok,loot:p.loot||0,reward});depart(ok);return;
  }
  const {time,rain,day,seed,title,base,cut}=g.s;
  const owner={style:g.p.style,boat:g.p.boat,pose:input.pose,contact:g.p.contact,vy:g.p.vy,hasArrow:g.p.bag.arrow>0,marineTool:g.sim.sea.weapon(g.p)||'',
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
  const company=g.sim.members.filter(v=>v&&v!==p).map(v=>{
   const {x,y,z,yaw,pitch,walk,moving,tool,name,color,style,swim,dive,boat,pilot,outfit,hp,seat}=v;
   return {x,y,z,yaw,pitch,walk,moving,tool,name,color,style,swim,dive,boat,pilot,outfit,hp,seat,
    pose:v.pose,vy:v.vy,cd:v.cd,marineTool:g.sim.sea.weapon(v)||'',seaCD:v.seaCD,priming:v.priming,seaDraw:v.seaDraw,seaStroke:v.seaStroke,
    spell:v.spell,charge:v.charge,pull:v.pull,tempered:v.tempered,swordStyle:v.swordStyle,bowStyle:v.bowStyle};
  });
  send({turn:++turn,ack,applied,company,friendly:!!g.s.friendly,victories:g.s.victories,discovered:g.s.discovered,time,tide:g.s.tide,rain,day,seed,title,owner,p,wounds:g.sim.sea?.recent(p),wakes:g.sim.sea?.effects,impacts:g.sim.fauna?.impacts,spears:g.sim.sea?.shots,mobs:g.sim.mobs,animals:g.sim.animals,shots:g.sim.magic.shots,bursts:g.sim.magic.bursts,notes:notes.splice(0,6),left:L.end?L.end-Date.now():0,map:changed?map:null});
 }
 function close(){
  if(closed)return;
  closed=true;if(L.host)depart();else unplug();
  L.voice.destroy();if(token)post('leave').catch(()=>{});
 }
 async function open(host,params){
  L.host=host;L.public=!!params.public;L.raid=!!params.raid;
  const r=params.seatToken?{token:params.seatToken,code:params.code}:await post(host?'open':'join',params);
  L.extra=r.extra||[];
  token=r.token;L.coop=host?!L.public:!!r.coop;L.code=r.code||'';
  if(closed){post('leave').catch(()=>{});return}
  poll();
 }
 return Object.assign(L,{open,close,step,predict,invite:(id,name)=>post('invite',{id,name}),command:c=>{if(actionLog.length<12)actionLog.push({...c,serial:++serial})},notify:(m,f)=>{if(notes.length<12)notes.push([m,f])},input:()=>{const i=performance.now()-lastInput<480?remote:{};return stream?{...i,drive}:i}});
}
if(typeof module!=='undefined')module.exports=Link;

// Cada cadeira usa um canal próprio e tem seu próprio histórico de entradas.
function Party(api){
 const first=Link(api),links=[first];
 const group=Object.create(first);
 for(const key of ['host','public','coop','raid','code','end'])Object.defineProperty(group,key,{get:()=>first[key]});
 Object.defineProperties(group,{
  connected:{get:()=>links.some(l=>l.connected)},count:{get:()=>links.filter(l=>l.connected).length+1},
  capacity:{get:()=>links.length+1}
 });
 group.voice={
  get on(){return links.some(l=>l.voice.on)},
  get label(){return links.find(l=>l.voice.on)?.voice.label||''},
  start(){for(const l of links)if(l.connected)l.voice.start()},
  stop(){for(const l of links)l.voice.stop()}
 };
 group.open=async(host,options)=>{
  if(host)api.game().s.friendly=!!options.friendly&&!options.public;
  await first.open(host,options);
  if(!host)return;
  for(const seatToken of first.extra){
   const peer=Link(api,links.length);links.push(peer);
   await peer.open(true,{seatToken,code:first.code});
  }
 };
 group.input=()=>({...first.input(),seats:links.map(l=>l.input())});
 group.step=i=>links.forEach(l=>l.step(i));
 group.notify=(m,fx,v)=>links[(v?.seat||1)-1]?.notify(m,fx);
 group.close=()=>{links.forEach(l=>l.close());if(first.host&&api.game())api.game().s.friendly=false};
 return group;
}
if(typeof module!=='undefined')module.exports.Party=Party;
