'use strict';
const Marine=(()=>{
 const {sin,cos,PI,hypot,min,max,abs,floor}=Math,sides=[-1,1],tau=PI*2;
 const navy=0x162d40,rim=0xc4e5db,brass=0xf3aa43,orange=0xff6235,cyan=0x77ffef;
 const coats=[0xf68930,0xffe86c,0x2693e3,0xe35c47,0xa8d84c,0xbaaadd,0x4eaf9f,0x358192,0x3c9fb7,0x4e7aa4,0x364063,0x91cfeb,0x39607c,0x332255,0xbab4fd,0x70c2e2,0x899590,0xffcf32,0x4ce4c9,0x452343,0xd64327,0x2c74ac];
 // Nadadeiras articuladas e cauda horizontal, com a ondulação atrasada na ponta.
 function mammal(g,k,c,a,tiny){
  const whale=k===9,b=sin(a),cream=whale?0xb5dcdf:0xc2b7a1,sw=whale?.11:.165;
  g.piece('marine-body'+k+c+tiny,m=>{
   const rows=whale?[[-.56,.012,.015],[-.522,.079,.057],[-.39,.113,.103],[-.21,.122,.135],[-.04,.123,.13],[.18,.083,.098],[.34,.039,.054],[.4,.026,.034]]:
   [[-.48,.013,.018],[-.412,.103,.089],[-.31,.132,.137],[-.157,.168,.182],[.037,.171,.176],[.22,.114,.116],[.34,.064,.067],[.4,.043,.046]];
   m.loft(rows,c,tiny?10:18,7,true,tiny?1:3,1,.46);
   m.loft(whale?[[-.549,.002,.002,0,-.017],[-.474,.078,.022,0,-.055],[-.24,.094,.046,0,-.099],[-.037,.07,.028,0,-.113],[.23,0,0,0,-.08]]:
    [[-.408,.005,.006,0,-.06],[-.14,.117,.051,0,-.137],[.104,.096,.047,0,-.125],[.28,.011,.023,0,-.061]],cream,10,7,true,2);
   if(whale)m.loft([[.09,0,0,0,.104],[.204,.021,.049,0,.112],[.249,.014,.018,0,.159],[.297,0,0,0,.171]],c,8,7,true,2);
   for(const j of sides){
    const x=whale?.112:.118,y=whale?-.018:.032,z=whale?-.348:-.346,r=whale?.009:.018;
    m.ball(j*x,y,z,r,r,r,0x101923,7,8,5);
    if(tiny)continue;
    m.ball(j*(x+r*.81),y+.002,z-.003,r*.26,r*.26,r*.26,0xeeffff,2,6,3);
    if(whale){
     for(let i=0;i<5;i++){
      const u=.014+i*.015;
      m.thread([[.15*u*j,-.04,-.539],[u*j,-.083,-.43],[u*j,-.144+u*u*3,-.247],[u*j,-.128+u*u*3,-.095]],[.001,.002,.002,.001],0x6892a2,4);
      m.gem(.062*j+.011*sin(i),.067+i*.012,-.407+.041*i,.012,.015,.019,0x7fa6b6,7);
     }
     for(let i=0;i<15;i++)m.gem(j*(.123-.0019*i),.039*sin(i*3),-.105+.022*i,.004,.004+.003*cos(i),.009,0x94d5d8,7);
    }else{
     m.ball(.047*j,-.027,-.431,.073,.071,.076,0xafa795,7,11,6);
     m.ball(.044*j,.008,-.494,.011,.01,.011,navy,7,6,4);
     for(let i=0;i<6;i++)m.log([.082*j,-.035,-.475],[(.088+.009*i)*j,-.045-.026*sin(i),-.528+.006*i],.003,.0005,cream,4);
    }
   }
  });
  for(const j of sides)g.joint([j*sw,-.044,-.212],0,.08,-j*(.23+.21*b),()=>{
   const tip=whale?.267:.112;
   g.loft([[-.045,.014,.017],[.056,.066,.024,j*tip*.36,-.034],[.163,.047,.015,j*tip*.81,-.054],[whale?.324:.216,.002,.005,tip*j,-.067]],whale?0x83baca:c,8,7,true,2);
  });
  g.joint([0,0,.336],0,.31*b,0,()=>{
   g.loft([[-.019,.044,.055],[.068,.032,.038],[.162,.024,.018]],c,8,7,true);
   g.joint([0,0,.14],0,.24*sin(a-.86),0,()=>{
    if(whale)for(const j of sides){
     g.loft([[-.041,.002,.003],[.009,.094,.021,j*.076],[.066,.1,.014,j*.121],[.107,.056,.008,j*.177],[.139,0,0,j*.241]],c,8,7,true,2);
    }else g.loft([[-.032,.026,.02],[.062,.125,.024],[.129,.109,.018],[.181,.018,.003]],c,10,7,true,3);
   });
  });
 }
 function magma(g,a,c,tiny){
  const at=u=>[.23*u*sin(a-6*u),.084*u*cos(.73*a-5*u),u*1.62-.47];
  const rows=[],ember=0xff4516;
  for(let i=0;i<=20;i++){
   const u=i/20,[x,y,z]=at(u),r=(i===0?.02:i<4?.157:.139)*(1-u**1.74);
   rows.push([z,r,r*1.12,x,y,i%4===2?0x9a3829:c]);
   if(i<2||i>18)continue;
   const v=at(u+.08);
   g.tri([x,y+r*.82,z],[x,y+r*1.98,z+.098],[v[0],v[1]+r*.76,v[2]],ember,2);
   if(!tiny)for(const j of sides)g.gem(x+r*.96*j,y+.014*sin(i),z,.022,.042*(1-u),.027,0xff8121,2,5);
  }
  g.loft(rows,c,tiny?7:11,7,true);
  for(const j of sides){
   g.thread([[.097*j,.058,-.36],[.23*j,.216,-.206],[.248*j,.22,-.048]],[.075,.036,.003],0x702334,7);
   g.gem(.146*j,.024,-.355,.027,.025,.051,0xffe45e,2);
   for(let i=0;i<5;i++)g.log([j*.112,-.048,-.422+i*.038],[j*.093,-.158,-.44+i*.038],.024,.001,rim,5);
  }
  g.halo(0,.05,-.34,.46,ember,.26);
 }

 function creature(g,v,t,low){
  const k=v.kind,c=v.flash?0xe9aa94:coats[k],a=t*(v.flee?10:k===9?1.2:k===16?1.6:3.6)+v.phase,f=sin(a);
  const tiny=low||v.d>12;
  const fade=v.limit?min(1,max(.01,(v.limit-v.d)/(v.limit*.14))):1;
  const fall=v.fall||0,shock=v.shock||0;
  g.place(v.x,v.y,v.z,v.yaw,v.scale*fade*max(.002,1-max(0,(fall-.72)/.28)**2));
  if(fall||shock){
   // Inclinação da cabeça, contração do corpo e rolagem ao perder a flutuação.
   const tilt=.48*shock-.32*fall,roll=.43*shock+2.68*min(1,fall*1.76);
   let axes;
   g.joint([0,0,0],.36*shock,tilt,roll,()=>{axes=g.axes});
   g.axes=axes;
  }
  if(k===9||k===16)return mammal(g,k,c,a,low||v.d>v.scale*6);
  if(k===19)return magma(g,a,c,tiny);
  if(v.d>26&&v.scale<2.2&&k!==7&&k!==20){
   g.gem(0,0,0,.16,.222,.52,c,7,5);return;
  }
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
  const snake=k===12||k===13,ray=k===7||k===20,giant=k===9,slim=k===5;
  const w=ray?.205:slim?.074:snake?.107:.167,h=ray?.065:slim?.081:snake?.128:k===1?.393:.225;
  const rows=[[-.51,0,0],[-.427,w*.71,h*.66],[-.216,w,h],[.084,w*.866,h*.936],[.35,w*.314,h*.36],[.48,w*.153,h*.223]];
  if([0,1,2,17,18,21].includes(k))rows.splice(3,0,[-.137,w*.99,h,0,0,k===2||k===21?navy:k===18?0xb482fa:rim]);
  g.loft(rows,c,tiny?7:11,7,true,tiny?1:2);
  eyes(.814*w,.19*h,-.365);
  for(const j of sides){
   if(ray){
    for(let i=0;i<7;i++){
     const pt=(u,r)=>[j*(.09+.78*u),sin(a-u*2)*.26*u,-.33+.53*u+r*(1-u)*.63];
     const u=i/7,b=(i+1)/7;
     g.quad(pt(u,0),pt(u,1),pt(b,1),pt(b,0),k===20&&i%3===0?0xffb744:i===6?cyan:c,k===20&&i%3===0?2:7);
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
  if(k===21||k===18)g.thread([[0,.176,-.123],[0,.427,-.029],[.074*f,.523,.367],[.115*f,.446,.69]],[.084,.042,.019,.002],k===18?cyan:brass,5,k===18?2:7);
  if(k===20)g.halo(0,0,0,.87,orange,.27);
  if(k===10){
   g.thread([[0,.16,-.23],[0,.416,-.325],[0,.439,-.562],[0,.34,-.655]],[.026,.018,.012,.009],c);
   g.gem(0,.34,-.655,.044,.051,.051,cyan,2);g.halo(0,.34,-.655,.83,cyan,.7);
  }
  if(k===15||snake)g.halo(0,0,0,.74,cyan,.53);
 }
 // Três silhuetas por colônia. O sorteio e a altura não mudam ao trocar de nível.
 function garden(g,x,y,z,r,seed,detail,zone=0,patch=.5){
  const level=Number(detail),near=level===2,mid=level>0,variant=floor(4*seed);
  const kelp=zone===1&&y< -6&&r<.106+.26*patch,hot=zone===6;
  const coral=zone===0&&r<.035+.79*patch,grass=zone===5&&r<.32+.53*patch;
  const vent=hot&&r<.12,stone=r>.938-.098*patch,deep=zone===3||zone===8;
  if(!(kelp||stone||coral||grass||vent||deep&&mid&&r<.066))return;
  const h=kelp?min(21,-y-.55)*(.59+.405*seed):min(-y*.59,.68+1.04*seed);
  if(h<.21)return;
  g.place(x,y-.16,z,r*tau,h);
  if(kelp){
   g.piece('laminaria'+variant+level,b=>{
    const stalk=variant%2?0x74923e:0x508551;
    const stem=u=>[.055*sin(u*7)*u+.022*u,u,.033*sin(u*9)];
    const N=near?17:mid?11:6;
    for(let i=0;i<N;i++){
     const u=i/N,v=(i+1)/N,x=stem(u),p=stem(v),r=.0047-.003*u;
     if(mid)b.log(x,p,r,r-.0002,stalk,4,22);
     else b.quad([x[0]-.009,x[1],x[2]],[x[0]+.009,x[1],x[2]],[p[0]+.009,p[1],p[2]],[p[0]-.009,p[1],p[2]],stalk,22);
     const a=2.4*i+variant,L=.166-.044*u,W=(mid?.024:.043)*(1-.38*u);
     const edge=(t,j)=>{
      const w=j*W*sin(PI*t)**.74,angle=a+.42*sin(t*4);
      return [x[0]+cos(angle)*t*L+sin(angle)*w,x[1]+L*(t*.59+.22*sin(PI*t))+.24*w,x[2]+sin(angle)*t*L-cos(angle)*w];
     };
     const col=[0x4f963f,0x79ae43,0x39845a,0xa7b535][(i+variant)%4],n=near?6:mid?3:2;
     for(let j=0;j<n;j++)b.quad(edge(j/n,-1),edge(j/n,1),edge((j+1)/n,1),edge((j+1)/n,-1),col,22);
     if(near&&i%2===0)b.gem(x[0],u+.016,x[2],.009,.014,.009,0xd4aa3a,22,5);
    }
   });
  }else if(grass){
   g.piece('meadow'+variant+level,b=>{
    for(let i=0;i<(near?38:mid?18:7);i++){
     const a=2.4*i,x=.56*sin(a*3),z=.49*cos(a),h=.49+.22*sin(i*3.7),w=mid?.046:.097;
     const c=[0x427852,0x608c4c,0x9eba53,0x328560][(i+variant)%4];
     const A=[x-w,.029,z],B=[x+w,.029,z+.037],T=[x+.27*sin(a),h,z+.24*cos(a)];
     if(near){
      const X=[x-w*.75,h*.65,z+.036],Y=[x+w*.75,h*.65,z+.088];
      b.quad(A,B,Y,X,c,22);b.tri(X,Y,T,c,22);
     }else b.tri(A,B,T,c,22);
    }
   });
  }else if(coral){
   const type=floor(r*13)%4;
   g.piece('reefgarden'+level+variant+type,b=>{
    const c=[0xff6956,0xe69345,0xcc67b3,0x56cbb5][variant],pale=[0xffb294,0xffd658,0xf99deb,0x97efcd][variant];
    b.gem(0,.114,0,.83,.421,.643,variant%2?0x577377:0x637960,15,mid?7:4);
    if(!mid){b.gem(0,.408,0,.59,type===1?.27:.51,.452,c,7,5);return}
    if(type===1){
     for(let i=0;i<(near?7:4);i++){
      const a=i*2.4,r=.44-.029*i,x=.33*cos(a),z=.33*sin(a),y=.36+.067*i;
      b.log([x*.36,.17,z*.36],[x,y,z],r*.22,r,c,near?9:5,7);
      b.log([x,y,z],[x,y+.044,z],r,.97*r,pale,near?9:5,7);
     }
    }else if(type===2){
     for(let i=0;i<(near?7:4);i++){
      const a=i*2.4,x=.38*sin(a),z=.31*cos(a),h=.764+.26*sin(a*5);
      b.log([x*.44,.18,z*.44],[x,h,z],.093,.143,c,near?8:5,7);
      b.log([x,h,z],[x,h+.036,z],.146,.14,pale,near?8:5,7);
      b.log([x,h+.036,z],[x,h+.038,z],.097,.091,0x612c53,near?8:5,7);
     }
    }else{
     for(let i=0;i<(near?8:5);i++){
      const a=i*2.39,x=.51*cos(a),z=(type?.15:.43)*sin(a),h=.678+.22*sin(4*i);
      b.log([x*.29,.19,0],[x,h,z],.102,.056,c,5,7);
      for(const j of sides){
       const tip=[x+.135*j,h+.236+.091*sin(i+j),z+.047*j];
       b.log([x*.84,h*.84,z*.83],tip,.068,.019,pale,4,7);
       if(near)b.log([x+.048*j,h+.043,z],[x+.262*j,h+.157,z+.084],.047,.014,c,4,7);
      }
     }
    }
   });
  }else if(vent||stone){
   g.piece('reefstone'+variant+level+zone,b=>{
    for(let i=0;i<(mid?3:1);i++){
     const x=i*.698,z=.237*sin(i*7),h=(hot?2.8:deep?1.74:.85)*(1-.32*i)*(.57+.24*variant);
     if(hot){
      b.log([x,-.5,z],[x,h,z],.64,.272,0x392d43,6,15);
      b.log([x,h-.36,z],[x,h-.27,z],.339,.334,orange,6,2);
      b.log([x,h,z],[x,h+.025,z],.227,.21,0xffb13f,6,2);
     }else b.gem(x,.072,z,.79,h,.736,i?0x587074:0x40535e,15,mid?7:5);
    }
   });
  }else{
   for(let i=0;i<4;i++)g.log([0,0,0],[.38*sin(2.4*i),.54+.28*cos(4*i),.32*cos(2.4*i)],.098,.017,i%2?0x346091:0x47939d,5,7);
  }
  g.place();
 }
 function refuge(g,q){
  const {x,y,z,inner,outer,deep}=q;
  g.place(x,y,z);
  const col=deep?0x263458:0x577b78,shade=deep?0x364165:0x436360;
  const point=(angle,r,h)=>[r*sin(angle),h,r*cos(angle)];
  for(let i=0;i<24;i++){
   const a=i*tau/24,b=(i+1)*tau/24,l=sin(9*a+x)*.14;
   const row=u=>[point(u,inner,-1.27),point(u,inner,.15+.095*cos(7*u)),point(u,(inner+outer)*.5,.26+.13*sin(5*u)),
    point(u,outer,-.21),point(u,outer,-1.4)];
   const A=row(a),B=row(b);
   for(let j=0;j<5;j++)g.quad(A[j],A[(j+1)%5],B[(j+1)%5],B[j],j===4?shade:col,15);
   if(i%2===1){
    const p=point(a,inner+.68+l,.14);
    g.gem(...p,.65+l,.42+l,.59,shade,15,6);
    if(i%3!==1)for(let n=0;n<4;n++){
     const tip=point(a+n*.064,inner+.72+.32*cos(n),.65+.29*sin(n+i));
     g.log(p,tip,.084,.031,deep?0x69ddfa:n%2?0xff926a:0xe4bc64,5,deep?2:7);
    }
   }
   if(i%3===0){
    const foot=point(a,5.54,-q.drop+.16);
    for(let j=-1;j<=1;j++)g.log(foot,point(a+.067*j,5.23+j*.29,-q.drop+1.2+.57*cos(a*4+j)),.126,.012,deep?0x8a97ff:0x37ad9e,6,2);
   }
  }
  g.place();
 }
 function cavern(g,q,t){
  g.place(q.x,q.y,q.z);
  const hot=q.hot,shallow=q.kind==='grotto',glow=hot?0xff4418:shallow?0xffad81:0x32dfff;
  g.piece('vent-vault'+q.kind,b=>{
   const basalt=hot?0x47303d:shallow?0x968d73:0x344051;
   for(let i=0;i<13;i++){
    const z=7.7*sin(i*7),x=4.5*cos(i*2.6);
    b.gem(x,9.14-.064*x*x,z,2.36,2.24+.78*cos(i),2.14,basalt,15,8);
   }
   const pt=(x,z,top)=>[x,top?10.6-.073*x*x:6.7+.56*cos(z*.87)-.102*x*x,z];
   for(let n=0;n<20;n++){
    const z=n-10;
    for(let i=0;i<10;i++){
     const x=(i-5)*1.14;
     for(const top of [true,false])b.quad(pt(x,z,top),pt(x+1.14,z,top),pt(x+1.14,z+1,top),pt(x,z+1,top),(i+n)%3?basalt:hot?0x5c3440:shallow?0x71827a:0x47465e,15);
     if(n===0||n===19){
      const w=n?10:-10;
      b.quad(pt(x,w,1),pt(x+1.14,w,1),pt(x+1.14,w,0),pt(x,w,0),basalt,15);
     }
    }
    for(const j of sides){
     b.log([6.64*j,-.64,z],[6.55*j,7.88,z],1.28,1.11,basalt,7,15);
     b.gem(j*6.14,7.01,z,1.39,1.65,.973,basalt,15,7);
     if(hot){
      const x=j*(3.39+.57*cos(n*1.7)),xn=j*(3.39+.57*cos((n+1)*1.7));
      b.quad([x,.076,z],[x+.195,.076,z],[xn+.14,.076,z+1],[xn,.076,z+1],orange,2);
      b.log([j*5.27,0,z],[j*5.27,2.37+1.31*sin(n*2),z],.76,.56,0x5c3643,6,15);
      if(cos(n*1.6+j)>.17)b.log([j*5.31,4.31,z],[j*5.31,4.39,z],.55,.59,orange,6,2);
     }
     const peak=sin(n*17.31+j*5.6),ledge=4.92+.47*cos(n+j*3.7);
     b.gem(j*5.61,1.76+peak,z,1.53+.38*peak,2.42,1.64,basalt,15,8);
     if(peak>-.26){
      const a=3.55+.65*peak,x=(ledge-1.09)*j;
      b.log(pt(j*a,z,0),[j*(a-.28),3.52+sin(n+3*j),z],.61,.01,shallow?0x4e8682:basalt,7,15);
      b.gem(x,.12,z,1.31,1.15+peak*.55,1.123,shallow?0x457774:0x383046,15);
      if(shallow){
       for(let l=0;l<6;l++){
        const base=[x+.51*cos(l*2.4),.64+.16*l,z+.37*sin(l*2.4)],tip=[base[0]-.22*j,base[1]+.34,base[2]];
        b.log(base,tip,.091,.386,peak>.61?0xf36f53:0xa766b3,9,7);
        b.log(tip,[tip[0],tip[1]+.04,tip[2]],.386,.36,peak>.61?0xffc17c:0xff9e9a,9,7);
       }
      }else for(let l=0;l<4;l++)b.log([x,.52,z],[x-.49*sin(l),1.54+.63*cos(l)+.41*peak,z+.64*sin(l*4)],.154,0,l%2?glow:hot?0xff9f2a:0x8567e6,6,2);
     }
    }
   }
  });
  for(const j of sides)for(let i=-3;i<=3;i++){
   const x=j*(3.71+.45*sin(i*4+j)),z=i*3+.51*sin(i*7);
   if(cos(i*71+j*2)<.36)g.halo(x,1.65,z,hot?2.34:1.74,glow,.253+.07*cos(t*2+i));
   if(hot)for(let a=0;a<5;a++){
    const u=(t*.37+.17*a+.32*i+3)%1;
    g.gem(x+.32*sin(4*u+i),.16+3.84*u,z+.26*sin(5*u+a),.019,.032,.019,0xff9a34,2,4);
   }
  }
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
 function cutter(g,b,t){
  const turn=b.rudder||0,speed=b.speed||0;
  g.piece('andorinha',m=>{
   // Costelas assimétricas estreitam a proa e elevam a amurada.
   const ribs=[[-4.6,.035,.53],[-4,.56,.31],[-3.1,1,.14],[-2,1.24,.03],[-.68,1.31,0],[.78,1.18,.076],[1.58,.93,.22]];
   for(let i=1;i<ribs.length;i++){
    function hull(n,k,y){const [z,w,h]=ribs[n];return [k*w,y+h*max(0,y),z]}
    for(const side of sides){
     const strip=[[0,-.55],[.57,-.38],[.87,.08],[.94,.28],[.98,.57],[1,.79],[1,.84],[.92,.84],[.92,.62]];
     const cols=[navy,0x11565e,0x217471,0xe5b168,0x15545e,0xf0c78c,0x8b4730,0x5b3022];
     for(let j=1;j<strip.length;j++){
      const pt=(n,k)=>hull(n,side*strip[k][0],strip[k][1]);
      m.quad(pt(i-1,j-1),pt(i,j-1),pt(i,j),pt(i-1,j),cols[j-1],j>6?12:7);
     }
     for(let j=0;j<5;j++){
      const deck=(n,k)=>hull(n,side*.187*k,.64);
      m.quad(deck(i-1,j),deck(i,j),deck(i,j+1),deck(i-1,j+1),[0xb87845,0xc58c55,0xa7653f][j%3],12);
     }
     const post=hull(i,side*.96,.84);
     m.log(post,[post[0],post[1]+.21,post[2]],.043,.043,brass,6);
     const rail=n=>hull(n,.96*side,1.04);
     m.log(rail(i-1),rail(i),.026,.026,0xe0b873,5);
    }
   }
   m.plate(0,.39,1.56,1.87,1.17,.14,navy);
   m.log([0,.6,-2.17],[0,5.78,-2.17],.093,.045,0x683a23,10,12);
   m.log([0,1.11,-4.32],[0,1.65,-5.25],.1,.041,0x985939,7);
   m.log([0,5.49,-2.17],[0,1.64,-5.24],.016,.016,0xe8c69e);
   for(const j of sides){
    m.log([0,5.52,-2.17],[j*1.19,.97,-1.02],.014,.014,0xb49562,5);
    m.log([j*1.86,2.64,-2.17],[j*1.09,.97,-.11],.015,.015,0xc69969);
    m.plate(j*.79,.91,.87,.52,.37,.51,0x965630,12);
    for(const a of sides)m.box(j*.79+.14*a,.91,.87,.046,.401,.54,brass);
   }
   for(const [y,r] of [[2.65,1.91],[5.32,1.62]])m.log([-r,y,-2.17],[r,y,-2.17],.045,.045,0x704126,9);
   m.log([0,.58,-.74],[0,1.59,-.74],.128,.081,navy,10);
   m.disc(0,1.56,-.667,.083,.241,brass);
   for(const j of sides){
    m.log([j*.84,.72,-2.99],[j*.84,1.24,-2.99],.048,.04,navy);
    m.ball(j*.84,1.24,-2.99,.07,.119,.07,0xffbb56,2);
   }
  });
  // Lona abaulada, costuras, duas faixas de cor e emblema central.
  const cloth=(u,v)=>[(1.62+.29*v)*u,5.32-2.67*v-.103*(1-u*u),
    -2.17-sin(v*PI)*(.45+.18*Math.min(1,abs(speed)/10))*(1-.42*u*u)+.043*sin(t*2+u*4+v)*v];
  for(let j=0;j<10;j++)for(let i=-8;i<8;i++){
   const v=j/10,u=i/8,pt=(x,y)=>cloth(u+x/8,v+y/10);
   const edge=i===-8||i===7||j===9;
   const mark=abs(i+.5)+abs(j-4.5)<3.2;
   g.quad(pt(0,0),pt(1,0),pt(1,1),pt(0,1),edge||mark?0x157578:j===8?0xf29e41:i%2?0xffdfa3:0xf6d698,7);
  }
  g.tri([0,5.78,-2.17],[0,5.39,-2.17],[.23*sin(t*3),5.48, -1.13],0xe75229);
  g.joint([0,1.56,-.545],0,0,-turn*.77,()=>{
   const pt=(i,r)=>[r*cos(tau*i/24),r*sin(tau*i/24),0];
   for(let i=0;i<24;i++){
    g.log(pt(i,.315),pt(i+1,.315),.034,.034,i%3===1?brass:0x764225,7);
    if(i%3===0)g.log([0,0,0],pt(i,.411),.024,.033,0x955330,7);
   }
   g.disc(0,0,0,.089,.084,brass,9);g.disc(0,0,.049,.054,.028,navy);
   g.gem(0,0,.07,.033,.039,.021,cyan,9);
  });
  if(abs(speed)>1)for(const j of sides)for(let n=0;n<30;n++){
   const u=(t*.94+n*.618)%1;
   g.gem(j*(1.03+u*1.13+.13*sin(n*31)),.062+.12*sin(u*PI+n),-2.8+u*7,.06,.031,.26*(1-u),0xa0e6db,7,4);
  }
 }
 function boatPose(g,b,t,draw){
  g.place(b.x,0,b.z,b.yaw);
  const w=.37*sin(b.x*.28+b.z*.17+t*1.43)+.18*sin(b.z*.59-b.x*.18+t*1.94);
  g.joint([0,w*.47,0],0,.027*cos(t*1.37+b.z),.032*sin(t*1.71)+b.rudder*.041,draw);
 }
 function gear(g,k,t=0,m=null){
  if(k==='cutter')return cutter(g,{},t);
  if(k==='pod'){pod(g,t,true);return}
  if(k==='trident'||k==='speargun'){
   g.log([0,0,.34],[0,0,-.88],.051,.04,k==='trident'?0x8b5027:navy,9);
   for(let i=0;i<6;i++)g.log([0,0,.198-i*.064],[0,0,.165-i*.064],.056,.056,i%2?brass:navy,8);
   if(k==='speargun'){
    g.log([0,0,.09],[0,-.259,.118],.072,.044,brass);
    const loaded=m?.loaded!==false,winch=(m?.bolt??1),pull=m?.wind||0;
    const breech=loaded?.076+.174*pull-.76*(1-winch):-.79;
    if(loaded)g.joint([0,.068,breech],0,0,0,()=>{
     g.log([0,0,0],[0,0,-1.258],.019,.019,rim,7);
     g.log([0,0,-1.25],[0,0,-1.504],.061,.001,rim);
     for(const j of sides)g.log([.056*j,.002,-1.188],[0,0,-1.385],.009,.026,navy);
    });
    for(const j of sides){
     g.thread([[.044*j,0,-.43],[.16*j,.03,-.7],[.192*j,.046,-.823],[.029*j,.067,breech]],[.045,.041,.021,.012],orange,7);
     g.log([.037*j,0,-.05],[.037*j,0,-.67],.033,.027,brass);
     g.log([j*.073,.066,-.66],[j*.073,.147,-.67],.014,.009,navy,6);
     g.gem(j*.073,.147,-.67,.014,.014,.014,cyan,2);
    }
    g.joint([0,-.102,-.24],0,0,0,()=>{
     for(let i=0;i<8;i++)g.log([-.078+i*.021,0,0],[-.057+i*.021,0,0],.069,.069,i%2?rim:brass,10);
    });
   }else for(let j=-1;j<=1;j++){
    g.thread([[0,0,-.8],[.122*j,0,-.987],[.119*j,0,-1.16],[.118*j,0,-1.51+.184*abs(j)]],[.038,.024,.045,0],rim,7,9);
    g.gem(.12*j,0,-1.136,.045,.041,.079,cyan,2);
   }
   if(m?.wind>0){
    const glow=m.wind*(.52+.15*sin(t*14));
    for(const j of sides){
     g.log([.048*j,0,-.16],[.048*j,0,-.16-.65*m.wind],.009,.007,cyan,6,2);
     g.halo(.113*j,0,-.94,.32,cyan,glow);
    }
    for(let i=0;i<9;i++){
     const a=i*2.4+t*4,u=(t*1.34+i/9)%1,r=.124*(1-u);
     g.gem(r*cos(a),r*sin(a),-.94+.59*u,.008,.008,.032,cyan,2,4);
    }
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
 function life(g,game,t,low,reach=48){
  const {p,w,sim}=game,field=sim.sea;if(!field)return;
  for(const q of [w.ocean.nearby(p.x,p.z),w.ocean.sites(p.x,p.z).grotto]){
   if(hypot(p.x-q.x,p.z-q.z)<max(65,reach+12)&&w.ocean.roof(q.x,q.z))cavern(g,q,t);
  }
  if(p.swim||p.dive||p.pilot||p.y<6&&w.ocean.shore(p.x,p.z)<9){
   const data=field.visible(p,reach);
   for(const v of data.fish){
    const forward=(v.x-p.x)*sin(p.yaw)-(v.z-p.z)*cos(p.yaw);
    if(v.d>12&&abs(p.pitch)<.9&&forward<-.27*v.d-v.scale)continue;
    creature(g,v,t,low);
   }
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
   if(v.k==='wound'){
    const u=1-v.t/v.life;
    if(v.dead){
     const f=v.body,y=max(w.height(f.x,f.z)+.14,f.y-u*u*1.41);
     creature(g,{...f,y,d:0,flash:false,shock:sin(PI*min(1,u*6)),fall:u},v.clock+min(.31,u)*1.7,low);
    }
    g.place();
    for(let i=0;i<24;i++){
     const a=i*2.4+u*.87,d=(1-(1-u)**4)*v.r*(.24+.7*abs(cos(i*7)));
     const r=(.041+.029*sin(i*7))*v.r*(1-u);
     const x=v.x+sin(a)*d+.24*u,y=v.y+cos(i*4.3)*.55*d+u*.36,z=v.z+cos(a)*d;
     if(i%4===0)g.gem(x,y+.63*u,z,r*.46,r*.46,r*.46,0xd6f9ff,2,5);
     else g.ball(x,y,z,r,r*.73,r*1.51,i%2?0xb32c43:0x862036,2,5,3);
    }
    continue;
   }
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
   const back=d=>[v.x-d*v.dx,v.y-d*v.dy,v.z-d*v.dz];
   g.log(back(1.02),back(.19),.026,.023,rim,7);
   g.log(back(.22),end,.074,.003,brass,7);
   for(let i=0;i<7;i++){
    const point=back(.19*i);point[1]+=.08*sin(t*25+i);point[0]+=.08*cos(t*23+i);
    g.gem(...point,.022,.027,.022,cyan,2,5);
   }
   if(source){
    const yaw=source.yaw||0;
    const start=[source.x+.28*cos(yaw)+.55*sin(yaw),source.y+1.24+.55*sin(source.pitch||0),source.z+.28*sin(yaw)-.55*cos(yaw)];
    const middle=start.map((c,i)=>(c+end[i])*.5);
    middle[1]-=.088+.06*sin(t*16);
    g.thread([start,middle,back(1.02)],[.007,.008,.007],brass,5);
   }
  }
  for(const a of [p,...(game.away?[game.other,...(game.company||[])]:sim.members||[])]){
   const b=a?.boat;
   if(b&&hypot(b.x-p.x,b.z-p.z)<reach+21)boatPose(g,b,t,()=>cutter(g,b,t));
  }
  for(const a of [p,game.other])if(a?.moored){
   const v=a.moored;g.place(v.x,v.y,v.z,v.yaw);pod(g,t,false);
  }
 }
 return {gear,cutter,boatPose,garden,life,creature,pod,refuge};
})();
if(typeof module!=='undefined')module.exports=Marine;
