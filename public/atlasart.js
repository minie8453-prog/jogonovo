'use strict';
const AtlasArt=(()=>{
 const fauna=typeof Fauna==="undefined"?require("./fauna"):Fauna;
 const {sin,cos,sqrt,PI,max,min,abs,atan2}=Math;
 const A=typeof Arcana==='undefined'?require('./arcana'):Arcana;
 const art=typeof Art==='undefined'?require('./models'):Art;
 const dark=0x392c30,timber=0x644235,honey=0xde9846,light=0xffda81,steel=0x4e5865,bone=0xffebbc;
 const glow=k=>parseInt(A.spells[k].color.slice(1),16);
 function landmark(g,n,detail){
  const {x,y,z,k,variant:v}=n;
  if(!['smith','sage','well','sign','cottage'].includes(k))return false;
  g.place(x,y,z,(n.rot||0)*PI/2);
  const wood=(x,y,z,w,h,d,c=timber,r=0)=>g.box(x,y,z,w,h,d,c,12,r);
  const tile=[0x963e32,0x35615e,0x53637c][v],wall=[0xc38e5b,0xe2c58d,0xbaba9b][v];
  const sides=[-1,1];
  if(k==='cottage'){
   g.box(0,.27,0,5.79,1.1,5.24,0x695f59);
   g.box(0,1.87,0,5.52,2.56,5.064,wall);
   for(const s of sides){
    const Z=s*2.55;
    g.tri([-2.76,3.1,Z],[2.76,3.1,Z],[0,5.07,Z],wall);
    for(let j=0;j<6;j++)wood(s*(j+.5)*.528,5.136-(j+.5)*.385,0,.739,.18,6.06,art.tint(tile,1-.046*j),-s*.611);
    for(const b of sides){
     wood(2.725*b,1.9,Z,.24,2.75,.24);
     wood(s*1.545,4.015,b*2.986,3.98,.173,.215,dark,-s*.63);
     wood(2.744*b,2.38,Z*.53,.21,1.989,.171);
    }
    wood(0,3.08,Z,5.76,.248,.192);
    wood(0,1.166,Z,5.54,.162,.13);
    wood(s*2.723,2.97,0,.274,.182,5.7);
    g.disc(0,4.052,Z,.374,.143,dark);
    g.disc(0,4.052,Z+s*.082,.284,.074,light,2);
    wood(0,4.052,Z+s*.145,.064,.636,.087);
    wood(0,4.052,Z+s*.145,.615,.069,.086);
   }
   wood(0,5.177,0,.241,.251,6.276,dark);
   g.box(1.694,4.296,-1.34,.647,2.74,.597,0x72605a);
   for(let j=0;j<2;j++)g.box(1.694,5.38+.294*j,-1.34,.786,.144,.753,0x493f41);
   if(!detail)return true;
   // As faixas de tecido, floreiras e treliças mudam conforme a oficina.
   if(v!==1){
    for(let i=-5;i<=5;i++){
     const c=i%2?tile:0xdcb97b;
     g.joint([i*.371,2.793,3.058],0,.298,0,()=>g.box(0,0,0,.37,.066,1.224,c));
     g.box(i*.371,2.51,3.613,.371,.22,.027,c);
     g.tri([i*.371-.18,2.414,3.62],[i*.371+.18,2.414,3.62],[i*.371,2.287,3.626],c);
    }
   }else{
    for(let j of [-1,1]){
     wood(j*2.24,1.463,2.9,.119,2.93,.122);
     g.gem(j*2.24,2.708,3.12,.159,.268,.158,light,2,7);
     for(let i=0;i<7;i++){
      const x=j*(2.27+sin(i*2.8)*.143);
      g.ball(x,.32+.267*i,3.012,.194,.228,.156,i%2?0x3e7249:0x608143,10,5,3);
      g.gem(x-.157,.467+.267*i,3.147,.091,.102,.109,i%2?0xee9359:0xe0b494,11,4);
     }
    }
   }
   for(let i=-3;i<=3;i++)wood(i*.174,1.17,2.632,.172,2.28,.141,i%2?0x365455:0x456866);
   for(let s of sides){
    wood(s*.672,1.149,2.638,.172,2.346,.205,dark);
    for(let t of sides){
     const x=1.758*s,z=2.58*t;
     g.box(x,1.932,z,1.085,1.156,.143,0xfbd091,2);
     for(let b of [-1,0,1]){
      wood(x+b*.542,1.936,z+t*.092,b===0?.063:.13,1.286,.079,dark);
      wood(x,1.936+b*.567,z+t*.106,1.235,b===0?.06:.147,.11,dark);
     }
     wood(x,1.306,z+t*.153,1.371,.19,.313,0x976038);
     for(let j=-3;j<=3;j++)g.gem(x+j*.136,1.482,z+t*.22,.177,.159,.163,j%3?0x558055:v===1?0xd9564b:0xcca546,10,4);
    }
   }
   wood(0,2.366,2.793,1.94,.252,.678,timber);
   g.gem(.35,1.084,2.787,.093,.093,.074,honey,9);
   for(let j=0;j<2;j++)g.box(0,.08+.16*j,2.924-j*.211,1.708,.194,.67,0x766858);
  }else if(k==='well'){
   for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    const a=(i+j*.5)*PI/6;
    g.joint([sin(a)*1.092,j*.26+.123,cos(a)*1.092],-a,0,0,()=>g.box(0,0,0,.541,.246,.273,i%2?0x878172:0x696866));
   }
   g.log([0,.36,0],[0,.54,0],.985,.98,0x3f9699,8);
   for(let s of sides){
    wood(1.041*s,1.511,0,.197,2.44,.187);
    wood(s*.703,2.727,0,1.674,.195,2.874,0x366361,-s*.516);
   }
   g.log([-1.32,1.72,0],[1.32,1.72,0],.1,.1,0x885832,7);
   g.log([0,1.72,0],[0,.64,0],.027,.027,0xe7c482,5);
  }else if(k==='sign'){
   for(let j of sides){
    const X=j*4.7;
    for(let i=0;i<5;i++){
     const z=-1.16*i;
     wood(X,.1,z,.15,1.33,.15);
     if(i)wood(X,.458,z+.58,.108,.122,1.24);
     for(let k=0;k<4;k++){
      const x=X+j*(.41+.352*k);
      g.gem(x,.227,z,.44,.353,.416,k%2?0x5c7741:0x435945,10,6);
      g.gem(x,.53,z,.111,.176,.118,k%2?0xf8c15f:0xca6744,11,4);
     }
    }
   }
   wood(0,1.257,0,.167,2.72,.2);
   wood(0,1.83,0,1.942,.521,.17,0x4a3730);
   g.gem(0,2.663,0,.137,.279,.138,light,2,5);
   for(let j of sides)g.box(.1*j,1.815,.104,.344,.093,.056,honey,9,-j*.73);
  }else if(detail){
   const smith=k==='smith';
   g.joint([0,0,-.15],PI,0,0,()=>g.piece('villager-'+k,m=>art.hero(m,smith?1:2,0,0,'hand',true,{time:1})));
   wood(0,.794,.631,1.73,.128,.738);
   for(let s of sides)wood(s*.649,.38,.635,.134,.791,.51);
   if(smith){
    g.plate(0,1.092,.65,.688,.463,.338,steel);
    g.plate(0,1.297,.65,1.07,.143,.454,0x778392);
    g.gem(-.481,1.046,.81,.198,.266,.154,0x86efff,9);
    for(let j=0;j<3;j++)g.plate(.532,.911+j*.091,.623,.431,.091,.189,j===2?honey:0xb8bec6);
   }else{
    for(let j=0;j<4;j++)g.plate(.457,.881+.09*j,.646,.532,.083,.412,[0x7d382e,honey,0x348c88,0x753e63][j]);
    g.gem(-.297,1.21,.676,.207,.341,.21,0xa689ff,2,6);
    g.log([-.297,.854,.676],[-.297,.961,.676],.275,.233,honey,8);
   }
   for(let j of sides){
    wood(j*1.15,1.392,-.61,.096,2.816,.09,dark);
    const x=j*1.15,c=smith?0x922e1b:0x444d91;
    g.box(x,2.126,-.482,.543,1.249,.033,c);
    g.tri([x-.271,1.506,-.466],[x+.271,1.506,-.466],[x,1.243,-.466],c);
    g.gem(x,2.123,-.435,.161,.288,.051,smith?honey:0xb4ccfe,9,4);
    g.gem(x,2.814,-.605,.116,.201,.117,honey,9);
   }
   const color=smith?light:0xb3c9ff;
   for(const j of sides)g.box(j*.095,2.37,0,.277,.057,.054,color,2,.81*j);
   g.gem(0,2.16,0,.066,.069,.065,color,2);
  }
  return true;
 }
 function beast(g,m,p,t){
  if(m.type>=6){fauna.body(g,m,p,t);status(g,m,t);return}
  const a=m.clock??t,phase=m.phase||0,s=sin(5*a+phase),walk=m.walk??1;
  const hit=m.recover?sin(PI*m.recover/.46):0;
  const hop=max(0,s)*.34*walk+.177*hit;
  const hue=(col)=>m.flash>0?0xffdfab:m.frost?0x6fa6b2:col;
  const type=m.type;
  g.place(m.x,m.y+(type===1?1.26+.158*s:type===4||type===0?hop:type===2?.05*abs(s):.012),m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  function eyes(w,h,z,color){
   for(const j of [-1,1]){
    g.ball(j*w,h,z,.083,.119,.065,0x162333,7,6,4);
    g.gem(j*w,h,z+.062,.048,.063,.032,color,2,5);
   }
  }
  if(type===0){
   g.ball(0,.367,-.126,.441,.398,.536,hue(0x87502d));
   g.ball(0,.695,.334,.348,.353,.339,hue(0xb3844b));
   g.ball(0,.549,.564,.212,.144,.119,bone);
   for(let j of [-1,1]){
    g.joint([j*.148,.89,.264],0,.16+s*.115,-j*.292,()=>{
     g.ball(0,.316,0,.116,.39,.096,hue(0x8d513a));
     g.ball(0,.316,.051,.064,.314,.052,0xffc17a);
    });
    g.ball(j*.301,.107+hop*.192,-.047-hop*.55,.17,.108,.334,hue(0x684734));
    for(let i=0;i<3;i++)g.log([j*.19,.646,-.436+.193*i],[j*.31,.997,-.737+.196*i],.12,0,0xe8ba68,5);
   }
   eyes(.174,.769,.598,light);
  }else if(type===1){
   g.ball(0,0,0,.167,.196,.431,hue(0x573037));
   for(let j of [-1,1]){
    g.joint([0,0,0],0,0,j*(.31+.68*sin(11*a+phase)),()=>{
     for(let i of [-1,1]){
      g.ball(j*.539,.015,i*.292,i===1?.63:.5,.059,.36,hue(i===1?0xd98c37:0xae4a31));
      g.gem(j*.714,.07,i*.291,.164,.046,.161,light,2);
      g.gem(j*.714,-.041,i*.291,.164,.046,.161,light,2);
     }
    });
    g.log([j*.087,0,.351],[j*.252,.374,.672],.024,.009,light,6);
   }
   eyes(.101,.041,.322,0xffea70);
  }else if(type===2){
   g.gem(0,1.159,0,.794,.745,.536,hue(steel),15);
   g.gem(0,1.822,0,.454,.514,.447,hue(0x76665d),15,7);
   for(let j of [-1,1]){
    g.gem(j*.424,.38,.19*j*s*walk,.368,.504,.376,hue(0x4a5362),15);
    g.gem(j*.76,1.422,0,.382,.467,.412,hue(0x938677),15);
    g.gem(j*.902,.834,.265-.2*s*j*walk+.38*hit,.316,.476,.374,hue(0x685e54),15);
    g.gem(j*.747,1.89,0,.151,.499,.174,0x77c4e4,9);
   }
   g.gem(0,1.246,.46,.213,.323,.134,0x71ddff,2);
   eyes(.164,1.823,.389,0x9ee8ff);
  }else if(type===3){
   for(let i=0;i<4;i++)g.ball(0,.351,i*.213-.379,.328,.231,.235,hue(i%2?0xb35f33:0x8e482b));
   for(let j of [-1,1]){
    for(let i=0;i<4;i++)g.thread([[.191*j,.333,.183*i-.31],[.554*j,.425,.212*i-.34],[.739*j,.028,.255*i-.312+.092*sin(i+a*9)*walk]],.053,hue(0x9c542f),5);
    g.ball(j*.379,.363,.669,.224,.15,.285,hue(0xd47539));
    g.gem(j*.441,.416,.934,.135,.082,.194,bone);
   }
   g.thread([[0,.314,-.411],[0,.628,-.765],[0,1.02,-.681],[0,1.172,-.22],[.147*s,.949-.245*hit,.037+.73*hit]],[.14,.125,.116,.083,.014],hue(0x774036),7);
   g.gem(.147*s,1.007-.245*hit,.027+.73*hit,.077,.124,.076,0xfaad42,2);eyes(.136,.47,.401,light);
  }else if(type===4){
   g.ball(0,.361,0,.568,.391,.582,hue(0x317566));
   g.ball(0,.475,.334,.544,.35,.334,hue(0x528963));
   g.ball(0,.347,.546,.413,.217+.044*s,.232,0xa8ca6a);
   for(let j of [-1,1]){
    g.ball(j*.432,.223,-.357-hop*.57,.266,.22,.427,hue(0x4b7772));
    g.ball(j*.278,.746,.396,.163,.191,.171,0xb9cc79);
    g.gem(j*.49,.426,.11,.116,.113,.126,0x83e0c3,2,5);
   }
   eyes(.266,.78,.525,0xeffb7d);
  }else{
   g.place(m.x,m.y+.22+.123*sin(t*4),m.z,atan2(p.x-m.x,m.z-p.z));art.fiapo(g,t,m.flash>0);
  }
  status(g,m,t);
 }
 function circle(g,pt,r,c,time=0,span=PI*2,segments=24,width=.035){
  const pos=(a,d)=>[pt[0]+sin(a)*d,pt[1],pt[2]+cos(a)*d];
  for(let i=0;i<segments;i++){
   const a=time+i*span/segments,b=a+span/segments;
   g.quad(pos(a,r),pos(b,r),pos(b,r+width),pos(a,r+width),c,2);
  }
 }
 function status(g,m,t){
  if(m.den){
   g.place();
   if(m.mode==='crouch'||m.mode==='leap')circle(g,[m.tx,m.base+.069,m.tz],2.76,m.type===12?0xff784c:0x8bedff,0,PI*2,36,.071+.067*m.u);
   if(['slam','howl','blizzard'].includes(m.mode))circle(g,[m.x,m.base+.084,m.z],m.mode==='slam'?5.3:6,m.type===13?0x85edff:0xff704a,0,PI*2,42,.083+.114*m.u);
  }
  if(!m.root&&!m.frost&&!m.chill&&!m.wind)return;
  g.place(m.x,m.y,m.z);
  const b=A.beasts[m.type],r=m.type===8?1.06:.59;
  if(m.type===15&&m.wind)circle(g,[0,-m.y+.08,0],3.2,0xffbb4a,0,PI*2,30,.037+.06*(1-m.wind/.81));
  if(m.wind&&[6,7,8,9].includes(m.type)){
   const k=1-m.wind/b.wind;
   if(m.type===8)circle(g,[0,.077,0],3.4,0xff793d,0,PI*2,32,.036+.078*k);
   if(m.type===7||m.type===6)for(const j of [-1,1])g.gem(j*.56,m.h+.08,0,.045,.24*k,.045,0xff833c,2,4);
  }
  if(m.root){
   const h=m.h*.72*min(1,(6.05-m.root)*2.45,m.root*3);
   for(let j=0;j<3;j++){
    const pt=i=>[r*sin(i*.62+j*2.094),h*i/12+.04,r*cos(i*.62+j*2.094)];
    for(let i=0;i<12;i++){
     const v=pt(i);
     g.log(v,pt(i+1),.092-.004*i,.087-.004*i,i%3?0x39773a:0x69ad41,5);
     if(!(i%3))g.tri(v,pt(i+1),[v[0]*1.43,v[1]+.319,v[2]*1.43],0xa2ff6c,2);
    }
   }
  }
  if(m.frost||m.chill)for(let i=0;i<9;i++){
   const h=m.frost?.48+.22*sin(i*4):.072;
   g.gem(r*sin(i*.698),h*.78,r*cos(i*.698),h*.39,h,h*.3,i%2?0x87daff:0xc5fbff,2,5);
  }
 }
 function bolt(g,base,h,j,t){
  let last=base;
  for(let i=1;i<=12;i++){
   const u=i/12,a=17*i+9*j+Math.floor(t*15),w=min(.088,h*.042)*(1-.61*u);
   const q=[base[0]+sin(a)*min(.63,h*.16)+u*min(1.27,h*.23),base[1]+u*h,base[2]+min(.42,h*.12)*cos(1.2*a)];
   g.log(last,q,w,w*.88,i%3?0xfff7cb:0xadcbff,4,2);
   if(h>2&&i%4===2)g.log(q,[q[0]+1.28*sin(a),q[1]-1.72,q[2]+cos(a)],w*.63,0,0xffd774,4,2);
   last=q;
  }
 }
 function spells(g,game,t,fires){
  g.place();
  const p=game.p,spec=A.spells[p.spell];
  if(spec?.radius&&p.charge>0&&p.tool==='staff'){
   const q=game.sim.magic.aimArea(p,game.mobs),r=spec.radius,c=glow(p.spell);
   const point=(i,d)=>{
    const a=i*PI/24,x=q.x+sin(a)*d,z=q.z+cos(a)*d;
    return [x,game.sim.ground(x,z)+.089,z];
   };
   for(let i=0;i<48;i++){
    g.quad(point(i,r),point(i+.83,r),point(i+.83,r+.069),point(i,r+.069),c,2);
    if(i%6===0)g.gem(...point(i,r),.048,.13+.24*p.charge/spec.time,.048,c,2,4);
   }
   circle(g,[q.x,q.y+.087,q.z],r*p.charge/spec.time,c);
  }
  for(const q of (game.away?game.shots:game.sim?.magic?.shots)||[]){
   if(q.k==='boulder'||q.k==='shard'){
    g.place(q.x,q.y,q.z,t*7);
    if(q.k==='boulder')g.gem(0,0,0,.395,.352,.429,0x786253,15,8);
    else g.gem(0,0,0,.184,.495,.125,0xa9f7ff,2,5);
    continue;
   }
   if(q.k==='arrow'){
    g.place(q.x,q.y,q.z,atan2(q.vx,-q.vz));
    g.joint([0,0,0],0,atan2(q.vy,Math.hypot(q.vx,q.vz)),0,()=>g.joint([0,0,.886],0,0,t,()=>art.arrow(g,.84)));
    continue;
   }
   const c=q.enemy?0xd358fc:glow(q.k);
   g.place(q.x,q.y,q.z,atan2(-q.vx,q.vz));
   g.joint([0,0,0],0,-Math.asin(max(-1,min(1,q.vy))),t*7,()=>{
    if(q.k==='dart'){
     g.gem(0,0,0,.086,.086,.254,0xcffff5,2,5);
     for(const j of [-1,1])g.log([j*.058,0,.12],[j*.162,0,-.589],.051,0,c,5,2);
    }else if(q.k==='ice'){
     g.log([0,0,-.42],[0,0,.95],.183,0,0xb1f7ff,6,2);
     for(let i=0;i<5;i++){
      const a=i*1.257;
      g.log([.24*sin(a),.24*cos(a),-.86],[0,0,.42],.072,0,i%2?0x69c6ff:0xeaffff,4,2);
      g.tri([0,0,-.41],[.19*sin(a),.19*cos(a),-.63],[.03*sin(a),.03*cos(a),-1.86],0x72bcff,2);
     }
    }else if(q.k==='ember'){
     g.ball(0,0,0,.347,.34,.4,0xffab3a,2);
     for(let i=0;i<13;i++){
      const a=i*2.4,r=.267+.055*sin(i+t*32);
      g.log([r*sin(a),r*cos(a),.05],[.163*sin(a),.163*cos(a),-.63-.812*abs(sin(i+t*16))],.134,0,i%3?0xff5421:0xffda60,5,2);
     }
    }else{
     g.gem(0,0,0,.186,.189,.32,q.enemy?0x742a8c:0xf4ffff,2);
     for(let i=0;i<16;i++){
      const d=i*.088,h=.08*(1-i/17),a=i*1.06+t*8;
      g.gem(.206*sin(a),.206*cos(a),-d,h,h,h*1.5,c,2,4);
     }
    }
   });
   if(fires.length<16)fires.push(q.x,q.y,q.z,q.k==='ember'?4:-2.61);
  }
  g.place();
  for(const e of (game.away?game.bursts:game.sim?.magic?.bursts)||[]){
   const {x,y,z,k}=e,c=k==='arrow'?0xe59856:k==='hex'?0xee66ff:k==='quake'?0xffaf59:glow(k),u=1-e.t/(e.len||.38),r=e.r||1;
   if(k==='storm'){
    for(let j=0;j<8;j++){
     if(u<j*.071||u>j*.071+.4)continue;
     const a=j*2.4,d=j?sqrt(j/8)*r:0,X=x+d*sin(a),Z=z+d*cos(a),v=[X,game.sim.ground(X,Z)+.08,Z];
     bolt(g,v,15,j,t);circle(g,v,.36+.96*(u-j*.071),c);
    }
    if(fires.length<16)fires.push(x,y+1.9,z,-8*(1-u));
   }else if(k==='mend'){
    for(let j=0;j<16;j++){
     const a=j*2.4,X=x+sin(a)*r*sqrt(j/16),Z=z+cos(a)*r*sqrt(j/16),Y=game.sim.ground(X,Z);
     const h=sin(PI*u)*(.6+.56*cos(a));
     g.thread([[X,Y,Z],[X+.32*sin(a),Y+h*.56,Z],[X+.33,Y+h,Z+.36*cos(a)]],[.147,.083,.013],0x67af39,5);
     g.gem(X+.33,Y+h,Z+.36*cos(a),.086,.142,.086,c,2,4);
    }
   }else if(k==='gale'){
    for(let j=0;j<5;j++)circle(g,[x,y-.63+.34*j,z],r*u+.175*j,c,PI-e.yaw-.75,1.5,16,.101*(1-u));
   }else if(k==='well'||k==='bloom'){
    for(let i=0;i<22;i++){
     const a=i*2.4+t*4,s=(u*2+i*.045)%1,d=k==='well'?r*(1-s):.73;
     const X=x+d*cos(a),Z=z+d*sin(a),Y=y+s*1.9;
     g.gem(X,Y,Z,.069,.114,.073,c,2,4);
     if(k==='bloom')g.box(X,Y,Z,.21,.04,.045,c,2);
     else g.log([X,Y,Z],[x+d*cos(a-.35),Y-.04,z+d*sin(a-.35)],.055,.003,0x914ed5,4,2);
    }
   }else{
    if(k==='quake'||k==='ember')circle(g,[x,y+.062,z],r*u,c,0,2*PI,28,.14*(1-u));
    if(k==='ember'&&fires.length<16)fires.push(x,y+.5,z,9*(1-u));
    for(let i=0;i<32;i++){
     const a=i*2.4,h=(i+.5)/16-1,d=r*sqrt(u)*sqrt(1-h*h),s=(k==='arrow'?.028:k==='ember'?.33:.104)*(1-u);
     const X=x+d*cos(a),Y=y+(k==='quake'?sin(PI*u)*.5:r*sqrt(u)*h),Z=z+d*sin(a);
     if(k==='ember')g.gem(X,Y,Z,s,1.72*s,s,i%3?0xff5120:0xffc744,2);
     else g.gem(X,Y,Z,s,(k==='ice'?4:1.5)*s,s,c,2,4);
    }
   }
  }
 }
 function channel(g,pose,t){
  if(!pose?.charge||pose.k!=='staff')return;
  const c=glow(pose.spell),r=.061+.135*pose.charge;
  if(pose.spell==='storm'){
   for(let i=0;i<3;i++)bolt(g,[r*sin(t+i*2),.66,r*cos(t+i*2)],.52*pose.charge,i,t);
  }else if(pose.spell==='ice'){
   for(let i=0;i<6;i++)g.log([0,.813,0],[r*1.62*cos(i*PI/3+t),.813+r*1.62*sin(i*PI/3+t),0],.034,0,c,4,2);
  }else if(pose.spell==='ember'){
   g.ball(0,.82,0,r,r,r,0xffb32c,2);
   for(let i=0;i<7;i++)g.log([0,.812,0],[r*sin(i),.885+r*(1.53+.55*sin(t*14+i)),r*cos(i)],r*.61,0,0xff5427,4,2);
  }else if(pose.spell==='mend'){
   for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    const v=k=>[r*sin(k*.44+j*2+t),.445+.079*k,r*cos(k*.44+j*2+t)];
    g.log(v(i),v(i+1),.025,.017,i%3?0x71bf54:c,4,2);
   }
  }else g.gem(0,.813,0,r,r*1.15,r,c,2,8);
  for(let i=0;i<30;i++){
   const a=i*2.399+5*t,h=(i/30+t*1.61)%1,b=.081+.269*(1-h)*pose.charge;
   const s=.01+.027*h;
   g.gem(sin(a)*b,.31+h*.641,cos(a)*b,s,s*1.57,s,i%3?c:0xfcffff,2,4);
  }
  for(let i=0;i<22;i++){
   const at=a=>[r*1.55*sin(a),.802+.07*cos(a+t*5),r*1.55*cos(a)];
   g.log(at(t+i*PI/11),at(t+(i+.74)*PI/11),.009,.012,c,4,2);
  }
 }
 return {beast,landmark,channel,spells};
})();
if(typeof module!=='undefined')module.exports=AtlasArt;
