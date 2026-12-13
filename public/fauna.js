'use strict';
// As juntas usam os mesmos tempos da simulação para antecipar cada ataque.
const Fauna=(()=>{
 const {sin,cos,PI,abs,min,max,atan2}=Math;
 const A=typeof Arcana==='undefined'?require('./arcana'):Arcana;
 const sides=[-1,1],ink=0x232336,bronze=0xc77b3e,steel=0x546174,mist=0xbccbd9,glint=0xffd897,scarlet=0x9c2e25;
 function body(g,m,p,t){
  const a=m.clock||0,b=A.beasts[m.type],beat=sin(8*a),breath=.042*sin(3*a);
  const wind=m.wind?1-m.wind/b.wind:0,after=m.recover?1-m.recover/.46:0;
  const swing=m.recover?min(1,after*3.2):0;
  const lift=m.recover?max(0,1-after*2.8):wind;
  const c=h=>m.flash>0?0xffd19a:m.frost?0x83cddf:h;
  g.place(m.x,m.y,m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  if(m.type===6){
   const step=beat*(m.wind||m.recover?.08:.33);
   for(const j of sides){
    const x=.21*j,knee=[x,.5,.15-j*step*.49],foot=[x,.134,-step*j];
    g.log([x,.96,0],knee,.178,.14,c(ink),7);
    g.log(knee,foot,.157,.124,c(steel),7,9);
    g.gem(...knee,.17,.18,.183,bronze,9);
    g.ball(x,.123,foot[2]+.063,.17,.126,.245,ink);
    g.tri([0,1.62,-.23],[j*.38,1.54,-.16],[j*.52,.31+breath,-.49-.06*beat],scarlet,10);
    g.tri([0,1.62,-.23],[0,.39,-.61],[j*.52,.31+breath,-.49-.06*beat],0x6d2127,10);
   }
   g.joint([0,.88+breath,0],-.47*lift+.46*swing*(1-after),-.13*lift+.25*swing*(1-after),0,()=>{
    g.shape([[-.19,.44,.341],[.12,.32,.236],[.64,.51,.283],[.77,.26,.218]],c(steel),9,9);
    for(let j=0;j<4;j++)g.log([0,.05+j*.139,0],[0,.122+j*.139,0],.32+j*.025,.35+j*.025,j===0?bronze:c(j%2?ink:steel),9,9);
    g.gem(0,.533,.4,.097,.177,.066,0xff632a,2);
    g.log([0,.67,0],[0,.825,0],.4,.313,c(scarlet),10);
    g.shape([[.785,.25,.23],[1.13,.314,.284],[1.34,.229,.198],[1.44,0,0]],c(ink),10,9);
    for(const j of sides){
     g.box(.124*j,1.076,.263,.187,.045,.052,0xffad32,2,.193*j);
     g.box(j*.131,1.17,.278,.31,.061,.076,bronze,9,.249*j);
     g.log([.2*j,1.22,0],[.42*j,1.31,-.08],.121,.071,bronze);
     g.log([.42*j,1.31,-.08],[.504*j,1.63,-.183],.071,0,glint);
     g.gem(.492*j,.617,0,.261,.213,.274,c(steel),9);
    }
    g.gem(0,.962,.284,.088,.218,.091,mist,9);
    g.log([-.467,.58,0],[-.58,.236,.263],.136,.103,c(ink));
    g.joint([-.55,.357,.464],.22,0,0,()=>{
     g.disc(0,0,0,.437,.09,bronze);
     g.disc(0,0,.052,.378,.079,c(ink));g.gem(0,0,.113,.163,.19,.11,bronze,9);
     for(let j=0;j<8;j++)g.gem(.295*sin(j*PI/4),.295*cos(j*PI/4),.103,.028,.028,.028,glint,9,4);
    });
    const arc=lift*1.1-(1-after)*swing*1.61;
    g.joint([.459,.632,.081],-arc,-.67+lift*.73-.4*swing*(1-after),-.34,()=>{
     g.log([0,0,0],[0,-.26,.261],.147,.108,c(ink),7);
     g.log([0,-.26,.261],[0,-.14,.6],.136,.105,c(steel),7,9);
     g.gem(0,-.14,.62,.147,.151,.141,ink);
     g.joint([0,-.14,.62],0,.65+.53*swing,-.37,()=>{
      g.log([0,-.236,0],[0,.23,0],.049,.049,ink);
      g.log([-.272,.178,0],[.272,.178,0],.065,.065,bronze);
      g.shape([[.182,.112,.049],[.39,.14,.05],[1.26,.079,.038],[1.52,0,0]],mist,4,9);
      g.log([0,.26,.055],[0,1.334,.026],.024,0,m.wind?0xff9d42:0x93eaff,4,2);
     });
    });
   });
   if(swing&&after<.57)for(let i=0;i<11;i++){
    const pt=(u,r)=>[sin(1.37-u*2.7)*r,1.92-u*1.31,cos(1.37-u*2.7)*r];
    const u=swing-i*.046;
    if(u>0)g.tri(pt(u,2.26),pt(u-.051,2.26),pt(u,2.02+i*.021),0xffcf7d,2);
   }
  }else if(m.type===7){
   const flap=sin(a*(m.carry!=null?16:10))*(m.rush?.18:.75)+.09;
   g.joint([0,.51,0],0,m.rush?.42:breath,0,()=>{
    g.ball(0,0,-.08,.408,.439,.607,c(0x462e46));
    g.ball(0,.197,.356,.395,.379,.341,c(0x3a2534));
    g.ball(0,.117,.619,.203,.144,.144,0x75404b);
    for(const j of sides){
     g.log([j*.227,.392,.26],[j*.409,.944,.166],.187,.008,c(ink),5);
     g.tri([j*.114,.464,.435],[j*.392,.922,.187],[j*.34,.424,.412],0xde7665);
     g.gem(.171*j,.291,.649,.096,.061,.049,m.wind?0xffffff:0xff5624,2);
     g.log([.105*j,.051,.676],[.119*j,-.133,.701],.058,0,glint,5);
     g.log([j*.19,-.195,0],[j*.29,-.59,.21],.095,.064,c(ink));
     for(let i=-1;i<=1;i++)g.log([j*.29+i*.061,-.56,.21],[j*.288+i*.081,-.713,.348],.039,0,glint,4);
     g.joint([j*.247,.072,0],0,0,j*flap,()=>{
      const shoulder=[0,0,0],mid=[j*.77,.26,.29],hook=[j*1.18,.34,.416];
      g.log(shoulder,mid,.136,.091,c(ink));g.log(mid,hook,.091,.067,c(ink));
      g.log(hook,[j*1.255,.537,.49],.076,0,glint);
      const bones=[[j*2.38,-.22,-.179],[j*1.82,-.35,-.722],[j*1.21,-.423,-1.09],[j*.59,-.297,-.964],[0,-.24,-.387]];
      for(let i=0;i<bones.length;i++){
       const end=bones[i];
       g.log(hook,end,.052,.018,c(ink),5);
       if(i){
        const prev=bones[i-1],scallop=[(prev[0]+end[0])/2,end[1]+.133,(prev[2]+end[2])/2+.18];
        g.tri(hook,end,scallop,c(0x8b3650));g.tri(hook,prev,scallop,c(0x682e50));
       }
      }
      g.tri(hook,shoulder,bones[4],c(0x772947));
     });
    }
   });
  }else if(m.type===8){
   const lava=wind>.6?0xffeb69:0xff772d;
   for(const j of sides){
    g.gem(.49*j,.61,.105*j*beat,.413,.596,.46,c(0x4e4a48),15);
    g.gem(.5*j,.294,.139+.154*j*beat,.45,.345,.514,c(0x393946),15);
   }
   g.joint([0,1.2+breath,0],0,-lift*.22+.36*swing*(1-after),0,()=>{
    g.shape([[-.219,.569,.457],[.209,.838,.624],[1.094,1.02,.682],[1.316,.435,.462]],c(0x514d50),8,15,.62);
    g.gem(0,.637,.598,.345,.443,.183,0x2e2731,15);
    g.gem(0,.637,.721,.16,.293,.126,lava,2);
    g.gem(0,1.492,.145,.568,.55,.538,c(0x413942),15,7);
    for(const j of sides){
     g.box(j*.199,1.548,.644,.232,.069,.104,lava,2,.185*j);
     g.gem(j*.824,1.153,0,.527,.49,.633,c(0x696355),15);
     for(let i=0;i<3;i++){
      g.log([j*(.74+.173*i),1.438,.1],[j*(.81+.21*i),1.93-.106*i,0],.141,.04,0x373343,5,15);
      g.log([.296*j,.585+i*.146,.599],[.741*j,.724+i*.176,.425],.032,.008,lava,4,2);
     }
     g.joint([j*.987,1.04,.026],0,-.44-2.21*lift+.27*swing,0,()=>{
      g.gem(j*.17,-.49,0,.39,.609,.441,c(0x4d4245),15);
      g.log([j*.18,-.83,0],[j*.18,-.95,0],.308,.317,lava,7,2);
      g.gem(j*.29,-1.379,.181,.498,.657,.53,c(0x383745),15);
      for(let i=-1;i<=1;i++)g.gem(.3*j+.205*i,-1.61,.528,.161,.286,.185,c(0x655d54),15);
     });
    }
   });
  }else if(m.type===9){
   g.joint([0,.18+breath*2,0],0,0,0,()=>{
    g.shape([[0,.63,.47],[.67,.31,.21],[1.23,.391,.237],[1.32,.14,.166]],c(0x422743),10,7);
    g.log([0,.769,0],[0,.83,0],.324,.327,bronze,10);
    g.gem(0,1.566,0,.39,.475,.37,c(0x34203f),7);
    g.ball(0,1.55,.228,.239,.228,.158,ink);
    g.log([0,1.765,0],[0,1.838,0],.583,.54,c(0x65285b),9);
    g.log([0,1.814,0],[.2,2.361,-.25],.389,.03,0x2a2244,9);
    for(const j of sides){
     g.gem(j*.113,1.58,.377,.061,.037,.043,0x8effcc,2);
     g.log([.328*j,1.194,0],[.67*j,1.13+.436*wind,.424],.146,.233,c(0x633359),7);
     g.gem(.67*j,1.123+.438*wind,.52,.103,.15,.118,0x719b89);
     for(let i=0;i<4;i++)g.gem(.375*j,.313*i,.15,.075,.085,.165,bronze,9);
    }
    if(wind)g.gem(0,1.469,.745,wind*.34,wind*.421,wind*.34,0xec66ee,2);
   });
  }else{
   const stride=sin(a*13)*.359;
   g.ball(0,.672+breath,0,.338,.379,.757,c(0xa45630));
   g.ball(0,.918,.634,.327,.323,.341,c(0x65302a));
   g.gem(0,.854,.918,.204,.14,.276,ink);
   g.log([0,.718,-.56],[stride,.98,-1.138],.154,.064,c(0x442730));
   for(const j of sides){
    g.log([.204*j,1.072,.546],[.323*j,1.467,.456],.139,0,c(ink),5);
    g.gem(.143*j,.996,.902,.056,.036,.043,0xffbb25,2);
    for(const i of sides){
     const x=j*.214,z=i*.435,v=stride*i*j;
     g.log([x,.727,z],[x,.29,z+v*.67],.139,.075,c(0x6f3525));
     g.log([x,.321,z+v*.67],[x,.066+max(0,v*.4),z+v],.087,.074,ink);
    }
   }
  }
 }
 return {body};
})();
if(typeof module!=='undefined')module.exports=Fauna;
