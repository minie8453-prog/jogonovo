'use strict';
// Grupos locais e transitórios. O anfitrião decide a rota e envia apenas a pose.
const Wildlife=(()=>{
 const {sin,cos,atan2,PI,max,min,hypot,floor,abs}=Math;
 function create(W,w,players,solid,ground,s={day:1}){
  const animals=[],impacts=[],active=new Set(),state=new WeakMap(),seed=w.seed+7351;
  let scan=0,sight=38;s.hunted??={};
  function impact(m,p,enemy){
   const dead=m.hp<=0,life=dead?1.66:.49;
   const angle=Math.atan2(m.x-p.x,p.z-m.z);
   const body=enemy&&!dead?{x:m.x,y:m.y,z:m.z,h:m.h,type:m.type}:{...m};
   impacts.push({life,left:life,dead,enemy,m:body,dx:sin(angle),dz:-cos(angle)});
   if(impacts.length>12)impacts.shift();
  }
  function hit(m,p,damage,say){
   if(!animals.includes(m))return;
   m.hp-=damage;const a=state.get(m);
   m.flinch=.39;
   impact(m,p,false);
   a.pace=3.6;a.angle=atan2(p.x-m.x,m.z-p.z);a.turn=2;
   if(m.hp>0)return say(p,W.names[m.kind]+' · '+m.hp+' PV','pain-'+m.kind);
   const yieldMeat=m.kind==='cow'?4:m.kind==='hen'||m.kind==='maca'?1:2;
   animals.splice(animals.indexOf(m),1);s.hunted[m.id]=s.day+2;
   W.give(p,'meat',yieldMeat);p.xp+=5;
   say(p,'+'+yieldMeat+' carne fresca · Prepare na fogueira','fall-'+m.kind);
  }
  function populate(){
   const wanted=new Set(),party=players(),near=(x,z,r)=>party.some(p=>hypot(p.x-x,p.z-z)<r);
   const limit=sight<=38?14:min(52,Math.ceil(sight*.47)),R=Math.ceil(sight/25);
   const candidates=new Map();
   function group(id,x,z,species,count){
    if(!near(x,z,sight))return;
    const d=min(...party.map(a=>hypot(a.x-x,a.z-z)));
    candidates.set(id,{id,x,z,species,count,d});
   }
   function spawn({id,x,z,species,count}){
    if(!near(x,z,sight))return;
    wanted.add(id);
    if(active.has(id))return;
    for(let n=0;n<count&&animals.length<limit;n++){
     const tag=id+'/'+n;if(s.hunted[tag]>s.day)continue;
     const rnd=v=>W.hash(floor(x*4)+n,floor(z*4)+v,seed);
     for(let i=0;i<6;i++){
      const a=(n*.382+i*.271)*PI*2+3*rnd(7),d=.64+n*1.22+i*.33;
      const X=x+sin(a)*d,Z=z+cos(a)*d,y=ground(X,Z);
      if(w.wet(X,Z)||y<.23||w.local(X,Z)||solid(X,Z,{y})||animals.some(m=>hypot(X-m.x,Z-m.z)<1.06))continue;
      const small=['hen','maca','turtle'].includes(species);
      const m={id:tag,k:'animal',hp:small?16:species==='cow'?65:38,h:small?.72:1.68,kind:species,x:X,z:Z,y,yaw:rnd(2)*6.28,phase:rnd(1)*6.28,step:0,run:0,graze:0,size:.86+.21*rnd(4)};
      state.set(m,{id,x,z,turn:0,angle:m.yaw,pace:0,time:rnd(9)*4,next:0,rnd});animals.push(m);
      break;
     }
    }
   }
   group('quintal',-2,-8,'hen',3);
   group('campo',-10,-12,'cow',2);
   for(const p of party)for(let i=floor(p.x/25)-R;i<=floor(p.x/25)+R;i++)for(let j=floor(p.z/25)-R;j<=floor(p.z/25)+R;j++){
    const x=i*25+4+17*W.hash(i,j,seed),z=j*25+4+17*W.hash(i,j,seed+1);
    if(hypot(x,z)<20||!near(x,z,sight)||w.land.precinct(x,z,11)||W.hash(i,j,seed+2)>.61)continue;
    const b=w.biome(x,z),q=W.hash(i,j,seed+7);
    if(b===3&&q>.29)continue;
    const area=w.regions.zone(x,z);
    if(area?.k)continue;
    const k=area?.k===0?(q>.5?'maca':'turtle'):[q<.48?'cow':q<.79?'hen':'sheep',q<.83?'deer':'hen',q<.88?'sheep':'deer','sheep',q<.63?'hen':'deer'][b];
    group(W.key(i,j),x,z,k,k==='hen'?3:1+(q>.25));
   }
   for(const p of party){
    const q=w.regions.zone(p.x,p.z);
    if(q?.k!==0)continue;
    for(const [n,[u,v,r]] of q.islands.entries())group(q.id+'t'+n,q.x+u,q.z+v,n%2?'turtle':'maca',2);
   }
   // As manadas mais próximas têm preferência. Conserve as já visíveis no desempate.
   let slots=limit;
   for(const a of candidates.values())if(active.has(a.id))a.d-=8;
   for(const q of [...candidates.values()].sort((a,b)=>a.d-b.d)){
    if(slots<=0)break;
    spawn(q);slots-=q.count;
   }
   active.clear();
   for(let i=animals.length-1;i>=0;i--){
    const m=animals[i],id=state.get(m).id;
    if(!wanted.has(id)&&(!near(m.x,m.z,sight+7)||animals.length>=limit&&!near(m.x,m.z,sight*.65)))animals.splice(i,1);
    else active.add(id);
   }
  }
  function tick(dt,night){
   for(let i=impacts.length-1;i>=0;i--)if((impacts[i].left-=dt)<=0)impacts.splice(i,1);
   if((scan-=dt)<=0){scan=1.36;populate()}
   const party=players();
   for(const m of animals){
    m.flinch=max(0,(m.flinch||0)-dt);
    const a=state.get(m),bird=m.kind==='hen';
    a.time+=dt;a.turn-=dt;
    const p=party.length===2&&W.distance(m,party[1])<W.distance(m,party[0])?party[1]:party[0];
    const alarm=W.distance(p,m)<(m.kind==='deer'?5.4:bird?1.92:2.48)&&abs(p.y-m.y)<2.65;
    if(alarm){
     a.angle=atan2(p.x-m.x,m.z-p.z);a.pace=bird?1.99:m.kind==='deer'?4.32:2.43;a.turn=.65;
    }else if(a.turn<=0){
     const roll=a.rnd(++a.next+12);
     a.turn=1.54+2.68*a.rnd(a.next+16);
     if(hypot(m.x-a.x,m.z-a.z)>5){a.angle=atan2(m.x-a.x,a.z-m.z);a.pace=.81}
     else{a.angle=roll*6.283;a.pace=roll<(night?.74:.42)?0:bird?.44:.65}
    }
    const d=a.angle-m.yaw;
    m.yaw+=atan2(sin(d),cos(d))*min(1,dt*(alarm?10:4.4));
    if(m.kind==='turtle')a.pace=min(.5,a.pace);
    const X=m.x-sin(m.yaw)*dt*a.pace,Z=m.z+cos(m.yaw)*dt*a.pace;
    if(a.pace>0){
     const y=ground(X,Z);
     if(y<.18||abs(y-m.y)>.445||w.wet(X,Z)||solid(X,Z,m)||animals.some(o=>o!==m&&hypot(o.x-X,o.z-Z)<(bird?.51:1.08)&&hypot(o.x-X,o.z-Z)<W.distance(m,o))){
      a.pace=0;a.turn=.4;a.angle=m.yaw+2.18;
     }else{m.x=X;m.z=Z;m.y=y;m.step+=a.pace*dt*(bird?10.2:4.62)}
    }else m.y=ground(m.x,m.z);
    m.run+=(min(1,a.pace*1.35)-m.run)*min(1,dt*9);
    m.graze+=((a.pace?0:.81+.19*cos(a.time*(bird?12:3)))-m.graze)*min(1,dt*5);
   }
  }
  return {animals,impacts,impact,tick,hit,set sight(v){sight=min(110,max(38,v))}};
 }
 const dark=0x392937,cream=0xffecce,black=0x291f28,ochre=0xd3823e,rose=0xe29681;
 const sides=[-1,1];
 function model(g,m,t){
  const {kind:k,step,run,graze,size}=m,T=t+m.phase;
  const bird=k==='hen',sheep=k==='sheep',cow=k==='cow',stag=k==='deer';
  const walk=sin(step)*run,bob=run*abs(cos(step))*.067;
  const recoil=sin(PI*(m.flinch||0)/.39),fall=m.fall||0;
  g.place(m.x,m.y+.127*recoil,m.z,m.yaw,size*(sheep?.76:1)*max(.004,1-max(0,(fall-.76)/.24)**2));
  if(recoil>0||fall){
   let pose;
   g.joint([0,0,0],0,-.31*recoil,1.52*min(1,fall*2.1)+.128*recoil,()=>{pose=g.axes});
   g.axes=pose;
  }
  if(k==='turtle'){
   g.ball(0,.234,0,.391,.252,.515,0x33756a);
   g.ball(0,.182,.527,.158,.127,.191,0x8baf61);
   for(const j of sides){
    g.gem(j*.123,.213,.602,.028,.026,.032,black);
    for(const i of sides)g.gem(.341*j,.103,.291*i+.087*walk*j,.164,.074,.182,0x709449);
    for(let i=-1;i<=1;i++)g.gem(.127*j,.412-.053*i*i,.223*i,.131,.091,.158,i?0x557739:0x82a14b);
   }
   return;
  }
  if(k==='maca'){
   g.joint([0,.349+run*(.64+.2*sin(T*3)),0],0,.46*run,0,()=>{
    g.ball(0,0,0,.173,.266,.201,0xe84829);g.ball(0,.218,.121,.16,.162,.18,0xf14223);
    g.gem(0,.193,.286,.093,.124,.103,black);g.gem(0,-.19,-.217,.132,.286,.12,0x227bc3);
    for(const j of sides){
     g.gem(.122*j,.25,.205,.041,.047,.042,cream);g.gem(.154*j,.25,.219,.023,.025,.027,black);
     g.joint([.13*j,.067,0],0,0,j*(.22+run*(1.32+sin(T*17)*.87)),()=>{
      g.gem(0,-.127,0,.083,.198,.142,0xfab72e);
      for(let i=0;i<4;i++)g.gem(.044*j,-.214-i*.021,.074-.06*i,.042,.156,.072,0x1d8fc9);
     });
    }
   });return;
  }
  if(bird){
   for(const j of sides){
    const z=-j*walk*.123,y=.039+max(0,j*sin(step+1.57))*.115*run;
    g.log([.078*j,.3,0],[.075*j,y,z],.026,.017,ochre,5);
    for(const i of sides)g.log([.075*j,y,z],[.075*j+i*.051,y-.029,z+.113],.022,.009,ochre,4);
   }
   g.joint([0,.314+bob,0],0,graze*.34,.063*walk,()=>{
    g.piece('hen-torso',b=>{
     b.ball(0,0,0,.19,.205,.27,cream);
     for(let j=-1;j<=1;j++)b.log([0,0,-.155],[.105*j,.233,-.364+.04*j*j],.109,.02,j?ochre:dark,6);
    });
    for(const j of sides)g.joint([.134*j,.06,.04],0,.09,j*(.11+run*.53*(1+sin(step*2))),()=>{
     g.ball(.061*j,-.05,-.074,.076,.128,.18,0xd67e37,7,7,4);
     for(let i=0;i<3;i++)g.gem(.103*j,-.037-i*.031,-.112+i*.047,.049,.067,.11,0xf2b666);
    });
    g.joint([0,.024,.158],.28*sin(T*2.2),graze*1.91+.11*walk,0,()=>g.piece('hen-face',b=>{
     b.log([0,0,0],[0,.213,.088],.149,.103,cream);
     b.ball(0,.205,.082,.124,.132,.12,cream);
     b.log([0,.2,.166],[0,.164,.313],.069,0,0xffa321,5);
     b.gem(0,.109,.198,.033,.064,.034,0xc32e26);
     for(const j of sides)b.gem(.105*j,.226,.132,.025,.026,.024,black);
     for(let i=-1;i<=1;i++)b.gem(0,.333-.029*i*i,.074+i*.065,.045,.073,.054,0xdd3424);
    }));
   });
   return;
  }
  const coat=cow?0xf9e6c7:sheep?0xfff1d9:0xc67948,leg=sheep?0x664637:stag?0x9c5536:cream;
  const width=stag?.28:.44,length=stag?.633:.789;
  for(const i of sides)for(const j of sides){
   const x=width*.61*j,z=length*.63*i,d=i*j,stepZ=walk*d*.251,raise=max(0,cos(step)*d)*run*.192;
   const knee=[x,.493+raise*.47,z-.11*i+stepZ*.49],foot=[x,.105+raise,z+stepZ];
   g.log([x,.942+bob,z],knee,stag?.112:.178,stag?.062:.094,leg,7);
   g.log(knee,foot,stag?.067:.097,stag?.046:.075,i===-1&&cow?dark:leg,7);
   g.ball(x,.082+raise,z+stepZ+.014,stag?.067:.11,.088,stag?.097:.14,black,7,6,3);
  }
  g.joint([0,.965+bob+.016*sin(T*2.5),0],0,.071*graze,.039*walk,()=>{
   g.piece(k+'-torso',b=>{
    const d=stag?.339:.469;
    b.loft([[-length,0,0,0,.047],[-length*.84,width*.83,d*.81,0,.034],[-length*.45,width,d],[-length*.1,width*.965,d*.95,0,.009],[length*.47,width*.991,d*1.022,0,.016],[length*.84,width*.762,d*.83,0,.046],[length,0,0,0,.064]],coat,14,7,true,2,1,.42);
    if(sheep)for(let i=0;i<17;i++){
     const a=2.4*i,z=(i-8)*.076,w=.376*Math.sqrt(1-z*z/.59);
     b.ball(sin(a)*w,cos(a)*w,z,.205,.21,.259,cream,7,7,4);
    }
    if(cow)for(const j of sides){
     b.ball(j*.328,.128,-j*.223,.127,.263,.293,dark,7,8,5);
     b.ball(j*.304,-.069,j*.397,.084,.168,.176,dark,7,7,4);
     b.ball(j*.147,.365,j*.211,.199,.087,.242,dark,7,7,4);
    }
    if(stag)for(const j of sides)for(let n=0;n<6;n++){
     const z=n*.1-.38,y=.062+.06*(n%2);
     b.gem(j*width*Math.sqrt(1-z*z/(length*length)-y*y/.115),y,z,.024,.029,.032,cream);
    }
   });
   const tail=[.17*sin(T*2.39),stag?.24:-.439,-length-.164];
   g.log([0,.145,-length+.078],tail,.067,.036,coat);
   g.gem(...tail,.088,.136,.092,cow?dark:cream);
   g.joint([0,.066,length*.599],.149*sin(T*1.5),graze*(stag?1.78:1.51)+.052*walk,0,()=>{
    const rise=stag?.651:.255;
    g.piece(k+'-head',b=>{
     b.log([0,0,0],[0,rise,.454],stag?.214:.3,stag?.146:.226,coat,9,7);
     b.ball(0,rise,.495,.249,.287,.269,sheep?dark:coat);
     b.ball(0,rise-.103,.709,.216,.144,.165,cow?rose:sheep?0x533e42:dark);
     for(const j of sides){
      b.gem(.093*j,rise-.101,.852,.036,.027,.024,black);
      b.ball(.179*j,rise+.04,.654,.054,.07,.053,black,7,6,4);
      b.gem(.189*j,rise+.068,.696,.015,.019,.014,0xfff7e1,2);
      b.log([.158*j,rise+.135,.44],[j*.449,rise+(stag?.377:.186),.404],.103,.026,dark,6);
      if(cow||stag){
       const tip=[.271*j,rise+(stag?.728:.39),.235];
       b.log([.155*j,rise+.195,.407],tip,.062,.014,stag?0x754437:0xffedba,6);
       if(stag)for(let i=0;i<2;i++)b.log([.212*j,rise+.41+i*.147,.34],[j*(.419-.114*i),rise+.59+.135*i,.49],.038,.006,0x754437,5);
      }
     }
     if(cow)b.gem(.077,rise+.163,.673,.109,.153,.068,dark);
     if(sheep)b.ball(0,rise+.204,.479,.273,.14,.264,cream);
    });
   });
  });
 }
 return {create,model};
})();
if(typeof module!=='undefined')module.exports=Wildlife;
