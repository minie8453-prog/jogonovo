'use strict';
const Voyage=(()=>{
 const {min,max,abs,hypot,sin,cos,round,floor}=Math;
 const roofs=['roof','slope','hip','valley','ridge','flatRoof'],stations=['forge','altar'];
 const gear={reedBow:'bow',tideBow:'bow',saber:'sword',winterBlade:'sword'};
 const sea=typeof Ocean==='undefined'?require('./ocean'):Ocean;
 const wear=[...sea.wear,'glider','hook',...Object.keys(gear)];
 const items={...sea.items,
  slope:['Meio telhado','Uma água de beiral a cumeeira. Gire com R e combine duas águas opostas.',{wood:3,fiber:1}],
  hip:['Canto externo','Junção convexa de duas águas. Gire a diagonal para fechar uma quina.',{wood:3,fiber:2}],
  valley:['Canto em L','Rincão para o canto interno de uma casa em L.',{wood:3,fiber:2}],
  ridge:['Lateral com empena','Arremate de borda com lateral fechada em madeira. Gire com R.',{wood:4,fiber:1}],
  flatRoof:['Terraço de laje','Cobertura plana de pedra com vigas e borda de cobre.',{stone:3,wood:1,copper:1}],
  forge:['Forja','Transforma metais brutos em barras. Use E ao lado da forja.',{stone:7,wood:4,clay:2}],
  altar:['Mesa de feitiços','Use E para gravar runas. Exigida para as magias raras.',{wood:4,glass:2,bronze:1}],
  steel:['Barra de ferro','Derreta 2 ferros brutos com madeira, perto da forja.',{iron:2,wood:1}],
  bronze:['Barra de cobre','Derreta 2 cobres brutos com madeira, perto da forja.',{copper:2,wood:1}],
  sail:['Lona','Tecido trançado na bancada. Usado no planador.',{fiber:5}],
  glider:['Asa de brisa','Segure Espaço durante a descida. Gasta fôlego. Solte para recolher.',{sail:2,wood:3,bronze:1}],
  hook:['Arpéu de escalada','Mire em terreno, árvore ou construção a até 24 m e pressione H. Pressione H para soltar.',{steel:2,fiber:6,wood:1}],
  reedBow:['Arco de junco','Puxa em 0,48 s. Dano de 14 a 41. Recuperação curta de 0,23 s.',{wood:4,bronze:1,fiber:5}],
  tideBow:['Arco da maré','Puxa em 1,12 s. Dano de 25 a 84. Flechas rápidas com 60 m de alcance.',{sail:1,steel:2,pearl:2}],
  saber:['Sabre de coral','Dano 43. Golpe rápido e recuperação de 0,32 s.',{steel:1,coral:3,wood:2}],
  winterBlade:['Espada da geada','Dano 72. Desacelera o alvo por 2 s. Requer o cristal de Neval.',{steel:3,frostHeart:1,glass:2}],
  meat:['Carne fresca','Cace animais do vale e cozinhe esta carne na fogueira.'],
  roast:['Assado','Prepare ao lado da fogueira. Recupera 58 de fome e 20 de vida.',{meat:1,wood:1}],
  tonic:['Tônico de viagem','Restaura 42 de vida. Prepare na fogueira.',{fruit:3,coral:1}],
  coral:['Coral rubro','Examine as formações vermelhas da praia com E.'],
  pearl:['Pérola','O caranguejo da maré protege este tesouro.'],
  frostHeart:['Coração de gelo','Troféu de Neval, na mata de neve.'],
  seal:['Selo das raízes','Troféu de Umbra, no bosque alto.'],
  core:['Núcleo da gruta','Troféu do Vigia de Ônix.'],
  mantle:['Manto das três luas','Relíquia final. Regenera o fôlego mais rápido e reduz o dano de queda pela metade.',{seal:1,core:1,frostHeart:1,pearl:1}]
 };
 function register(w){
  Object.assign(w.names,{iron:'Ferro bruto',copper:'Cobre bruto',hen:'Galinha',cow:'Vaca',deer:'Cervo',sheep:'Ovelha',turtle:'Tartaruga',maca:'Arara',shell:'Coral rubro'});
  for(const [k,[name,desc,cost]] of Object.entries(items)){
   w.names[k]=name;w.info[k]=desc;
   if(cost)w.recipes[k]=cost;
   if(roofs.includes(k)||stations.includes(k))w.build.push(k);else w.things.push(k);
   if(!['trident','fins','lung','headlamp'].includes(k)&&[...stations,'cell',...wear,'sail','mantle'].includes(k))w.advanced.push(k);
  }
  w.foods.push('roast','tonic');
 }
 const biomes={sea:'Arquipélago das Conchas',grove:'Bosque das Alturas',snow:'Pinhal de Neval',cave:'Gruta de Ônix'};
 const sites=[['sea',153,122,81],['grove',-135,-110,50],['snow',-123,143,55],['cave',83,-141,37]];
 // Um conjunto por região. Vilas e construções anteriores têm prioridade.
 function regions(seed,W,land,avoid=[]){
  const cache=new Map(),period=sea.size;
  function site(k,i,j){
   const id=k+':'+i+','+j;
   if(cache.has(id))return cache.get(id);
   const [kind,X,Z,r]=sites[k],x=X+i*period+round(W.hash(i,j,seed+891+k)*14)-7,z=Z+j*period+round(W.hash(i,j,seed+481+k)*16)-8;
   const q={id,x,z,r,kind,y:k===2?11:k===1?5.4:3.5,k};
   if(k===0){
    q.islands=[[0,0,15]];
    for(let n=0;n<7;n++){
     const a=n*6.283/7+W.hash(x+n,z,seed)*.41,d=27+W.hash(x,z+n,seed)*18;
     q.islands.push([d*cos(a),d*sin(a),7+W.hash(x+n,z-n,seed+443)*7]);
    }
   }
   const ok=!avoid.some(p=>hypot(p[0]-x,p[1]-z)<r+8)&&!land.precinct(x,z,r+24);
   if(cache.size>160)cache.clear();cache.set(id,ok?q:null);return ok?q:null;
  }
  function zone(x,z){
   const i=round(x/period),j=round(z/period),u=x-i*period,v=z-j*period;
   if(abs(u)<39||abs(v)<32)return null;
   const k=u>0?(v>0?0:3):(v>0?2:1),q=site(k,i,j);
   return q&&(x-q.x)**2+(z-q.z)**2<q.r*q.r?q:null;
  }
  function nearest(x,z){
   return sites.map((s,k)=>{
    let found=null,dist=Infinity;
    for(let i=round(x/period)-2;i<=round(x/period)+2;i++)for(let j=round(z/period)-2;j<=round(z/period)+2;j++){
     const q=site(k,i,j);if(!q)continue;
     const d=hypot(q.x-x,q.z-z);if(d<dist){dist=d;found=q}
    }
    return found;
   }).filter(Boolean);
  }
  function shape(x,z,base){
   const q=zone(x,z);if(!q)return base;
   const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);
   let y=q.y;
   if(!q.k){
    let bank=min(d-62,base*3.4);
    for(const [u,v,r] of q.islands)bank=max(bank,r-hypot(u-dx,v-dz));
    bank+=(W.noise(x/9,z/9,seed+11)-.5)*4.6;
    y=max(-16,min(3.3,bank*.292));
   }else if(q.k<3)y+=min(1,max(0,(d-14)/11))*(W.noise(x/9,z/9,seed+17)-.4)*3.7;
   const a=min(1,(q.r-d)/(q.k===3?13:19));
   return W.mix(base,y,a*a*(3-2*a));
  }
  // Câmara circular ligada a um corredor aberto ao sul.
  function cavern(x,z){
   const q=zone(x,z);if(q?.k!==3)return;
   const dx=abs(x-q.x),dz=z-q.z,d=hypot(dx,dz);
   if(d<12.6)return {ceiling:q.y+7.1};
   if(dx<2.53&&dz>0&&dz<=22)return {ceiling:q.y+4.7};
   if(d<=16.6||dx<=4.95&&dz>=0&&dz<=22)return {wall:true};
  }
  return {zone,nearest,shape,cavern};
 }
 return {sea,register,gear,wear,items,roofs,stations,regions,biomes};
})();
if(typeof module!=='undefined')module.exports=Voyage;
