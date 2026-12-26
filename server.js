'use strict';
// O servidor conhece pares e mensagens temporárias. O mundo roda no navegador do dono.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const random=n=>crypto.randomBytes(n).toString('hex');
const maxRoom=180;
function server(){
 const files=new Map(),rooms=new Map(),users=new Map(),rate=new Map(),invites=new Map();
 for(const name of fs.readdirSync(path.join(__dirname,'public'))){
  if(!/\.(html|js|css|svg)$/.test(name))continue;
  const data=fs.readFileSync(path.join(__dirname,'public',name));
  const type={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'}[name.split('.').pop()];
  files.set('/'+name,{data,type});
 }
 const reply=(res,body,status=200)=>{
  if(!res.writableEnded){res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(body))}
 };
 function send(user,msg){
  if(!user)return;
  if(user.pending){user.pending([msg]);return}
  if(user.queue.length>=24)user.queue.shift();
  user.queue.push(msg);
 }
 function drop(user){
  if(!user||!users.delete(user.token))return;
  user.pending?.([{type:'closed'}]);
  const room=user.room;
  if(user===room.host){
   if(room.group?.[0]===room)rooms.delete(room.code);if(room.guest)drop(room.guest);
  }else{
   room.host.voice=false;room.guest=null;room.cool=Date.now()+30000;send(room.host,{type:'left'});
  }
 }
 function attach(room,role){
  const u={room,token:random(24),last:Date.now(),queue:[],pending:null,burst:0,stamp:0};
  users.set(u.token,u);room[role]=u;return u;
 }
 function request(data,res,req){
  const {op,token,payload}=data;
  function profile(){
   const cookie=req.headers.cookie?.match(/(?:^|; *)avesso_guest=([0-9a-f]{64})(?:;|$)/)?.[1];
   const player=cookie||random(32);
   if(!cookie)res.setHeader('Set-Cookie','avesso_guest='+player+'; Path=/pair; HttpOnly; SameSite=Strict; Max-Age=31536000'+(req.headers['x-forwarded-proto']==='https'?'; Secure':''));
   return crypto.createHash('sha256').update(player).digest('hex');
  }
  if(op==='profile'){
   const id=profile().slice(0,12).toUpperCase();
   return reply(res,{id,list:(invites.get(id)||[]).filter(i=>i.until>Date.now()&&rooms.has(i.code))});
  }
  if(op==='open'){
   if(rooms.size>=maxRoom)return reply(res,{error:'Salas cheias.'},503);
   let code;do{code=random(4).toUpperCase()}while(rooms.has(code));
   const count=data.public?2:[2,3,4].includes(data.seats)?data.seats:2;
   const password=data.public?'':String(data.password||'').slice(0,48);
   const group=[];
   for(let n=1;n<count;n++)group.push({group,code,public:data.public===true,coop:!data.public,password,cool:0});
   rooms.set(code,group[0]);
   const [token,...extra]=group.map(r=>attach(r,'host').token);
   return reply(res,{code,token,extra});
  }
  if(op==='join'){
   let raid=data.raid===true;
   const pool=raid?[...rooms.values()].filter(r=>r.public&&!r.guest&&r.cool<Date.now()):[];
   const root=raid?pool[Math.floor(Math.random()*pool.length)]:rooms.get(data.code);
   if(root?.password&&root.password!==data.password)return reply(res,{error:'Essa sala precisa da senha correta.'},403);
   const r=root?.group.find(v=>users.has(v.host.token)&&!v.guest);
   if(!r||r.guest)return reply(res,{error:raid?'Nenhuma fenda aberta agora. Tente mais tarde.':'Código inválido ou mundo ocupado.'},404);
   const identity=r.coop?profile():undefined;
   if(identity&&r.group.some(v=>v.guest?.identity===identity))return reply(res,{error:'Este perfil já está na sala.'},409);
   const visitor=attach(r,'guest');visitor.raid=raid;visitor.identity=identity;
   const style=Array.from({length:3},(_,i)=>[0,1,2,3].includes(data.style?.[i])?data.style[i]:0);
   send(r.host,{type:'joined',identity,style,raid,name:String(data.name||'Nico').slice(0,15),color:Number(data.color)});
   return reply(res,{token:visitor.token,raid,coop:r.coop});
  }
  const u=users.get(token);
  if(!u)return reply(res,{error:'Conexão encerrada.'},410);
  const now=Date.now();u.last=now;
  if(now-u.stamp>1000){u.stamp=now;u.burst=0}
  if(++u.burst>75)return reply(res,{error:'Aguarde um instante.'},429);
  if(op==='leave'){drop(u);return reply(res,{ok:true})}
  if(op==='invite'&&u===u.room.host&&u.room.coop){
   const id=String(data.id||'').toUpperCase();
   if(!/^[A-F0-9]{12}$/.test(id)||invites.size>1000||Date.now()-(u.invited||0)<1500)return reply(res,{error:'Confira o ID e aguarde um instante.'},400);
   u.invited=Date.now();
   const item={code:u.room.code,password:!!u.room.password,name:String(data.name||'Nico').slice(0,15),until:Date.now()+300000};
   invites.set(id,[item,...(invites.get(id)||[]).filter(i=>i.code!==item.code)].slice(0,6));
   return reply(res,{ok:true});
  }
  if(op==='poll'){
   u.pending?.([]);
   if(u.queue.length)return reply(res,u.queue.splice(0,12));
   let timer=setTimeout(()=>finish([]),12000);
   function finish(msgs){clearTimeout(timer);if(u.pending===finish)u.pending=null;reply(res,msgs)}
   u.pending=finish;
   res.on('close',()=>{clearTimeout(timer);if(u.pending===finish)u.pending=null});
   return;
  }
  if(op==='send'){
   const host=u===u.room.host,peer=host?u.room.guest:u.room.host;
   if(!host&&JSON.stringify(payload??'').length>6000)return reply(res,{},413);
   if(payload?.signal&&(u.raid||peer?.raid))return reply(res,{},403);
   if(payload?.voice){
    if(!peer)return reply(res,{ok:false});
    const v=payload.voice;
    if(v.state==='on'||v.state==='off'){
     u.voice=v.state==='on';
     send(peer,{type:'data',payload:{voice:{state:v.state}}});
     return reply(res,{ok:true});
    }
    if(!u.voice||!peer.voice||(!v.sdp&&!v.ice))return reply(res,{},403);
    send(peer,{type:'data',payload:{voice:v}});
    return reply(res,{ok:true});
   }
   send(peer,{type:'data',payload});return reply(res,{ok:!!peer});
  }
  reply(res,{},400);
 }
 const timer=setInterval(()=>{
  for(const u of users.values())if(Date.now()-u.last>37000)drop(u);
  for(const [id,a] of invites)if(!a.some(i=>rooms.has(i.code)&&i.until>Date.now()))invites.delete(id);
  rate.clear();
 },10000);timer.unref();
 const app=http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  const url=req.url.split('?')[0];
  if(req.method==='GET'||req.method==='HEAD'){
   if(url==='/health')return reply(res,{ok:true,game:'avesso-3d',version:'0.12.0'});
   let f=files.get(url==='/'?'/index.html':url);
   if(!f)return reply(res,{},404);
   res.writeHead(200,{'content-type':f.type+'; charset=utf-8','cache-control':'no-cache'});return res.end(f.data);
  }
  if(req.method!=='POST'||url!=='/pair'||!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site')return reply(res,{},403);
  let body='',size=0;
  req.on('data',chunk=>{size+=chunk.length;if(size<=48000)body+=chunk});
  req.on('end',()=>{
   if(size>48000)return reply(res,{},413);
   try{
    let d=JSON.parse(body);
    if(['open','join','profile'].includes(d.op)){
     let ip=req.headers['x-forwarded-for']?.split(',').at(-1).trim()||req.socket.remoteAddress,num=(rate.get(ip)||0)+1;rate.set(ip,num);
     if(num>100)return reply(res,{error:'Tente novamente em breve.'},429);
    }
    request(d,res,req);
   }catch{reply(res,{},400)}
  });
 });
 app.on('close',()=>clearInterval(timer));return app;
}
if(require.main===module)server().listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Avesso 3D pronto.'));
module.exports=server;
