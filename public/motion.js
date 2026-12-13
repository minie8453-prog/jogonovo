'use strict';
// Tempos em segundos. A mesma fase controla a câmera, o braço e o contato.
const Motion=(()=>{
 const {max,min,cos,sin,PI,abs}=Math;
 const clamp=t=>min(1,max(0,t)),smooth=x=>{let t=clamp(x);return t*t*(3-2*t)};
 // fase, punho XYZ, rotação YXZ, torção do tronco
 const tracks={
  axe:{length:.69,hit:.46,keys:[
   [0,.65,-.645,-.784,-.51,-.4,-.224,0],
   [.16,.737,-.487,-.653,-.41,-.23,-.35,-.59],
   [.29,.705,-.365,-.722,-.47,-.038,-.075,-.89],
   [.46,.354,-.379,-.965,-.018,-.81,.19,.69],
   [.545,.211,-.478,-.93,.11,-1.116,.39,1],
   [.712,.354,-.532,-.92,-.09,-.838,.21,.45],
   [1,.65,-.645,-.784,-.51,-.4,-.224,0]]},
  pick:{length:.56,hit:.441,keys:[
   [0,.635,-.627,-.859,-.247,-.291,-.17,0],
   [.162,.597,-.352,-.718,-.768,-.038,-.16,-.382],
   [.25,.523,-.261,-.78,-.571,.05,-.184,-.53],
   [.441,.283,-.256,-1.01,.047,-.876,.014,.76],
   [.522,.239,-.366,-1.02,.058,-1.161,.046,.95],
   [.614,.304,-.327,-.98,-.051,-.942,.012,.67],
   [.748,.385,-.354,-.951,-.24,-1.012,-.03,.411],
   [1,.635,-.627,-.859,-.247,-.291,-.17,0]]},
  sword:{length:.483,hit:.407,keys:[
   [0,.525,-.672,-.816,.337,-.504,-.433,0],
   [.203,.755,-.417,-.68,.305,-.312,-.281,-.84],
   [.31,.63,-.328,-.672,.142,-.68,.041,-.413],
   [.407,.236,-.315,-.953,-.167,-1.084,.482,.648],
   [.558,-.303,-.577,-.834,-.06,-.944,1.164,1],
   [.721,-.109,-.774,-.827,.082,-.827,.622,.44],
   [1,.525,-.672,-.816,.337,-.504,-.433,0]]},
  reverse:{length:.483,hit:.407,keys:[
   [0,.525,-.672,-.816,.337,-.504,-.433,0],
   [.17,.054,-.692,-.865,-.129,-.873,.517,.7],
   [.263,-.127,-.467,-.811,-.269,-.86,.914,1],
   [.407,.006,-.294,-.953,.012,-1.158,.025,-.26],
   [.55,.599,-.297,-.912,.116,-.675,-.794,-.97],
   [.738,.761,-.621,-.742,.34,-.493,-.792,-.56],
   [1,.525,-.672,-.816,.337,-.504,-.433,0]]},
  torch:{length:.514,hit:.427,keys:[
   [0,.574,-.674,-.77,-.25,-.32,-.041,0],[.24,.591,-.438,-.644,-.538,-.165,-.061,-.55],
   [.427,.273,-.315,-.963,-.264,-.798,.305,.77],[.62,.29,-.493,-.934,-.232,-.916,.249,.8],
   [1,.574,-.674,-.77,-.25,-.32,-.041,0]]},
  hand:{length:.403,hit:.36,keys:[[0,.26,-.7,-.25,0,0,0,0],[.2,.3,-.6,-.19,0,0,0,-.42],[.36,.17,-.33,-.62,0,0,0,.7],[1,.26,-.7,-.25,0,0,0,0]]},
  food:{length:.83,hit:.63,keys:[
   [0,.28,-.58,-.5,0,0,0,0],[.29,.081,-.212,-.523,.35,-.12,.027,0],
   [.52,.044,-.178,-.328,.14,.283,.112,.18],[.63,.02,-.186,-.246,.026,.459,.088,.234],
   [.81,.04,-.302,-.381,.12,.097,.172,.184],[1,.28,-.58,-.5,0,0,0,0]]}
 };
 // Interpolação Hermite com velocidade compartilhada nas juntas das curvas.
 function sample(track,t){
  let a=tracks[track]?.keys||tracks.hand.keys;
  t=clamp(t);
  let k=1;while(k<a.length-1&&t>a[k][0])k++;
  let b=a[k-1],c=a[k],d=a[k+1]||c,f=a[k-2]||b,span=c[0]-b[0],u=(t-b[0])/span,out=[];
  const tangent=(left,mid,right,j)=>{
   if((right[j]-mid[j])*(mid[j]-left[j])<=0)return 0;
   return (right[j]-left[j])/(right[0]-left[0]);
  };
  for(let j=1;j<8;j++){
   let m=tangent(f,b,c,j)*span,n=tangent(b,c,d,j)*span;
   out.push(b[j]+(c[j]-b[j])*smooth(u)+u*(1-u)*((1-u)*m-u*n));
  }
  return out;
 }
 function create(){
  return {clock:0,cycle:null,lastSword:-2,reverse:false,moving:0,run:0,air:0,swimming:0,tool:'hand',switchAt:-1,particles:[],kick:0,sway:0,nod:0};
 }
 function begin(state,tool,contact,fx){
  if(state.cycle)return false;
  if(tool==='sword'){
   state.reverse=state.clock-state.lastSword<1.36&&!state.reverse;
   state.lastSword=state.clock;
  }
  const track=tool==='sword'&&state.reverse?'reverse':tool==='fruit'||tool==='stew'?'food':tool;
  if(!Object.hasOwn(tracks,track))return false;
  state.cycle={tool,track,contact,fx,phase:0,done:false,whiff:false};
  return true;
 }
 function update(s,p,input,dt){
  s.clock+=dt;
  s.kick*=Math.exp(-dt*21);
  s.sway*=Math.exp(-dt*12);s.nod*=Math.exp(-dt*12);
  for(let [key,target] of [['moving',p.moving],['run',input.run&&p.moving&&!p.swim],['air',!p.swim&&abs(p.vy)>.25],['swimming',p.swim]])
   s[key]+=((target?1:0)-s[key])*(1-Math.exp(-dt*12));
  if(p.tool!==s.tool){s.tool=p.tool;s.switchAt=s.clock}
  const a=s.cycle;
  if(a){
   const spec=tracks[a.track];
   a.phase+=dt/spec.length;
   if(!a.whiff&&a.phase>=spec.hit-.17){a.whiff=true;a.fx?.(a.tool)}
   if(!a.done&&a.phase>=spec.hit){
    a.done=true;
    if(a.contact?.())s.kick=a.track==='food'?0:.011;
   }
   if(a.phase>=1){s.cycle=null;if(a.track==='food')s.switchAt=s.clock}
  }
  s.particles=s.particles.filter(f=>s.clock-f.start<f.life);
 }
 function burst(s,n,kind){
  if(!n||!Number.isFinite(n.x))return;
  const wood=['tree','twig','bush'].includes(n.k);
  const colors=wood?[0xffcc76,0xb46a32,0x8ada66]:n.k==='crystal'||n.k==='mob'?[0x74fcef,0x4bd4f5,0xc0fffa]:[0xffb33d,0xffedaa,0x9aabc1];
  for(let i=0;i<(kind==='harvest'?17:9);i++){
   const a=i*2.4,speed=1+Math.random()*2;
   s.particles.push({x:n.x,y:n.y+min(.87,(n.h||1.6)*.68),z:n.z,vx:sin(a)*speed,vz:cos(a)*speed,vy:1.3+Math.random()*2.51,life:.28+Math.random()*.33,start:s.clock,col:colors[i%3],wood});
  }
 }
 function pose(m,p,t){
  const a=m?.cycle,k=a?.tool||p.tool,track=a?.track||k,u=a?.phase||0;
  const [x,y,z,yaw,pitch,roll,turn]=sample(track,u);
  const stride=m?.moving??(p.moving?1:0),run=m?.run||0;
  const walk=p.walk||0,wave=sin(walk)*stride;
  const lift=a?smooth(u*4)*smooth((1-u)*3.5):0;
  const push=track==='food'?0:lift;
  const holster=m&&track!=='food'?1-smooth((m.clock-m.switchAt)/.26):0;
  const swing=track==='food'?0:smooth(u/.4)*smooth((1-u)/.54);
  let wrist=track==='food'?[.186,.046+.622*lift,-.12-.242*lift]:
   [.338+.33*(x-.59)*push,.078+.68*(y+.59)*push+.13*lift,-.212-(.431*push+.22*turn)*lift-.204*wave*(1-lift)];
  return {track,k,u,step:wave*(1+.11*run),swing,time:t,stride,air:m?.air||0,swim:m?.swimming||0,turn,lift,
   wrist:a||k!=='hand'?wrist:null,angles:[yaw*.85,pitch-.135+run*.17,roll*.8],
   xyz:[x+.028*wave-(m?.sway||0),y+.012*sin(t*2.6)+stride*.02*sin(walk*2)-holster*.69-(m?.air||0)*.09-.078*run+(m?.nod||0),z-.031*wave],
   rot:[yaw+.041*wave,pitch-.11*run+sin(t*1.9)*.014-holster*.48,roll+.044*wave]
  };
 }
 // A curva da ferramenta também define o rastro curto da lâmina.
 function trail(g,q,ratio){
  const {u,track,k}=q;
  if(u<.26||u>.615||!['sword','axe','pick'].includes(k))return;
  const size=k==='sword'?.84:1,T=tracks[track].hit;
  let prev;
  for(let i=0;i<=7;i++){
   const phase=u-i*.014;
   if(phase<.242)break;
   let [x,y,z,yaw,pitch,roll]=sample(track,phase);
   const width=.028*(1-i/7)*smooth((.616-u)*6)*smooth((u-.26)*10);
   let pair;
   g.joint([x*min(1,ratio/1.38),y,z],yaw,pitch,roll,()=>{
    const X=k==='sword'?0:k==='axe'?-.276:-.404;
    const Y=k==='sword'?1.127:k==='pick'?.467:.62;
    pair=[[X,Y,0],[X,Y-width,0]].map(v=>g.pt(v));
   },size);
   if(prev){
    const axes=g.axes;g.axes=null;
    g.quad(prev[0],pair[0],pair[1],prev[1],k==='sword'?(u<T?0x86e6e9:0x99fffb):0xffce81,2);
    g.axes=axes;
   }
   prev=pair;
  }
 }
 return {create,begin,update,pose,sample,tracks,burst,trail};
})();
if(typeof module!=='undefined')module.exports=Motion;

if(typeof window!=='undefined')window.AvessoMotion=Motion;
