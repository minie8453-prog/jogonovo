'use strict';
// As juntas usam os mesmos tempos da simulação para antecipar cada ataque.
const Fauna=(()=>{
 const {sin,cos,PI,abs,min,max,atan2}=Math;
 const A=typeof Arcana==='undefined'?require('./arcana'):Arcana;
 const legend=typeof Legends==='undefined'?require('./legends'):Legends;
 const sides=[-1,1],ink=0x232336,bronze=0xc77b3e,steel=0x546174,mist=0xbccbd9,glint=0xffd897,scarlet=0x9c2e25;
 function body(g,m,p,t){
  if(m.type===15)return legend.ray(g,m,p);
  if(m.type===11)return legend.crab(g,m,p);
  if(m.type===12||m.type===13)return legend.wolf(g,m,p);
  if(m.type===14)return legend.guardian(g,m,p);
  const a=m.clock||0,b=A.beasts[m.type],stride=m.stride??8*a,walking=m.walk??1,beat=sin(stride)*walking;
  const flinch=sin(PI*min(1,(m.flash||0)/.19)),breath=.038*sin(3*a+(m.phase||0))-.052*flinch;
  const smooth=x=>x*x*(3-2*x);
  const wind=m.wind?1-m.wind/b.wind:0,after=m.recover?1-m.recover/.46:0;
  const swing=m.recover?smooth(min(1,after*3.2)):0;
  const lift=smooth(m.recover?max(0,1-after*2.8):wind);
  const c=h=>m.flash>0?0xffd19a:m.frost?0x83cddf:h;
  g.place(m.x,m.y,m.z,m.yaw??atan2(m.x-p.x,p.z-m.z));
  if(m.type===6){
   const step=beat*(m.wind||m.recover?.08:.33);
   for(const j of sides){
    const rise=.167*max(0,-j*cos(stride))*walking;
    const x=.21*j,knee=[x,.5+rise*.65,.15-j*step*.49+rise],foot=[x,.134+rise,-step*j];
    g.log([x,.96,0],knee,.178,.14,c(ink),7);
    g.log(knee,foot,.157,.124,c(steel),7,9);
    g.gem(...knee,.17,.18,.183,bronze,9);
    g.ball(x,.123+rise,foot[2]+.063,.17,.126,.245,ink);
    const edge=(k,h)=>[j*k*(.36+.23*h),1.58-h*(1.26+.119*sin(k*9))+.04*beat,-.24-h*(.28+.24*walking+.125*sin(a*5-h*3+k*3))];
    for(let l=0;l<4;l++)for(let i=0;i<3;i++){
     const k=l/4,h=i/3;
     g.quad(edge(k,h),edge(k+.25,h),edge(k+.25,h+.333),edge(k,h+.333),l===3?bronze:l%2?scarlet:0x742030,7);
    }
   }
   g.joint([0,.88+breath+.055*abs(beat),.18*swing*(1-after)],-.47*lift+.46*swing*(1-after)+.127*beat,-.13*lift+.25*swing*(1-after)-.23*flinch,.063*beat,()=>{
    g.loft([[-.19,.44,.341],[.12,.32,.236],[.64,.51,.283],[.77,.26,.218]],c(steel),13,9,false,2);
    for(let j=0;j<4;j++)g.log([0,.05+j*.139,0],[0,.122+j*.139,0],.32+j*.025,.35+j*.025,j===0?bronze:c(j%2?ink:steel),9,9);
    g.gem(0,.533,.4,.097,.177,.066,0xff632a,2);
    g.log([0,.67,0],[0,.825,0],.4,.313,c(scarlet),10);
    g.loft([[.785,.25,.23],[1.13,.314,.284],[1.34,.229,.198],[1.44,0,0]],c(ink),14,9,false,2);
    for(const j of sides){
     g.box(.124*j,1.076,.263,.187,.045,.052,0xffad32,2,.193*j);
     g.box(j*.131,1.17,.278,.31,.061,.076,bronze,9,.249*j);
     g.log([.2*j,1.22,0],[.42*j,1.31,-.08],.121,.071,bronze);
     g.log([.42*j,1.31,-.08],[.504*j,1.63,-.183],.071,0,glint);
     g.gem(.492*j,.617,0,.293,.229,.297,c(steel),9);
     g.log([.492*j,.505,0],[.492*j,.558,0],.292,.296,bronze,8,9);
     for(let i=0;i<3;i++)g.log([j*(.038+i*.069),.873,.255],[j*(.046+i*.073),1.013,.285],.016,.016,mist,4,9);
    }
    g.gem(0,.962,.284,.088,.218,.091,mist,9);
    g.log([-.467,.58,0],[-.58,.236,.263],.136,.103,c(ink));
    g.joint([-.55,.357,.464],.22,0,0,()=>{
     g.disc(0,0,0,.437,.09,bronze);
     g.disc(0,0,.052,.378,.079,c(ink));g.gem(0,0,.113,.163,.19,.11,bronze,9);
     for(let j=0;j<8;j++)g.gem(.295*sin(j*PI/4),.295*cos(j*PI/4),.103,.028,.028,.028,glint,9,4);
    });
    const arc=(m.reverse?-.83:1)*(lift*1.1-(1-after)*swing*1.61);
    g.joint([.459,.632,.081],-arc,-.67+lift*.73-.4*swing*(1-after),-.34,()=>{
     g.log([0,0,0],[0,-.26,.261],.147,.108,c(ink),7);
     g.log([0,-.26,.261],[0,-.14,.6],.136,.105,c(steel),7,9);
     g.gem(0,-.14,.62,.147,.151,.141,ink);
     g.joint([0,-.14,.62],0,.65+.53*swing*(1-after),-.37,()=>{
      g.log([0,-.236,0],[0,.23,0],.049,.049,ink);
      g.log([-.272,.178,0],[.272,.178,0],.065,.065,bronze);
      g.shape([[.182,.112,.049],[.39,.14,.05],[1.26,.079,.038],[1.52,0,0]],mist,4,9);
      g.log([0,.26,.055],[0,1.334,.026],.024,0,m.wind?0xff9d42:0x93eaff,4,2);
     });
    });
   });
   if(swing&&after<.57)for(let i=0;i<11;i++){
    const pt=(u,r)=>[sin(1.37-u*2.7)*r*(m.reverse?-1:1),m.reverse?.72+u*1.05:1.92-u*1.31,cos(1.37-u*2.7)*r];
    const u=swing-i*.046;
    if(u>0)g.tri(pt(u,2.26),pt(u-.051,2.26),pt(u,2.02+i*.021),0xffcf7d,2);
   }
  }else if(m.type===7){
   const wing=m.wing??a*10,flap=sin(wing)*(m.rush?.18:.75)+.09+.25*lift;
   const lag=.32*sin(wing-1.2)*(m.rush?.15:1);
   g.joint([0,.51+.071*cos(wing),0],0,m.rush?.42:breath-.28*lift,.08*sin(a*2.5),()=>{
    g.ball(0,0,-.08,.408,.439,.607,c(0x462e46));
    g.ball(0,.197,.356,.395,.379,.341,c(0x3a2534));
    g.ball(0,.117,.619,.203,.144,.144,0x75404b);
    for(const j of sides){
     for(let i=0;i<4;i++)g.log([j*.14,-.18+i*.07,.307],[j*(.33-.03*i),-.332+.077*i,.39],.093,.012,c(i%2?0xab6145:0x8d4936),5);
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
       const end=bones[i];end[1]+=lag*abs(end[0]);end[2]-=.18*lift;
       g.log(hook,end,.052,.018,c(ink),5);
       if(i){
        const prev=bones[i-1];
        const sheet=(v,w)=>{
         const sweep=sin(w*PI);
         const q=hook.map((h,k)=>h+v*(prev[k]*(1-w)+end[k]*w-h));
         q[1]+=.118*sweep*v+.206*sweep*sin(v*PI)*cos(wing-1.6*v);
         q[2]+=.243*sweep*v*v;
         return q;
        };
        for(let n=0;n<4;n++)for(let l=0;l<4;l++){
         const v=n/4,w=l/4;
         g.quad(sheet(v,w),sheet(v+.25,w),sheet(v+.25,w+.25),sheet(v,w+.25),c(l%3?0x862e51:0x652541),7);
        }
        g.thread([hook,sheet(.35,.5),sheet(.69,.5),sheet(.88,.5)],[.021,.015,.01,.002],c(0xc86665),4);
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
    g.gem(.5*j,.294+.223*walking*max(0,j*cos(stride)),.139+.307*j*beat,.45,.345,.514,c(0x393946),15);
   }
   g.joint([.107*beat,1.2+breath+.113*abs(beat)-.21*swing*(1-after),0],.174*beat,-lift*.22+.36*swing*(1-after)-.095*flinch,-.074*beat,()=>{
    g.shape([[-.219,.569,.457],[.209,.838,.624],[1.094,1.02,.682],[1.316,.435,.462]],c(0x514d50),8,15,.62);
    g.gem(0,.637,.598,.345,.443,.183,0x2e2731,15);
    g.gem(0,.637,.721,.16+.041*lift,.293+.062*lift,.126,lava,2);
    for(let i=0;i<6;i++){
     const a=PI*i/3;
     g.log([.184*sin(a),.637+.281*cos(a),.716],[.366*sin(a+.22),.645+.396*cos(a+.22),.651],.044,.01,lava,4,2);
    }
    g.gem(0,1.492,.145,.568,.55,.538,c(0x413942),15,7);
    for(const j of sides){
     g.box(j*.199,1.548,.644,.232,.069,.104,lava,2,.185*j);
     g.gem(j*.824,1.153,0,.527,.49,.633,c(0x696355),15);
     for(let i=0;i<3;i++){
      g.log([j*(.74+.173*i),1.438,.1],[j*(.81+.21*i),1.93-.106*i,0],.141,.04,0x373343,5,15);
      g.log([.296*j,.585+i*.146,.599],[.741*j,.724+i*.176,.425],.032,.008,lava,4,2);
     }
     g.joint([j*.987,1.04,.026],0,-.44-2.21*lift+.27*swing*(1-after)+.26*beat*j,0,()=>{
      if(m.throwing&&j===1)g.gem(.27,-1.97,.195,.46,.45,.49,0x66595b,15,8);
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
     g.log([.328*j,1.194,0],[.67*j,1.13+.436*lift,.424],.146,.233,c(0x633359),7);
     g.gem(.67*j,1.123+.438*lift,.52,.103,.15,.118,0x719b89);
     for(let i=0;i<4;i++)g.gem(.375*j,.313*i,.15,.075,.085,.165,bronze,9);
    }
    for(let i=0;i<7;i++){
     const v=a*1.7+i*PI*2/7,d=.632+lift*.142;
     g.gem(sin(v)*d,.34+lift*.934+.154*cos(3*v+a),cos(v)*d,.054,.128,.056,i%2?0x91ffce:0xdc66eb,2,5);
    }
    if(lift)g.gem(0,1.469,.745,lift*.34,lift*.421,lift*.34,0xec66ee,2);
   });
  }else{
   const biting=m.pin!=null,gnaw=biting?.5+.5*sin(a*14):0;
   const snap=swing*(1-after),h=.664+breath+.142*abs(beat)-lift*.18+.207*snap;
   g.loft([[-.81,.02,.02,0,h+.03],[-.52,.327,.321,0,h],[-.13,.278,.293,0,h+.04],[.308,.36,.398,0,h+.034],[.664,.19,.214,0,h+.09]],c(0x98482e),13,7,true,2,1,1);
   g.ball(0,h+.063,.297,.384,.409,.45,c(0xae6232));
   g.joint([0,h+.221-gnaw*.218,.531+snap*.225+gnaw*.126],0,.43*gnaw+.12*beat-.21*lift+.26*snap,0,()=>{
    g.ball(0,0,.089,.324,.329,.342,c(0x65302a));
    g.loft([[.12,.23,.16,0,-.02],[.347,.192,.122,0,-.018],[.558,.143,.078,0,-.03],[.603,.045,.048,0,-.018]],c(0xc37b46),12,7,true,2);
    g.ball(0,-.006,.584,.102,.068,.076,ink);
    g.joint([0,-.114,.183],0,.073+.31*lift+.56*gnaw+.29*swing,0,()=>g.ball(0,-.039,.191,.149,.068,.211,c(0x652d25)));
    for(const j of sides){
     g.log([.204*j,.138,.046],[.323*j,.546,-.025],.139,0,c(ink),5);
     g.tri([.15*j,.242,.167],[.318*j,.517,.006],[.332*j,.194,.079],0xe78855);
     g.ball(.153*j,.093,.365,.09,.071,.068,ink);
     g.ball(.153*j,.093,.407,.055,.033,.032,0xffbb25,2);
     g.log([.096*j,.129,.41],[.241*j,.193,.294],.025,.047,c(0x401928),6);
     g.log([.096*j,-.114,.473],[.107*j,-.225,.484],.036,0,glint,4);
     for(let i=0;i<3;i++)g.gem(.255*j,.09-.083*i,.098-i*.064,.119,.142,.203,c(0x7c3d2a));
    }
   });
   const tail=[.21*sin(a*3),h+.176,-1.031];
   g.log([0,h,-.52],tail,.164,.119,c(0x442730));
   g.log(tail,[.32*sin(a*3-.53),h+.425,-1.356],.139,.03,glint);
   for(const j of sides)for(const i of sides){
    const x=j*.214,z=i*.435,v=.395*beat*i*j,rise=.215*max(0,cos(stride)*i*j)*walking;
    const hip=[x,h,z],joint=[x,.329+rise*.58,z+v*.58-.114*i],paw=[x,.082+rise,z+v];
    g.log(hip,joint,.151,.079,c(0x6f3525));
    g.log(joint,paw,.099,.062,ink);
    g.ball(x,paw[1],paw[2]+.048,.093,.088,.158,ink);
   }
  }
 }
 return {body};
})();
if(typeof module!=='undefined')module.exports=Fauna;
