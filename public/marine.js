'use strict';
const Marine=(()=>{
 const {sin,cos,PI,hypot,min,max,abs,floor}=Math,sides=[-1,1],tau=PI*2;
 const navy=0x162d40,rim=0xc4e5db,brass=0xf3aa43,orange=0xff6235,cyan=0x77ffef;
 const coats=[0xf68930,0xffe86c,0x2693e3,0xe35c47,0xa8d84c,0xbaaadd,0x4eaf9f,0x358192,0x3c9fb7,0x4e7aa4,0x364063,0x91cfeb,0x39607c,0x332255,0xbab4fd,0x70c2e2];
 function creature(g,v,t,low){
  const k=v.kind,c=v.flash?rim:coats[k],a=t*(v.flee?10:k===9?1.2:3.6)+v.phase,f=sin(a);
  const tiny=low||v.d>12;
  g.place(v.x,v.y,v.z,v.yaw,v.scale);
  if(tiny&&v.d>8&&v.scale<1.2){
   g.gem(0,0,0,.163,.211,.52,c,7,6);
   g.tri([0,0,.29],[.13*f,.18,.64],[.13*f,-.18,.64],c,7);return;
  }
  function eyes(w,y,z){
   for(const j of sides){
    g.ball(w*j,y,z,.05,.057,.066,k===10?cyan:rim,2,6,3);
    g.ball((w+.023)*j,y,z-.027,.036,.039,.044,navy,7,6,3);
   }
  }
  if([3,6,11,14].includes(k)){
   const jelly=k===11,squid=k===6,rad=jelly?.37:.23;
   g.joint([0,0,0],0,squid?-.86:.07*f,0,()=>{
    g.loft([[-.1,.06,.07],[-.06,rad,rad],[.125,rad*.93,rad*.94],[squid?.56:.34,.134,.143],[squid?.83:.425,0,0]],c,12,jelly?2:7,false,2);
    if(!jelly)eyes(.164,.05,-.144);
    for(let j=0;j<8;j++){
     const phi=2.4*j,parts=[];
     for(let i=0;i<6;i++){
      const u=i/5,r=rad*.67+u*(.223+.11*sin(a+phi+u*4));
      parts.push([r*cos(phi)+.067*u*sin(a-u*5),-.054-u*(jelly?.69:.34)+.094*sin(phi+a-4*u)*u,r*sin(phi)+u*.244]);
     }
     g.thread(parts,[.052,.048,.035,.026,.016,.005],jelly||k===14?cyan:j%2?c:0xf39d78,5,jelly?2:7);
    }
   });
   if(jelly||k===14)g.halo(0,.11,0,1.1,cyan,.5);return;
  }
  if(k===4){
   g.thread([[.09,-.29,.07],[.12,-.4,.25],[0,-.43,.36],[0,-.19,.21],[0,.06,0],[0,.28,0],[0,.26,-.169],[0,.21,-.304]],[.02,.026,.042,.074,.113,.105,.074,.034],c,8);
   eyes(.077,.29,-.071);g.tri([0,.12,.05],[.04*f,.18,.31],[0,-.11,.133],0xffda56);return;
  }
  const snake=k===12||k===13,ray=k===7,giant=k===9,slim=k===5;
  const w=ray?.205:slim?.074:snake?.107:.167,h=ray?.065:slim?.081:snake?.128:k===1?.393:.225;
  const rows=[[-.51,0,0],[-.427,w*.71,h*.66],[-.216,w,h],[.084,w*.866,h*.936],[.35,w*.314,h*.36],[.48,w*.153,h*.223]];
  if(k===0||k===1||k===2)rows.splice(3,0,[-.137,w*.99,h,0,0,k===2?navy:rim]);
  g.loft(rows,c,tiny?7:11,7,true,tiny?1:2);
  eyes(.814*w,.19*h,-.365);
  for(const j of sides){
   if(ray){
    for(let i=0;i<7;i++){
     const pt=(u,r)=>[j*(.09+.78*u),sin(a-u*2)*.26*u,-.33+.53*u+r*(1-u)*.63];
     const u=i/7,b=(i+1)/7;
     g.quad(pt(u,0),pt(u,1),pt(b,1),pt(b,0),i===6?cyan:c,7);
    }
   }else{
    g.tri([j*w*.8,.02,-.16],[j*(w+.16),-.089+.063*f,.18],[j*w*.75,-.083,.046],k===2?0xffce36:rim,7);
    if(k===10||snake)for(let l=0;l<5;l++){
     const z=-.393+.11*l;
     g.log([w*.812*j,.013,z],[w*.79*j,-.053,z-.011],.017,.001,rim,4);
     g.gem(w*.81*j,.073,z+.139,.014,.015,.021,cyan,2,5);
    }
   }
  }
  if(!ray)g.tri([0,h*.76,-.19],[.012*f,h+.149,.106],[0,h*.39,.254],giant?brass:c,7);
  const tail=snake?.9:ray?.62:.23;
  const pt=u=>[sin(a-u*2.7)*u*(snake?.26:.104),giant?.118*f*u:.02*cos(a-u),.389+u*tail];
  g.thread([pt(0),pt(.24),pt(.48),pt(.76),pt(1)],[w*.33,w*.31,w*.244,w*.122,.005],c,6);
  if(!ray)for(const j of sides){
   const q=pt(1);
   g.tri(pt(.48),[q[0]+(giant?j*.28:0),q[1]+(giant?0:j*.209),q[2]+.088],q,k===2?0xffd646:c,7);
  }
  if(k===10){
   g.thread([[0,.16,-.23],[0,.416,-.325],[0,.439,-.562],[0,.34,-.655]],[.026,.018,.012,.009],c);
   g.gem(0,.34,-.655,.044,.051,.051,cyan,2);g.halo(0,.34,-.655,.83,cyan,.7);
  }
  if(k===15||snake)g.halo(0,0,0,.74,cyan,.53);
 }
 function garden(g,x,y,z,r,seed,detail){
  g.place(x,y-.12,z,r*tau,.58+seed*.94);
  const reef=y>-7,kelp=y<=-7&&y>-18;
  if(!detail||r<.29){
   if(r<.194)g.piece('sea-rock'+(r>.09),b=>{
    b.gem(0,.141,0,.96,r>.09?.68:1.37,.81,0x37525b,15,8);
    b.gem(-.667,.153,.67,.614,.493,.657,0x5d7880,15,7);
   });
  }else if(reef&&r<.546){
   g.piece('coral'+floor(seed*4),b=>{
    const c=[0xef7569,0xffb054,0xb877ed,0x53d2c3][floor(seed*4)];
    for(let i=0;i<7;i++){
     const a=i*2.41,x=.297*cos(a),z=.239*sin(a),h=.43+.31*cos(i*7);
     b.log([0,0,0],[x,h,z],.107,.053,c,6);
     for(const j of sides)b.log([x*.8,h*.77,z*.74],[x+j*.082,h+.149,z+.075*j],.052,.02,c,6);
    }
   });
  }else if(!reef&&!kelp&&r>.54){
   if(r>.88)for(let j=0;j<7;j++){
    const a=2.4*j,h=.36+.29*sin(j*5);
    g.log([0,.13,0],[.32*cos(a),h+.2,.32*sin(a)],.069,.034,0x447484,6);
    g.gem(.32*cos(a),h+.25,.32*sin(a),.036,.13,.036,j%2?0x6cf9d1:0xd56fe1,2,5);
   }
   else if(r<.71)g.gem(0,.318,0,.94,1.59,.736,0x354757,15,6);
  }else{
   const tall=kelp&&r<.66;
   g.piece('kelp'+tall+floor(3*seed),b=>{
    const n=tall?9:4,H=tall?2.94+floor(3*seed)*.79:.48+.151*floor(3*seed);
    for(let l=0;l<(tall?5:8);l++){
     const a=l*2.4,h=H*(.77+.26*sin(l*13)),C=tall?l%2?0x32a272:0x91ae3b:l%2?0x69b879:0x239779;
     function pt(u,side){
      const w=(.011+(tall?.146:.054)*sin(PI*u)**.54)*side,s=.099+u*.39;
      return [cos(a)*s+w*sin(a)+.127*sin(7*u+a),h*u,sin(a)*s+cos(a)*w+.097*sin(9*u)];
     }
     for(let j=0;j<n;j++){
      const u=j/n,v=(j+1)/n;
      b.quad(pt(u,-1),pt(u,1),pt(v,1),pt(v,-1),C,22);
      if(tall&&j%2===1)b.tri(pt(u,-1),pt(v,-1),pt(v,4),0x97c843,22);
     }
    }
   });
  }
  g.place();
 }
 function cavern(g,q,t){
  g.place(q.x,q.y,q.z);
  g.piece('vent-vault',b=>{
   const pt=(x,z,top)=>[x,top?10.6-.073*x*x:6.7+.56*cos(z*.87)-.102*x*x,z];
   for(let n=0;n<20;n++){
    const z=n-10;
    for(let i=0;i<10;i++){
     const x=(i-5)*1.14;
     for(const top of [true,false])b.quad(pt(x,z,top),pt(x+1.14,z,top),pt(x+1.14,z+1,top),pt(x,z+1,top),(i+n)%3?0x344051:0x47465e,15);
     if(n===0||n===19){
      const w=n?10:-10;
      b.quad(pt(x,w,1),pt(x+1.14,w,1),pt(x+1.14,w,0),pt(x,w,0),0x323b55,15);
     }
    }
    for(const j of sides){
     b.log([6.64*j,-.64,z],[6.55*j,7.88,z],1.28,1.11,0x384251,7,15);
     b.gem(j*6.14,7.01,z,1.39,1.65,.973,0x404f67,15,7);
     if(n%3===0){
      b.log(pt(j*3.5,z,0),[j*3.293,3.23+sin(n),z],.46,.01,0x516579,7,15);
      b.gem(j*4.83,.12,z,1.31,1.17,1.123,0x283044,15);
      for(let l=0;l<5;l++)b.log([4.74*j,.52,z],[(4.527-.246*sin(l))*j,1.83+.81*cos(l),z+.64*sin(l*4)],.183,0,l%2?0x66faff:0x8567e6,6,2);
     }
    }
   }
  });
  for(const j of sides)for(let i=-3;i<=3;i++)g.halo(j*4.34,1.75,i*3,2.19,0x32dfff,.58+.09*cos(t*2+i));
 }
 function pod(g,t,live){
  g.piece('nautilo',b=>{
   b.loft([[-1.98,0,0],[-1.76,.465,.448],[-1.31,.95,.83],[-.85,1,.853],[-.58,1,.835],[.28,.852,.74],[1.02,.485,.493],[1.51,.306,.26],[1.68,0,0]],brass,19,9,true,2);
   b.ball(0,.15,-1.39,.872,.724,.78,0x255e75,9,18,10);
   for(const j of sides){
    b.log([j*.835,-.32,-.89],[j*.826,-.29,.869],.236,.192,navy,12);
    b.disc(.78*j,-.34,-.929,.18,.087,rim);
    b.log([.58*j,-.74,-.81],[.58*j,-.74,.808],.077,.076,navy);
    b.tri([j*.681,0,0],[1.3*j,0,1.139],[j*.31,0,1.366],orange);
    b.thread([[.193*j,.821,-1.14],[j*.727,.498,-1.77],[j*.827,-.126,-1.733],[.627*j,-.431,-1.79]],[.056,.055,.058,.046],navy);
   }
   b.disc(0,0,1.589,.373,.17,navy);b.log([0,.79,-.83],[0,.91,-.83],.44,.411,navy,12);
  });
  if(live)for(const j of sides)g.halo(j*.78,-.34,-1,1.82,cyan,.63);
  for(let i=0;i<4;i++){
   const a=i*PI/2+(live?t*16:0);
   g.log([0,0,1.702],[.495*cos(a),.495*sin(a),1.749],.041,.089,brass,7);
  }
 }
 function gear(g,k,t=0){
  if(k==='pod'){pod(g,t,true);return}
  if(k==='trident'||k==='speargun'){
   g.log([0,0,.34],[0,0,-.88],.051,.04,k==='trident'?0x8b5027:navy,9);
   for(let i=0;i<6;i++)g.log([0,0,.198-i*.064],[0,0,.165-i*.064],.056,.056,i%2?brass:navy,8);
   if(k==='speargun'){
    g.log([0,0,.09],[0,-.259,.118],.072,.044,brass);
    g.log([0,.068,.07],[0,.068,-1.22],.019,.019,rim,7);
    g.log([0,.068,-1.18],[0,.068,-1.42],.061,.001,rim);
    for(const j of sides){
     g.thread([[.044*j,0,-.43],[.16*j,.03,-.7],[.192*j,.046,-.823],[.029*j,.067,.07]],[.045,.041,.021,.012],orange,7);
     g.log([.037*j,0,-.05],[.037*j,0,-.67],.033,.027,brass);
     g.log([.054*j,.064,-1.13],[0,.068,-1.31],.009,.026,navy);
    }
   }else for(let j=-1;j<=1;j++){
    g.thread([[0,0,-.8],[.122*j,0,-.987],[.119*j,0,-1.16],[.118*j,0,-1.51+.184*abs(j)]],[.038,.024,.045,0],rim,7,9);
    g.gem(.12*j,0,-1.136,.045,.041,.079,cyan,2);
   }
  }else if(k==='helm'||k==='headlamp'){
   if(k==='helm'){
    g.loft([[-.037,.29,.304],[.119,.307,.329],[.247,.206,.246],[.32,0,0]],0x738696,12,9);
    for(const j of sides)g.log([j*.226,.11,-.142],[j*.218,-.16,-.169],.081,.082,brass);
   }else{
    g.log([0,.016,0],[0,.107,0],.324,.324,navy,14);
    g.disc(0,.054,-.307,.108,.146,brass);g.disc(0,.055,-.39,.081,.062,cyan,2);
   }
  }else if(k==='fins'||k==='jets'){
   g.loft([[-.13,.03,.02],[0,.094,.082],[.23,.114,.074],[.51,.149,.043],[.62,.184,.017]],k==='fins'?0x30bac2:brass,9,7,true,2);
   for(const j of sides)g.log([j*.07,.04,.027],[j*.18,.007,.641],.024,.017,navy,6);
  }else if(k==='mail'){
   g.loft([[-.286,.264,.186],[-.135,.301,.207],[.172,.389,.262],[.251,.207,.176]],0x869bb3,11,9);
   g.gem(0,.08,-.251,.114,.126,.043,brass,9);
   for(const j of sides)g.ball(.339*j,.158,0,.142,.109,.163,navy);
  }else if(k==='greaves'||k==='boots'){
   g.log([0,0,0],[0,.243,0],.118,.148,navy,8,9);
   g.log([0,.194,0],[0,.229,0],.166,.166,brass,8);
   if(k==='boots')g.ball(0,.01,-.074,.13,.091,.197,navy);
  }else if(k==='kelp'){
   for(let i=0;i<6;i++)g.thread([[0,-.41,0],[.14*sin(i),.17,.16*cos(i)],[.36*sin(i+.63),.52,.27*cos(i)]],[.062,.104,.004],i%2?0xa6e457:0x239779);
   g.gem(0,.35,0,.095,.169,.095,0xffc558,2);
  }else if(k==='abyss'||k==='coral'){
   for(let i=0;i<5;i++)g.gem(.192*sin(i*2),0,.238*cos(i*2),.087,.412+.216*sin(i*7),.116,k==='coral'?0xff6e49:0x6efbde,2);
  }else if(k==='pearl'||k==='shellGuard'){
   g.ball(0,0,0,.206,.211,.206,0xfff5da,7,10,6);
   for(let i=0;i<8;i++)g.log([0,-.175,0],[.413*cos(i*.45),-.129,.402*sin(i*.45)],.031,.094,k==='pearl'?0xb27599:brass);
  }else if(k==='copper'){
   g.gem(0,0,0,.38,.362,.302,0xbe6742,15);g.gem(.18,.097,.036,.192,.291,.341,0xff9c57,9);
  }else{
   const id=['lung','scuba','rebreather','cell'].indexOf(k);
   g.loft([[-.329,0,0],[-.272,.151,.151],[.22,.151,.151],[.311,.079,.079],[.336,0,0]],[0x50bec4,0xecab49,0xd588e1,orange][id],10,9,false,2);
   for(const j of sides)g.log([0,j*.182,0],[0,j*.182+.058,0],.154,.155,navy,10);
   g.log([0,.295,0],[0,.394,0],.053,.054,brass,7);
  }
 }
 function life(g,game,t,low){
  const {p,w,sim}=game,field=sim.sea;if(!field)return;
  const q=w.ocean.nearby(p.x,p.z);
  if(hypot(p.x-q.x,p.z-q.z)<65&&w.ocean.roof(q.x,q.z))cavern(g,q,t);
  if(p.swim||p.dive){
   const data=field.sample(p);
   for(const v of data.fish)if(v.d<(low?16:28))creature(g,v,t,low);
   for(const v of data.loot)if(hypot(p.x-v.x,p.z-v.z)<(low?12:23)){
    g.place(v.x,v.y,v.z,v.x,.89);
    g.piece('ocean-'+v.kind,b=>gear(b,v.kind));
    g.halo(0,.27,0,.596,v.kind==='abyss'?cyan:0xffcc71,.45+.19*sin(3*t+v.z));
   }
   if(p.dive){
    g.place();
    for(let i=0;i<(low?34:96);i++){
     const y=p.y-4+((i*.674+t*.48)%11),x=p.x+sin(i*23)*9+.35*sin(t+i),z=p.z+cos(i*37)*10;
     if(y>-.25)continue;
     g.gem(x,y,z,.01,.012,.01,0x85c7d1,2,4);
    }
   }
  }
  g.place();
  for(const v of (game.away?game.wakes:field.effects)||[]){
   const h=1-v.t/.57;
   if(v.k==='hit')g.halo(v.x,v.y,v.z,.84,orange,.88*(1-h));
   for(let i=0;i<43;i++){
    const a=i*2.4,y=i/21-1,r=Math.sqrt(max(0,1-y*y)),d=v.r*h;
    const x=v.x+d*r*cos(a),z=v.z+d*r*sin(a),Y=v.y+y*d;
    g.gem(x,Y,z,.033,.047,.033,cyan,2,5);g.halo(x,Y,z,.46,cyan,.58*(1-h));
   }
  }
  for(const v of (game.away?game.spears:field.shots)||[]){
   const end=[v.x,v.y,v.z],source=v.guest!==!!game.away?game.other:p;
   g.log(end,[v.x-v.dx,v.y-v.dy,v.z-v.dz],.052,.026,rim,6);
   if(source)g.log([source.x+.21,source.y+1.26,source.z],end,.009,.007,brass,4);
  }
  for(const a of [p,game.other])if(a?.moored){
   const v=a.moored;g.place(v.x,v.y,v.z,v.yaw);pod(g,t,false);
  }
 }
 return {gear,garden,life,creature,pod};
})();
if(typeof module!=='undefined')module.exports=Marine;
