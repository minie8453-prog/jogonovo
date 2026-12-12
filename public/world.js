'use strict';
// O plano XZ mede metros. O terreno é amostrado numa malha de 2 m.
const World = (()=>{
const {floor,round,sin,cos,abs,min,max,hypot,PI,imul}=Math;
const clamp=(x,a,b)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
function hash(x,z,s=0){
 let n=imul(x,1597334677)^imul(z,3812015801)^imul(s,1103515245);
 n=imul(n^n>>>16,0x7feb352d); n=imul(n^n>>>15,0x846ca68b);
 return ((n^n>>>16)>>>0)/4294967296;
}
function noise(x,z,s){
 const i=floor(x),j=floor(z),a=ease(x-i),b=ease(z-j);
 return mix(mix(hash(i,j,s),hash(i+1,j,s),a),mix(hash(i,j+1,s),hash(i+1,j+1,s),a),b);
}
const biomes=['Prado do Mel','Mata dos Ipês','Serra Azul','Dunas de Cobre','Brejo de Vidro'];
const names={wood:'Madeira',stone:'Pedra',fruit:'Fruta',iron:'Ferro',copper:'Cobre',glass:'Vidro de lua',fiber:'Fibra',
 hand:'Mãos',axe:'Machado',pick:'Picareta',sword:'Espada solar',torch:'Tocha',stew:'Sopa',fire:'Fogueira',floor:'Piso',wall:'Parede',door:'Porta',roof:'Telhado',bridge:'Ponte',bench:'Bancada',chest:'Baú',gate:'Tear',beacon:'Farol',
 tree:'Árvore',rock:'Rocha',bush:'Framboeseira',ore:'Veio de ferro',copperRock:'Cobre nativo',crystal:'Cristal lunar',shop:'Mascate',twig:'Galho',pebble:'Pedra solta',mob:'Fiapo',visitor:'Viajante'};
const things=['wood','stone','fruit','fiber','iron','copper','glass','stew'];
const tools=['hand','axe','pick','sword','torch'];
const recipes={
 axe:{wood:2,stone:1},pick:{wood:2,stone:2},torch:{wood:1,fiber:1},stew:{fruit:2},sword:{wood:1,iron:2},
 fire:{wood:3,stone:3},floor:{wood:2},wall:{wood:2},door:{wood:2,fiber:1},roof:{wood:3,fiber:2},bridge:{wood:3},
 bench:{wood:5,stone:2},chest:{wood:4},gate:{stone:6,iron:2,glass:2},beacon:{wood:8,copper:4,glass:4,iron:4}
};
const build=Object.keys(recipes).slice(5);
const info={
 axe:'Derruba árvores de uma vez. Dano 20.',pick:'Extrai ferro, cobre e vidro de lua. Dano 12.',torch:'Luz portátil. Equipe à noite.',stew:'Perto do fogo. Recupera fome e vida.',sword:'Perto da bancada. Dano 36, alcance maior.',
 fire:'Cura, cozinha e marca seu novo ponto de retorno.',floor:'Fundação de 3 × 3 m. Compensa pequenos desníveis.',wall:'Encaixa na borda de um piso. R gira a peça.',door:'Encaixa no piso. Use E para abrir ou fechar.',roof:'Cobre uma fundação e protege da chuva.',bridge:'Estenda da margem até a outra ponta do rio.',
 bench:'Libera a espada, o Tear e o Farol por perto.',chest:'Deposite recursos. Só madeira fica exposta ao saque.',gate:'Abra seu mundo, receba um amigo ou procure uma fenda.',beacon:'Descubra os cinco biomas. Acenda o Farol e preserve o atlas.'};
const key=(x,z)=>x+','+z;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const SIZE=24;
function make(seed){
 const cache=new Map();
 function river(x,z){
  const shift=16+7*sin(z*.048)+16*(noise(1,z/54,seed+14)-noise(1,0,seed+14));
  return abs(x-shift-136*round((x-shift)/136))-(3.3+noise(z/44,2,seed)*2.8);
 }
 function biome(x,z){
  const d=hypot(x,z);
  if(d<27)return 0;
  const t=noise(x/65+9,z/65,seed+41),m=noise(x/58,z/58,seed+77);
  if(t>.68)return 3;
  if(t<.33)return 2;
  if(m>.61)return 1;
  return m<.35?4:0;
 }
 function elev(x,z){
  const d=hypot(x,z),r=river(x,z);
  const a=noise(x/38,z/38,seed+3),b=noise(x/11,z/11,seed+6);
  const h=mix(1.4,1.4+a*a*11+(b-.45)*1.9+max(0,noise(x/80,z/80,seed+9)-.5)*25,ease(clamp((d-7)/38,0,1)));
  return r<0?max(-2.2,r*.55):min(h,.29*r+max(0,r-5)*.19);
 }
 // Exatamente os mesmos dois triângulos usados pelo renderizador.
 function height(x,z){
  const i=floor(x/2)*2,j=floor(z/2)*2,u=(x-i)/2,v=(z-j)/2;
  const a=elev(i,j),b=elev(i+2,j+2);
  return u>v?a+(b-a)*v+(elev(i+2,j)-a)*(u-v):a+(b-a)*u+(elev(i,j+2)-a)*(v-u);
 }
 function chunk(cx,cz){
  let id=key(cx,cz);
  if(cache.has(id))return cache.get(id);
  let nodes=[];
  function add(k,x,z){
   const y=height(x,z),b=biome(x,z),r=hash(round(x*10),round(z*10),seed);
   if(y<-.04)return;
   const h=({tree:4.4,shop:2.8,bush:1,twig:.22,pebble:.36,crystal:1.65})[k]||1.15;
   nodes.push({k,x,y,z,b,r,h,id:key(round(x*10),round(z*10))});
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let gx=cx*8+i,gz=cz*8+j,x=3*gx+.5+2*hash(gx,gz,seed+7),z=3*gz+.5+2*hash(gx,gz,seed+8);
   if(hypot(x,z)<9||hypot(x-10,z+5)<3||hypot(x+8,z+8)<4)continue;
   let n=hash(gx,gz,seed+32),b=biome(x,z);
   if(n>.58)continue;
   let k=n<.004?'shop':n<.05?'bush':n<.088?'twig':n<.118?'pebble':n<.145?'ore':n<.165?'copperRock':n<.181?'crystal':n<.238?'rock':'tree';
   if(river(x,z)<2.5&&n>.24)k='crystal';
   else if(b===2&&n>.39)k='ore';
   else if(b===3&&n>.39)k='copperRock';
   else if(b===4&&n>.46)k='crystal';
   add(k,x,z);
  }
  const start=[['twig',-.07,-2.34],['pebble',1.1,-2.45],['tree',-2.8,-4.6],['tree',4.6,-5.3],['rock',2.8,-3.5],['bush',-2.8,-1.3],['twig',-4,1],['pebble',2.45,1.82],['tree',1.3,5],['tree',-5,5],['rock',-2.6,3.8],['ore',-5.5,-5.4],['crystal',8,-4.8],['shop',-8,-8],['tree',6,1.7],['bush',4,3]];
  for(let [k,x,z] of start)if(floor(x/SIZE)===cx&&floor(z/SIZE)===cz)add(k,x,z);
  if(cache.size>=150)cache.delete(cache.keys().next().value);
  cache.set(id,nodes);
  return nodes;
 }
 function near(x,z,r,fn){
  for(let i=floor((x-r)/SIZE);i<=floor((x+r)/SIZE);i++)
   for(let j=floor((z-r)/SIZE);j<=floor((z+r)/SIZE);j++)
    for(let n of chunk(i,j))if((x-n.x)**2+(z-n.z)**2<=r*r)fn(n);
 }
 return {seed,biome,river,elev,height,chunk,near,cache};
}
function player(name='Nico',color=0){
 return {name,color,x:0,y:1.4,z:0,yaw:0,pitch:-.415,vy:0,hp:100,food:90,energy:100,xp:0,bag:{fruit:2},tool:'hand',seen:[0],home:[0,0],walk:0,cd:0,immune:4,swim:false};
}
function fresh(seed,title,name,color){
 return {seed,title,p:player(name,color),cut:{},base:{},time:210,rain:0,weather:85+hash(seed,12)*165,day:1};
}
const enough=(p,cost)=>Object.entries(cost).every(([k,v])=>(p.bag[k]||0)>=v);
function pay(p,cost){for(let k in cost)p.bag[k]-=cost[k]}
function give(p,k,n){p.bag[k]=(p.bag[k]||0)+n}
function level(p){return 1+floor(Math.sqrt(p.xp/35))}
function trades(n,day){
 const choose=floor(hash(round(n.x),round(n.z),day)*4);
 return [[{wood:4},'fruit',3],[{stone:4},'iron',2],[{wood:6},'glass',1],[{iron:1},'copper',2],[{fiber:2},'stone',5],[{fruit:3},'glass',2],[{copper:1},'stew',2]].filter((_,i)=>i<3||i===3+choose);
}
return {clamp,hash,noise,mix,key,distance,biomes,names,things,tools,recipes,build,info,SIZE,make,player,fresh,enough,pay,give,level,trades};
})();
if(typeof module!=='undefined')module.exports=World;
