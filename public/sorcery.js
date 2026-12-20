'use strict';
const Sorcery=(()=>{
 const {sin,cos,PI,abs,min,max,sqrt}=Math;
 // Fitas contínuas. As pontas afinam nos dois eixos para não terminar em blocos.
 function ribbon(g,point,n,width,c){
  let a,b;
  for(let j=0;j<=n;j++){
   const u=j/n,d=width*sin(u*PI)**.72;
   const x=point(u,-d),y=point(u,d);
   if(j)g.quad(a,b,y,x,c,2);
   a=x;b=y;
  }
 }
 function channel(g,pose,t,c){
  const f=min(1,pose.charge),k=pose.spell,fire=k==='ember',frost=k==='ice',storm=k==='storm';
  const r=(.053+.094*f)*(1+.061*sin(t*19)),y=.815;
  g.halo(0,y,0,r*4.6,c,.42);
  g.ball(0,y,0,r*.65,r*.73,r*.65,k==='well'?0x361455:fire?0xffda71:0xe7ffff,2,12,8);
  for(let j=0;j<(frost?6:4);j++){
   const a=t*3.2+2.4*j;
   ribbon(g,(u,d)=>{
    const b=a+u*(fire?3:4.91),s=r*(1.59+sin(b*2+t*4)*.27)+d;
    if(fire)return [s*(1-u)*sin(b),y+r*(u*3.16-.8),s*(1-u)*cos(b)];
    if(k==='mend')return [s*sin(b),y-.43+u*.57,s*cos(b)];
    return [s*sin(b),y+s*cos(b)*cos(a)+s*sin(a)*.5*sin(b),s*cos(b)*sin(a)];
   },22,r*.132,j%2?c:fire?0xffb425:0xd9ffff);
   if(frost){
    const b=j*PI/3+t*1.9;
    g.log([0,y,0],[r*2.2*sin(b),y+r*2.2*cos(b),.01],r*.25,.001,c,5,2);
   }
   if(storm){
    let prev=[0,y,0];
    for(let l=1;l<9;l++){
     const x=r*l*.36,noise=.043*sin(j+l*42+Math.floor(t*19));
     const pt=[x*cos(a)+noise,y+x*sin(a),x*cos(a*1.7)-noise];
     g.log(prev,pt,.009,.005,0xfff3be,4,2);prev=pt;
    }
   }
  }
  for(let j=0;j<19;j++){
   const h=(j*.618+t*.83)%1,s=r*(.53+2.2*h),a=t*5+j*2.4;
   g.halo(s*sin(a),y-h*.49,s*cos(a),.034+.019*h,c,.93);
  }
 }
 function flight(g,q,t,c){
  const ice=['ice','rime','shard'].includes(q.k),fire=['ember','cinder'].includes(q.k),spray=['cinder','rime'].includes(q.k);
  const span=spray?max(.04,14-q.life):3;
  const r=spray?.18+.32*max(0,1-q.life/14):q.k==='dart'?.095:fire?.35:.207;
  g.place(q.x,q.y,q.z,Math.atan2(-q.vx,q.vz));
  g.joint([0,0,0],0,-Math.asin(max(-1,min(1,q.vy))),t*(ice?4:8),()=>{
   g.halo(0,0,0,r*4.72,c,spray?.38:.72);
   if(fire){
    for(let j=0;j<4;j++){
     const v=(t*1.83+j*.25)%1;
     g.halo(r*.21*sin(t*11+j),r*.37*cos(t*8+j),-min(v*1.68,span),r*(2.3-v*.46),0xff5811,.56,25);
    }
   }
   if(ice){
    g.log([0,0,-.34],[0,0,.9],r*.86,0,0xdcffff,7,2);
    for(let i=0;i<5;i++){
     const a=i*1.257;
     g.log([r*sin(a),r*cos(a),-.84],[0,0,.56],r*.33,0,i%2?0x75baff:0xeaffff,4,2);
    }
   }else if(!spray)g.ball(0,0,0,r*.81,r*.81,r*1.29,fire?0xffcb65:0xe9fffe,2,10,6);
   for(let j=0;j<(fire?6:4);j++){
    const b=j*2.4,l=min(span,(spray?2.25:1.64)+.61*sin(j+t*14));
    ribbon(g,(u,d)=>{
     const a=b+u*(fire?3:6),s=r*(.68+.41*sin(t*8+u*5+j))+d;
     return [s*sin(a),s*cos(a),.28*r-u*l];
    },11,r*(fire?.16:.185),j%3?c:fire?0xffd185:0xcdffff);
    if(!ice)g.halo(sin(b)*r,cos(b)*r,-l*.44,r*2,c,.23);
   }
  });
 }
 function burst(g,e,t,u,c){
  const {x,y,z,k,r}=e,fire=k==='ember',ice=k==='ice',stone=k==='quake',fade=1-u;
  const count=r<.7?8:stone?27:36;
  const reach=r*(1-fade**3);
  g.halo(x,y+.14,z,r*(.93+u),c,.91*fade);
  if(fire)g.halo(x,y+.37*u,z,r*(1.12+u),0xff5712,fade*.9,25);
  for(let i=0;i<count;i++){
   const a=i*2.39996,h=(i+.5)*2/count-1,d=reach*sqrt(1-h*h)*(.78+.22*cos(i*7));
   const X=x+d*cos(a),Y=y+(stone?sin(PI*u)*(.62+.33*h):reach*h),Z=z+d*sin(a);
   const size=(fire?.19:stone?.095:.075)*r*fade;
   if(stone)g.gem(X,Y,Z,size,size*1.42,size,0x6e5661,15,6);
   else if(ice)g.log([X,Y,Z],[X+d*.36*cos(a),Y+reach*h*.36,Z+d*.36*sin(a)],size,0,i%2?c:0xdfffff,5,2);
   else ribbon(g,(v,w)=>{
    const b=a+v*.37,dist=d*(1-.65*v);
    return [x+dist*cos(b)+w*sin(b),Y-reach*h*v*.57+v*v*r*(fire?.39:.07),z+dist*sin(b)-w*cos(b)];
   },8,size*.46,i%3?c:fire?0xffb840:0xecffff);
   g.halo(X,Y,Z,max(.04,size*(fire?4:3.1)),i%3?c:0xffddb0,.57*fade);
  }
 }
 function wave(g,e){
  const u=1-e.t/e.len,r=e.r*u,N=Math.ceil(58+6*r);
  const ridge=i=>.154+.048*sin(7*i*PI*2/N-u*21)+.052*sin(i*4-u*31);
  const v=(a,d,h)=>[e.x+d*sin(a),e.y+h,e.z+d*cos(a)];
  for(let i=0;i<N;i++){
   const a=2*PI*i/N,b=2*PI*(i+1)/N,h=ridge(i),end=ridge((i+1)%N);
   g.quad(v(a,r-.44,.025),v(a,r,h),v(b,r,end),v(b,r-.44,.025),i%3?0x75526d:0xb16d4b,15);
   g.quad(v(a,r,h),v(a,r+.12,0),v(b,r+.12,0),v(b,r,end),0x644656,15);
   if(i%2){
    g.log(v(a,r-.04,h),v(b,r-.02,end),.031,.008,0xffc67a,4,2);
    const dust=.17+.164*sin(i*2+u*48);
    g.gem(...v(a,r-.24,h+dust),.09,dust*.49,.094,0x785866,15,5);
    g.halo(...v(a,r-.4,h+dust),.53,0xdc9766,.19);
    g.halo(...v(a,r-.22,.21),.79,0xf79753,.23);
   }
  }
 }
 return {channel,flight,burst,wave};
})();
if(typeof module!=='undefined')module.exports=Sorcery;
