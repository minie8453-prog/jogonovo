'use strict';
// Malhas facetadas em lotes. Cada vértice carrega posição, normal, cor e material.
const Art=(()=>{
 const {PI,sin,cos,sqrt,hypot,max,min,abs}=Math, TAU=PI*2;
 const rgb=c=>typeof c==='number'?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]:c;
 const tint=(c,f)=>rgb(c).map(v=>v*f);
 const blend=(c,d,f)=>rgb(c).map((v,i)=>v*(1-f)+rgb(d)[i]*f);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const unit=v=>{let l=hypot(...v)||1;return v.map(x=>x/l)};
 const mul=(v,a)=>v.map(x=>x*a);
 class Mesh{
  constructor(){this.a=[];this.mode=0;this.origin=[0,0,0];this.axes=null}
  place(x=0,y=0,z=0,rot=0,scale=1){
   this.origin=[x,y,z];
   this.axes=[[scale*cos(rot),0,scale*sin(rot)],[0,scale,0],[-scale*sin(rot),0,scale*cos(rot)]];
  }
  pt(v){
   if(!this.axes)return v;
   let [a,b,c]=this.axes,[x,y,z]=v,o=this.origin;
   return [o[0]+x*a[0]+y*b[0]+z*c[0],o[1]+x*a[1]+y*b[1]+z*c[1],o[2]+x*a[2]+y*b[2]+z*c[2]];
  }
  tri(a,b,c,col,m=0){
   a=this.pt(a);b=this.pt(b);c=this.pt(c);
   const n=unit(cross(sub(b,a),sub(c,a))),v=rgb(col);
   for(let p of [a,b,c])this.a.push(...p,...n,...v,this.mode||m);
  }
  quad(a,b,c,d,col,m=0){this.tri(a,b,c,col,m);this.tri(a,c,d,col,m)}
  box(x,y,z,w,h,d,c,m=0,tilt=0){
   const p=[];
   for(let j of [-1,1])for(let k of [-1,1])for(let i of [-1,1]){
    let u=i*w/2,v=j*h/2;p.push([x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),z+k*d/2]);
   }
   for(let [a,b,f,g] of [[4,6,7,5],[0,1,3,2],[2,3,7,6],[1,0,4,5],[0,2,6,4],[3,1,5,7]])this.quad(p[a],p[b],p[f],p[g],c,m);
  }
  log(a,b,rad,rt,c,N=7,m=0){
   const v=unit(sub(b,a)),u=unit(cross(abs(v[1])>.95?[1,0,0]:[0,1,0],v)),w=cross(v,u);
   let p,q;
   for(let i=0;i<=N;i++){
    let t=i*TAU/N,r=add(mul(u,cos(t)),mul(w,sin(t))),A=add(a,mul(r,rad)),B=add(b,mul(r,rt));
    if(i){this.tri(p,A,B,c,m);if(rt){this.tri(p,B,q,c,m);this.tri(b,q,B,c,m)}this.tri(a,A,p,c,m)}
    p=A;q=B;
   }
  }
  gem(x,y,z,w,h,d,c,m=0,N=6){
   const ring=(i,j)=>[x+w*cos((i+j*.36)*TAU/N)*(j?.84:1),y+h*(j?.34:-.34),z+d*sin((i+j*.36)*TAU/N)*(j?.84:1)];
   for(let i=0;i<N;i++){
    let a=ring(i,0),b=ring(i+1,0),l=ring(i,1),r=ring(i+1,1);
    this.tri(a,l,b,c,m);this.tri(l,r,b,c,m);this.tri([x,y+h,z],r,l,c,m);this.tri([x,y-h,z],a,b,c,m);
   }
  }
 }
 function tree(g,b,r){
  const wood=b===2?0x674545:0x805032;
  if(b===3){
   g.log([0,-.34,0],[0,3.1,0],.37,.28,0x579155);
   for(let j of [-1,1]){
    let h=1.52+j*.31;g.log([0,h,0],[j*.86,h,0],.19,.22,0x619a59);
    g.log([j*.83,h-.12,0],[j*.83,h+.8,0],.21,.17,0x59925a);
    g.gem(j*.83,h+.81,0,.18,.19,.2,0xe85e54);
   }return;
  }
  g.log([0,-.63,0],[.13,3.96,0],.34,.18,wood);
  if(b===2||b===0&&r<.32){
   for(let i=0;i<4;i++){
    let h=1.18+.94*i,w=1.68-.25*i;
    g.log([0,h,0],[0,h+2.5,0],w,0,[0x175550,0x206657,0x32816a,0x469576][i],8);
    if(b===2)g.log([0,h+.45,0],[0,h+2.57,0],w*.84,0,0xd7f4ef,8);
   }return;
  }
  const colors=[r>.72?0xe2a237:0x74aa3e,0xea71a0,0x357476,0x76a858,0x4d9981],col=colors[b];
  for(let i=0;i<5;i++){
   let a=i*TAU/5+r*4,x=cos(a)*1.23,z=sin(a)*1.23,h=3.2+sin(a*5.7)*.51;
   g.log([0,1.65+i*.16,0],[x,h,z],.17,.08,wood,5);
   g.gem(x,h+.52,z,1.36,1.31,1.36,tint(col,.8+i*.059));
   if(b===4)g.log([x*1.52,h-2.3,z*1.52],[x*1.36,h+.6,z*1.36],.06,.5,0x53946a,5,3);
   if(b===0&&r>.53)g.gem(x*1.47,h-.18,z*1.47,.14,.19,.14,0xe84222);
  }
  g.gem(0,4.73,0,1.9,1.53,1.89,tint(col,1.1));
 }
 const coats=[0xe66536,0x169d91,0x8146ad,0x3768b3,0xe9ac32];
 function hero(g,col,step=0,swing=0,tool='hand',npc=false){
  const c=coats[col]||coats[0],dark=0x34263a,leather=0x804321,skin=0xffb679;
  let y=.05*abs(step);
  for(let j of [-1,1]){
   g.box(j*.14,.34+y,j*.14*step,.215,.43,.24,0x374453);
   g.box(j*.14,.134+max(0,j*step)*.11,j*.18*step-.048,.247,.24,.35,leather);
   let a=[j*.28,.99+y,0],b=[j*.39,.66+y+(j>0?swing*.54:0),-j*.24*step-(j>0?swing*.34:0)];
   g.log(a,b,.136,.11,c);g.gem(...b,.129,.141,.129,skin);
   if(j===1)implement(g,tool,b);
  }
  g.box(0,.8+y,0,.57,.62,.4,c);g.box(0,.61+y,0,.59,.12,.42,leather);
  g.box(0,.62+y,-.22,.117,.09,.034,0xffc84f);
  g.box(0,.93+y,.31,.56,.61,.32,0x764023);g.box(0,.92+y,.47,.45,.27,.09,0xa56635);
  g.log([-.35,1.24+y,.33],[.35,1.24+y,.33],.138,.138,0xb4cd9c,8);
  g.box(0,1.127+y,0,.63,.155,.57,0xffbc39);
  g.box(0,1.422+y,0,.69,.561,.616,skin);
  g.box(0,1.43+y,.205,.72,.55,.292,dark);
  for(let j of [-1,1]){
   g.box(j*.164,1.453+y,-.315,.064,.105,.032,0x271b27);
   g.box(j*.17,1.54+y,-.32,.156,.035,.032,dark,0,j*.16);
   g.box(j*.343,1.39+y,-.19,.09,.15,.133,skin);
  }
  g.box(0,1.374+y,-.353,.164,.114,.112,0xe38a60);
  g.box(0,1.266+y,-.318,.322,.046,.041,0x703427);
  if(npc)g.gem(0,1.25+y,-.28,.34,.3,.22,0xede7cf);
  g.log([0,1.598+y,0],[0,1.67+y,0],.56,.544,npc?0x532d76:0x613b29,9);
  g.log([0,1.652+y,0],[.03,1.884+y,0],.423,.327,c,9);
  g.log([0,1.67+y,0],[0,1.743+y,0],.431,.414,0x432a29,9);
  g.log([.29,1.723+y,0],[.49,2.154+y,.035],.072,.007,0xffc335,5);
 }
 function implement(g,k,[x,y,z]){
  if(k==='hand')return;
  const t=k==='torch';
  g.log([x,y-.14,z+.08],[x,y+.45,z-.46],.043,.05,0x824721,6);
  if(t)g.gem(x,y+.55,z-.49,.108,.217,.127,0xffac27,2);
  else if(k==='sword'){
   g.box(x,y+.23,z-.27,.33,.067,.078,0xffbb3c);
   g.log([x,y+.26,z-.3],[x,y+.995,z-.99],.11,0,0xc3efff,4);
  }else if(k==='axe')g.box(x+.076,y+.388,z-.402,.34,.226,.14,0xadbfc9,0,.17);
  else g.log([x-.354,y+.35,z-.37],[x+.35,y+.41,z-.46],.06,.08,0x929aaf,5);
 }
 function node(g,n){
  let {x,y,z,b,k,r}=n;
  g.place(x,y,z,k==='shop'?2.47:r*TAU,k==='tree'?.83+r*.39:1);
  if(k==='tree')return tree(g,b,r);
  if(k==='twig'){
   g.log([-.52,.05,-.23],[.53,.23,.25],.124,.088,0x8b512c);g.log([0,.11,0],[.1,.276,-.34],.07,.05,0xab723b);
  }else if(k==='pebble')g.gem(0,.13,0,.375,.28,.32,0x92979b);
  else if(k==='bush'){
   g.gem(0,.44,0,.867,.62,.793,0x588c31);
   for(let j=0;j<9;j++)g.gem(.668*sin(4*j),.693+cos(j*7)*.155,.68*cos(4*j),.117,.119,.124,0xff3043,0,4);
  }else if(k==='shop'){
   for(let i of [-1,1])g.log([i*1.41,-.36,0],[i*1.41,2.66,0],.081,.082,0x77452a);
   for(let i=-3;i<=3;i++){
    let c=i%2?0xe95733:0xffe5a2;
    g.box(i*.46,2.581,0,.465,.13,2.022,c);g.box(i*.46,2.39,-.972,.46,.278,.071,c);
   }
   g.box(0,.481,-.77,2.89,.914,.536,0x935836);g.box(0,.952,-.77,3,.093,.666,0xc38445);
   for(let i=0;i<5;i++)g.gem(.51*i-1,1.096,-.75,.17,.185,.178,[0xe13035,0xffc739,0x44dcca][i%3]);
   hero(g,2,0,0,'hand',true);
  }else if(k==='crystal'){
   for(let j=-1;j<=1;j++){
    let a=[j*.31,-.25,0],b=[j*.56,1.12-abs(j)*.44,j*.18];
    g.log(a,b,.24,.22,0x2196a9,5);g.log(b,[b[0]*1.1,b[1]+.52,b[2]],.224,0,0x40fff7,5,2);
   }
  }else{
   g.gem(0,.335,0,1,.875,.875,b===3?0xac6748:0x737b86);
   g.gem(.62,.175,.37,.44,.52,.565,0x858994);
   if(k!=='rock')for(let j=0;j<6;j++)g.gem(.65*sin(j*5),.78-.19*cos(j*4),.61*cos(j*5),.24,.24,.229,k==='ore'?0xcfd8ee:0xff8547,0,5);
  }
 }
 function building(g,n,ghost=0,time=0){
  const {x,y,z,k,rot}=n;
  g.place(x,y,z,rot*PI/2);g.mode=ghost;
  const wood=0x9d5a32,trim=0x573831,edge=0xd9944a,stone=0x586578;
  if(k==='floor'||k==='bridge'){
   for(let i=0;i<8;i++)g.box(0,-.117,(i-3.5)*.375,2.99,.236,.365,i%2?wood:0xB37545);
   for(let i of [-1,1])for(let j of [-1,1])g.box(i*1.28,-1.35,j*1.28,.23,2.51,.23,trim);
  }else if(k==='wall'||k==='door'){
   for(let j of [-1,1])g.box(j*1.39,1.395,0,.216,2.79,.25,trim);
   if(k==='wall')for(let i=0;i<8;i++)g.box(0,.175+i*.35,0,2.68,.34,.165,i%2?wood:0xb86d39);
   else{
    for(let j of [-1,1])g.box(j*.983,1.21,0,.736,2.42,.16,wood);
    g.box(0,2.57,0,2.65,.413,.24,trim);
    if(!n.open){
     g.box(0,1.18,0,1.2,2.34,.17,0x36817c);g.box(0,1.18,0,.126,2.42,.193,trim,0,-.414);
     g.box(.377,1.14,0,.144,.144,.253,0xffb734);
    }
   }
  }else if(k==='roof'){
   for(let j of [-1,1]){
    g.box(j*.885,3.29,0,2.15,.19,3.52,0x943f32,0,-.54*j);
    g.tri([-1.52,2.76,j*1.51],[1.52,2.76,j*1.51],[0,3.79,j*1.51],wood);
   }g.box(0,3.845,0,.28,.23,3.59,trim);
  }else if(k==='bench'||k==='chest'){
   if(k==='bench'){
    for(let i of [-1,1])for(let j of [-1,1])g.box(i*.743,.44,j*.38,.155,.91,.176,trim);
    g.box(0,1,0,1.92,.21,1.14,wood);g.box(.43,1.16,.11,.66,.18,.61,stone);
    g.box(-.56,1.22,0,.36,.23,.4,edge);
   }else{
    g.box(0,.458,0,1.36,.92,.92,wood);g.box(0,.61,0,1.41,.091,.957,trim);
    for(let j of [-1,1])g.box(j*.522,.48,0,.13,.97,.984,trim);
    g.box(0,.582,0,.211,.275,1.012,0xffb636);
   }
  }else if(k==='fire'){
   for(let i=0;i<9;i++)g.gem(.607*sin(i*.7),.092,.607*cos(i*.7),.246,.215,.227,stone);
   for(let j of [-1,1])g.log([-.432,.208,j*.32],[.432,.283,-j*.32],.154,.139,wood);
   for(let i=0;i<5;i++)g.gem(sin(i*5)*.22,.55,cos(i*5)*.22,.196,.45+.16*sin(i+time*8),.21,i%2?0xff7324:0xffdf5e,2,4);
  }else if(k==='gate'){
   for(let j of [-1,1])for(let i=0;i<4;i++){
    g.box(j*1.245,.362+i*.763,0,.622,.735,.644,stone);g.box(j*1.245,.4+i*.763,0,.17,.17,.657,0x71ffea,2,.785);
   }
   for(let i=-2;i<=2;i++)g.box(i*.6,3.483-.112*i*i,0,.661,.504,.74,0x3f455c,0,-i*.24);
   g.gem(0,3.512,0,.32,.66,.533,0x70fff6,2);
   for(let i=0;i<17;i++){
    const a=i*TAU/17,b=(i+1)*TAU/17;
    g.log([.932*sin(a),1.58+1.48*cos(a),0],[.932*sin(b),1.58+1.48*cos(b),0],.046,.05,0x52ffe3,4,2);
   }
  }else if(k==='beacon'){
   g.log([0,0,0],[0,5,0],1.08,.5,stone,8);g.gem(0,5.8,0,.8,1.22,.8,0xffdb65,2);g.log([0,5,0],[0,95,0],.104,.06,0xffee9a,5,2);
  }
  g.mode=0;
 }
 return {Mesh,node,hero,tree,building,implement,coats,tint,blend,add,mul,unit,cross};
})();
if(typeof module!=='undefined')module.exports=Art;
