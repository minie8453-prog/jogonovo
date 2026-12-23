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
  shovel:{length:.62,hit:.468,keys:[
   [0,.555,-.632,-.878,-.404,-.535,.019,0],[.23,.627,-.45,-.721,-.94,-.46,-.313,-.58],
   [.468,.283,-.254,-1.03,-.096,-1.19,.331,.454],[.591,.17,-.359,-1.03,-.081,-1.371,.162,.51],
   [.768,.373,-.327,-.812,-.63,-.714,.122,.201],[1,.555,-.632,-.878,-.404,-.535,.019,0]]},
  hammer:{length:.89,hit:.49,keys:[
   [0,.61,-.613,-.816,-.382,-.31,-.151,0],[.267,.573,-.246,-.728,-.464,.162,-.149,-.71],
   [.363,.58,-.184,-.773,-.412,-.116,-.041,-.82],[.49,.275,-.343,-1.063,-.056,-1.015,.228,.793],
   [.56,.207,-.407,-1.008,-.054,-1.139,.357,1],[.72,.321,-.42,-.981,-.163,-.94,.256,.541],[1,.61,-.613,-.816,-.382,-.31,-.151,0]]},
  bow:{length:.34,hit:.35,keys:[
   [0,.39,-.26,-.849,-.281,-.11,.38,0],[.12,.22,-.077,-.91,-.08,-.17,.14,-.08],[.35,.24,-.092,-.88,-.13,-.082,.18,.16],[1,.39,-.26,-.849,-.281,-.11,.38,0]]},
  dart:{length:.31,hit:.38,keys:[
   [0,.571,-.611,-.814,-.218,-.42,-.069,0],[.38,.482,-.528,-.961,-.23,-.75,.041,.237],[.59,.499,-.495,-.831,-.23,-.43,.01,.1],[1,.571,-.611,-.814,-.218,-.42,-.069,0]]},
  staff:{length:.683,hit:.457,keys:[
   [0,.571,-.611,-.814,-.218,-.42,-.069,0],[.261,.658,-.51,-.654,.091,-.361,-.231,-.64],
   [.457,.112,-.284,-1.027,.134,-1.212,.352,.78],[.549,-.064,-.38,-1.05,-.024,-1.08,.543,.87],
   [.71,.12,-.61,-.912,-.11,-.65,.61,.295],[1,.571,-.611,-.814,-.218,-.42,-.069,0]]},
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
  const track=tool==='sword'&&state.reverse?'reverse':['roast','tonic','fruit','jam','stew'].includes(tool)?'food':tool;
  if(!Object.hasOwn(tracks,track))return false;
  state.serial=(state.serial||0)+1;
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
   a.phase+=dt/spec.length*(a.tool==='sword'&&p.swordStyle==='saber'?1.32:1);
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
  const colors=n.k==='ground'?n.mat==='diamond'?[0xafffff,0x4bcbed,0xd3fcff]:n.mat==='glass'?[0x8be1da,0x4d9ba1]:n.mat==='iron'?[0xbabcca,0xe1d9c7]:n.mat==='copper'?[0xb26038,0xff9a44]:[n.col,0x886b51,0xc9b290]:wood?[0xffcc76,0xb46a32,0x8ada66]:n.k==='crystal'||n.k==='mob'?[0x74fcef,0x4bd4f5,0xc0fffa]:[0xffb33d,0xffedaa,0x9aabc1];
  for(let i=0;i<(kind==='harvest'?17:9);i++){
   const a=i*2.4,speed=1+Math.random()*2;
   s.particles.push({x:n.x,y:n.y+(n.k==='ground'?.052:min(.87,(n.h||1.6)*.68)),z:n.z,vx:sin(a)*speed,vz:cos(a)*speed,vy:1.3+Math.random()*2.51,life:.28+Math.random()*.33,start:s.clock,col:colors[i%colors.length],wood,soil:n.k==='ground'});
  }
 }
 // O cliente manda apenas a fase da pose. Acertos e consumo continuam no anfitrião.
 function socket(origin,[yaw,pitch,roll],[x,y,z],scale){
  const u=x*cos(roll)-y*sin(roll),v=x*sin(roll)+y*cos(roll);
  const w=v*sin(pitch)+z*cos(pitch);
  return [origin[0]+scale*(u*cos(yaw)-w*sin(yaw)),origin[1]+scale*(v*cos(pitch)-z*sin(pitch)),origin[2]+scale*(u*sin(yaw)+w*cos(yaw))];
 }
 function snapshot(m,p,input){
  const a=m?.cycle;
  return {id:m?.serial||0,k:a?.tool||'',u:a?.phase||0,back:a?.track==='reverse',run:!!input?.run};
 }
 function receive(m,p,state,dt){
  const valid=state&&Number.isInteger(state.id)&&Number.isFinite(state.u)&&state.u>=0&&state.u<=1;
  if(valid&&typeof state.k==='string'&&state.k&&(Object.hasOwn(tracks,state.k)||['fruit','roast','stew','tonic','jam'].includes(state.k))){
   if(state.id!==m.remoteId){
    m.cycle=null;m.remoteId=state.id;
    begin(m,state.k);
    if(m.cycle&&state.k==='sword')m.cycle.track=state.back?'reverse':'sword';
   }
   if(m.cycle)m.cycle.phase=max(m.cycle.phase,state.u);
  }
  update(m,p,{run:valid&&state.run},dt);
 }
 // Mesma curva de disparo para as mãos, o item e a câmera do companheiro.
 function marine(p,k,t){
  const spear=k==='trident',draw=clamp(p.priming===k?p.seaDraw||0:0);
  const duration=spear?.57:1.22;
  const active=p.seaStroke===k&&p.seaCD>0;
  const u=active?clamp(1-p.seaCD/duration):1,power=active?p.seaPower||0:0;
  const rise=(a,b)=>smooth((u-a)/(b-a)),wind=active?(1-rise(.025,.24))*power:smooth(draw);
  const jab=spear?rise(0,.21)*(1-rise(.27,.83)):0;
  const recoil=spear?0:rise(0,.078)*(1-rise(.079,.36));
  const reload=spear?0:rise(.17,.5)*(1-rise(.69,.98));
  const swing=spear?sin(PI*rise(.036,.77))*(1-power*.88):0;
  const shield=sin(PI*clamp((p.guardPose||0)/.62));
  const drift=.015*sin(t*2.71)*(1-wind);
  return {spear,wind,draw,u,power,jab,recoil,reload,swing,shield,
   loaded:spear||!active||u>.65,bolt:active?rise(.65,.94):1,
   pull:wind,turn:.31*wind-.48*swing-.22*jab+.15*recoil,
   xyz:[.255-.156*wind-.134*jab-.09*swing+.059*reload,
     -.238+drift+.146*wind+.12*jab+.076*recoil-.084*reload,
     -.41+.138*wind-(.41+.11*power)*jab+.134*recoil+.063*reload],
   rot:[-.136+.073*wind-.126*swing,.089-.054*wind+.134*recoil-.173*reload,-.19+.152*wind+.34*swing-.68*reload]};
 }
 function swimmer(q,p,k,t){
  const m=marine(p,k,t),{wind,jab,swing,recoil,reload,shield}=m;
  const dive=!!p.dive,pitch=p.pitch||0,angle=dive?1.59+.37*pitch:.35+pitch*.71;
  const stroke=sin(t*(p.moving?5.3:2.82));
  const right=dive?[.287-.082*wind-.059*swing,.645-.19*wind+.375*jab-.15*recoil,-.291-.1*wind-.155*reload]:
   [.315-.1*wind,.376+.099*wind+.083*jab,-.414+.165*wind-.285*jab+.12*recoil];
  const angles=[-.12-.17*swing,angle+.09*recoil-.28*reload,-.16+.13*wind-.58*reload];
  const hand=socket(right,angles,[0,-.026,-.24+.3*reload],.89);
  hand[0]-=.047+.17*reload;
  const support=m.spear?.38+.32*wind:1;
  const blend=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const idle=[-.47-.15*stroke,dive?.465+.22*stroke:.246,-.103-.17*stroke];
  const left=blend(k?blend(idle,hand,support):idle,[-.126,dive?.853:.51,-.46],shield);
  Object.assign(q,{marine:m,diving:dive,swim:1,air:0,k:k||'hand',step:stroke*(p.moving?.89:.34),
   wrist:k?right:null,left,angles,turn:k?m.turn:.11*stroke,swing:0,guard:!!(p.bag?.shellGuard||p.shell)});
  return q;
 }
 function pose(m,p,t){
  const a=m?.cycle,k=a?.tool==='dart'?'staff':a?.tool||p.tool,track=a?.track||k,u=a?.phase||0;
  let [x,y,z,yaw,pitch,roll,turn]=sample(track,u);
  const pull=k==='bow'?(p.pull||0):0;
  if(k==='bow'&&a&&u<.32){const f=(p.released||0)*(1-smooth(u/.32));x-=.2*f;y+=.16*f;z-=.121*f;yaw+=.161*f;pitch+=.11*f;roll-=.23*f}
  if(k==='bow'&&!a){
   const f=smooth(pull);x=.39-.20*f;y=-.26+.16*f;z=-.849-.121*f;yaw=-.281+.161*f;pitch=-.11+.11*f;roll=.38-.23*f;
  }
  const charge=p.charge&&p.tool==='staff'?clamp(p.charge/(typeof module!=='undefined'?require('./arcana'):Arcana).spells[p.spell].time):0;
  if(charge){const f=smooth(charge);x-=.162*f;y+=f*.143+.014*sin(t*12);z-=.127*f;pitch+=.132*f;roll+=.157*f}
  const stride=m?.moving??(p.moving?1:0),run=m?.run||0;
  const walk=p.walk||0,wave=sin(walk)*stride;
  const lift=a?smooth(u*4)*smooth((1-u)*3.5):0;
  const push=track==='food'?0:lift;
  const holster=m&&track!=='food'?1-smooth((m.clock-m.switchAt)/.26):0;
  const swing=track==='food'?0:smooth(u/.4)*smooth((1-u)/.54);
  let wrist=track==='food'?[.186,.046+.622*lift,-.12-.242*lift]:
   [.338+.33*(x-.59)*push,.078+.68*(y+.59)*push+.13*lift,-.212-(.431*push+.22*turn)*lift-.204*wave*(1-lift)];
  const aim=clamp(.5+(p.pitch||0)*.37)-.5;
  if(k==='bow'){
   wrist=[.248-.081*pull,.32+.172*pull+aim*.54,-.482-.114*pull];
   yaw=-.12+.106*pull;pitch=.135+aim*2.29;roll=.24-.21*pull;
  }
  if(charge)wrist=[.29-.126*charge,.169+.204*charge+aim*.24,-.347-.192*charge];
  if(k==='staff'&&charge)pitch+=aim*.97;
  if(p.hook&&!a)wrist=[.297,.49+aim*.45,-.546];
  if(p.gliding)wrist=[.465,.754,-.103];
  const brace=['pick','axe','hammer','shovel'].includes(k)&&lift>.03;
  const angles=[yaw*.85,pitch-.135+run*.17,roll*.8];
  const support=socket(wrist,angles,[0,.204,0],.845);
  const left=k==='bow'?socket(wrist,angles,[-.037,.043,.234+.342*pull],.845):p.gliding?[-.465,.754,-.103]:charge?[-.312,.38+.183*charge,-.436]:brace?
   [-.324,.16,-.179].map((v,i)=>v+(support[i]-v)*smooth(lift*1.5)):null;
  return {swordStyle:p.swordStyle,bowStyle:p.bowStyle,track,k,u,pull,loaded:(p.bag?.arrow>0||p.hasArrow||pull>0)&&!a,charge,spell:p.spell,tempered:p.tempered,step:wave*(1+.11*run),swing,time:t,stride,air:m?.air||0,swim:m?.swimming||0,turn,lift,
   left,wrist:a||k!=='hand'||p.hook||p.gliding?wrist:null,angles,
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
 return {create,begin,update,pose,sample,tracks,burst,trail,snapshot,receive,marine,swimmer};
})();
if(typeof module!=='undefined')module.exports=Motion;

if(typeof window!=='undefined')window.AvessoMotion=Motion;
