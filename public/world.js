'use strict';
// O plano XZ mede metros. Malha base de 2 m com refinamento local de 20 cm.
const World = (()=>{
const {floor,round,sin,cos,abs,min,max,hypot,PI,imul,sqrt}=Math;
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
const V=typeof Voyage==='undefined'?require('./voyage'):Voyage;
const walls=['wall','stoneWall','clayWall','limeWall'],doors=['door','twinDoor','copperDoor'];
const panels=[...walls,...doors,'window'];
const opening=b=>doors.includes(b.k)&&b.open?(b.k==='twinDoor'?1.18:.58):0;
const names={bow:'Arco do vale',arrow:'Flechas',stoneWall:'Parede de granito',clayWall:'Tijolo rubro',limeWall:'Taipa clara',twinDoor:'Porta dupla',copperDoor:'Porta de cobre',lamp:'Lampião de jardim',diamond:'Diamante',smith:'Ivo, o ferreiro',sage:'Lia, a escriba',cottage:'Casa da vila',sign:'Marco da vila',well:'Poço',shovel:'Pá',hammer:'Marreta sísmica',staff:'Cajado astral',jam:'Compota',window:'Janela',soil:'Terra',sand:'Areia',clay:'Argila',ground:'Solo',wood:'Madeira',stone:'Pedra',fruit:'Fruta',iron:'Ferro',copper:'Cobre',glass:'Vidro de lua',fiber:'Fibra',
 hand:'Mãos',axe:'Machado',pick:'Picareta',sword:'Espada solar',torch:'Tocha',stew:'Sopa',fire:'Fogueira',floor:'Piso',wall:'Parede',door:'Porta',roof:'Telhado',bridge:'Ponte',bench:'Bancada',chest:'Baú',gate:'Tear',beacon:'Farol',
 tree:'Árvore',rock:'Rocha',bush:'Framboeseira',ore:'Veio de ferro',copperRock:'Cobre nativo',crystal:'Cristal lunar',shop:'Mascate',twig:'Galho',pebble:'Pedra solta',mob:'Fiapo',visitor:'Viajante'};
const things=['arrow','diamond','wood','stone','fruit','fiber','iron','copper','glass','soil','sand','clay','stew','jam'];
const tools=['hand','axe','pick','sword','torch','shovel','hammer','staff','bow'];
const recipes={
 bow:{wood:3,fiber:4},arrow:{wood:1,stone:1},
 stoneWall:{stone:4},clayWall:{clay:2,stone:1},limeWall:{sand:2,fiber:1,wood:1},
 twinDoor:{wood:4,fiber:2,iron:1},copperDoor:{wood:1,copper:2},lamp:{wood:1,copper:1,glass:1},
 shovel:{wood:2,stone:1},hammer:{wood:2,iron:3,copper:2},staff:{wood:3,glass:2,copper:1},jam:{fruit:3,clay:1},window:{wood:1,fiber:1},
 axe:{wood:2,stone:1},pick:{wood:2,stone:2},torch:{wood:1,fiber:1},stew:{fruit:2},sword:{wood:1,iron:2},
 fire:{wood:3,stone:3},floor:{wood:2},wall:{wood:2},door:{wood:2,fiber:1},roof:{wood:3,fiber:2},bridge:{wood:3},
 bench:{wood:5,stone:2},chest:{wood:4},gate:{stone:6,iron:2,glass:2},beacon:{wood:8,copper:4,glass:4,iron:4}
};
const build=['fire','floor','wall','door','roof','bridge','bench','chest','gate','beacon','window','stoneWall','clayWall','limeWall','twinDoor','copperDoor','lamp'];
const advanced=['twinDoor','copperDoor','lamp','sword','staff','hammer','window','bridge','chest','gate','beacon','jam'];
const foods=['stew','jam','fruit'];
const food=p=>foods.find(k=>p.bag[k]>0);
const info={
 bow:'Segure o clique para esticar a corda. Solte para disparar. Leva 0,8 s para chegar à potência máxima. Atalho 9.',
 arrow:'Cada fabricação rende 8 flechas para o arco. O contador fica na barra de itens.',
 stoneWall:'Blocos de granito cinza. Aceita janelas e sustenta o telhado.',
 clayWall:'Fiadas de tijolos de argila em tons de terracota. Aceita janelas.',
 limeWall:'Taipa cor de areia com vigas escuras e detalhes verdes. Aceita janelas.',
 twinDoor:'Duas folhas de carvalho se abrem juntas com E. Deixe a entrada livre.',
 copperDoor:'Porta de cobre com rebites e um visor circular. Use E para abrir.',
 lamp:'Coloque onde preferir. O lampião acende ao entardecer e se apaga de manhã.',diamond:'Abaixo de 6 metros. Mais frequente na Serra Azul. Leve ao ferreiro da vila.',
 shovel:'Escava solo macio. Use Q para devolver terra ao buraco.',
 hammer:'Rompe até duas camadas de rocha por golpe. Dano 28.',
 staff:'Segure o clique para lançar. Pulso causa 86,4 de dano. Use Z para mudar de feitiço.',
 jam:'Cozinhe junto à fogueira. Restaura 45 de fome e todo o fôlego.',
 window:'Mire em uma parede pronta. O recorte mantém o suporte do telhado.',
 soil:'Use a pá e pressione Q para preencher uma escavação.',
 sand:'Solo das dunas e margens. Serve para aterrar com a pá.',
 clay:'Aparece abaixo da superfície. Serve para compotas e aterro.',
 fruit:'Colhida em arbustos. Recupera 24 de fome e 6 de vida.',
 wood:'Recolha galhos ou corte árvores com o machado.',
 stone:'Pegue pedras soltas ou use a picareta nas rochas.',
 fiber:'Colha arbustos e árvores. Usada em cordas e amarrações.',
 iron:'Encontrado em veios de pedra, sobretudo na serra.',
 copper:'Comum nas camadas rochosas sob as dunas.',
 glass:'Cristais raros do brejo e das camadas mais profundas.',
 hand:'Use E para recolher galhos, frutas e pedras soltas.',
 axe:'Derruba árvores de uma vez. Dano 20.',pick:'Extrai ferro, cobre e vidro de lua. Dano 12.',torch:'Luz portátil. Equipe à noite.',stew:'Perto do fogo. Recupera fome e vida.',sword:'Cortes alternados. Dano 36 e alcance maior.',
 fire:'Cura, cozinha e marca seu novo ponto de retorno.',floor:'Fundação de 3 × 3 m. Encaixe na borda de outro piso. Os pilares se ajustam ao solo.',wall:'Encaixa na borda de um piso. R gira a peça.',door:'Encaixa no piso. Use E para abrir ou fechar.',roof:'Mire no piso ou na borda do telhado. Uma parede sustenta as peças ligadas pelas laterais.',bridge:'Estenda da margem até a outra ponta do rio.',
 bench:'Libera receitas avançadas enquanto estiver neste mundo.',chest:'Posição livre. Segure R para girar. Apenas a madeira pode ser saqueada.',gate:'Abra seu mundo, receba um amigo ou procure uma fenda.',beacon:'Descubra os cinco biomas. Acenda o Farol e preserve o atlas.'};
const key=(x,z)=>x+','+z;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const SIZE=24;
V.register({names,recipes,info,build,advanced,things,foods});
function make(seed,protectedAreas=[],avoid=[],shelters=[]){
 const ocean=V.sea.map(seed,{hash,noise,mix},shelters);
 const makeFrontier=typeof Frontier==='undefined'?require('./frontier'):Frontier;
 const land=makeFrontier(seed,{ocean,hash,noise,clamp,mix,key,ease},protectedAreas);
 const regions=V.regions(seed,{hash,noise,mix},land,avoid);
 const cache=new Map();
 function river(x,z){
  const shift=16+7*sin(z*.048)+16*(noise(1,z/54,seed+14)-noise(1,0,seed+14));
  return min(land.shore(x,z),abs(x-shift-136*round((x-shift)/136))-(3.3+noise(z/44,2,seed)*2.8));
 }
 function biome(x,z){
  const d=hypot(x,z);
  if(d<27)return 0;
  if(d>162){
   const coast=ocean.coast(x,z),k=coast.k;
   if(k===1)return 2;
   if(k===2)return 1;
   if(k===3)return 3;
  }
  const t=noise(x/65+9,z/65,seed+41),m=noise(x/58,z/58,seed+77);
  if(t>.68)return 3;
  if(t<.33)return 2;
  if(m>.61)return 1;
  return m<.35?4:0;
 }
 const surface=new Map();
 function natural(x,z){
  if(!Number.isInteger(x)||!Number.isInteger(z))return profile(x,z);
  const id=key(x,z),prior=surface.get(id);
  if(prior!==undefined)return prior;
  if(surface.size>24000)surface.clear();
  let h=profile(x,z);surface.set(id,h);return h;
 }
 function profile(x,z){
  const d=hypot(x,z),r=river(x,z);
  const a=noise(x/38,z/38,seed+3),b=noise(x/11,z/11,seed+6);
  const h=mix(1.4,1.4+a*a*11+(b-.45)*1.9+max(0,noise(x/80,z/80,seed+9)-.5)*25,ease(clamp((d-7)/38,0,1)));
  const hill=land.mountain(x,z);
  const level=r<0?max(-3.5,r*.55):min(h+hill,.29*r+max(0,r-5)*.19+hill*ease(clamp((r-3)/19,0,1)));
  return regions.shape(x,z,ocean.floorAt(x,z,land.shape(x,z,level)));
 }
 // Só os vértices modificados entram no arquivo do mundo.
 // Cada par registra profundidade atual e a maior já extraída, em passos de 50 cm.
 let holes={},grades=new Map(),epoch=0;
 const dirty=new Map();
 const mark=(x,z)=>{
  epoch++;
  for(let i=floor((x-4)/SIZE);i<=floor((x+4)/SIZE);i++)
   for(let j=floor((z-4)/SIZE);j<=floor((z+4)/SIZE);j++){
    const id=key(i,j);cache.delete(id);dirty.set(id,epoch);
   }
 };
 // A marca mantém as coordenadas da mira, em milímetros. Os baldes de 2 m só aceleram a busca.
 const brushes=new Map();
 const cell=(x,z)=>key(floor(x/2),floor(z/2));
 function indexStroke(id){
  const [x,z]=id.split(',').map(Number);
  for(let i=floor((x-.97)/2);i<=floor((x+.97)/2);i++)
   for(let j=floor((z-.97)/2);j<=floor((z+.97)/2);j++){
    const k=key(i,j);
    if(!brushes.has(k))brushes.set(k,[]);
    brushes.get(k).push({x,z,id});
   }
 }
 const fine=(x,z)=>brushes.size>0&&brushes.has(cell(x,z));
 function displaced(x,z,peak=0){
  const list=brushes.get(cell(x,z));
  let amount=0;
  if(list)for(const p of list){
   const d=(p.x-x)**2+(p.z-z)**2;
   if(d>=.9216)continue;
   const f=clamp((sqrt(d)-.32)/.64,0,1);
   amount+=holes[p.id][peak]*(1-ease(f));
  }
  return amount;
 }
 const coarse=(x,z,peak=0)=>holes[key(x,z)]?.[peak]||0;
 function oldDepth(x,z,peak=0){
  const i=floor(x/2)*2,j=floor(z/2)*2,a=(x-i)/2,b=(z-j)/2;
  return coarse(i,j,peak)*(1-max(a,b))+coarse(i+2,j+2,peak)*min(a,b)+coarse(a>b?i+2:i,a>b?j:j+2,peak)*abs(a-b);
 }
 function legacyAmount(x,z,peak=0){
  return min(24,oldDepth(x,z,peak)+(brushes.size?displaced(x,z,peak):0));
 }
 // Escavação local. Os registros antigos continuam como superfície inicial.
 // O terceiro campo da chave é a altura do impacto, em metros.
 const cuts=new Map(),R=.625;
 function indexCut(id){
  const [x,z,y]=id.split(',').map(Number);
  for(let i=floor((x-R-.23)/2);i<=floor((x+R+.23)/2);i++)
   for(let j=floor((z-R-.23)/2);j<=floor((z+R+.23)/2);j++){
    const k=key(i,j);
    if(!cuts.has(k))cuts.set(k,[]);
    cuts.get(k).push({id,x,y,z});
   }
 }
 const local=(x,z)=>cuts.size?cuts.get(cell(x,z)):null;
 const virgin=(x,z)=>plane(x,z)+oldDepth(x,z)*.5;
 // Seções verticais de uma superelipsoide com fundo arredondado.
 function column(x,z,includeFill=false){
  const top=oldHeight(x,z),list=local(x,z);
  if(!list)return {top,air:[]};
  const bed=virgin(x,z)-12,air=[];
  for(const c of list){
   if(!holes[c.id][0]&&!includeFill)continue;
   const d=((x-c.x)**2+(z-c.z)**2)/(R*R);
   if(d>=1)continue;
   const h=R*sqrt(sqrt(1-d*d));
   if(c.y-h>=top||c.y+h<=bed)continue;
   air.push([max(bed,c.y-h),c.y+h]);
  }
  air.sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const a of air){
   const prev=merged.at(-1);
   if(prev&&a[0]<=prev[1]+.0001)prev[1]=max(prev[1],a[1]);
   else merged.push(a);
  }
  return {top,air:merged};
 }
 function bounds(x,z,y=Infinity){
  const {top,air}=column(x,z);
  let floorY=top;
  for(const [lo,hi] of air){
   if(hi>=top-.0001)floorY=lo;
   else if(y>=lo-.68&&y<hi)return [lo,hi];
  }
  return [floorY,Infinity];
 }
 const height=(x,z)=>bounds(x,z)[0];
 function field(col,y){
  let f=y-col.top;
  for(const [a,b] of col.air)f=max(f,min(y-a,b-y));
  return f;
 }
 function inside(x,y,z){
  if(!local(x,z))return y<oldHeight(x,z);
  return field(column(x,z),y)<0;
 }
 const amount=(x,z,peak=0)=>{
  if(!local(x,z))return legacyAmount(x,z,peak);
  const {top,air}=column(x,z,!!peak),end=air.at(-1);
  return clamp(2*(virgin(x,z)-(end&&end[1]>=top-.0001?end[0]:top)),0,24);
 };
 const depth=(x,z)=>min(24,floor(amount(x,z)+.0001));
 function layerAt(x,y,z){
  const d=clamp(floor((virgin(x,z)-y)*2+.002),0,24);
  const fill=local(x,z)?.some(c=>!holes[c.id][0]&&hypot(c.x-x,c.y-y,c.z-z)<R*.88);
  return layer(x,z,d,fill);
 }
 function scoop(x,z,fill=false,y=height(x,z)){
  const list=local(x,z),dist=c=>hypot(c.x-x,c.y-y,c.z-z);
  if(fill){
   const near=list?.filter(c=>holes[c.id][0]&&dist(c)<.88).sort((a,b)=>dist(a)-dist(b))[0];
   if(near){holes[near.id][0]=0;mark(near.x,near.z);return true}
   return legacyScoop(x,z,true);
  }
  if(y<=virgin(x,z)-11.999)return false;
  // Restaurar o mesmo recorte não produz outro veio.
  const back=list?.find(c=>!holes[c.id][0]&&dist(c)<R*.88);
  if(back){holes[back.id][0]=1;mark(back.x,back.z);return true}
  if(layerAt(x,y,z).fill)return legacyScoop(x,z);
  const id=[x,z,y].map(v=>v.toFixed(3)).join(',');
  if(holes[id])return false;
  holes[id]=[1,1];indexCut(id);mark(x,z);return true;
 }
 function normalAt(x,y,z){
  const val=(a,b,c)=>field(column(x+a,z+c),y+b);
  const e=.056,v=[val(e,0,0)-val(-e,0,0),val(0,e,0)-val(0,-e,0),val(0,0,e)-val(0,0,-e)];
  const l=hypot(...v);return l?v.map(q=>q/l):[0,1,0];
 }
 // Marching tetrahedra só nos cubos junto à superfície ou aos cortes.
 function shell(X,Z,draw){
  const cols=Array.from({length:11},(_,i)=>Array.from({length:11},(_,j)=>{
   const x=X+i/5,z=Z+j/5;
   return {...column(x,z),x,z,base:virgin(x,z)};
  }));
  const tetra=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
  const cross=(a,b)=>{
   const t=a[4]/(a[4]-b[4]);
   return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),clamp(mix(a[3],b[3],t),0,24)];
  };
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   const block=[cols[i][j],cols[i+1][j],cols[i][j+1],cols[i+1][j+1]];
   if(block.every(c=>!c.air.length)){
    const point=c=>[c.x,c.top,c.z,2*(c.base-c.top)];
    const [a,b,d,c]=block.map(point);
    draw([a,c,b]);draw([a,d,c]);continue;
   }
   const lo=min(...block.map(c=>c.air[0]?.[0]??c.top)),hi=max(...block.map(c=>c.top));
   const slice=h=>block.map(c=>[c.x,h,c.z,2*(c.base-h),field(c,h)]);
   let prev=slice(floor((lo-.001)*5)/5);
   for(let k=floor((lo-.001)*5)+1;k<=Math.ceil(hi*5);k++){
    const row=slice(k/5),v=prev.concat(row);prev=row;
    if(v.every(p=>p[4]<0)||v.every(p=>p[4]>=0))continue;
    for(const tet of tetra){
     const a=[],b=[];
     for(const n of tet)(v[n][4]<0?a:b).push(v[n]);
     if(!a.length||!b.length)continue;
     if(a.length===2){
      const u=cross(a[0],b[0]),w=cross(a[1],b[1]);
      draw([u,cross(a[1],b[0]),w]);draw([u,w,cross(a[0],b[1])]);
     }else{
      const [one,three]=a.length===1?[a,b]:[b,a];
      draw(three.map(q=>cross(one[0],q)));
     }
    }
   }
  }
 }

 function legacyScoop(x,z,fill=false){
  if(fill){
   const best=brushes.get(cell(x,z))?.filter(p=>holes[p.id][0]&&hypot(x-p.x,z-p.z)<.96)
    .sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0];
   if(best){holes[best.id][0]--;mark(best.x,best.z);return true}
   const a=round(x/2)*2,b=round(z/2)*2;
   if(!coarse(a,b))return false;
   edit(a,b,-1);return true;
  }
  const id=key(x.toFixed(3),z.toFixed(3));
  if(!holes[id]){holes[id]=[0,0];indexStroke(id)}
  const pair=holes[id];pair[0]=min(24,pair[0]+1);pair[1]=max(pair[0],pair[1]);
  mark(x,z);return true;
 }

 function elev(x,z){
  const id=key(x,z);
  return min(natural(x,z)-coarse(x,z)*.5,grades.get(id)??Infinity);
 }
 function edit(x,z,steps){
  const id=key(x,z),record=holes[id]||[0,0];
  const next=clamp(record[0]+steps,0,24);
  holes[id]=[next,max(record[1],next)];mark(x,z);
 }
 function apply(soil={},base={}){
  if(holes!==soil){
   for(const id of new Set([...Object.keys(holes),...Object.keys(soil)])){
    if(String(soil[id])!==String(holes[id]))mark(...id.split(',').map(Number));
   }
   holes=soil;brushes.clear();cuts.clear();
   for(const id of Object.keys(soil))if(id.split(',').length===3)indexCut(id);else if(id.includes('.'))indexStroke(id);
  }
  // O corte de um talude é reversível. Não converte a encosta em minério grátis.
  let next=new Map();
  for(const b of Object.values(base)){
   if(b.k!=='floor'&&b.k!=='bridge')continue;
   for(let x=Math.ceil((b.x-1.5)/2)*2-2;x<=b.x+3.5;x+=2)
    for(let z=Math.ceil((b.z-1.5)/2)*2-2;z<=b.z+3.5;z+=2){
     const id=key(x,z);
     next.set(id,min(next.get(id)??Infinity,b.y-.172));
    }
  }
  for(const id of new Set([...grades.keys(),...next.keys()]))
   if(grades.get(id)!==next.get(id))mark(...id.split(',').map(Number));
  grades=next;
 }
 function layer(x,z,d=depth(x,z),back=false){
  const fill=back||d<round(legacyAmount(x,z,1))&&d>=round(legacyAmount(x,z));
  x=round(x/2)*2;z=round(z/2)*2;
  const b=biome(x,z),q=hash(x,z,seed+313),sand=regions.zone(x,z)?.k===0||b===3||river(x,z)<1.32;
  const crust=(b===2?1:b===4?4:3)+floor(q*2);
  let mat,kind,label,col;

  if(d===24)return {k:'ground',d,kind:'bed',col:0x3b3c40,label:'Rocha matriz'};
  if(fill||d<crust){
   kind='soft';
   mat=fill?'soil':sand&&d<crust-1?'sand':d>=crust-1||b===4&&d>0?'clay':'soil';
   label=fill?'Aterro':d===0&&!sand?['Terra vegetal','Húmus','Solo alpino','Areia','Turfa'][b]:names[mat];
   col=fill?0x956b46:mat==='sand'?0xc2a275:mat==='clay'?(b===4?0x817261:0xa66446):[0x856341,0x705038,0x777061,0xb79364,0x534d3e][b];
  }else{
   kind='hard';mat='stone';
   const band=floor((d-crust)/3),vein=noise(x/6+band*13.73,z/6-band*3.77,seed+151);
   if(d>=crust+1&&vein>(b===2||b===3||b===4?.594:.67)){
    const r=hash(floor(x/6),floor(z/6),seed+band);
    mat=(d>12||b===4&&d>=7)&&r<.36?'glass':r<(b===3?.84:b===2?.19:.51)?'copper':'iron';
   }
   if(d>=12&&d<=22&&hash(floor(x/4),floor(z/4),seed+6567+floor(d/3))<(b===2?.128:.057))mat='diamond';
   label=mat==='stone'?(d>=14?'Basalto':b===3?'Arenito':b===2?'Granito':'Ardósia'):'Veio de '+names[mat].toLowerCase();
   col=mat==='diamond'?0x64c2d0:d>=14?0x434448:b===3?0x956b50:b===2?0x727982:0x656466;
  }
  return {k:'ground',d,kind,label,col,mat,fill};
 }
 function wet(x,z){return (regions.zone(x,z)?.k===0||river(x,z)<.48||ocean.shore(x,z)<2)&&height(x,z)<0}
 function groundRay(p,reach=5.6){
  const dx=sin(p.yaw),dz=-cos(p.yaw),slope=Math.tan(p.pitch);
  const step=.083*cos(p.pitch);let x,z,y;
  for(let d=step*.5;d<=reach;d+=step){
   x=p.x+dx*d;z=p.z+dz*d;y=p.y+1.55+slope*d;
   if(inside(x,y,z)){
    let lo=max(0,d-step),hi=d;
    for(let j=0;j<9;j++){
     const m=(lo+hi)*.5;
     if(!inside(p.x+dx*m,p.y+1.55+slope*m,p.z+dz*m))lo=m;else hi=m;
    }
    x=p.x+hi*dx;z=p.z+hi*dz;y=p.y+1.55+slope*hi;
    const gx=+x.toFixed(3),gz=+z.toFixed(3);
    return {x,y,z,gx,gz,id:key(gx,gz),dist:hi,meters:round(clamp(virgin(x,z)-y,0,12)*100)/100,normal:normalAt(x,y,z),...layerAt(gx,y,gz)};
   }
   if(y>p.y+6)break;
  }
  return null;
 }
 // Exatamente os mesmos dois triângulos usados pelo renderizador.
 function plane(x,z){
  const i=floor(x/2)*2,j=floor(z/2)*2,u=(x-i)/2,v=(z-j)/2;
  const a=elev(i,j),b=elev(i+2,j+2);
  return u>v?a+(b-a)*v+(elev(i+2,j)-a)*(u-v):a+(b-a)*u+(elev(i,j+2)-a)*(v-u);
 }
 function surfacePoint(x,z){
  const y=plane(x,z);
  if(!brushes.size)return y;
  return y-.5*min(24-oldDepth(x,z),displaced(x,z));
 }
 function oldHeight(x,z){
  if(!fine(x,z))return plane(x,z);
  const i=floor(x*5),j=floor(z*5),u=x*5-i,v=z*5-j;
  return surfacePoint(i/5,j/5)*(1-max(u,v))+surfacePoint((i+1)/5,(j+1)/5)*min(u,v)+surfacePoint((u>v?i+1:i)/5,(u>v?j:j+1)/5)*abs(u-v);
 }
 function rocky(x,z){
  const b=biome(x,z);
  return natural(x,z)>11.5||noise(x/13,z/13,seed+431)>(b===2?.557:b===3?.68:.795);
 }
 function chunk(cx,cz){
  let id=key(cx,cz);
  if(cache.has(id))return cache.get(id);
  let nodes=[];
  function add(k,x,z,extra={}){
   const y=height(x,z),b=biome(x,z),r=hash(round(x*10),round(z*10),seed);
   if(natural(x,z)<-.04)return;
   const h=({cottage:5.45,sign:2.6,smith:2.1,sage:2.1,well:2.7,tree:4.4,shop:2.8,bush:1,twig:.22,pebble:.36,crystal:1.65})[k]||1.15;
   nodes.push({k,x,y,z,b,r,h,...extra,id:key(round(x*10),round(z*10))});
  }
  // Um candidato por distrito. O centro fica longe das bordas para evitar barracas vizinhas.
  const district=(i,j)=>{
   if(!i&&!j)return [-8,-8];
   if(hash(i,j,seed+531)<.35)return null;
   let x=i*144+round(54*hash(i,j,seed+413))-27,z=j*144+round(54*hash(i,j,seed+123))-27;
   if(river(x,z)<4)x+=15;
   return !regions.zone(x,z)&&natural(x,z)>.6?[x,z]:null;
  };
  land.buildings(cx*SIZE,cz*SIZE,add);
  const stall=district(round((cx*SIZE+12)/144),round((cz*SIZE+12)/144));
  if(stall&&!land.precinct(...stall,44)&&floor(stall[0]/SIZE)===cx&&floor(stall[1]/SIZE)===cz)add('shop',...stall);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let gx=cx*8+i,gz=cz*8+j,x=3*gx+.38+2.24*hash(gx,gz,seed+7),z=3*gz+.38+2.24*hash(gx,gz,seed+8);
   if(hypot(x,z)<11||land.precinct(x,z)||stall&&hypot(x-stall[0],z-stall[1])<4.6)continue;
   const b=biome(x,z),a=hash(gx,gz,seed+32),r=river(x,z);
   const area=regions.zone(x,z);
   if(area){
    const d=hypot(x-area.x,z-area.z),Y=natural(x,z);
    if(!area.k){
     if(Y>.17&&Y<1.29&&a<.26)add('shell',x,z,{h:.61});
     else if(Y>1.24&&a<.22)add('tree',x,z,{form:'palm',h:6});
     else if(Y>.91&&a>.91)add('bush',x,z);
     continue;
    }
    if(area.k===3){
     if(d<24)continue;
    }else if(d<area.r-6){
     if(d>12&&a<(d<17?.43:.19))add('tree',x,z,{form:area.kind,h:12});
     else if(d>16&&a>.935)add(area.k===2?'crystal':'bush',x,z);
     continue;
    }
   }
   if(hypot(x,z)>160&&!area){
    const height=natural(x,z),k=ocean.coast(x,z).k;
    if(height<.04)continue;
    if(height<1.2&&ocean.shore(x,z)<14){if(a<.09)add('shell',x,z,{h:.64});continue}
    if(k&&a<(k===2?.24:.14)){add('tree',x,z,{form:['','snow','grove','palm'][k],h:k===3?6:12});continue}
   }
   const grove=noise(x/16,z/16,seed+752),rock=noise(x/13,z/13,seed+431);
   const growth=clamp((grove-.285)*1.32,0,.82)*[.79,1,.74,.32,.71][b];
   const outcrop=rocky(x,z),green=b===0||b===1||b===4;
   if(r<.83)continue;
   let k;
   const patch=noise(x/8,z/8,seed+562);
   if(outcrop&&a<(patch>.66?.335:.088)){
    const rich=hash(gx,gz,seed+352);
    k=patch>.66&&rich<(green?.105:.345)?(b===3||b!==2&&rich<.048?'copperRock':'ore'):'rock';
   }else if(b===4&&r<4&&a>.989&&rock>.546||a>.998&&outcrop)k='crystal';
   else if(a<growth&&r>1.9)k='tree';
   else if(a>.822&&a<.876&&grove>.417&&b!==3)k='bush';
   else if(a>.889&&a<.929&&grove>.523)k='twig';
   else if(a>.944&&a<.988&&(r<3.4||rock>.5))k='pebble';
   else if(!outcrop&&rock>.625&&a<.018)k='rock';
   if(k)add(k,x,z);
  }
  const start=[['twig',-.07,-2.34],['pebble',1.1,-2.45],['tree',-2.8,-4.6],['tree',4.6,-5.3],['rock',2.8,-3.5],['bush',-2.8,-1.3],['twig',-4,1],['pebble',2.45,1.82],['pebble',-1.72,-3.03],['tree',1.3,5],['tree',-5,5],['rock',-2.6,3.8],['ore',-5.5,-5.4],['crystal',8,-4.8],['tree',6,1.7],['bush',4,3]];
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
 return {ocean,regions,seed,land,rocky,biome,river,elev:surfacePoint,plane,height,local,shell,bounds,inside,layerAt,fine,amount,scoop,chunk,near,cache,apply,edit,depth,natural,layer,wet,groundRay,stamp:(x,z)=>dirty.get(key(x,z))||0};
}
function player(name='Nico',color=0){
 return {name,color,x:0,y:1.4,z:0,yaw:0,pitch:-.415,vy:0,hp:100,food:90,energy:100,xp:0,bag:{fruit:2},tool:'hand',seen:[0],home:[0,0],walk:0,cd:0,immune:4,swim:false};
}
const validAreas=a=>a==null||Array.isArray(a)&&a.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite));
function validSoil(obj){
 return !obj||typeof obj==='object'&&!Array.isArray(obj)&&Object.entries(obj).every(([id,q])=>/^(-?\d+\.\d{3},-?\d+\.\d{3},-?\d+\.\d{3}|-?\d+,-?\d+|-?\d+\.\d{3},-?\d+\.\d{3})$/.test(id)&&Array.isArray(q)&&q.length===2&&q[0]<=q[1]&&q.every(v=>Number.isInteger(v)&&v>=0&&v<=24));
}
function fresh(seed,title,name,color){
 return {seed,title,shelters:[],avoid:[],victories:{},protectedAreas:[],p:player(name,color),cut:{},soil:{},base:{},time:210,rain:0,weather:85+hash(seed,12)*165,day:1};
}
const enough=(p,cost)=>Object.entries(cost).every(([k,v])=>(p.bag[k]||0)>=v);
function pay(p,cost){for(let k in cost)p.bag[k]-=cost[k]}
function give(p,k,n){p.bag[k]=(p.bag[k]||0)+n}
function level(p){return 1+floor(Math.sqrt(p.xp/35))}
function trades(n,day){
 const choose=floor(hash(round(n.x),round(n.z),day)*6);
 return [[{wood:4},'fruit',3],[{stone:4},'iron',2],[{wood:6},'glass',1],[{iron:1},'copper',2],[{fiber:2},'stone',5],[{fruit:3},'glass',2],[{copper:1},'stew',2],[{fiber:4},'sail',1],[{glass:1},'tonic',1]].filter((_,i)=>i<3||i===3+choose);
}
// O relógio antigo continua de 0 a 720. A fauna usa segundos reais.
function advanceTime(s,dt){
 s.tide=(Number.isFinite(s.tide)?s.tide:s.time)+dt;
 s.time+=dt*.5;
}
return {V,advanceTime,roofs:V.roofs,walls,doors,panels,opening,validAreas,clamp,hash,noise,mix,key,distance,biomes,names,things,tools,recipes,build,info,advanced,foods,food,validSoil,SIZE,make,player,fresh,enough,pay,give,level,trades};
})();
if(typeof module!=='undefined')module.exports=World;
