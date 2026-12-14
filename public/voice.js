'use strict';
// Peer de áudio independente. O canal do jogo continua disponível se a voz falhar.
function ProximityVoice(isHost,mail,note){
 let remote=false,local=null,pc=null,audio=null,queue=[],request=0,pending=false,closeEnough=false,dist=Infinity;
 const send=v=>mail({voice:v});
 function detach(){
  local?.getTracks().forEach(t=>t.enabled=false);
  if(pc){pc.onconnectionstatechange=pc.onicecandidate=pc.ontrack=null;pc.close();pc=null}
  if(audio){audio.pause();audio.srcObject=null;audio=null}
  queue=[];closeEnough=false;
 }
 function stop(notify=true){
  ++request;pending=false;detach();
  if(local){
   local.getTracks().forEach(t=>t.stop());local=null;
   if(notify)send({state:'off'});
  }
  if(!notify)remote=false;
 }
 function fail(){stop();note('Voz indisponível nesta rede. O jogo continua conectado.')}
 function update(a,b,volume=1){
  if(!local)return;
  dist=a&&b?Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y):Infinity;
  closeEnough=dist<26&&!document.hidden&&!!pc&&remote;
  const gain=closeEnough?Math.min(1,(26-dist)/23)**1.35:0;
  local.getAudioTracks().forEach(t=>t.enabled=closeEnough);
  if(audio)audio.volume=Math.min(1,Math.max(0,gain*volume));
 }
 function silence(){if(document.hidden)update(null,null)}
 function connect(){
  if(!local||!remote||pc)return pc;
  const conn=pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  conn.onicecandidate=e=>{if(pc===conn&&e.candidate)send({ice:e.candidate})};
  conn.onconnectionstatechange=()=>{if(pc===conn&&conn.connectionState==='failed')fail()};
  conn.ontrack=e=>{
   if(conn!==pc||e.track.kind!=='audio')return;
   audio=new Audio();audio.volume=0;audio.srcObject=new MediaStream([e.track]);
   audio.play().catch(()=>{if(pc===conn)note('Clique na cena para ouvir a voz.')});
  };
  local.getAudioTracks().forEach(t=>conn.addTrack(t,local));
  if(isHost())(async()=>{
   await conn.setLocalDescription(await conn.createOffer());
   if(conn===pc)await send({sdp:conn.localDescription});
  })().catch(()=>{if(conn===pc)fail()});
  return conn;
 }
 async function receive(v){
  if(v.state==='off'){remote=false;detach();return}
  if(v.state==='on'){remote=true;if(!local)return}
  if(!local||!remote)return;
  let conn;
  try{
   conn=connect();
   if(v.ice){
    if(!conn.remoteDescription){if(queue.length<64)queue.push(v.ice);return}
    await conn.addIceCandidate(v.ice);
   }else if(v.sdp&&v.sdp.type===(isHost()?'answer':'offer')){
    await conn.setRemoteDescription(v.sdp);
    if(pc!==conn)return;
    for(const candidate of queue.splice(0))await conn.addIceCandidate(candidate);
    if(!isHost()){
     await conn.setLocalDescription(await conn.createAnswer());
     if(pc===conn)await send({sdp:conn.localDescription});
    }
   }
  }catch{if(!conn||pc===conn)fail()}
 }
 async function start(){
  if(pending||local)return;
  if(!globalThis.RTCPeerConnection||!navigator.mediaDevices?.getUserMedia)return note('Use um navegador com microfone e HTTPS.');
  const id=++request;pending=true;
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   if(id!==request){stream.getTracks().forEach(t=>t.stop());return}
   local=stream;
   local.getAudioTracks().forEach(t=>{t.enabled=false;t.onended=()=>{if(stream===local)stop()}});
   const sent=await send({state:'on'});
   if(id!==request)return;
   if(!sent?.ok)return fail();
   connect();note('Voz ativada • T para desligar');
  }catch{if(id===request){stop();note('Não foi possível ativar o microfone.')}}
  finally{if(id===request)pending=false}
 }
 const resume=()=>{if(audio?.paused)audio.play().catch(()=>{})};
 if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',silence);
  document.addEventListener('pointerdown',resume);
 }
 function destroy(){stop(false);if(typeof document!=='undefined'){
  document.removeEventListener('visibilitychange',silence);
  document.removeEventListener('pointerdown',resume);
 }}
 return {start,stop,update,destroy,receive,get on(){return pending||!!local},
 get label(){return pending?'Aguardando microfone':!local?'':!remote?'Microfone em espera':!audio?'Conectando voz…':closeEnough?'Voz · '+Math.round(dist)+' m':'Voz fora de alcance'}};
}
if(typeof module!=='undefined')module.exports=ProximityVoice;
