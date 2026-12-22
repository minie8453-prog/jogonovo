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
  if(k==='cow'||k==='deer'||k==='sheep'||k==10||k==6)
   return voice(a,b*1.52,b,d+(n-1)*t,.195*gain,[482,947,2010],k==='cow'?.09:.4);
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
 // Excitação glótica, ar e três ressonâncias que se deslocam com a abertura da boca.
 // A variação de frequência é contínua entre os pulsos, inclusive nos uivos.
 function voice(low,peak,end,len,level,formants,rough=.16,delay=0){
  const rate=ac.sampleRate,n=Math.ceil(len*rate),buf=ac.createBuffer(1,n,rate),a=buf.getChannelData(0);
  const jitter=.95+Math.random()*.1,twice=Math.PI*2,filters=formants.map((freq,i)=>{
   const decay=Math.exp(-Math.PI*(69+i*54+rough*141)/rate);
   return {freq,b:0,c:decay*decay,d:decay,x:0,y:0,g:(1-decay)*[1,.64,.31][i]};
  });
  let phi=0,air=0,full=.001;
  for(let i=0;i<n;i++){
   const u=i/n,t=i/rate,open=Math.sin(Math.PI*u**.66);
   const pitch=(low*(1-u)+end*u+(peak-.66*low-.34*end)*open**2);
   air=air*.91+(Math.random()-.5)*.19;
   phi+=pitch*jitter*(1+.021*Math.sin(36*t)+rough*(.18*Math.sin(t*106)+air))/rate;
   const v=phi%1;
   const pulse=v<.58?Math.sin(v*Math.PI/.58)**2:0;
   const breath=(Math.random()-.5)*(.067+rough*.29+.33*u**5);
   const source=(pulse-.29)*(1+rough*Math.sin(phi*Math.PI))+breath;
   let out=0;
   for(const f of filters){
    if(!(i%64))f.b=2*f.d*Math.cos(f.freq*twice*(.74+.26*open)/rate);
    const y=f.g*source+f.b*f.x-f.c*f.y;
    f.y=f.x;f.x=y;out+=y;
   }
   const env=Math.min(1,t/.023)*(1-u**1.4)*(.63+.37*open);
   a[i]=env*(out+source*.061);full=Math.max(full,Math.abs(a[i]));
  }
  const src=ac.createBufferSource(),g=ac.createGain();src.buffer=buf;
  g.gain.value=level/full;src.connect(g).connect(vol);src.start(ac.currentTime+delay);
 }
 function reaction(id,dead){
  const info=calls[id];if(!info)return;
  const wolf=id==='12'||id==='13'||id==='10',rock=id==='14'||id==='8';
  const hz=rock?57:wolf?id==='13'?156:111:Math.min(1100,info[0]*.88);
  const length=(dead?.56:.23)*(wolf||rock?1.64:1);
  if(rock){wash(856,74,length,.42);tone(141,38,length,.17)}
  const formants=rock?[260,515,1300]:wolf?[492,948,1871]:hz>530?[1330,3060,4140]:[596,1340,2190];
  voice(hz,hz*(dead?1.28:1.78),hz*(dead?.46:.85),length,dead?.27:.192,formants,rock?.72:wolf?.49:.24);
  wash(1460,177,.17,.23);
 }
 const lastImpact=new Map();
 function impact(k){
  // Vários estilhaços da mesma rajada compartilham o impacto.
  if(ac.currentTime-(lastImpact.get(k)??-1)<.115)return;
  lastImpact.set(k,ac.currentTime);
  if(k==='ember'||k==='stone'||k==='quake'){
   const fire=k==='ember';
   tone(153,31,.73,.32,0,'triangle');tone(92,29,1.04,.253,.062);
   wash(fire?5090:1821,93,.48,.64);wash(701,82,1.37,.74,.09);
   for(let i=0;i<6;i++)wash(fire?3341:871,197,.132,.235,.086+i*.087);
  }else if(k==='ice'){
   wash(7410,363,.32,.49);tone(338,52,.289,.19,0,'triangle');
   [1502,2659,940,3040,1820,1179,841].forEach((f,i)=>tone(f,f*.78,.3+i*.038,.063/(1+.18*i),i*.037));
  }else{
   const freq=k==='dart'?1256:k==='hex'?428:753;
   tone(freq,93,.19,.105,0,'triangle');tone(freq*1.62,freq*.6,.32,.066,.02);wash(2140,118,.184,.2);
  }
 }
 function play(name){
  if(!vol)return;
  if(name?.startsWith('impact-'))return impact(name.slice(7));
  if(name?.startsWith('pain-')||name?.startsWith('fall-'))return reaction(name.slice(5),name.startsWith('fall-'));
  if(name?.startsWith('call-'))return call(name.slice(5));
  if(name==='counter'){wash(1490,103,.18,.46);tone(249,55,.32,.19,.036,'triangle');return}
  if(name?.startsWith('charge-')){
   const freq=({energy:217,storm:88,ice:678,ember:130,mend:288,bloom:432,gale:375,well:106})[name.slice(7)];
   if(freq){
    wash(393,2100,.58,.126);
    for(let i=0;i<3;i++)tone(freq*(1+i*.5),freq*(2+i),.57,.07/(1+i*.59),i*.107);
   }
   return;
  }
  switch(name){
   case 'power':tone(91,223,.55,.11);tone(217,453,.41,.076,.18);return;
   case 'alarm':tone(428,367,.29,.085);tone(428,367,.29,.085,.39);return;
   case 'wetHit':tone(125,45,.25,.15);wash(560,86,.31,.39);return;
   case 'lance':wash(284,1104,.21,.36);tone(230,78,.14,.08);return;
   case 'ward':tone(114,453,.66,.107);wash(835,144,.7,.31);tone(246,819,.48,.061,.063);return;
   case 'harpoon':tone(634,128,.13,.109,0,'triangle');wash(2160,220,.35,.33);tone(222,75,.22,.086,.04);return;
   case 'hatch':tone(131,58,.16,.14);wash(611,106,.47,.44,.07);return;
   case 'ping':tone(979,1004,.66,.069);tone(982,1008,.72,.028,.23);return;
   case 'sonar':tone(130,55,.43,.153);tone(656,391,.92,.072);tone(643,344,.79,.035,.17);return;
   case 'roar-fire':case 'roar-ice':{
    const ice=name==='roar-ice';
    voice(ice?123:89,ice?344:223,ice?224:128,1.23,.36,[478,962,1672],.32);
    voice(71,102,53,.78,.218,[367,810,1596],.72,.08);
    wash(767,197,1.12,.43);
    if(ice)tone(1774,1298,.721,.067,.39);
    return;
   }
   case 'fire-breath':case 'frost-breath':{
    const ice=name==='frost-breath';
    voice(95,116,64,1.62,.22,[271,709,1157],.62);
    for(let i=0;i<5;i++){
     wash(ice?6400:1640,ice?1274:70,.684,ice?.14:.47,i*.302);
     if(ice)tone(1253+i*136,921,.42,.034,i*.267);
    }return;
   }
   case 'roar-stone':voice(49,84,36,1.09,.32,[297,675,1128],.8);tone(81,46,.87,.19);wash(747,118,.856,.47);return;
   case 'grind':wash(1201,93,.64,.41);tone(118,57,.21,.124);wash(548,173,.24,.36,.17);return;
   case 'snarl-fire':case 'snarl-ice':voice(87,117,78,.64,.26,[331,718,1239],.66);wash(877,341,.41,.285);return;
   case 'wolf-bite':voice(164,245,71,.34,.282,[637,1030,1968],.46);wash(2038,96,.155,.39,.27);return;
   case 'pounce':tone(139,34,.45,.26);wash(1173,88,.51,.6);return;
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
  else if(name==='hurt'){
   tone(173,41,.31,.201,0,'triangle');wash(2187,150,.198,.309);
   const a=Math.random();
   voice(142,188+a*48,76,.32+.12*a,.397,a>.5?[789,1220,2440]:[543,1078,2340],.19,.027);
   wash(1590,367,.241,.155,.217);
  }
  else if(name==='hit'||name==='harvest'){tone(227,37,.183,.27,0,'triangle');if(name==='harvest')tone(728,984,.23,.075,.067)}
  else if(name==='miss')tone(342,48,.16,.072);
  else if(name==='eat')tone(320,690,.136,.146);
  else tone(632,478,.093,.057);
 }
 function ambient(t,rainfall,day,g,rainVolume=55){
  if(!vol||ac.state!=='running')return;
  let player=g?.p;
  if(player?.dive){
   rain.setTargetAtTime(0,ac.currentTime,.16);
   breeze.setTargetAtTime(.013,ac.currentTime,.16);
   brook.setTargetAtTime(.078,ac.currentTime,.2);
   if(t>foot){
    const drive=player.pilot&&player.battery>0;
    foot=t+(drive?.56:2.32);
    if(drive)tone(71,player.moving?98:70,.82,.036);
    else{
     wash(259,446,1.13,.068);
     for(let i=0;i<5;i++)tone(245+i*25,477+i*46,.111,.019,.78+i*.087);
    }
   }
   return;
  }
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
