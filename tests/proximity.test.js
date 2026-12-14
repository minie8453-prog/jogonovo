'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),server=require('../server');
test('Voz em invasão só negocia depois de dois aceites e desconectar limpa o consentimento',async t=>{
 const app=server();await new Promise(done=>app.listen(0,'127.0.0.1',done));
 t.after(()=>{app.closeAllConnections();app.close()});
 const post=async data=>fetch('http://127.0.0.1:'+app.address().port+'/pair',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
 const open=async args=>(await post(args)).json();
 const host=await open({op:'open',public:true}),guest=await open({op:'join',raid:true});
 const tx=async({token},voice)=>(await post({op:'send',token,payload:{voice}})).status;
 const offer={sdp:{type:'offer',sdp:'audio'}};
 assert.ok(guest.raid);assert.equal(await tx(guest,offer),403);
 assert.equal(await tx(host,{state:'on'}),200);assert.equal(await tx(guest,offer),403);
 assert.equal(await tx(guest,{state:'on'}),200);assert.equal(await tx(host,offer),200);
 assert.equal((await post({op:'send',token:guest.token,payload:{signal:offer}})).status,403);
 await tx(host,{state:'off'});assert.equal(await tx(guest,offer),403);
 await tx(host,{state:'on'});await post({op:'leave',token:guest.token});
 const next=await open({op:'join',code:host.code});assert.ok(next.token);
 await tx(next,{state:'on'});assert.equal(await tx(next,offer),403);
});
test('Microfone simulado só transmite perto, reduz volume, silencia na outra aba e libera o dispositivo',async()=>{
 let requests=0,stopped=0,audio,conn;
 const track={kind:'audio',enabled:true,stop(){stopped++}};
 const ctx=vm.createContext({
  document:{hidden:false,addEventListener(){},removeEventListener(){}},
  RTCPeerConnection:class{
   constructor(){conn=this}addTrack(){}close(){}async createOffer(){return {type:'offer'}}
   async setLocalDescription(d){this.localDescription=d}
  },
  MediaStream:class{},Audio:class{constructor(){audio=this}async play(){}pause(){}},
  navigator:{mediaDevices:{async getUserMedia(opts){requests++;assert.ok(!opts.video);return {getAudioTracks:()=>[track],getTracks:()=>[track]}}}}
 });
 vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../public/voice.js'),'utf8'),ctx);
 const messages=[];
 const voice=ctx.ProximityVoice(()=>true,async v=>{messages.push(v.voice);return {ok:true}},()=>{});
 const at=x=>voice.update({x:0,y:0,z:0},{x,y:0,z:0});
 await voice.receive({state:'on'});assert.equal(requests,0);
 await voice.start();assert.equal(requests,1);assert.equal(track.enabled,false);
 conn.ontrack({track});at(1);assert.ok(track.enabled);assert.equal(audio.volume,1);
 at(11);assert.ok(audio.volume>0&&audio.volume<1);
 at(26);assert.ok(!track.enabled);assert.equal(audio.volume,0);
 at(1);ctx.document.hidden=true;at(1);assert.ok(!track.enabled);
 voice.stop();assert.equal(stopped,1);assert.equal(messages.at(-1).state,'off');
 assert.equal(audio.srcObject,null);
});
