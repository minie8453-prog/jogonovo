'use strict';
// A linha dorsal, as patas e a mandíbula têm poses separadas. A frente local é +Z.
const Legends=(()=>{
 const {sin,cos,PI,min,max,abs,atan2}=Math;
 const sides=[-1,1],black=0x161426,fang=0xf6dbb8,brass=0xb88342;
 function wolf(g,m,p){
  const snow=m.type===13,t=m.clock||0,u=m.u||0,mode=m.mode,leap=mode==='leap',dodge=mode==='evade',run=m.run||0;
  const casting=mode==='blizzard'||mode==='howl',exhale=mode==='breath';
  const gallop=m.stride||0,step=sin(gallop),lift=sin(PI*u),rest=mode==='land'?(1-u)**2:leap?max(0,1-(1-u)*7)**2:0;
  const wind=mode==='crouch'?u*u:0,air=leap||dodge?lift:0;
  const spring=leap?sin(PI*u):0,tuck=wind+(leap?max(0,1-u*4):0);
  const snap=mode==='bite'?max(0,sin((u-.21)*PI*1.44)):0,roar=casting?lift:mode==='snarl'?.54*lift:0;
  const recoil=.105*sin(PI*min(1,(m.flash||0)/.19)),breath=.051*sin(t*2.94);
  const glow=m.flash>0?0xffd086:snow?0x6deaff:0xff9b24;
  const back=snow?0x485777:0x211e29,coat=snow?0x9fbbd4:0x493e3e,ruff=snow?0xd4e0e7:0x9a7050;
  const belly=snow?0x6b87ac:0x2f2830,skin=0x171522,detail=snow?0x377099:0x6b4634;
  const cream=snow?0xe4f5ff:0xc1a183,tip=snow?0x93eafa:0xeea648;
  const near=Math.hypot(p.x-m.x,p.z-m.z)<18;
  const shoulder=1.84+breath-.57*tuck-.46*rest+.13*air-recoil+run*(.17*step-.17)-snap*.18;
  const hip=1.72+.037*sin(t*2.9-.74)-.23*tuck-.21*rest+run*(.172*sin(gallop-1.63)-.087);
  const lean=(hip-shoulder)*.455;
  g.place(m.x,m.y,m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  g.joint([0,(shoulder+hip)*.5,-.04],0,lean,.076*run*step,()=>{
   g.piece('wolf-ribs'+snow+near,b=>{
    b.loft([[-1.68,0,0,0,.15],[-1.43,.436,.45],[-1.08,.614,.631],[-.63,.573,.53,0,.061],[-.17,.561,.551,0,.015],[.4,.654,.743,0,-.038],[.9,.703,.846,0,-.038],[1.31,.523,.69,0,-.021],[1.62,.074,.14,0,.057]],coat,near?22:12,7,true,2,1,1);
    b.loft([[-1.45,.063,.02,0,.32],[-1,.39,.154,0,.48],[-.32,.458,.204,0,.432],[.48,.59,.254,0,.531],[1.08,.519,.253,0,.647],[1.45,.014,.029,0,.49]],back,13,7,true,2,1,1);
    for(const j of sides)for(let i=0;i<(near?24:12);i++){
     const z=1.18-2.148*(i%12)/12,x=j*(.684+.115*sin(2.4*z)),h=.362-.314*(i>=12)+.093*sin(i*47);
     const end=[x+j*.058,h-.27-.107*cos(i),z-.45-.1*cos(i*13)];
     b.tri([x*.86,h+.075,z],[x*1.028,h-.125,z+.089],end,i%3?coat:belly,7);
     b.tri([x*.86,h+.075,z],end,[x*.95,h+.023,z-.29],i%5?coat:ruff,7);
    }
   });
  });
  // O pé sustenta o peso antes de recolher. A pata traseira impulsiona o galope.
  for(const front of sides)for(const j of sides){
   const f=front===1,x=(f?.492:.439)*j,z=f?.92:-1.07,y=f?shoulder:hip;
   const phase=gallop+(f?0:3.01)+j*.64,sweep=run*cos(phase),raise=run*max(0,sin(phase));
   const reach=spring*(f?1.17:-1.07)+.73*sweep+snap*(f?.362:-.16);
   const lift=spring*(f?.73:.69)+raise*.532+air*.16;
   const flank=dodge?.49*sin(PI*u)*j:0;
   const knee=[x*1.06+flank*.38,y*.577+lift*.31,z+(f?-.23:.29)+.34*reach];
   const ankle=[x*1.11+flank*.83,.397+lift*.71,z+(f?-.018:-.34)+reach*.78-.12*raise];
   const foot=[x*1.11+flank,.142+lift,z+.11+reach];
   g.loft([[ankle[1],.11,.113,ankle[0],ankle[2],back],[knee[1],.172,f?.163:.19,knee[0],knee[2],belly],
    [y*.828+lift*.14,.29,f?.315:.405,x,z+reach*.16,coat],[y,.292,.369,x,z,coat],[y+.378,.013,.023,x,z,back]],coat,near?11:8,7,false,2,1,.71);
   g.log(ankle,foot,.112,.133,back,9,7);
   g.ball(...ankle,.128,.15,.13,back);
   g.joint(foot,0,spring*(f?-.234:.53)+.42*raise,0,()=>g.piece('wolf-paw'+snow+near,b=>{
    b.ball(0,.035,0,.218,.149,.243,belly);
    if(near)for(let i=-1;i<=1;i++){
     const toe=[i*.124,-.016,.176-.044*abs(i)];
     b.ball(...toe,.089,.105,.151,back,7,7,4);
     b.log([toe[0],-.03,toe[2]+.105],[toe[0],-.106,toe[2]+.225],.047,.002,fang,6);
    }
   }));
  }
  const tail=[];
  for(let i=0;i<=9;i++){
   const v=i/9;
   tail.push([-3.98+2.72*v,.01+.253*sin(v*PI*.96)**.66,.02+.32*sin(v*PI*.96)**.65,
    (.047+.66*(1-v))*sin(t*2.22+3*v)+.38*run*(1-v)*cos(gallop*.5+v),
    hip+.11-.76*sin(v*PI)-.32*(1-v)+.64*air+.37*run+.222*(1-v)*cos(t*3+v*3),i<2?cream:i<4?ruff:back]);
  }
  g.loft(tail,back,near?12:7,7,true,1,1,1);
  const neckYaw=exhale?0:.067*sin(1.9*t)*(1-spring)+.158*snap-.08*step*run;
  const tilt=-.05-.73*roar+.093*tuck+.18*rest+(leap?-.243*cos(u*PI):0)+.087*step*run+.04*exhale;
  g.joint([0,shoulder+.28+.22*roar,1.121+.217*snap],neckYaw,tilt,.045*cos(t)+.119*snap,()=>{
   if(exhale||casting)g.halo(0,-.144,1.69,exhale?.86:.37*roar,snow?0x5de5ff:0xff6729,.72);
   g.piece('wolf-skull'+snow+near,b=>{
    b.loft([[-1.084,.185,.21,0,-.15],[-.68,.633,.736,0,-.022],[-.18,.76,.874,0,-.053],[.32,.667,.783,0,.012],[.66,.595,.622,0,.133],[.94,.483,.449,0,.185],[1.128,.316,.272,0,.092],[1.55,.249,.187,0,.027],[1.705,.179,.089,0,.06]],coat,near?24:13,7,true,2,1,1);
    b.loft([[.57,.02,.02,0,.5],[.797,.372,.226,0,.409],[1.02,.274,.143,0,.315],[1.476,.148,.072,0,.2],[1.642,.04,.02,0,.14]],back,12,7,true,2);
    b.loft([[1.38,.016,.05,0,.08],[1.58,.215,.147,0,.09],[1.738,.19,.119,0,.102],[1.794,.111,.063,0,.092]],skin,14,7,true,2,.79);
    b.ball(0,-.184,1.291,.272,.109,.409,0x220f1e);
    for(const j of sides){
     b.ball(.096*j,.097,1.773,.054,.039,.027,0x0e0b14);
     b.ball(.144*j,-.03,1.391,.164,.163,.285,cream,7,11,7);
     for(let i=0;i<5;i++){
      const x=j*(.211+.035*i),z=1.48-.139*i;
      b.log([x,-.139,z],[x*1.05,-.232-(i===0?.235:i===2?.084:0),z+.015],i===0?.068:.048,.004,fang,7);
     }
     // Máscara, maçãs do rosto e arco da sobrancelha.
     b.joint([j*.353,.244,1.01],-j*.48,-.054,j*.348,()=>{
      b.ball(0,0,0,.214,.137,.114,skin,7,12,7);
      b.ball(0,.096,.046,.26,.066,.096,back,7,12,6);
      b.ball(0,-.132,0,.169,.038,.061,ruff,7,10,5);
     });
     for(let l=0;l<(near?3:2);l++)for(let i=0;i<(near?16:9);i++){
      const a=i*PI/(near?16:9)+.064*l,dx=sin(a)*j,dy=cos(a);
      const z=.57-l*.292+.078*sin(7*i),r=.575+.068*l,d=.33+.09*cos(i*20+l);
      const root=[r*dx,r*dy+.047,z],k=[(r+.155)*dx,(r+.121)*dy,z-.28],end=[(r+d)*dx,(r+d)*dy-.206,z-.745-.125*sin(i)];
      const c=(i+l)%6===0?ruff:l===2?back:l===1?belly:coat;
      const A=[root[0]-.14*j*dy,root[1]+.14*sin(a),z],B=[root[0]+.14*j*dy,root[1]-.14*sin(a),z];
      b.tri(A,k,end,c,7);b.tri(B,end,k,c,7);b.tri(A,B,k,c,7);
     }
     for(let i=0;i<4;i++){
      const x=.298+i*.088,y=-.03+.033*i;
      b.loft([[.447,.012,.02,j*(x+.197),y-.29],[.768,.142,.133,j*(x+.053),y-.063],[1.021,.118,.137,j*x,y],[1.124,.047,.011,j*x,y+.047]],i%2?ruff:cream,7,7,true,1,1,1);
     }
     if(near)for(let i=0;i<5;i++){
      const a=[j*(.211+i*.016),-.038+i*.018,1.536-i*.046];
      b.log(a,[j*.588,-.148+i*.061,1.446-i*.126],.009,.001,cream,4);
     }
    }
   });
   const jaw=.137+.061*cos(t*3)+.53*roar+.314*spring+.171*wind+.371*exhale+.51*(mode==='bite'?max(0,sin(PI*u*1.64)):0);
   for(const j of sides){
    const blink=1-.92*max(0,cos(t*1.46))**280;
    g.joint([j*.353,.244,1.01],-j*.48,-.054,j*.348,()=>{
     g.ball(0,0,.108,.136,.044*blink,.053,glow,2,12,6);
     g.gem(0,0,.159,.019,.046*blink,.01,black,7);
     g.ball(.036*j,.015,.155,.018,.018,.015,0xffffed,2,6,4);
    });
    g.joint([.342*j,.47,.468],.12*j,-.04-.68*roar-.46*run-.34*spring,-j*(.268+.092*sin(t*2+j)),()=>{
     g.loft([[-.052,.224,.204],[.177,.243,.144],[.449,.152,.083,.04*j,-.071],[.784,.009,.014,.109*j,-.193]],back,10,7,false,2);
     g.loft([[.018,.132,.062,0,.135],[.216,.157,.033,0,.13],[.431,.094,.025,.034*j,.017],[.666,.004,.004,.088*j,-.092]],snow?0x6a809a:0x7c453f,8,7,false,2);
    });
    for(let i=0;i<3;i++){
     const x=j*(.44+i*.101),z=.47-i*.239;
     g.log([x,.443,z],[x*1.45,.857-i*.068,z-.26],.112,.063,detail,8);
     g.log([x*1.45,.857-i*.068,z-.26],[x*1.88,1.16-i*.136,z-.57],.063,.002,tip,7,9);
    }
   }
   g.joint([0,-.111,.78],0,jaw,0,()=>{
    g.loft([[-.034,.296,.126,0,-.014],[.27,.306,.146,0,-.055],[.67,.214,.122,0,-.057],[.825,.119,.081,0,-.025],[.853,0,0]],belly,12,7,true,2);
    g.ball(0,.039,.445,.181,.047,.334,0x9a3a50);
    for(const j of sides)for(let i=0;i<4;i++)g.log([.185*j,.017,.657-i*.121],[.208*j,.103+.062*(i===0),.671-i*.121],.038,.001,fang,6);
   });
  });
 }

 function crab(g,m,p){
  const t=m.clock||0,w=m.wind?1-m.wind/.41:0;
  g.place(m.x,m.y+.041*sin(t*7),m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  g.ball(0,.536,0,.692,.372,.513,m.flash?0xffefb1:0xd64532);
  for(const j of sides){
   for(let i=-1;i<=1;i++)g.thread([[.462*j,.49,.224*i],[.84*j,.594,.341*i],[1.07*j,.057+.089*sin(i*3+t*8),.41*i]],[.109,.086,.019],0x9f3537);
   g.log([.247*j,.671,.17],[.303*j,1.02,.317],.087,.054,0xbf6341);
   g.gem(.303*j,1.046,.329,.091,.124,.114,black);
   g.joint([.514*j,.596,.277],.25*j,-w*.707,0,()=>{
    g.log([0,0,0],[.146*j,.098,.416],.109,.131,0xe66236);
    g.gem(.15*j,.147,.559,.212,.217,.316,0xdc3d21);
    g.log([.067*j,.113,.651],[.04*j,.19,.979],.126,0,0xffae5d);
    g.log([.243*j,.215,.622],[.16*j,.239+.3*w,.94],.159,0,0xffa544);
   });
  }
 }
 function ray(g,m,p){
  const t=m.clock||0,skin=m.flash?0xffcea3:0x224865,ember=m.wind?0xff541e:0xffb62e;
  g.place(m.x,m.y+.47,m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  g.ball(0,0,0,.487,.191,.683,skin);
  for(const j of sides){
   const pt=(u,v)=>[j*(.218+1.17*u),u*.317*sin(t*4.25-u*2)-v*.07,.69*v*(1-u)-u*.28];
   for(let i=0;i<7;i++){
    const u=i/7,v=u+1/7;
    g.quad(pt(u,-1),pt(v,-1),pt(v,1),pt(u,1),skin);
    g.quad(pt(u,.73),pt(v,.73),pt(v,1),pt(u,1),ember,2);
    g.gem(...pt(u,.22),.037,.036,.045,ember,2);
   }
   g.gem(j*.228,.132,.41,.065,.072,.08,ember,2);
   g.log([j*.26,.058,.47],[.31*j,.114,.866],.076,.012,skin);
  }
  const bend=.242*sin(t*4);
  g.thread([[0,0,-.4],[bend,0,-.9],[bend*.3,.14,-1.37],[-bend,.123,-2.06]],[.111,.056,.038,.013],skin);
  g.gem(-bend,.123,-2.06,.052,.063,.135,ember,2);
 }
 // O Vigia sustenta a carapaça com os ombros. A bacia baixa antes do salto,
 // os braços ficam para trás durante a corrida e os punhos chegam antes do peito.
 function guardian(g,m,p){
  const t=m.clock||0,u=m.u||0,k=m.mode,run=m.run||0,s=m.stride||0;
  const wind=k==='heave',flying=k==='plunge',strike=k==='slam',landing=k==='land';
  const cross=k==='hook'?1:k==='returnSwing'?-1:0,cast=k==='throw';
  const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
  const hit=ease((u-.4)*4),coil=sin(PI*min(1,u*1.47)),recover=1-ease((u-.71)*3.5);
  const impact=landing?(1-u)**2:flying||strike?ease((u-.78)*4.6):0,lift=flying?sin(PI*u):0;
  const knee=wind?ease(u):flying?1-ease(u*4)+impact:impact;
  const raise=wind?.39*ease(u):flying?(.39+.61*ease(u*3))*(1-ease((u-.65)*3.2)):strike?sin(PI*u)**.65:0;
  const lunge=k==='brace'?ease(u):run,punch=cross?hit*recover:0;
  const roll=run*.084*cos(s)+.057*cross*coil;
  const turn=cross*(.59*coil-1.01*punch)+.23*run*sin(s)+(cast?.65*coil-.32*hit:0);
  const flinch=sin(PI*min(1,(m.flash||0)/.19));
  const chest=2.52-.71*knee-.28*lunge+.047*sin(2.44*t)+.14*abs(sin(s))*run;
  const lean=.1+.39*lunge+.34*impact+.23*knee+.24*punch-.34*raise-.157*flinch;
  const basalt=0x343043,armor=0x5c596e,silver=0x8e8998,night=0x201d31,vein=0xff873c;
  const fire=flinch>.42?0xfff2cb:0xffab45,hot=.5+.25*sin(t*3.67)+.22*raise;
  const plate=(b,rows,c)=>b.loft(rows,c,10,15,false,1,.68,.86);
  g.place(m.x,m.y,m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  for(const j of sides){
   const r=j*sin(s)*run,h=max(0,j*cos(s))*run;
   const hip=[j*.48,chest-.49,0],kneePt=[j*(.69+.18*knee),.95+.38*h+.48*lift-.19*knee,.21+.51*knee+r*.46+.28*lift];
   const heel=[j*.73,.31+.34*h+.77*lift,j*.18+r*.81-.48*lift];
   g.log(hip,kneePt,.344,.466,basalt,8,15);
   g.ball(...kneePt,.437,.436,.463,night);
   g.log(kneePt,heel,.374,.401,armor,9,15);
   g.gem(kneePt[0],kneePt[1],kneePt[2]+.32,.31,.39,.217,silver,15,7);
   g.joint(heel,-j*.19,lift*.42,0,()=>g.piece('vigia-pe',b=>{
    plate(b,[[-.31,.38,.58,0,.16],[-.22,.418,.62,0,.16],[.09,.396,.47],[.276,.36,.39],[.31,0,0]],basalt);
    for(let i=-1;i<=1;i++)b.gem(.237*i,-.111,.638-abs(i)*.077,.179,.193,.369,armor,15,6);
   }));
  }
  g.joint([0,chest,0],turn,lean,roll,()=>{
   g.piece('vigia-tronco',b=>{
    plate(b,[[-1.03,.15,.23],[-.823,.77,.55],[-.43,.65,.493],[.22,1.08,.62],[.59,1.27,.68],[.93,.79,.586],[1.08,.394,.33]],basalt);
    for(const j of sides){
     for(let i=0;i<3;i++)b.joint([j*(.396+i*.13),-.48+.39*i,.405],0,0,j*.51,()=>{
      plate(b,[[-.23,.26,.081],[-.11,.385,.17],[.13,.413,.199],[.22,.226,.12]],i===2?silver:armor);
      b.log([-.248,-.17,.129],[.188,-.21,.142],.022,.014,vein,5,2);
     });
     for(let i=0;i<3;i++){
      const x=j*(.38+i*.279);
      b.thread([[x,.43,-.23],[x*1.18,.95,-.446],[x*1.34,1.674-i*.14,-.627]],[.274,.21,.006],armor,7,15);
     }
    }
    b.disc(0,.12,.623,.419,.197,night,15,10);
    b.disc(0,.12,.721,.32,.121,brass,9,10);
   });
   g.joint([0,.12,.8],0,0,t*.8,()=>g.gem(0,0,0,.16,.254,.094,fire,2,6));
   g.halo(0,.12,.91,.93,vein,hot);
   g.joint([0,.919,.479],-.58*turn,.05-.57*lean-.14*flinch,-roll,()=>{
    g.piece('vigia-elmo',b=>{
     plate(b,[[-.43,.16,.22,0,.23],[-.25,.37,.351,0,.17],[.15,.484,.47],[.44,.369,.375],[.58,.164,.21],[.605,0,0]],armor);
     b.ball(0,-.013,.395,.407,.289,.211,night,7,11,6);
     for(const j of sides){
      b.thread([[.297*j,.177,0],[j*.57,.328,-.072],[j*.739,.619,-.14],[j*.758,.982,-.07]],[.205,.157,.102,.004],basalt,8,15);
      b.log([.686*j,.537,-.115],[j*.73,.609,-.134],.13,.11,brass,8,9);
      b.log([j*.043,.12,.58],[.486*j,.293,.306],.102,.146,silver,7,15);
      b.log([j*.34,-.018,.43],[.184*j,-.481,.57],.137,.033,basalt,6,15);
      b.log([j*.053,.021,.594],[j*.317,.121,.519],.038,.061,0xffce63,6,2);
     }
     b.gem(0,.25,.492,.1,.289,.138,brass,9,6);
     for(let i=-1;i<=1;i++)b.log([.105*i,-.15,.551],[i*.066,-.44,.558],.035,.013,vein,4,2);
    });
    for(const j of sides)g.halo(.193*j,.088,.62,.416,vein,hot);
   });
   for(const j of sides){
    const jab=j===cross?punch:0,draw=j===cross?coil:0;
    const hurl=cast&&j===1?ease(u*2)*(1-.55*ease((u-.71)*3.5)):
     k==='watch'&&m.lastMove==='throw'&&j===1?.45*(1-ease(u*1.6)):0;
    const pitch=-.12-raise*2.63+hurl*(-2.55)+run*.76*j*sin(s)+draw*.91-jab*1.889-.24*impact-.29*knee;
    g.joint([1.151*j,.46,0],j*(jab*.58-.23*draw),pitch,j*(.24+.466*raise+.58*draw-.23*jab),()=>{
     g.piece('vigia-ombro'+j,b=>{
      b.log([0,.021,0],[0,-1.08,0],.456,.323,basalt,9,15);
      plate(b,[[-.49,.283,.37],[-.267,.593,.56],[.176,.719,.683],[.48,.537,.463],[.704,.173,.246],[.74,.014,.017]],armor);
      for(let i=-1;i<=1;i++){
       b.gem(j*.419,.376,.31*i,.24,.5-.114*abs(i),.188,i?silver:basalt,15,6);
       b.log([.15*i,-.147,.584],[.19*i,.233,.669],.027,.006,vein,4,2);
      }
      b.ball(0,-.96,0,.324,.34,.334,night);
     });
     g.joint([0,-.986,0],0,-.38-.34*raise-.57*draw-.51*hurl+.321*jab+.2*knee,0,()=>{
      g.piece('vigia-punho'+j,b=>{
       plate(b,[[-1.41,.174,.23],[-1.199,.53,.483],[-.87,.626,.591],[-.49,.543,.539],[-.19,.386,.36],[.083,.268,.279]],basalt);
       for(let i=0;i<3;i++){
        b.log([0,-.41-i*.251,0],[0,-.58-i*.251,0],.634+.034*i,.64+.036*i,i===1?brass:armor,9,15);
        b.log([0,-.58-i*.251,0],[0,-.61-i*.251,0],.642+.034*i,.633+.034*i,vein,9,2);
       }
       for(let i=0;i<4;i++){
        const z=(i-1.5)*.221;
        b.ball(-.028*j,-1.303,z,.461,.291,.163,armor,7,8,5);
        b.gem(.281*j,-1.346,z,.219,.211,.142,silver,15,5);
       }
       b.ball(-.36*j,-1.23,.336,.231,.26,.202,armor);
      });
      if(cast&&hurl>.21)g.gem(0,-1.724,0,.422,.394,.431,armor,15,8);
     });
    });
   }
  });
 }

 return {wolf,crab,ray,guardian};
})();
if(typeof module!=='undefined')module.exports=Legends;
