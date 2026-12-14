'use strict';
// A linha dorsal, as patas e a mandíbula têm poses separadas. A frente local é +Z.
const Legends=(()=>{
 const {sin,cos,PI,min,max,abs,atan2}=Math;
 const sides=[-1,1],black=0x161426,fang=0xf6dbb8,brass=0xb88342;
 function wolf(g,m,p){
  const snow=m.type===13,t=m.clock||0,u=m.u||0,mode=m.mode,leap=mode==='leap',dodge=mode==='evade';
  const casting=mode==='blizzard'||mode==='howl',wind=mode==='crouch'?u*u:0;
  const spring=leap||dodge?sin(PI*u):0,tuck=wind+(leap?max(0,1-u*5):0);
  const landing=mode==='watch'?max(0,1-6*u):0;
  const recoil=.17*sin(PI*(m.flash||0)/.19),breath=.057*sin(t*2.9);
  const glow=m.flash>0?0xffab84:snow?0x60faff:0xff8437;
  const back=snow?0x455d85:0x222637,coat=snow?0x9fbcd2:0x433843,ruff=snow?0xb9d2e5:0x60505a;
  const belly=snow?0x6481a3:0x271e2b,skin=0x160f1c,detail=snow?0x2ba9c8:0xa45231;
  g.place(m.x,m.y,m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  const shoulder=1.81+breath-.53*tuck-.39*landing+.127*spring-recoil,hip=1.61+.056*sin(t*2.9-.74)-.22*tuck-.26*landing;
  const lean=(hip-shoulder)*.41;
  g.joint([0,(shoulder+hip)*.5,-.11],0,lean,.062*sin(t*2)*spring,()=>{
   g.piece('wolf-body'+snow,b=>{
    b.ball(0,0,0,.714,.759,1.543,coat,7,12,8);
    b.ball(0,.061,.814,.904,.988,.944,back,7,12,8);
    b.ball(0,0,-.948,.742,.772,.859,coat);
    b.ball(0,-.372,.623,.604,.672,.823,belly);
    for(const j of sides){
     for(let i=0;i<9;i++){
      const z=1.18-.263*i,r=.817-.21*sin(i*.32);
      b.log([j*r,.273,z],[j*(r+.186),-.316,z-.536],.251,.008,i%3?coat:ruff,6,7);
     }
     for(let i=0;i<5;i++){
      const h=.73+.168*cos(i);
      b.log([j*.292,h,.861-i*.37],[j*.391,h+.48-i*.032,.332-i*.38],.223,0,back,6);
     }
    }
   });
  });
  // Contração do joelho e extensão do jarrete durante o salto.
  for(const front of sides)for(const j of sides){
   const f=front===1,x=(f?.572:.47)*j,z=f?.91:-1.026,y=f?shoulder:hip;
   const reach=spring*(f?1.033:-.863),lift=spring*(f?.89:.65)+.042*(1+j)*landing;
   const step=(dodge?.56:leap?.22:.027)*sin(t*(dodge?14:3))*front*j;
   const knee=[x*1.11,y*.612+lift*.37,z+(f?-.24:.326)+.34*reach+step*.45];
   const joint=[x*1.147,.493+lift*.78,z+(f?.063:-.197)+reach*.69+step];
   const foot=[x*1.162,.164+lift,z+.17+reach+step];
   g.ball(x,y-.12,z,.421,f?.724:.636,.469,coat);
   g.log([x,y,z],knee,.383,.273,coat,9,7);
   g.ball(...knee,.271,.286,.297,back);
   g.log(knee,joint,.236,.155,back,8,7);
   g.log(joint,foot,.172,.183,belly,7);
   g.ball(...foot,.256,.174,.342,back);
   for(let i=-1;i<=1;i++){
    const toe=[foot[0]+i*.131,foot[1]-.034,foot[2]+.186];
    g.ball(...toe,.111,.126,.187,belly,7,6,4);
    g.log(toe,[toe[0],toe[1]-.065,toe[2]+.3],.079,.003,fang,5);
   }
   if(f)g.log([x*1.126,.668+lift*.76,joint[2]],[x*1.139,.773+lift*.73,joint[2]-.03],.229,.247,detail,8,9);
  }
  let tail=[0,hip+.205,-1.38];
  for(let i=0;i<7;i++){
   const v=i/7,pt=[(.1+v*.75)*sin(t*2.2-i*.42),hip+.26-.69*sin(v*PI)+.46*spring+.21*cos(t*2.4-i*.3),-1.71-i*.341];
   g.log(tail,pt,.216+.159*sin(v*PI),i===6?.009:.24+.143*sin(v*PI+.51),i>4?ruff:back,8,7);tail=pt;
  }
  const howl=casting?sin(u*PI):0;
  g.joint([0,shoulder+.348,1.191],.073*sin(1.9*t)*(1-spring),-.13-.77*howl+.163*tuck+(leap?-.35*cos(u*PI):0),.04*cos(t),()=>{
   g.piece('wolf-ruff'+snow,b=>{
    b.ball(0,.057,.09,.937,.984,.787,coat,7,12,8);
    for(let l=0;l<3;l++)for(let i=0;i<15;i++){
     const a=i*2*PI/15+l*.337,R=.64+.097*l;
     const root=[sin(a)*R,cos(a)*R,.625-.276*l];
     const tip=[sin(a+.076)*(R+.34),cos(a+.076)*(R+.365)-.13,-.25-.347*l];
     b.log(root,tip,.26-l*.026,.009,i%4===0?ruff:l===0?coat:back,6,7);
    }
    b.ball(0,.213,.769,.719,.662,.672,coat,7,12,7);
    b.ball(0,-.016,1.239,.449,.33,.641,ruff,7,10,6);
    b.ball(0,.051,1.752,.336,.248,.231,skin,7,10,6);
    for(const j of sides){
     b.log([j*.393,.576,.496],[j*.724,1.452,.265],.325,.012,back,6,7);
     b.tri([.264*j,.715,.748],[.688*j,1.326,.366],[.714*j,.61,.677],detail);
     b.ball(j*.398,.253,1.202,.246,.185,.1,skin);
     b.log([j*.132,.333,1.338],[j*.683,.569,.977],.121,.12,back,7);
     b.log([j*.095,.084,1.788],[j*.193,.069,1.96],.068,.039,black,6);
     for(let i=0;i<4;i++)b.log([j*(.316+.017*i),-.139,1.67-i*.135],[j*(.304+.016*i),i===1?-.564:-.35,1.64-i*.135],i===1?.084:.054,0,fang,6);
     for(let i=0;i<4;i++)b.log([j*.497,.257-i*.116,1.037],[j*(.913+.057*i),.159-.21*i,.643],.204,.008,i%2?ruff:coat,6);
     if(snow){
      for(let i=0;i<4;i++)b.log([.627*j,.61,.056-i*.261],[(.89+i*.11)*j,1.06+i*.162,-.43-i*.28],.164,.008,0x58c7e2,5,9);
     }else{
      b.thread([[.542*j,.622,.411],[.944*j,.968,.144],[1.219*j,1.41,-.321],[1.125*j,1.823,-.603]],[.151,.129,.078,.006],0x57312a,7,12);
      for(let i=0;i<2;i++)b.log([(.931+i*.218)*j,1+i*.331,.12-i*.372],[(1.543+i*.177)*j,1.336+i*.467,.22-i*.338],.087,.006,brass,6);
     }
    }
   });
   for(const j of sides){
    g.log([.231*j,.218,1.302],[.535*j,.326,1.217],.058,.093,glow,6,2);
    g.gem(j*.386,.267,1.323,.029,.084,.022,black);
    for(let i=0;i<3;i++)g.gem(j*(.629+.04*i),.226-.14*i,1.021-.026*i,.033,.081,.042,glow,2);
   }
   g.gem(0,.562,1.332,.082,.213,.057,glow,2);
   const jaw=.147+.08*cos(t*3)+.51*howl+.352*spring+.278*wind;
   g.joint([0,-.119,.912],0,jaw,0,()=>{
    g.ball(0,-.119,.39,.356,.158,.543,belly);
    g.ball(0,.007,.435,.241,.068,.391,0x852c49);
    for(const j of sides)for(let i=0;i<4;i++)g.log([.271*j,-.051,.73-i*.132],[.27*j,.093+.074*(i===0),.75-i*.132],.04,0,fang,5);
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
 return {wolf,crab,ray};
})();
if(typeof module!=='undefined')module.exports=Legends;
