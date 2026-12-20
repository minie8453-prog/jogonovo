'use strict';
const Outlands=(()=>{
 const {PI,sin,cos,min,max,abs,hypot}=Math,T=PI*2,sides=[-1,1];
 const wood=0x6c4530,trim=0x382832,brass=0xdb9447,stone=0x505366,ice=0x98eaff;
 function roof(g,k){
  const slope=(x,z)=>k==='flatRoof'?2.9:2.83+.335*(1.54+(k==='hip'?min(x,z):k==='valley'?max(x,z):x));
  const pt=(x,z,h=0)=>[x,slope(x,z)+h,z];
  const n=8,d=3.08/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=-1.54+i*d,z=-1.54+j*d,thick=.041+.013*((i+j)%2);
   const a=pt(x,z,thick),b=pt(x+d,z,thick),c=pt(x+d,z+d,thick),e=pt(x,z+d,thick);
   const col=(k==='flatRoof'?[0x717981,0x828183,0x73777a]:[0xb44831,0xb65136,0x993d2d])[(i*13+j*5)%3];
   g.quad(a,b,c,e,col,k==='flatRoof'?15:0);
   g.quad(a,b,pt(x+d,z,-.03),pt(x,z,-.03),trim);
   g.quad(a,e,pt(x,z+d,-.03),pt(x,z,-.03),trim);
  }
  for(const j of sides){
   const v=j*1.54;
   g.log(pt(v,-1.54),pt(v,1.54),.088,.088,wood);
   g.log(pt(-1.54,v),pt(1.54,v),.088,.088,wood);
   if(k==='ridge'){
    g.tri([-1.54,2.78,v],[1.54,2.78,v],pt(1.54,v),wood,12);
    g.box(0,2.82,v,3.14,.15,.14,trim);
   }
  }
  if(k==='ridge')g.box(1.5,3.31,0,.14,1.04,3,wood,12);
  if(k==='flatRoof')for(const j of sides){
   g.box(j*1.5,2.97,0,.061,.077,3.052,brass,9);g.box(0,2.97,j*1.5,3.052,.077,.061,brass,9);
  }
  if(k==='hip'||k==='valley')g.log(pt(-1.54,-1.54,.062),pt(1.54,1.54,.062),.084,.084,k==='hip'?0xe2663d:0x58928b,8,9);
  else if(k!=='flatRoof')g.log(pt(1.54,-1.55,.074),pt(1.54,1.55,.074),.102,.102,0xe9693b,8);
  g.box(0,2.744,0,3.03,.099,3.03,k==='flatRoof'?stone:wood,12);
 }
 function station(g,k,t){
  if(k==='forge'){
   for(let i=0;i<4;i++)g.box(0,.146+.231*i,0,1.76-.08*i,.221,1.42,stone,15);
   g.box(0,.571,.73,.933,.482,.095,trim);
   for(let j=-2;j<=2;j++)g.log([.142*j,.347,.804],[.125*j,.766,.804],.037,.035,brass);
   g.box(0,.535,.794,.79,.286,.023,0xfb5114,2);
   g.shape([[.92,.841,.702],[1.103,.76,.611],[1.12,.64,.53],[.964,0,0]],0x433545,12,15);
   g.log([0,.982,0],[0,1.04,0],.61,.596,0xff7622,12,2);
   for(let i=0;i<8;i++)g.gem(.38*sin(i*2.4),1.11,.32*cos(i*2.4),.126,.21+.16*sin(5*t+i),.12,i%2?0xffbb34:0xff5a21,2);
   g.box(0,1.47,-.527,.75,2.24,.49,0x7e5142,15);
   for(let j=0;j<3;j++)g.box(0,1.73+.418*j,-.53,.876,.113,.601,0x34364d);
  }else{
   for(const j of sides)for(const i of sides){
    g.log([.668*j,0,.405*i],[.646*j,.96,.374*i],.128,.094,trim);
    g.gem(.697*j,1.16,.416*i,.101,.185,.105,0x68e8ec,2);
   }
   g.box(0,.976,0,1.78,.215,1.12,0x2d3252,12);
   g.box(0,.957,0,1.812,.056,1.15,brass,9);
   for(const j of sides){
    g.box(.204*j,1.146,.091,.409,.061,.52,0xffeabf,7,j*.21);
    for(let i=0;i<4;i++)g.box(.2*j,1.193,-.058+i*.083,.263,.022,.017,0x844e55,7,j*.21);
   }
   g.gem(0,1.53+.05*cos(t*3),-.216,.151,.26,.151,0xc877fc,2);
   for(let i=0;i<10;i++)g.gem(.37*sin(i*T/10+t),1.45+.12*sin(i*T/10+t),-.216+.34*cos(i*T/10+t),.024,.034,.029,ice,2);
  }
 }
 function sail(g){
  for(const j of sides){
   for(let i=0;i<6;i++){
    const tip=[0,.16,-.81],edge=u=>[j*u*.375,.25*sin(u*.75)-.051*u,.155+.122*u];
    g.tri(tip,edge(i),edge(i+1),[0x216776,0xe8ba6a,0x42938a][i%3]);
    g.log(tip,edge(i+1),.029,.024,wood,5);
    g.log(edge(i),edge(i+1),.032,.032,brass,5);
   }
   g.log([j*.29,-.65,.09],[j*1.51,.01,.543],.016,.017,wood,5);
  }
  g.log([-.51,-.65,.09],[.51,-.65,.09],.034,.034,wood);
 }
 function cargo(g,k,t){
  if(k==='glider'){sail(g);return true}
  if(k==='hook'){
   g.log([0,-.68,0],[0,.61,0],.079,.077,stone);
   for(const j of sides){
    g.thread([[0,.55,0],[j*.26,.49,0],[j*.38,.326,0],[j*.427,.018,0]],[.106,.092,.07,.005],0x90b8bf);
    g.gem(0,-.58,0,.133,.188,.138,brass);
   }
  }else if(k==='sail'||k==='mantle'){
   for(let i=-1;i<=1;i++)g.log([-.69,i*.309,0],[.69,i*.309,0],.221,.221,k==='sail'?0xe0c693:0x3b7687,9);
   for(let i of sides)g.box(.329*i,0,0,.123,1.073,.452,wood);
  }else if(k==='meat'||k==='roast'){
   g.log([-.417,0,0],[.912,0,0],.086,.089,0xffedc9);
   g.ball(0,0,0,.663,.42,.433,k==='meat'?0xb34549:0xad572e);
   for(const i of sides)g.gem(.926,.085*i,0,.143,.135,.149,0xffefda);
  }else if(k==='tonic'){
   g.ball(0,0,0,.43,.462,.431,0xa83164,9);
   g.log([0,.326,0],[0,.666,0],.192,.139,brass);
   g.gem(0,.651,0,.15,.16,.15,wood);
  }else if(k==='coral'){
   for(let i=0;i<6;i++){
    const a=i*2.4,x=.28*sin(a),z=.26*cos(a);
    g.thread([[0,0,0],[x,.19,z],[x*1.18,.38+.103*sin(i),z]],[.071,.06,.028],0xf55646,5);
    g.gem(x*1.18,.38+.103*sin(i),z,.083,.089,.081,0xff9781);
   }
  }else if(k==='pearl')g.ball(0,0,0,.45,.45,.45,0xf5ebd4,9);
  else if(['core','seal','frostHeart'].includes(k)){
   g.gem(0,0,0,.328,.55,.33,k==='core'?0xeb726d:k==='seal'?0x58edb4:ice,2,6);
   for(let i=0;i<10;i++)g.gem(.412*sin(i*T/10),.672*cos(i*T/10),0,.109,.114,.071,brass,9);
  }else return false;
  return true;
 }
 function node(g,n,detail){
  if(n.k==='shell'){
   if(detail){g.place(n.x,n.y,n.z,n.r*6);cargo(g,'coral',0)}
   return true;
  }
  if(!n.form)return false;
  g.place(n.x,n.y,n.z,n.r*6,.91+n.r*.29);
  g.piece('high-'+n.form+detail,b=>{
   if(n.form==='palm'){
    b.thread([[0,-.23,0],[.18,1.5,0],[.44,3,0],[.59,4.29,0]],[.274,.219,.142,.124],0x956034,7,12);
    for(let i=0;i<11;i++){
     const a=i*2.4,f=(d,h,w=0)=>[.59+d*sin(a)+w*cos(a),h,d*cos(a)-w*sin(a)];
     const L=1.87+.46*cos(i),H=1.21+.592*cos(i*3);
     for(let j=0;j<(detail?8:3);j++){
      const step=detail?.125:1/3,u=j*step,v=u+step,leaf=(q,h=0)=>f(q*L,4.24+H*sin(q*2.92)-.337*q-.158*abs(h),h*.43*sin(q*2.7+.23));
      for(const l of sides)b.tri(leaf(u),leaf(v),leaf(v,l),i%2?0x368952:0x719949,11);
      if(detail)for(const l of sides)b.tri(leaf(u),leaf(v,l),leaf(u,l*.93),0x428148,10);
     }
     if(i<4)b.gem(...f(.24,4.08),.18,.237,.188,wood);
    }
   }else{
    const frost=n.form==='snow';
    b.log([0,-.42,0],[.21,11.65,.08],.506,.099,0x433038,9,12);
    for(let i=0;i<(detail?16:8);i++){
     const a=i*2.4,h=4.86+i*(detail?.421:.85),r=2.82-i*(detail?.108:.204),x=r*sin(a),z=r*cos(a);
     b.log([.13,h-1.22,0],[x,h,z],.166,.052,0x453638,5,12);
     b.gem(x*.71,h,z*.71,r*.87,1.29,r*.852,i%2?0x183e3b:0x295751,10,7);
     if(frost)b.gem(x*.71,h+.533,z*.71,r*.82,.933,r*.813,0xd5ebf2,10,7);
     if(detail&&i<8)b.log([.21*sin(a),.62,.21*cos(a)],[.94*sin(a),-.126,.94*cos(a)],.28,.098,wood,5,12);
    }
   }
  });
  return true;
 }
 function den(g,q,t){
  g.place(q.x,q.y,q.z);
  if(q.k===3){
   g.piece('vault',b=>{
    const pt=(a,r,y)=>[r*sin(a),y,r*cos(a)],rock=0x39374b;
    for(let i=0;i<32;i++){
     const a=i*T/32,c=(i+1)*T/32,h=8.2+1.4*sin(7*a);
     if(i>0&&i<31){
      b.quad(pt(a,12.6,-.6),pt(c,12.6,-.6),pt(c,12.6,7.44),pt(a,12.6,7.44),i%2?0x4f475d:0x343041,15);
      b.quad(pt(a,16.62,-.6),pt(c,16.62,-.6),pt(c,16.62,7.66),pt(a,16.62,7.66),rock,15);
      b.gem(...pt(a,14.65,5.2),2.12,h*.52,2.14,0x58536a,15);
      if(i%3===0)b.log(pt(a,11.65,7.3),pt(a,11.65,4.82+sin(i)),.632,0,0x77677d,6,15);
     }
     b.tri([0,9.57,0],pt(a,16.7,7.13),pt(c,16.7,7.13),rock,15);
     if(i%4===0&&i)for(let j=-2;j<=2;j++){
      const foot=pt(a+j*.031,11.77,0),peak=pt(a+j*.067,11.48,2.09-.54*abs(j)+.22*cos(i+j));
      b.log(foot,peak,.246,.066,j%2?0x425282:0x65588d,6,9);
      b.log([foot[0],.28,foot[2]],peak,.096,.026,j%2?0x6ec8fd:0xbe97ff,5,2);
      b.log(foot,pt(a+j*.044,11.71,.35),.403,.249,rock,7,15);
     }
    }
    for(const j of sides){
     b.box(3.73*j,2.52,17.32,2.42,5.89,10,rock,15);
     for(let i=0;i<4;i++){
      b.box(2.5*j,2.28,13.4+i*2.76,.406,5.08,.393,0x705660,15);
      b.gem(j*2.18,1.728,13.4+i*2.76,.17,.477,.164,0x6df4ff,2);
     }
    }
    b.box(0,5.81,17.28,9.91,2.16,10.01,rock,15);
    b.box(0,5.97,12.62,5.22,2.51,1.29,0x544151,15);
   });
  }
  if(q.k===3)for(let i=1;i<8;i++){
   g.halo(11.14*sin(i*T/8),1.04,11.14*cos(i*T/8),2.86,0x9e7bff,.37+.08*cos(2.7*t+i));
  }
  for(let i=0;i<12;i++){
   const a=i*T/12,r=q.k===3?9.66:11.39;
   g.joint([r*sin(a),0,r*cos(a)],-a,0,0,()=>{
    g.gem(0,.127,0,.492,.284,.361,0x39343f,15);
    g.box(0,.369,0,.266,.054,.118,q.k===1?0x7fffbb:ice,2);
   });
  }
 }
 return {roof,station,cargo,sail,node,den};
})();
if(typeof module!=='undefined')module.exports=Outlands;
