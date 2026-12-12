'use strict';
function ForestSound(){
 let ac,vol,breeze,rain,brook,soon=0,foot=0;
 function noise(freq,type){
  const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const s=ac.createBufferSource(),filter=ac.createBiquadFilter(),v=ac.createGain();
  s.buffer=b;s.loop=true;filter.type=type;filter.frequency.value=freq;v.gain.value=0;
  s.connect(filter).connect(v).connect(vol);s.start();return v.gain;
 }
 function wake(value){
  try{
   if(!ac){
    ac=new AudioContext();vol=ac.createGain();vol.connect(ac.destination);
    breeze=noise(396,'lowpass');rain=noise(2600,'highpass');brook=noise(878,'bandpass');
   }
   vol.gain.value=value;ac.resume().catch(()=>{});
  }catch{}
 }
 function tone(start,end,duration,volume=.081,delay=0,type='sine'){
  if(!vol)return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g).connect(vol);o.start(t);o.stop(t+duration+.05);
 }
 function play(name){
  if(name==='craft'||name==='return')[392,493.88,587,784].forEach((v,i)=>tone(v,v,.56,.103,i*.078));
  else if(name==='hurt')tone(146,38,.36,.185,0,'triangle');
  else if(name==='hit'||name==='harvest'){tone(227,37,.183,.27,0,'triangle');if(name==='harvest')tone(728,984,.23,.075,.067)}
  else if(name==='miss')tone(342,48,.16,.072);
  else if(name==='eat')tone(320,690,.136,.146);
  else tone(632,478,.093,.057);
 }
 function ambient(t,rainfall,day,g){
  if(!vol||ac.state!=='running')return;
  let player=g?.p;
  const water=g?Math.max(0,1-Math.abs(g.w.river(player.x,player.z))/9):.23;
  rain.setTargetAtTime(rainfall*.087,ac.currentTime,.2);
  breeze.setTargetAtTime(.127+Math.sin(t*.42)*.045,ac.currentTime,.28);
  brook.setTargetAtTime(water*.19,ac.currentTime,.2);
  if(soon<t){
   soon=t+2+Math.random()*6;
   if(day>.39&&!rainfall){tone(1520,2380,.194,.035);tone(2410,1720,.267,.022,.167)}
   else tone(3050,3440,.136,.016);
  }
  if(player?.moving&&t>foot){
   foot=t+.33;tone(player.swim?385:96,39,.111,.117);
  }
 }
 return {play,ambient,wake};
}
