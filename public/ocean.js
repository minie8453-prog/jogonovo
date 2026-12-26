'use strict';
const Ocean=(()=>{
 const {PI,sin,cos,abs,min,max,hypot,floor,round}=Math;
 const size=816,cap=t=>min(1,max(0,t)),ease=t=>(t=cap(t),t*t*(3-2*t));
 // Alcances em metros, compartilhados pelo menu, pela câmera e pela simulação local.
 const ranges=[
  ['viewRange','Horizonte',44,288,76,[100,136,168,232]],
  ['detailRange','Objetos detalhados',24,112,44,[36,56,78,98]],
  ['treeRange','Copas completas',10,70,18,[15,26,42,58]],
  ['creatureRange','Fauna e monstros',30,208,42,[78,94,102,164]],
  ['reefRange','Recifes e algas',22,132,36,[32,56,80,108]],
  ['meshRange','Criaturas detalhadas',10,90,16,[16,25,38,55]],
  ['grassRange','Grama detalhada',4,40,8,[6,18,24,28]]
 ];
 function graphics(opt,soft=false){
  const quality=soft||opt.low?0:[0,1,2,3].includes(opt.quality)?opt.quality:1;
  const g={quality};
  for(const [id,,lo,hi,compat,levels] of ranges){
   const parent=id==='treeRange'?g.detailRange:id==='meshRange'?g.creatureRange:g.viewRange;
   g[id]=min(parent||hi,soft?compat:hi,max(lo,+opt[id]||levels[quality]));
  }
  return g;
 }
 const climates=['Costa dos Ventos','Coroa de Gelo','Terra dos Gigantes','Ilhas do Sol'];
 const labels=['Jardins de coral','Bosque de laminárias','Águas abertas','Fossa noturna','Gruta das lanternas','Pradarias de capim-marinho','Caldeira de basalto','Grutas do recife','Talude das correntes','Toca do recife','Poço da penumbra'];
 const species=[
  ['Palhaço-dourado',0,.37],['Anjo de seda',0,.47],['Cirurgião-celeste',0,.43],['Polvo de tinta',0,.73],
  ['Cavalo-folha',1,.52],['Agulha-limão',1,.55],['Lula de vidro',1,.85],
  ['Arraia-templo',2,2.8],['Atum de fita',2,.92],['Baleia-coroa',2,10.4],
  ['Abissal de isca',3,1.98],['Medusa-lua',3,1.36],['Dragão de sal',3,3.9],
  ['Enguia de ônix',4,1.74],['Polvo-fantasma',4,.91],['Peixe-candeia',4,.47],
  ['Peixe-boi',5,2.64],['Donzela-de-limão',5,.37],['Peixe-vitral',7,.49],
  ['Serpe de magma',6,3.31],['Raia-de-brasa',6,1.67],['Peixe-bandeira',8,.86]
 ];
 const items={
  trident:['Lança de maré','Clique para golpear. Segure 0,72 s e solte para estocar a 4,55 m e causar até 67 de dano.',{wood:2,stone:2,fiber:2}],
  speargun:['Arpão de mola','Clique para disparar. Segure 1,12 s e solte para atingir até 30 m e causar 115 de dano.',{steel:1,bronze:1,fiber:4,wood:2}],
  shellGuard:['Concha de choque','Botão direito • Onda defensiva de 6 m. Protege por quase 2 s e recarrega em 4 s.',{coral:2,pearl:1,kelp:2}],
  fins:['Nadadeira de junco','Pés • Nade 48% mais rápido. Equipe em I.',{fiber:4,wood:1}],
  jets:['Nadadeira de raia','Pés • Dobra a velocidade na água.',{fins:1,kelp:3,bronze:1}],
  lung:['Respirador I','Reserva para 60 s. Volte à superfície para repor o ar.',{glass:1,fiber:4,copper:1}],
  scuba:['Respirador II','Reserva de 115 s. Consome o respirador I na montagem.',{lung:1,steel:1,kelp:3}],
  rebreather:['Respirador III','Circuito fechado de 190 s.',{scuba:1,abyss:2,pearl:1}],
  headlamp:['Lanterna de mergulho','Cabeça • L liga ou desliga. Usa luz de cristal.',{glass:2,copper:2,fiber:2}],
  cell:['Bateria de cobre','Uma célula alimenta o submarino por quatro minutos. Troque com K.',{copper:2,clay:1,glass:1}],
  pod:['Submarino Náutilo','J embarca e desembarca. Com carga, mantém o ar e os faróis. Inclui uma bateria.',{steel:3,bronze:2,glass:3,cell:1}],
  cutter:['Veleiro Andorinha','N na superfície coloca o barco na água. W avança, S dá ré, A e D giram o leme. Espaço freia. N ancora e desembarca.',{wood:16,sail:2,bronze:2,fiber:4}],
  helm:['Elmo de ferro','Cabeça • Absorve 12% do dano. Ocupa o espaço da lanterna.',{steel:1,fiber:2}],
  mail:['Couraça de ferro','Peito • Absorve 23% do dano de ataques.',{steel:3,sail:1}],
  greaves:['Grevas de cobre','Pernas • Absorvem 10% do dano de ataques.',{bronze:2,fiber:3}],
  boots:['Botas reforçadas','Pés • Absorvem 6% do dano. Troque por nadadeiras para explorar.',{steel:1,fiber:2}],
  kelp:['Alga-lâmina','Recolha os brotos dourados nas florestas de algas com E.'],
  abyss:['Prisma abissal','Cristal luminoso das fossas e grutas profundas. Recolha com E.']
 };
 const slots={helm:'head',headlamp:'head',mail:'body',greaves:'legs',boots:'feet',fins:'feet',jets:'feet',lung:'tank',scuba:'tank',rebreather:'tank'};
 const slotNames={head:'Cabeça',body:'Peito',legs:'Pernas',feet:'Pés',tank:'Respiração'};
 const wear=[...Object.keys(slots),'cutter','pod','trident','speargun','shellGuard'],diving=Object.keys(items).slice(0,11),armor=['helm','mail','greaves','boots'];
 const charge=240;
 const drawTime={trident:.72,speargun:1.12},recovery={trident:.57,speargun:1.22,sonar:1.03};
 function cancel(p){p.priming='';p.seaDraw=0}
 const worn=(p,id)=>p.outfit?.[slots[id]]===id&&p.bag?.[id]>0;
 const capacity=p=>worn(p,'rebreather')?190:worn(p,'scuba')?115:worn(p,'lung')?60:26;
 const defense=p=>armor.reduce((a,k,i)=>a+(worn(p,k)?[12,23,10,6][i]:0),0);
 const powered=p=>!!(p.pilot&&p.battery>0);
 const lit=p=>powered(p)||(worn(p,'headlamp')&&!p.dark);
 function map(seed,W,shelters=[]){
  const {noise,hash,mix}=W,islands=new Map(),centers=new Map();
  const climate=(i,j)=>!i&&!j?0:i===1&&!j?1:!i&&j===1?2:i===-1&&!j?3:1+floor(hash(i,j,seed+8731)*3);
  function continent(i,j){
   const id=i+','+j;
   if(!centers.has(id)){
    if(centers.size>96)centers.clear();
    const k=climate(i,j);
    centers.set(id,{x:i*size,z:j*size,r:!i&&!j?217:198+54*hash(i,j,seed+5724),k,title:climates[k]});
   }
   return centers.get(id);
  }
  function shore(x,z){
   const i=round(x/size),j=round(z/size),q=continent(i,j);
   const a=abs(x-q.x),b=abs(z-q.z);
   if(max(a,b)<112)return 68;
   let d=q.r-(a**3.3+b**3.3)**(1/3.3)+48*(noise(x/81,z/81,seed+644)-.5)+16*(noise(x/27,z/27,seed+938)-.5);
   for(const [X,Z] of shelters)if(abs(x-X)<60&&abs(z-Z)<60)d=max(d,45-hypot(x-X,z-Z));
   return d;
  }
  function vault(i,j){
   const x=i*size+368+round(hash(i,j,seed+899)*32),z=j*408+157+round(hash(i,j,seed+491)*26);
   const hot=!!(j%2);
   return {x,z,y:hot?-66:-34,hot,id:'vault'+i+','+j,kind:hot?'volcano':'vault',title:hot?'Caldeira de Basalto':'Gruta das Lanternas'};
  }
  const nearby=(x,z)=>vault(round((x-384)/size),round((z-170)/408));
  function islet(i,j){
   const id=i+','+j;if(islands.has(id))return islands.get(id);
   const x=102*i+51+round((hash(i,j,seed+5127)-.5)*23),z=102*j+51+round((hash(i,j,seed+3984)-.5)*23);
   const r=14+hash(i,j,seed+5441)*14,c=nearby(x,z);
   const ok=hash(i,j,seed+3581)<.55&&shore(x,z)<-61&&hypot(x-c.x,z-c.z)>r+37;
   const k=hash(i,j,seed+730)>.72?1:hash(i,j,seed+732)>.7?2:3;
   const obj=ok?{x,z,r,k,id,kind:'islet',title:['','Ilha de Quartzo','Ilha dos Cedros','Ilha das Palmeiras'][k]}:null;
   if(islands.size>280)islands.clear();islands.set(id,obj);return obj;
  }
  const local=(x,z)=>islet(floor(x/102),floor(z/102));
  // Os bancos dependem da costa. O mesmo perfil orienta a fauna, o relevo e os destinos.
  const banks=new Map();
  function bank(i,j){
   const id=i+','+j;
   if(banks.has(id))return banks.get(id);
   const land=continent(i,j);
   function site(kind,title,offset,extra,depth,radius,code){
    let best,score=-Infinity;
    for(let n=0;n<14;n++){
     const x=round(land.x+land.r+extra+22*(hash(i+n,j,seed+code)-.5));
     const z=round(land.z+offset+32*(hash(i,j+n,seed+code+1)-.5));
     const island=local(x,z),d=shore(x,z);
     const space=island?hypot(island.x-x,island.z-z)-island.r:80;
     const rank=min(0,space-radius-5,d*(-1)-radius*.65,land.x+341-x);
     if(rank>score){score=rank;best={x,z,y:-depth,radius,title,id:kind+id,kind}}
     if(score===0)break;
    }
    return best;
   }
   const garden=site('reef','Recife das Rosas',-38,34,5.2,30,9384);
   const grotto=site('grotto','Arcos de Madrepérola',28,42,9.8,26,8277);
   const forest=site('forest','Bosque das Marés',-107,86,18,36,5450);
   const meadow=site('meadow','Enseada dos Sirênios',105,54,5.6,24,6172);
   const result={garden,grotto,forest,meadow,all:[garden,grotto,forest,meadow]};
   if(banks.size>64)banks.clear();banks.set(id,result);return result;
  }
  function sites(x,z){return bank(round(x/size),round(z/size))}
  function feature(x,z){
   const a=x-round(x/size)*size,b=z-round(z/size)*size;
   if(a<166||a>397||abs(b)>168)return null;
   let d=1,best=null;
   for(const q of sites(x,z).all){
    const t=((x-q.x)**2+(z-q.z)**2)/(q.radius*q.radius);
    if(t<d){d=t;best=q}
   }
   return best;
  }
  function bedAt(x,z,base){
   const d=shore(x,z);
   if(d>30)return base;
   const n=noise(x/15,z/15,seed+774),w=noise(x/51,z/51,seed+657);
   const sand=d*(d>0?.135:.238)+min(1,abs(d)/9)*(n-.5)*1.4;
   if(d>=0)return mix(sand,base,ease((d-9)/21));
   const offshore=-d,distal=noise(x/93,z/93,seed+822),ridge=noise(x/7,z/7,seed+333);
   const width=37+distal*66;
   const bankEnd=ease((offshore-width+7)/27),drop=ease((offshore-width-17)/54);
   const arch=nearby(x,z);
   const edge=abs(x-(round((x-408)/size)*size+408));
   const channel=ease((60-edge)/38);
   const ripple=sin(.42*x+.21*z+5*n)*.29+sin(.25*x-.49*z)*.18;
   const terraces=1.53*sin(8.8*w+2.1*n)+1.24*(ridge-.5)+ripple;
   const shelf=-3.2-3.95*cap(offshore/width)+terraces+2.24*(n-.5);
   const slope=-14-7*w+2.8*terraces;
   const trough=-36-19*w-12*n+2.35*terraces-6*channel;
   let y=mix(sand,min(-1.38,shelf),ease((offshore-9)/13));
   y=mix(mix(y,slope,bankEnd),trough,max(drop,channel));
   const q=feature(x,z);
   if(q){
    const v=hypot(q.x-x,q.z-z);
    const u=q.kind==='grotto'?ease((q.radius-v)/11):ease((q.radius-v)/(q.radius*.47));
    const relief=q.kind==='grotto'?0:q.kind==='forest'?1.75*terraces:.92*terraces;
    y=mix(y,q.y+relief,u*ease(offshore/12));
   }
   const island=local(x,z);
   if(island){
    const r=hypot(x-island.x,z-island.z),k=island.r-r+4.2*(n-.5);
    const h=k*(k<4?.287:.42)+ease((k-3)/9)*(island.k===1?8:4)*w;
    const border=min(51-abs(x-102*floor(x/102)-51),51-abs(z-102*floor(z/102)-51));
    y=mix(y,h,ease(border/9)*ease((k+19)/14));
   }
   const v=hypot(x-arch.x,z-arch.z);
   if(v<47)y=mix(y,arch.y+(arch.hot?1.85*terraces:0)*ease((v-15)/12),ease((47-v)/32));
   return y;
  }
  // Uma boca vertical com uma aba de rocha contínua. A malha e a colisão
  // usam os mesmos raios, inclusive na divisa entre duas regiões.
  const pockets=new Map(),stride=44;
  function pocket(i,j){
   const key=i+','+j;
   if(pockets.has(key))return pockets.get(key);
   let q=null;
   for(let n=0;n<3&&!q;n++){
    const x=i*stride+2*round(8*(hash(i+n,j,seed+159)-.5));
    const z=j*stride+2*round(8*(hash(i,j+n,seed+168)-.5));
    const c=nearby(x,z);
    const ax=x-round(x/size)*size,az=z-round(z/size)*size;
    if(shore(x,z)>-14||hypot(x-c.x,z-c.z)<47||hypot(ax-153,az-122)<106)continue;
    const {grotto,garden,forest,meadow}=sites(x,z);
    if(hypot(x-grotto.x,z-grotto.z)<31||[garden,forest,meadow].some(p=>hypot(x-p.x,z-p.z)<40))continue;
    const y=bedAt(x,z,1),deep=y< -24;
    if(y> -3.35||deep&&hash(i,j,seed+795)<.34)continue;
    let clear=true;
    for(let k=0;k<8;k++){
     const u=k*PI/4,h=bedAt(x+10*cos(u),z+10*sin(u),1);
     if(h> -1.5||abs(h-y)>(deep?8:4.5)){clear=false;break}
    }
    if(!clear)continue;
    const inner=2.29+.47*hash(i,j,seed+718),outer=8.48+.76*hash(i,j,seed+719);
    q={x,z,y,deep,inner,outer,drop:deep?7.6:5.9,pocket:true,id:'ring'+key,
     kind:deep?'rift':'shelter',title:deep?'Poço da Penumbra':'Toca do Recife'};
   }
   if(pockets.size>480)pockets.delete(pockets.keys().next().value);
   pockets.set(key,q);return q;
  }
  function hideout(x,z){
   const i=round(x/stride),j=round(z/stride);
   if(abs(x-i*stride)>21||abs(z-j*stride)>21)return null;
   const q=pocket(i,j);
   return q&&hypot(q.x-x,q.z-z)<q.outer+4?q:null;
  }
  function refuges(x,z,r){
   const out=[],n=Math.ceil((r+9)/stride);
   for(let i=round(x/stride)-n;i<=round(x/stride)+n;i++)for(let j=round(z/stride)-n;j<=round(z/stride)+n;j++){
    const q=pocket(i,j);if(q&&hypot(x-q.x,z-q.z)<=r)out.push(q);
   }
   return out;
  }
  function floorAt(x,z,base){
   const ground=bedAt(x,z,base);
   if(ground>=0)return ground;
   const q=hideout(x,z);if(!q)return ground;
   const d=hypot(q.x-x,q.z-z);
   const bowl=q.y-q.drop+.31*sin(d*1.7)+.23*cos(x*1.34+z);
   const slope=mix(bowl,q.y-.04,ease((d-q.outer+3.32)/3.42));
   return mix(slope,ground,ease((d-q.outer)/3.7));
  }
  // O leito e a coluna de água podem ter moradores diferentes.
  function habitat(x,z,h){
   const q=feature(x,z);
   if(q?.kind==='garden'||q?.kind==='reef')return 0;
   if(q?.kind==='meadow')return 5;
   if(q?.kind==='forest'&&h< -7)return 1;
   const c=nearby(x,z);
   if(c.hot&&hypot(c.x-x,c.z-z)<36&&h< -33)return 6;
   if(h< -32)return 3;
   if(h< -21)return 8;
   const n=noise(x/38,z/38,seed+803);
   if(h< -8.5)return n>.39?1:8;
   return n<.38?5:0;
  }
  function chamber(x,z){
   const q=hideout(x,z);if(q)return q;
   const c=nearby(x,z);
   if(abs(x-c.x)<16&&abs(z-c.z)<16)return c;
   return sites(x,z).grotto;
  }
  function zone(x,y,z,h){
   if(cave(x,y,z)){
    const q=chamber(x,z);
    return q.pocket?(q.deep?10:9):q.hot?6:q.kind==='grotto'?7:4;
   }
   if(h< -24&&y>max(-21,h+14))return 2;
   return habitat(x,z,h);
  }
  // Uma rota por canal oceânico. Ilhas têm prioridade, inclusive em saves antigos.
  const routes=new Map();
  function crossing(i,j){
   const id=i+','+j;
   if(routes.has(id))return routes.get(id);
   let route=null;
   for(let n=0;n<12&&!route;n++){
    const x=i*size+(n===11?408:399+round(hash(i+n,j,seed+441)*18));
    const z=j*408-111+round(hash(i,j+n,seed+442)*147);
    let clear=true;
    for(let u=-9;u<=9&&clear;u+=3)for(let v=-42;v<=42;v+=7){
     if(floorAt(x+u,z+v,1)>-27){clear=false;break}
    }
    if(clear)route={kind:'crossing',id:'whale'+id,x,z,y:-12,title:'Canal das Baleias',phase:hash(i,j,seed+144)*PI*2};
   }
   if(routes.size>36)routes.clear();routes.set(id,route);return route;
  }
  function passage(x,z){return crossing(round((x-405)/size),round((z+38)/408))}
  function migration(x,z){
   const current=passage(x,z);
   if(current)return current;
   const options=[passage(x,z-408),passage(x,z+408),passage(x-size,z),passage(x+size,z)];
   const dist=q=>hypot(q.x-x,q.z-z);
   return options.filter(Boolean).sort((a,b)=>dist(a)-dist(b))[0];
  }
  function route(x,z){
   const i=round(x/size),j=round(z/size),dest=[];
   for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    const q=continent(a,b);
    if(a===i&&b===j&&shore(x,z)>0)continue;
    dest.push({...q,kind:'main'+a+','+b});
   }
   const dist=q=>hypot(x-q.x,z-q.z),order=(a,b)=>dist(a)-dist(b);
   const small=[],chosen=[];
   for(let a=floor(x/102)-5;a<=floor(x/102)+5;a++)for(let b=floor(z/102)-5;b<=floor(z/102)+5;b++){
    const island=islet(a,b);if(island)small.push(island);
   }
   for(const q of dest.sort(order))if(!chosen.some(v=>v.k===q.k)&&chosen.length<3)chosen.push(q);
   for(const q of dest)if(!chosen.includes(q)&&chosen.length<3)chosen.push(q);
   const near=nearby(x,z),sector=round((x-384)/size),level=round((z-170)/408);
   const other=[vault(sector,level+1),vault(sector,level-1)].sort(order)[0];
   const q=sites(x,z);
   const rests=refuges(x,z,535).sort(order);
   return [near,other,...q.all,migration(x,z),rests.find(a=>!a.deep),rests.find(a=>a.deep),small.sort(order)[0],...chosen].filter(Boolean);
  }
  function coast(x,z){
   const island=shore(x,z)<0?local(x,z):null;
   return island&&hypot(x-island.x,z-island.z)<island.r+8?island:continent(round(x/size),round(z/size));
  }
  function roof(x,z,r=0){
   const c=chamber(x,z),a=abs(c.x-x),b=abs(c.z-z);
   if(c.pocket){
    const d=hypot(a,b);
    if(d+r<c.inner||d-r>c.outer)return null;
    return {top:c.y+.36,bottom:c.y-1.35,c};
   }
   if(a>7.4+r||b>10+r||shore(c.x,c.z)>0)return null;
   const h=6.7+.56*cos((z-c.z)*.87);
   return {top:c.y+10.6-.073*a*a,bottom:c.y+(a+r>5.7?-.8:h-.102*(a+r)**2),c};
  }
  function blocked(x,y,z,r=0){const b=roof(x,z,r);return !!b&&y+r>b.bottom&&y-r<b.top}
  function cave(x,y,z){const b=roof(x,z);return !!b&&y<=b.bottom+.1}
  return {shore,continent,climate,coast,floorAt,refuges,hideout,nearby,route,local,roof,blocked,cave,sites,feature,habitat,zone,chamber,passage};
 }
 function ready(p){
  cancel(p);p.seaPower=0;p.seaCD=0;p.guardPose=0;
  const o=p.outfit||{};p.outfit={};
  for(const k of Object.keys(slots))if(o[slots[k]]===k&&p.bag[k])p.outfit[slots[k]]=k;
  p.air=Number.isFinite(p.air)?max(0,min(capacity(p),p.air)):capacity(p);
  p.battery=p.bag.pod?max(0,min(charge,+p.battery||0)):0;
  p.pilot=!!(p.bag.pod&&p.pilot);
  if(!p.bag.pod||!p.moored||![p.moored.x,p.moored.y,p.moored.z].every(Number.isFinite))p.moored=null;
  const b=p.boat;
  if(!p.bag.cutter||!b||![b.x,b.z,b.yaw,b.speed,b.rudder].every(Number.isFinite)||p.pilot)p.boat=null;
  else{b.speed=b.rudder=0;if(b.on){p.swim=p.dive=false;p.y=.64}}
  p.logs=Array.isArray(p.logs)?[...new Set(p.logs.filter(k=>Number.isInteger(k)&&species[k]))]:[];
 }
 function equip(p,k,auto=false){
  if(!Object.hasOwn(slots,k)||!p.bag[k])return;
  const slot=slots[k],old=p.outfit[slot];
  if(auto&&old&&p.bag[old])return;
  if(k===old&&!auto)delete p.outfit[slot];else p.outfit[slot]=k;
  if(k==='headlamp')p.dark=false;
  p.air=p.dive?min(p.air,capacity(p)):capacity(p);
 }
 const hostile=[10,12,13,19,20];
 const eye=p=>p.y+1.55;
 const dist=(p,v)=>hypot(v.x-p.x,v.y-eye(p),v.z-p.z);
 function field(W,w,s){
  const cache=new Map(),hash=(x,z,n)=>W.hash(x,z,w.seed+n);
  const pools=[[0,1,2,0,2,3],[4,5,6],[7,8,8,8],[10,11,11,12],[],[17,17,3],[20],[],[21,7,21]];
  const school=[4,3,5,1,2,4,2,1,3,1,1,2,1,1,1,5,1,4,4,1,1,3];
  // Os peixes usam bancos de 12 m. Recursos conservam os identificadores dos saves.
  const groups=new Map();
  function group(i,j){
   const id=i+','+j;
   if(groups.has(id))return groups.get(id);
   if(groups.size>1800)groups.delete(groups.keys().next().value);
   let g=null;
   const x=i*12+2+8*hash(i,j,748),z=j*12+2+8*hash(i,j,749),n=hash(i,j,750);
   if(n<.86){
    const h=w.height(x,z);
    if(h< -1.3&&w.wet(x,z)&&!w.ocean.roof(x,z,4)){
     let k=w.ocean.habitat(x,z,h);
     if(h< -32&&hash(i,j,774)<.36)k=2;
     const a=pools[k],kind=a[floor(hash(i,j,752)*a.length)];
     if(n<[.84,.65,.46,.40,0,.51,.28,0,.55][k]&&kind!=null){
      const y=k===2?-6-12*hash(i,j,775):h+min(-h*.67,kind===3?.69:1.2+hash(i,j,753)*(k===3?8:k===1?11:4));
      g={x,z,y,kind,phase:n*19};
     }
    }
   }
   groups.set(id,g);return g;
  }
  function supplies(i,j){
   const id=i+','+j;
   if(cache.has(id))return cache.get(id);
   if(cache.size>384)cache.delete(cache.keys().next().value);
   const loot=[];cache.set(id,loot);
   for(let l=0;l<3;l++){
    const x=i*8+hash(i,j,764+l)*8,z=j*8+hash(i,j,769+l)*8,h=w.height(x,z);
    if(h>-.9||!w.wet(x,z)||w.ocean.roof(x,z))continue;
    const a=hash(i,j,780+l),zone=w.ocean.habitat(x,z,h);
    const kind=zone===0?(a<.19?'coral':a<.25?'pearl':null):
     zone===1||zone===5?(a<.24?'kelp':a<.29?'copper':null):a<.13?'copper':a<.19?'pearl':a<.29&&h< -27?'abyss':null;
    if(kind)loot.push({kind,x,z,y:h+.36,id:'tide'+id+':'+l});
   }
   return loot;
  }
  let distant=new WeakMap();
  let resident=new WeakMap();
  const state=new Map();
  function injure(f,damage,stun=1.16){
   const status={hp:f.hp-damage,hit:(s.tide??s.time),day:s.day,stun};
   state.set(f.id,status);resident=new WeakMap();distant=new WeakMap();
   if(state.size>192)state.delete(state.keys().next().value);
   return status.hp;
  }
  function sample(p,force=false,reach=31,visual=false){
   const list={fish:[],loot:[]};
   if(!visual&&!p.swim&&!p.pilot&&!p.dive)return list;
   const frames=visual?distant:resident,prev=frames.get(p),t=(s.tide??s.time);
   if(!force&&prev&&prev.reach===reach&&abs(prev.t-t)<(visual?.046:.057)&&hypot(p.x-prev.x,p.z-prev.z,p.y-prev.y)<.55)return prev.list;
   const X=floor(p.x/8),Z=floor(p.z/8),depth=eye(p);
   const add=q=>{if((s.taken?.[q.id]||0)<=s.day&&dist(p,q)<28)list.loot.push(q)};
   function shoal(g){
    const {x,z,y,kind,phase}=g,inside=!!g.inside;
    const whale=kind===9,manatee=kind===16,scale=species[kind][2],slow=[11,3,4,14,16].includes(kind);
    const limit=max(min(reach,31),reach*(scale<.7?.56:scale<1.42?.78:1));
    if(hypot(x-p.x,z-p.z,y-depth)>limit+(whale?40:manatee?10:6))return;
    const radius=inside?1.56:manatee?7.2:scale>1.9?4.1:slow?.81:2.2;
    const turn=t*(whale?PI/30:manatee?PI/15:slow?.26:.49)+phase;
    for(let a=0;a<school[kind];a++){
     const v=turn+.16*a,r=radius*(.82+.061*a);
     const X=x+(whale?6.5*sin(2*v):r*sin(v)+.44*sin(a*1.7));
     const Z=z+(whale?36*cos(v):r*.78*cos(v)+.47*cos(a*3.4));
     const bed=w.height(X,Z);
     if(bed> -max(.94,scale*.6)||!w.wet(X,Z))continue;
     const Y=whale?-12+5*sin(2*v+.82):max(bed+.22+scale*.28,min(-.55,y+.31*sin(t*.94+a+phase)+.29*cos(a*4)));
     if(w.ocean.blocked(X,Y,Z,scale*.28)||inside!==w.ocean.cave(X,Y,Z))continue;
     const d=hypot(p.x-X,p.z-Z,depth-Y);
     if(d>limit)continue;
     const id='fish'+round(x*10)+','+round(z*10)+':'+kind+':'+a;
     if(s.taken?.[id]>s.day)continue;
     const hit=state.get(id),age=hit?.day===s.day?t-hit.hit:Infinity;
     const hp=age<35?hit.hp:kind===19?310:kind===20?98:kind===9?520:kind===16?150:kind===12?188:kind===10?115:kind===13?83:round(17+scale*11);
     const flee=age<(hit?.stun||0),attack=hostile.includes(kind)&&!flee;
     let xx=X,zz=Z,yy=Y,yaw=whale?Math.atan2(13*cos(2*v),36*sin(v)):Math.atan2(cos(v),.78*sin(v));
     if(d<(kind===20?5:10)&&(flee||attack&&d>1.05)&&inside===w.ocean.cave(p.x,depth,p.z)){
      const lunge=flee?-2.5*sin(PI*age/hit.stun):min(d-.72,kind===19?6.3:3.6)*ease(((kind===20?5:10)-d)/4)*(.55+.45*sin(2.9*t+phase));
      const f=lunge/max(.1,d),x2=X+(p.x-X)*f,y2=Y+(depth-Y)*f,z2=Z+(p.z-Z)*f;
      if(y2>=w.height(x2,z2)+.49&&y2<=-.42&&!w.ocean.blocked(x2,y2,z2,.35)&&inside===w.ocean.cave(x2,y2,z2)){xx=x2;yy=y2;zz=z2;yaw=Math.atan2(p.x-X,Z-p.z)+(flee?PI:0)}
     }
     list.fish.push({id,x:xx,y:yy,z:zz,kind,yaw,limit,phase:phase+a*1.3,scale,d:hypot(xx-p.x,zz-p.z,yy-depth),hp,flee,flash:age<.106,shock:sin(PI*min(1,max(0,age/.36)))});
    }
   }
   for(let i=X-4;i<=X+4;i++)for(let j=Z-4;j<=Z+4;j++){
    if(hypot(i*8+4-p.x,j*8+4-p.z)<34)for(const a of supplies(i,j))add(a);
   }
   const R=Math.ceil((reach+6)/12),cx=floor(p.x/12),cz=floor(p.z/12);
   for(let i=cx-R;i<=cx+R;i++)for(let j=cz-R;j<=cz+R;j++){
    if((i*12+6-p.x)**2+(j*12+6-p.z)**2>(reach+13)**2)continue;
    const g=group(i,j);if(g)shoal(g);
   }
   const shelf=w.ocean.sites(p.x,p.z);
   for(const q of [w.ocean.nearby(p.x,p.z),shelf.grotto]){
    if(W.distance(q,p)>reach+12||!w.ocean.roof(q.x,q.z))continue;
    const shallow=q.kind==='grotto',kinds=q.hot?[20,19,20]:shallow?[18,3,18]:[13,14,15];
    for(let i=0;i<3;i++){
     add({kind:shallow?i===1?'pearl':'coral':'abyss',x:q.x+2*sin(i*2),z:q.z+(i-1)*5,y:q.y+.59,id:q.id+':'+i});
     const offset=q.hot||shallow?1.94*(i-1):0;
     shoal({kind:kinds[i],x:q.x+offset,z:q.z+4*(i-1),y:q.y+2.6+.98*sin(i*3)+offset*.36,phase:4*i,inside:true});
    }
   }
   for(const q of w.ocean.refuges(p.x,p.z,36)){
    const x=q.x+4.32,z=q.z;
    add({x,z,y:w.height(x,z)+.53,id:q.id,kind:q.deep?'abyss':'pearl'});
   }
   const m=shelf.meadow;
   if(W.distance(m,p)<reach+9)shoal({x:m.x,y:-3.5,z:m.z,kind:16,phase:hash(m.x,m.z,551)*6.28});
   if(abs(p.x-408-round((p.x-408)/size)*size)<reach+30){
    // Inclua também os canais adjacentes para que a baleia não suma na divisa.
    for(const offset of [-408,0,408]){
     const j=round((p.z+38+offset)/408);
     if(abs(p.z-(j*408-38))>reach+114)continue;
     const q=w.ocean.passage(p.x,p.z+offset);if(q)shoal({...q,kind:9});
    }
   }
   frames.set(p,{list,t,reach,x:p.x,y:p.y,z:p.z});return list;
  }
  const visible=(p,reach)=>sample(p,false,reach,true);
  function recent(p){
   const out=[];
   if(p.swim&&state.size)for(const f of sample(p).fish){
    const h=state.get(f.id);if(h?.day===s.day&&(s.tide??s.time)-h.hit<35)out.push([f.id,h.hp,h.hit,h.stun]);
   }
   return out;
  }
  function receive(rows){
   if(!Array.isArray(rows))return;
   state.clear();resident=new WeakMap();distant=new WeakMap();
   for(const row of rows.slice(0,80))if(Array.isArray(row)){
    const [id,hp,hit,stun]=row;
    if(typeof id==='string'&&id.startsWith('fish')&&[hp,hit,stun].every(Number.isFinite))state.set(id,{hp,hit,stun,day:s.day});
   }
  }
  return {sample,visible,injure,recent,receive};
 }
 function create(W,w,s,say,hurt,away,mobs,magic,players){
  s.taken??={};
  const life=field(W,w,s);
  const close=p=>p.moored&&dist(p,p.moored)<3.7;
  function space(x,y,z,r){return w.wet(x,z)&&y>=w.height(x,z)+r&&!w.ocean.blocked(x,y,z,r)}
  function clear(p,v){
   const n=dist(p,v);
   for(let i=.35;i<n-.25;i+=.42){
    const x=p.x+(v.x-p.x)*i/n,z=p.z+(v.z-p.z)*i/n,y=eye(p)+(v.y-eye(p))*i/n;
    if(!space(x,y,z,.035))return false;
   }
   return true;
  }
  function focus(p){
   const {fish,loot}=life.sample(p),a=cos(p.pitch),dx=a*sin(p.yaw),dz=-a*cos(p.yaw),dy=sin(p.pitch);
   let best=null,score=1e4;
   function aim(v,op,reach,r){
    const x=v.x-p.x,y=v.y-eye(p),z=v.z-p.z,d=dist(p,v);
    if(d>reach)return;
    const facing=dx*x+dy*y+dz*z,err=Math.sqrt(max(0,d*d-facing*facing));
    if((facing<0||err>r+d*.093)&&!(op==='harvest'&&d<1.55))return;
    const rank=err+d*.094+(op==='scan'?1.2:0);
    if(rank>=score||!clear(p,v))return;
    best={op,v};score=rank;
   }
   for(const q of loot)aim(q,'harvest',p.pilot?4.4:3.3,.78);
   for(const v of fish)aim(v,'scan',12,.55+v.scale*.25);
   return best;
  }
  function control(p,op,k){
   if(op==='wear'){
    if(!Object.hasOwn(slots,k)||!p.bag[k])return;
    equip(p,k);
    return say(p,W.names[k]+(worn(p,k)?' • equipado':' • retirado'),'hinges');
   }
   if(op==='lamp'){
    if(!worn(p,'headlamp'))return say(p,'Equipe a lanterna na cabeça em I • Vestir.');
    p.dark=!p.dark;return say(p,p.dark?'Lanterna desligada.':'Lanterna ligada.','hinges');
   }
   if(op==='battery'){
    if(!p.bag.pod||!p.bag.cell)return say(p,'Fabrique o submarino e uma bateria extra em C • Mergulho.');
    if(p.moored&&!close(p))return say(p,'Aproxime-se do Náutilo para trocar a bateria.');
    if(p.battery>charge-1)return say(p,'A bateria está cheia.');
    p.bag.cell--;p.battery=charge;return say(p,'Bateria nova • 4 min de autonomia','power');
   }
   if(op==='pod'){
    cancel(p);
    if(!p.bag.pod)return say(p,'Fabrique o Náutilo em C • Mergulho.');
    if(p.pilot){
     p.moored={x:p.x,y:eye(p),z:p.z,yaw:p.yaw};p.pilot=false;
     for(const a of [PI/2,-PI/2,PI,0]){
      const x=p.x+sin(p.yaw+a)*1.86,z=p.z-cos(p.yaw+a)*1.86;
      if(space(x,eye(p),z,.62)){p.x=x;p.z=z;break}
     }
     return say(p,'Desembarque • J volta ao submarino.','hatch');
    }
    if(p.moored&&!close(p))return say(p,'Submarino a '+round(dist(p,p.moored))+' m. Recolha em I • Vestir.');
    if(!p.battery)return say(p,'Sem energia. K instala uma bateria de cobre.');
    const {x,z}=p.moored||p,y=p.moored?.y??min(-1.23,eye(p));
    if(!p.moored&&!p.swim||!space(x,y,z,1.12))return say(p,'Entre na água e procure pelo menos 3 m de profundidade.');
    Object.assign(p,{x,z,y:y-1.55,moored:null,pilot:true,swim:true,dive:true,vy:0,hook:null,charge:0,pull:0});
    return say(p,'Náutilo • Propulsão ligada','power');
   }
   if(op==='recall'){
    if(p.moored&&!p.pilot){p.moored=null;say(p,'Náutilo recolhido. Carga preservada.','hatch')}
    return;
   }
   if(op!=='observe'||!p.swim)return;
   const pick=focus(p);
   if(!pick){
    if(close(p))return control(p,'pod');
    return say(p,'Aponte para um animal ou um recurso do fundo.');
   }
   const {v}=pick;
   if(pick.op==='scan'){
    if(p.logs.includes(v.kind))return say(p,species[v.kind][0]+' • Já está no diário.','ping');
    p.logs.push(v.kind);p.xp+=18;
    const reward=p.logs.length===8?'pearl':p.logs.length===16?'abyss':p.logs.length===species.length?'diamond':null;
    if(reward)W.give(p,reward,3);
    say(p,species[v.kind][0]+' • +18 XP'+(reward?' • +3 '+W.names[reward]:''),'ping');
   }else if(!p.raid){
    if(s.taken[v.id]>s.day)return;
    s.taken[v.id]=s.day+2;W.give(p,v.kind,1);p.xp+=5;life.sample(p,true);
    say(p,'+1 '+W.names[v.kind]+' • +5 XP','harvest');
   }
  }
  // O ponto de referência é o posto do timoneiro. A proa fica a 4,5 m.
  function channel(x,z,yaw){
   const dx=sin(yaw),dz=-cos(yaw);
   for(const [d,l] of [[0,0],[-1.45,.82],[-1.45,-.82],[.45,1.12],[.45,-1.12],[2.6,1],[2.6,-1],[4.47,0]]){
    const X=x+dx*d-dz*l,Z=z+dz*d+dx*l;
    if(w.height(X,Z)>-.68||!w.wet(X,Z)||s.base['g'+W.key(round(X/3),round(Z/3))])return false;
   }
   return true;
  }
  function helm(p,pack){
   if(!p.bag.cutter)return say(p,'Fabrique o veleiro em C • Viagem.');
   if(p.dive||p.pilot||p.gripped||p.toss||p.gliding)return say(p,'Volte à superfície para usar o veleiro.');
   let b=p.boat;
   if(b?.on){
    b.on=false;b.speed=b.rudder=0;
    const x=b.x+cos(b.yaw)*1.76,z=b.z+sin(b.yaw)*1.76;
    const wet=w.wet(x,z)&&w.height(x,z)<-.52;
    if(w.height(x,z)>.4||s.base['g'+W.key(round(x/3),round(z/3))]){
     b.on=true;return say(p,'Deixe o lado direito livre para desembarcar.');
    }
    Object.assign(p,{x,z,y:wet?-.94:w.height(x,z),swim:wet,vy:0,jumpHeld:false});
    return say(p,'Veleiro ancorado. N para reassumir o leme.','hatch');
   }
   if(pack){p.boat=null;return say(p,'Veleiro recolhido.','hinges')}
   if(b&&hypot(p.x-b.x,p.z-b.z)>5)return say(p,'Aproxime-se do veleiro ou recolha em I • Equipamento.');
   if(!b){
    if(!p.swim&&(!w.wet(p.x,p.z)||p.y>0))return say(p,'Entre no mar e olhe para águas abertas.');
    for(let d=0;d<=4;d+=.5){
     const x=p.x+d*sin(p.yaw),z=p.z-d*cos(p.yaw);
     if(!w.wet(x,z))break;
     if(channel(x,z,p.yaw)){b={x,z,yaw:p.yaw};break}
    }
   }
   if(!b||!channel(b.x,b.z,b.yaw))return say(p,'Água rasa ou caminho bloqueado. Nade mais para o largo.');
   cancel(p);p.boat={...b,on:true,speed:0,rudder:0};
   Object.assign(p,{x:b.x,z:b.z,y:.64,yaw:b.yaw,pitch:-.21,swim:false,dive:false,hook:null,vy:0,pull:0,charge:0,moving:false});
   say(p,'Andorinha  •  W acelera, A e D giram o leme.','hinges');
  }
  function sail(p,i,dt){
   const b=p.boat,turn=W.clamp(+i.a||0,-1,1),push=W.clamp(+i.f||0,-1,1);
   b.rudder+=(turn-b.rudder)*(1-Math.exp(-6*dt));
   const speed=push>0?12.6*push:3.65*push;
   b.speed+=(i.jump?-b.speed:speed-b.speed)*(1-Math.exp(-(i.jump?6.2:push?1.07:.53)*dt));
   if(abs(b.speed)<.04&&!push)b.speed=0;
   const yaw=b.yaw+b.rudder*dt*(.57+min(.38,abs(b.speed)*.063))*(b.speed<-.18?-1:1);
   if(abs(b.rudder)>.001&&channel(b.x,b.z,yaw))b.yaw=yaw;
   const x=b.x+sin(b.yaw)*dt*b.speed,z=b.z-cos(b.yaw)*dt*b.speed;
   b.blocked=false;
   if(b.speed&&!channel(x,z,b.yaw)){b.speed=0;b.blocked=true}
   else{b.x=x;b.z=z}
   p.x=b.x;p.z=b.z;p.y=.64;p.vy=0;p.yaw=b.yaw;p.moving=false;p.energy=min(100,p.energy+dt*6);
  }
  function move(p,i,dt){
   if(!p.swim&&!p.pilot&&p.y>-.41)return false;
   const bed=w.height(p.x,p.z);
   if(!p.pilot&&(!w.wet(p.x,p.z)||bed>-.52||p.y>-.36)){
    p.dive=false;p.swim=false;return false;
   }
   const motor=powered(p),delta=+!!i.jump- +!!i.down;
   let forward=W.clamp(+i.f||0,-1,1),side=W.clamp(+i.a||0,-1,1),Y=eye(p);
   const submerged=Y<-.04||p.pilot||i.down;
   let rise=delta||(submerged?sin(p.pitch)*forward:0);
   if(!delta&&submerged)forward*=cos(p.pitch);
   if(!motor&&p.pilot)forward=side=rise=0;
   const speed=(motor?10.6:worn(p,'jets')?5.9:worn(p,'fins')?4.32:2.92)*(p.slow>0?.49:1);
   const scale=speed*dt/max(1,hypot(side,forward,rise)),r=p.pilot?1.12:.55;
   p.slow=max(0,(p.slow||0)-dt);
   const x=p.x+(forward*sin(p.yaw)+side*cos(p.yaw))*scale,z=p.z+(-forward*cos(p.yaw)+side*sin(p.yaw))*scale;
   const hi=p.pilot?-1.22:.61;
   const level=max(bed+r,min(hi,Y+scale*rise));
   if(!p.pilot&&!i.down&&level>=-.04)Y=min(.61,level+dt*2.2);
   else if(!w.ocean.blocked(p.x,level,p.z,r))Y=level;
   function tryMove(X,Z){
    const h=w.height(X,Z),b=s.base['g'+W.key(round(X/3),round(Z/3))];
    if(b&&Y+1.15>b.y&&Y-.64<b.y+.1)return false;
    if(Y>0&&!p.pilot&&h>-.52&&h<.32){p.x=X;p.z=Z;p.y=h;p.vy=0;p.swim=false;p.dive=false;return true}
    if(!space(X,Y,Z,r))return false;
    p.x=X;p.z=Z;return true;
   }
   p.swim=true;
   if(!tryMove(x,z)&&!tryMove(x,p.z))tryMove(p.x,z);
   if(!p.swim)return true;
   const d=hypot(forward,side,rise);
   p.y=Y-1.55;p.dive=Y<-.04;p.hook=null;p.vy=0;p.grace=0;p.buffer=0;
   p.jumpHeld=!!i.jump;p.gliding=false;p.walk+=dt*(d?6:1);p.moving=d>.05;p.energy=min(100,p.energy+dt*5);
   return true;
  }
  const shots=[],effects=[],speed=recovery;
  const tide=(p,k,d)=>effects.push({x:p.x,y:eye(p),z:p.z,k,r:d,t:.57});
  const available=p=>['trident','speargun'].filter(k=>p.bag[k]);
  function weapon(p){return p.pilot?'sonar':p.bag[p.marineTool]&&available(p).includes(p.marineTool)?p.marineTool:available(p)[0]}
  function foes(p){
   const rivals=players().filter(v=>v!==p&&v.swim&&(s.friendly||p.raid||v.raid));
   const target=rivals.map(rival=>({x:rival.x,y:eye(rival)-.22,z:rival.z,scale:1.24,rival}));
   return [...target,...life.sample(p).fish,...mobs.filter(m=>m.type===11||m.type===15).map(m=>({x:m.x,y:m.y+.41,z:m.z,scale:1.5,m}))];
  }
  function strike(p,f,damage){
   if(f.rival){hurt(f.rival,damage);return}
   if(f.m){if(f.m.hp>0){f.m.stun=.65;magic.hit(p,f.m,damage)}return}
   if((s.taken[f.id]||0)>s.day)return;
   const hit=life.injure(f,damage);
   const dead=hit<=0,lifeTime=dead?1.61:.69;
   effects.push({x:f.x,y:f.y,z:f.z,k:'wound',r:min(1.38,.51+.32*f.scale),t:lifeTime,life:lifeTime,
    dead,body:dead?{x:f.x,y:f.y,z:f.z,kind:f.kind,yaw:f.yaw,scale:f.scale,phase:f.phase}:null,clock:(s.tide??s.time)});
   if(hit>0){say(p,species[f.kind][0]+' • '+hit+' PV','wetHit');return}
   s.taken[f.id]=s.day+2;
   if(!p.raid){
    W.give(p,'meat',1);p.xp+=hostile.includes(f.kind)?19:5;
    if(hostile.includes(f.kind))W.give(p,'abyss',1);
   }
   say(p,species[f.kind][0]+(p.raid?'':hostile.includes(f.kind)?' • +1 carne e +1 prisma':' • +1 carne'),'wetHit');
  }
  function combat(p,op){
   if(!p.swim)return;
   const k=weapon(p);
   if(op==='cancelDraw')return cancel(p);
   if(op==='draw'){
    if(p.pilot||p.seaCD>0||p.priming)return;
    if(!k)return say(p,'Fabrique uma lança em C • Mergulho.');
    p.priming=k;p.seaDraw=0;return;
   }
   if(op==='release'&&(!p.priming||p.priming!==k))return cancel(p);
   if(op==='change'){
    cancel(p);
    if(p.pilot)return;
    const list=available(p);
    p.marineTool=list[(list.indexOf(k)+1)%list.length]||'';
    return say(p,p.marineTool?W.names[p.marineTool]:'Fabrique uma lança em C • Mergulho.');
   }
   if(op==='ward'){
    cancel(p);
    if(p.wardCD>0)return;
    if(p.pilot&&p.battery<6)return say(p,'Carga insuficiente. Troque a bateria com K.');
    if(!p.pilot&&p.energy<30)return say(p,'Recupere 30 de fôlego.');
    const radius=p.pilot?8:p.bag.shellGuard?6:3.25;
    if(p.pilot)p.battery-=6;else p.energy-=30;
    p.ward=p.pilot?2:p.bag.shellGuard?1.92:.78;p.wardCD=p.bag.shellGuard?4:6;
    p.guardPose=.62;tide(p,'ward',radius);
    for(const v of foes(p))if(dist(p,v)<radius&&clear(p,v)){
     if(v.rival){if(!v.rival.ward&&!powered(v.rival))v.rival.slow=max(v.rival.slow||0,1.3)}
     else if(v.m){v.m.stun=p.ward+.55;v.m.wind=0}
     else life.injure(v,0,p.ward+1.28);
    }
    return say(p,'','ward');
   }
   if(p.seaCD>0)return;
   if(!k)return say(p,'C • Mergulho para fabricar uma lança. Botão direito para repelir.');
   if(p.pilot&&p.battery<3)return say(p,'Sonar sem carga. Troque a bateria com K.');
   const power=p.priming===k?min(1,max(0,p.seaDraw||0)):0;
   cancel(p);p.seaPower=power;p.seaStroke=k;
   p.seaCD=speed[k];
   p.salvo=(p.salvo||0)+1;
   const dx=sin(p.yaw)*cos(p.pitch),dy=sin(p.pitch),dz=-cos(p.yaw)*cos(p.pitch);
   if(k==='speargun'){
    shots.push({x:p.x,y:eye(p),z:p.z,dx,dy,dz,guest:p!==s.p,seat:p.seat||0,life:19+power*11,power});
    say(p,'','harpoon');return;
   }
   if(p.pilot){p.battery-=3;tide(p,'sonar',10)}
   say(p,'',p.pilot?'sonar':'lance');
   for(const f of foes(p)){
    const x=f.x-p.x,y=f.y-eye(p),z=f.z-p.z,d=dist(p,f);
    if(d>(p.pilot?10:3.1+1.45*power)+.24*f.scale||x*dx+y*dy+z*dz<d*(p.pilot?.25:.55+.29*power)-.26||!clear(p,f))continue;
    strike(p,f,p.pilot?51:37+round(30*power));
   }
  }
  function advance(dt,guest){
   for(let n=effects.length-1;n>=0;n--)if((effects[n].t-=dt)<=0)effects.splice(n,1);
   for(let n=shots.length-1;n>=0;n--){
    const q=shots[n],p=q.seat?players().find(a=>a.seat===q.seat):q.guest?guest:s.p;
    if(!p||!p.swim){shots.splice(n,1);continue}
    const targets=foes(p);
    for(let rest=dt*(24+12*q.power);rest>0&&q.life>0;rest-=.13){
     const d=min(.13,rest);q.x+=d*q.dx;q.y+=d*q.dy;q.z+=d*q.dz;q.life-=d;
     if(q.y>.82||!space(q.x,q.y,q.z,.04)){q.life=0;break}
     const f=targets.find(v=>hypot(q.x-v.x,q.y-v.y,q.z-v.z)<.41+v.scale*.32);
     if(f){strike(p,f,69+round(46*q.power));q.life=0;break}
    }
    if(q.life<=0)shots.splice(n,1);
   }
  }
  function poseTick(p,dt){
   if(!p.swim||p.pilot||p.gripped||p.pinned||p.priming&&p.priming!==weapon(p))cancel(p);
   if(p.priming)p.seaDraw=min(1,p.seaDraw+dt/drawTime[p.priming]);
   for(const k of ['wardCD','ward','seaCD','guardPose'])p[k]=max(0,(p[k]||0)-dt);
  }
  function tick(p,dt){
   poseTick(p,dt);
   if(p.pilot&&p.battery>0){
    const before=p.battery;p.battery=max(0,p.battery-dt);
    if(before>=30&&p.battery<30)say(p,'Carga baixa • K troca a bateria.','ping');
    if(!p.battery)say(p,'Sem energia! K troca a bateria ou J desembarca.','alarm');
   }
   if(!p.swim&&!p.pilot)p.dive=false;
   if(!p.dive||powered(p))p.air=min(capacity(p),p.air+dt*(powered(p)?26:16));
   else{
    const before=p.air;p.air=max(0,p.air-dt);
    if(before>=12&&p.air<12)say(p,'Pouco ar! Segure Espaço para subir.','alarm');
    if(!p.air&&p.immune<=0){hurt(p,9,true);p.immune=1.05}
   }
   if(!p.dive||p.pilot||p.immune>0||p.ward>0)return;
   for(const v of life.sample(p).fish)if(!v.flee&&hostile.includes(v.kind)&&v.d<1.15+v.scale*.36&&clear(p,v)){
    hurt(p,v.kind===19?26:v.kind===12?17:11);p.immune=max(p.immune,1.88);break;
   }
  }
  return {...life,helm,sail,focus,control,move,tick,poseTick,close,combat,advance,shots,effects,weapon};
 }
 return {ranges,graphics,drawTime,recovery,size,items,slots,slotNames,wear,diving,armor,climates,labels,species,map,capacity,charge,lit,powered,worn,defense,ready,equip,create};
})();
if(typeof module!=='undefined')module.exports=Ocean;
