'use strict';
function ForestSound(){
 let ac,vol,breeze,rain,brook,soon=0,foot=0,drop=0,cry=0,kind=0;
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
    ac=new AudioContext();vol=ac.createGain();if(ac.createDynamicsCompressor){
     const limiter=ac.createDynamicsCompressor();
     limiter.threshold.value=-12;limiter.knee.value=8;limiter.ratio.value=8;
     limiter.attack.value=.004;limiter.release.value=.22;
     vol.connect(limiter).connect(ac.destination);
    }else vol.connect(ac.destination);
    breeze=noise(396,'lowpass');rain=noise(1550,'lowpass');brook=noise(878,'bandpass');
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
 function wash(freq,end,len,level,delay=0){
  const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),samples=buf.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(1-i/samples.length)**2;
  const f=ac.createBiquadFilter(),v=ac.createGain(),src=ac.createBufferSource(),start=ac.currentTime+delay;
  src.buffer=buf;f.type='lowpass';f.frequency.setValueAtTime(freq,start);
  f.frequency.exponentialRampToValueAtTime(end,start+len);v.gain.value=level;
  src.connect(f).connect(v).connect(vol);src.start(start);
 }
 // Frequências, duração, repetições e intervalo por espécie.
 const calls={
  cow:[121,79,1.23,1,0],sheep:[340,223,.38,3,.17],hen:[709,367,.122,4,.143],
  deer:[536,244,.64,2,.41],maca:[1891,536,.345,2,.34],turtle:[184,237,.18,2,.29],
  0:[847,1144,.14,2,.157],1:[434,812,.51,3,.081],2:[266,213,.63,3,.156],
  3:[1202,522,.083,5,.092],4:[151,282,.31,2,.3],5:[312,799,1.1,1,0],
  6:[208,119,.26,2,.156],7:[2451,3711,.12,3,.135],8:[83,41,.58,2,.26],
  9:[551,328,.76,3,.241],10:[222,86,.234,2,.221],11:[599,235,.12,3,.1],
  12:[132,357,1.33,1,0],13:[216,515,1.41,1,0],14:[98,34,.84,3,.28],15:[1440,186,.188,4,.077]
 };
 function call(k,gain=1){
  if(!calls[k])return;
  const [a,b,d,n,t]=calls[k],jitter=.96+.08*Math.random(),amp=Math.max(.001,gain)*(a>800?.044:.108);
  for(let i=0;i<n;i++){
   const v=(i%2?.87:1)*jitter;
   tone(a*v,b*v,d,amp,i*t,'triangle');
   tone(a*1.985*v,b*2.04*v,d*.89,amp*.29,i*t+.022);
  }
  if(['3','6','8','10','11','14','maca','turtle'].includes(String(k)))wash(a*7,149,d+.16,.32*gain);
  if(k==12||k==13){
   tone(b*.94,b*.56,1.47,amp*.74,.59,'triangle');
   tone(a*.79,a*.47,1.63,amp*.87,.1);wash(805,98,1.48,gain*.43);
   if(k==13)tone(1474,986,1.03,.042*gain,.46);
  }
 }
 function play(name){
  if(!vol)return;
  if(name?.startsWith('call-'))return call(name.slice(5));
  if(name==='counter'){wash(1490,103,.18,.46);tone(249,55,.32,.19,.036,'triangle');return}
  if(name?.startsWith('charge-')){
   const freq=({energy:217,storm:88,ice:678,ember:130,mend:288,bloom:432,gale:375,well:106})[name.slice(7)];
   if(freq){tone(freq,freq*2,.58,.066);tone(freq*1.5,freq*3,.45,.044,.11)}
   return;
  }
  switch(name){
   case 'cast-dart':tone(1540,387,.192,.088,0,'triangle');tone(2041,673,.106,.047,.034);return;
   case 'hinges':tone(183,368,.27,.061,0,'triangle');wash(370,97,.17,.44,.245);return;
   case 'draw':tone(153,456,.447,.046,0,'triangle');wash(1540,670,.386,.08);return;
   case 'loose':tone(380,91,.271,.17,0,'triangle');wash(4304,500,.227,.29);return;
   case 'thud':tone(198,64,.166,.131);wash(866,144,.152,.26);return;
   case 'cast-energy':tone(926,146,.44,.151,0,'triangle');tone(1390,508,.34,.086,.033);return;
   case 'cast-storm':
    wash(7300,180,.45,.67);wash(685,81,1.7,.91,.14);
    for(let i=0;i<4;i++)tone(135-i*15,27,1,.26,i*.13,'triangle');return;
   case 'cast-ice':
    wash(8900,2100,.44,.18);
    [1180,2370,1720,3190].forEach((f,i)=>tone(f,f*.95,.53,.076,i*.055));return;
   case 'cast-ember':wash(1600,85,.91,.81);tone(225,42,.69,.302,0,'triangle');return;
   case 'cast-mend':
    for(let j=0;j<7;j++){wash(1100+j*346,381,.193,.31,j*.053);tone(189+j*36,89,.164,.127,j*.063,'triangle')}return;
   case 'cast-gale':case 'gust':wash(395,3890,.396,.44);wash(4480,638,.48,.33,.208);return;
   case 'cast-bloom':[440,554,659,880,1108].forEach((v,i)=>tone(v,v,.78,.103,i*.112));return;
   case 'cast-well':tone(373,39,1.56,.13,0,'triangle');tone(77,450,1.7,.091);wash(1269,140,1.7,.35);return;
   case 'bat':tone(628,3160,.24,.074,0,'triangle');tone(2671,1032,.31,.044,.193);wash(654,155,.61,.34);return;
   case 'hex':tone(681,147,.57,.089,0,'sawtooth');return;
   case 'quake':wash(1041,98,.663,.61);tone(118,32,.652,.261);return;
  }
  if(typeof name==='string'&&name.startsWith('swish-')){
   if(!vol)return;
   let sharp=name==='swish-sword',len=sharp?.185:.231;
   const a=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),arr=a.getChannelData(0);
   for(let j=0;j<arr.length;j++)arr[j]=(Math.random()*2-1)*Math.sin(Math.PI*j/arr.length)**2;
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();
   src.buffer=a;filter.type='bandpass';filter.frequency.value=sharp?3200:1420;
   filter.frequency.exponentialRampToValueAtTime(260,ac.currentTime+len);g.gain.value=sharp?.257:.184;
   src.connect(filter).connect(g).connect(vol);src.start();return;
  }
  if(['sand','earth','stone','vein'].includes(name)){
   if(!vol)return;
   const [freq,len,amp]={earth:[544,.251,.54],sand:[2604,.322,.189],stone:[1198,.139,.41],vein:[1850,.173,.339]}[name];
   const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),arr=buf.getChannelData(0);
   for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*(1-i/arr.length)**2;
   const f=ac.createBiquadFilter(),src=ac.createBufferSource(),g=ac.createGain();
   src.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.frequency.exponentialRampToValueAtTime(freq*.31,ac.currentTime+len);
   g.gain.value=amp;src.connect(f).connect(g).connect(vol);src.start();
   if(name==='stone'||name==='vein'){
    tone(445,122,.124,.153,0,'triangle');tone(927,726,.175,.077,.032);
    if(name==='vein'){tone(1175,1175,.36,.073,.05);tone(1760,1760,.51,.041,.103)}
   }else tone(name==='earth'?142:267,48,.18,.126,0,'triangle');
   return;
  }
  if(name==='channel'){tone(189,663,.53,.045);tone(371,873,.44,.022,.128);return}
  if(name==='cast'){tone(926,146,.44,.151,0,'triangle');tone(1390,508,.34,.086,.033);return}
  if(name==='mineral'){tone(1440,1089,.165,.081,0,'triangle');tone(2713,2622,.31,.043,.016)}
  else if(name==='wood'){tone(169,69,.141,.21,0,'triangle');tone(422,121,.089,.106,.024,'triangle')}
  else if(name==='pulse')tone(721,93,.15,.143,0,'triangle');
  else if(name==='craft'||name==='return')[392,493.88,587,784].forEach((v,i)=>tone(v,v,.56,.103,i*.078));
  else if(name==='hurt'){tone(155,39,.32,.192,0,'triangle');wash(2030,150,.211,.34);tone(92,42,.31,.14,.17);tone(185,101,.19,.062,.03,'triangle')}
  else if(name==='hit'||name==='harvest'){tone(227,37,.183,.27,0,'triangle');if(name==='harvest')tone(728,984,.23,.075,.067)}
  else if(name==='miss')tone(342,48,.16,.072);
  else if(name==='eat')tone(320,690,.136,.146);
  else tone(632,478,.093,.057);
 }
 function ambient(t,rainfall,day,g,rainVolume=55){
  if(!vol||ac.state!=='running')return;
  let player=g?.p;
  if(player&&t>cry){
   cry=t+1.9+Math.random()*2.2;
   const herd=[...(g.mobs||[]),...(g.animals||g.sim?.animals||[])].filter(m=>m.hp>0&&World.distance(player,m)<21);
   if(herd.length){
    const m=herd[kind++%herd.length];
    call(m.kind??m.type,.71*(1-World.distance(player,m)/22));
   }
  }
  rainfall*=rainVolume/55;
  const water=g?Math.max(0,1-Math.abs(g.w.river(player.x,player.z))/9):.23;
  const indoors=player&&g.s.base['r'+World.key(Math.round(player.x/3),Math.round(player.z/3))];
  rain.setTargetAtTime(rainfall*(indoors?.008:.018+.003*Math.sin(t*.83)),ac.currentTime,.32);
  if(rainfall>.23&&t>drop){
   drop=t+.104+Math.random()*.51;
   const q=indoors?396:803+Math.random()*671;
   tone(q,q*1.4,.059+.055*Math.random(),rainfall*.009,0,'triangle');
  }
  breeze.setTargetAtTime(.127+Math.sin(t*.42)*.045,ac.currentTime,.28);
  brook.setTargetAtTime(water*.19,ac.currentTime,.2);
  if(soon<t){
   soon=t+2+Math.random()*6;
   if(day>.39&&rainfall<.06){tone(1520,2380,.194,.035);tone(2410,1720,.267,.022,.167)}
   else tone(3050,3440,.136,.016);
  }
  if(player?.moving&&t>foot){
   foot=t+.33;tone(player.swim?385:96,39,.111,.117);
  }
 }
 return {play,ambient,wake};
}
