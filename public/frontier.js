'use strict';
// Distritos determinísticos com patamares de vilas, bacias e espigões. Sem estado no servidor.
function Frontier(seed,W,protectedAreas=[]){
 const {clamp,ease,noise,hash,mix,key}=W;
 const {sin,cos,hypot,abs,max,min,round,floor}=Math;
 const villages=new Map(),lakes=new Map();
 function keep(x,z){
  let a=ease(clamp((hypot(x,z)-27)/35,0,1));
  for(const p of protectedAreas)a=min(a,ease(clamp((hypot(x-p[0],z-p[1])-26)/27,0,1)));
  return a;
 }
 function village(i,j){
  const id=key(i,j);
  if(villages.has(id))return villages.get(id);
  const first=!i&&!j;
  if(!first&&hash(i,j,seed+814)<.31)return null;
  const x=i*272-54+round(hash(i,j,seed+4312)*18),z=j*272+(first?-68+round(hash(i,j,seed+358)*21):round(106*hash(i,j,seed+54))-53);
  if(keep(x,z)<.99||W.ocean?.shore(x,z)<42)return null;
  const name=['Pedra Alta','Ipê Velho','Sereno','Forja do Vale','Boa Aurora','Folha de Ouro'][floor(6*hash(i,j,seed+534))];
  const v={x,z,y:2.55+2.72*hash(i,j,seed+444),name,style:floor(hash(i,j,seed+795)*3)};
  if(villages.size>90)villages.clear();
  villages.set(id,v);return v;
 }
 const local=(x,z)=>village(round((x+45)/272),round(z/272));
 function nearest(x,z){
  const i=round((x+45)/272),j=round(z/272);
  let best=null,d=Infinity;
  for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
   const v=village(a,b);
   if(v&&hypot(v.x-x,v.z-z)<d){best=v;d=hypot(v.x-x,v.z-z)}
  }
  return best;
 }
 function lake(i,j){
  const id=key(i,j);
  if(lakes.has(id))return lakes.get(id);
  if((i||j)&&hash(i,j,seed+880)<.52)return null;
  const x=i*272+78+round(12*hash(i,j,seed+986)),z=j*212+round(hash(i,j,seed+33)*110)-55;
  const basin={x,z,r:13+hash(i,j,seed+547)*12,scale:.78+.59*hash(i,j,seed+99)};
  if(lakes.size>90)lakes.clear();
  lakes.set(id,basin);return basin;
 }
 function shore(x,z){
  const l=lake(round((x-84)/272),round(z/212));
  if(!l||abs(l.x-x)>46||abs(l.z-z)>58)return Infinity;
  const d=hypot(l.x-x,(l.z-z)*l.scale)-l.r;
  if(d>16||keep(x,z)===0)return Infinity;
  return d+(noise(x/12,z/11,seed+162)-.5)*7+32*(1-keep(x,z));
 }
 function mountain(x,z){
  const mass=noise(x/95+1,z/91-6,seed+168);
  if(mass<.546)return 0;
  const ridge=1-abs(noise(x/33,z/29,seed+271)*2-1);
  return ease(clamp((mass-.546)/.379,0,1))*(12+ridge*16+noise(x/12,z/12,seed+57)*6)*keep(x,z);
 }
 function shape(x,z,h){
  const v=local(x,z);
  if(!v)return h;
  const d=hypot(x-v.x,z-v.z);
  if(d>=32)return h;
  return mix(h,v.y,ease(clamp((32-d)/14,0,1))*keep(x,z));
 }
 function precinct(x,z,r=17){
  const v=local(x,z);return v&&hypot(x-v.x,z-v.z)<r?v:null;
 }
 function buildings(x,z,add){
  const v=local(x+12,z+12);
  if(!v)return;
  function put(k,dx,dz,rot,variant){
   const X=v.x+dx,Z=v.z+dz;
   if(X>=x&&X<x+24&&Z>=z&&Z<z+24)add(k,X,Z,{village:v.name,rot,variant});
  }
  put('cottage',-7,-7,0,v.style);put('cottage',6,-9,0,(v.style+1)%3);
  put('cottage',11,3,1,(v.style+2)%3);put('cottage',-11,5,3,(v.style+1)%3);
  put('smith',-6,-2,0,0);put('sage',6,-4,0,0);
  put('well',1,3,0,0);put('sign',-3,12,0,0);
 }
 return {mountain,shore,lake,shape,precinct,nearest,buildings};
}
if(typeof module!=='undefined')module.exports=Frontier;
