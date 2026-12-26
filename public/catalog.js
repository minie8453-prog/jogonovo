'use strict';
// Usa as mesmas malhas da partida para os ícones e a vitrine.
const Catalog=(()=>{
 const thumbnails=new Map(),models=new Map();
 const {Mesh,unit,cross,add,mul}=Art;
 let stage,angle=0,last=0;
 function mesh(k){
  if(models.has(k))return models.get(k);
  const g=new Mesh();
  if(Object.hasOwn(Ocean.items,k))Marine.gear(g,k,1);
  else if(World.build.includes(k))Art.building(g,{x:0,y:0,z:0,rot:0,k,icon:true},0,1);
  else if(k==='diamond'){
   g.shape([[0,0,0],[.69,.74,.72,0,0,0x3db8d5],[.78,.74,.72,0,0,0xa4ecf4],[1.12,.39,.38,0,0,0x90eaf5],[1.12,0,0,0,0,0xdbffff]],0x69dce8,8,9);
   for(let j=0;j<8;j++)g.tri([0,0,0],[Math.sin(j*.785)*.747,.71,Math.cos(j*.785)*.747],[Math.sin(j*.785+.43)*.691,.71,Math.cos(j*.785+.43)*.691],0xbbf8ff,9);
  }
  else if(k==='glass')Art.node(g,{k:'crystal',x:0,y:0,z:0,b:0,r:.055});
  else if(k==='stone'){
   g.gem(0,.42,0,.79,.71,.623,0xa3afc1);g.gem(.42,.15,-.37,.48,.34,.44,0x8193a6);
  }else if(k==='copper'||k==='iron')Art.node(g,{k:k==='copper'?'copperRock':'ore',x:0,y:0,z:0,b:2,r:.4});
  else if(k==='bronze'||k==='steel'){
   for(let i=0;i<3;i++){
    const col=k==='bronze'?0xff8745:0xabcee6,y=i===2?.4:0,z=i===2?0:i*.8-.4;
    g.shape([[y,0,0,0,z],[y,1,.38,0,z],[y+.294,.929,.32,0,z],[y+.36,.86,.271,0,z],[y+.36,0,0,0,z]],col,12,9,.25);
   }
  }else if(k==='wood'){
   for(let i=0;i<3;i++){
    let x=i===2?0:i*.68-.34,y=i===2?.59:0;
    g.log([x,y,-.77],[x,y,.77],.34,.34,0xb66030,9);
    g.log([x,y,-.77],[x,y,-.78],.264,.26,0xffc374,9);
    g.log([x,y,-.78],[x,y,-.79],.135,.145,0xcb7742,9);
   }
  }else if(k==='fiber'){
   for(let i=-3;i<=3;i++)g.thread([[0,0,0],[.128*i,.64,.18*Math.sin(i)],[.28*i,1.45-.22*Math.abs(i),.33*Math.sin(i)]],[.07,.156,.006],i%2===0?0x96ce56:0x4a974c);
   g.log([0,.14,0],[0,.25,0],.21,.275,0xf8bf6b,10);
  }else if(Voyage.gear[k])Art.implement(g,Voyage.gear[k],[0,0,0],[.23,0,-.61],1,1.5,{loaded:true,swordStyle:k,bowStyle:k});
  else Art.implement(g,k,[0,0,0],[.23,0,World.tools.includes(k)?-.61:0],1,1.5);
  const a=new Float32Array(g.a);
  if(k==='bridge'||k==='floor')for(let i=1;i<a.length;i+=10)a[i]=Math.max(-.54,a[i]);
  models.set(k,a);return a;
 }
 function draw(dst,k,offset=0){
  const a=mesh(k),{canvas,render}=dst;
  let yaw=(k==='bow'||k==='arrow'?1.25:World.tools.includes(k)?.03:-.61)+offset;
  const tilt=[...World.panels,'gate','beacon'].includes(k)?.218:World.tools.includes(k)?.14:.445;
  const look=unit([Math.sin(yaw),-tilt,Math.cos(yaw)]),right=unit(cross(look,[0,1,0])),up=cross(right,look);
  // Ajuste pela silhueta para exibir desde frutas até o Farol inteiro.
  const dot=(i,v)=>a[i]*v[0]+a[i+1]*v[1]+a[i+2]*v[2];
  const bounds=v=>{
   let lo=Infinity,hi=-Infinity;
   for(let i=0;i<a.length;i+=10){const x=dot(i,v);lo=Math.min(lo,x);hi=Math.max(hi,x)}
   return [(lo+hi)/2,hi-lo];
  };
  const [x,w]=bounds(right),[y,h]=bounds(up),[z,d]=bounds(look);
  const ratio=canvas.width/canvas.height,r=Math.max(w/ratio,h)*.57;
  const eye=add(add(mul(right,x),mul(up,y)),mul(look,z-4*r-d*.5));
  render({eye,look,right,up,focal:[4/ratio,4],sun:unit([-.48,.81,-.6]),horizon:[1,1,1],day:1,dusk:0,
   light:[1.04,1,.95],time:0,fires:[],rain:0,dist:200},[],a,[]);
 }
 function thumb(k){
  if(k==='hand'||!document.createElement)return icon(k);
  if(!thumbnails.has(k)){
   const canvas=document.createElement('canvas');canvas.width=184;canvas.height=142;
   draw({canvas,...Soft3D(canvas,true)},k);
   thumbnails.set(k,'<img alt="" draggable="false" class="miniature" src="'+canvas.toDataURL()+'">');
  }
  return thumbnails.get(k);
 }
 function showModel(k){
  stage=null;
  const canvas=$('turntable');
  if(!canvas?.width)return;
  stage={canvas,...Soft3D(canvas,true),k};
  angle=0;draw(stage,k);
 }
 function animate(t){
  if(!stage||!['build','craft','trade'].includes(section)||t-last<.075)return;
  last=t;draw(stage,stage.k,angle+.16*Math.sin(t*1.16));
 }
 const display=k=>'<div class="showcase"><canvas id="turntable" width="400" height="240" aria-label="'+names[k]+' em 3D"></canvas>'+
  '<button class="orbit" data-do="rotate" aria-label="Girar modelo" title="Girar modelo">↻</button></div>';
 function rotate(){if(stage){angle+=Math.PI/2;draw(stage,stage.k,angle)}}
 const amount=(p,k)=>Number(p.bag[k])||0;
 const tally=(k,v)=>'<span class="cost '+(amount(game.p,k)<v?'missing':'')+'">'+icon(k)+names[k]+' <b>'+amount(game.p,k)+' / '+v+'</b></span>';
 const confirm=(op,label,disable)=>'<button class="primary action" data-do="'+op+'" '+(disable?'disabled':'')+'>'+label+(disable?'':'<kbd>Enter</kbd>')+'</button>';
 const disabled=(op,label,x,aria)=>'<button aria-label="'+aria+'" data-do="'+op+'" '+(x?'disabled':'')+'>'+label+'</button>';
 const craftGroups={
  'Início':['bench','axe','pick','shovel','torch','fire'],
  'Ferramentas':['axe','pick','shovel','hammer','torch'],
  'Armas':['bow','arrow','sword','staff','reedBow','saber','tideBow','winterBlade','hammer','axe'],
  Mergulho:Ocean.diving,Armadura:Ocean.armor,
  'Forja':['steel','bronze','forge'],'Viagem':['cutter','sail','glider','hook','mantle'],
  'Construções':World.build,'Comida':['stew','jam','roast','tonic']
 };
 const categories={'Todas':World.build,'Abrigo':['floor','wall','door','window','roof','bridge'],'Telhados':World.roofs,'Oficina':['bench','forge','altar'],'Paredes':[...World.walls,'window'],'Portas':World.doors,'Mobília':['fire','bench','chest','lamp'],'Viagem':['gate','beacon']};
 const bagGroups={'Tudo':[],Vestir:[...Ocean.wear,'cell'],'Recursos':World.things.filter(k=>!World.foods.includes(k)&&!Voyage.wear.includes(k)&&k!=='mantle'),'Equipamento':World.tools,'Comida':World.foods};
 const glyph={Vestir:'bag',Armadura:'shield',Mergulho:'wave',Forja:'fire',Viagem:'gate','Início':'fire','Ferramentas':'pick','Armas':'sword','Construções':'home','Comida':'fruit','Tudo':'bag','Recursos':'wood','Equipamento':'axe'};
 const labels={Vestir:'Equipamento pessoal',Armadura:'Proteção',Mergulho:'Equipamento de mergulho',Forja:'Fundição de metais',Viagem:'Travessia e relíquias','Início':'Receitas de campo','Ferramentas':'Coleta e exploração','Armas':'Combate','Construções':'Peças e estruturas','Comida':'Cozinha','Recursos':'Materiais','Equipamento':'Itens equipáveis','Tudo':'Minha mochila'};
 function topBar(bag){
  const bench=game.sim.by(game.p,'bench',Infinity)||game.s.sharedBench;
  return '<div class="workbar"><div class="mainTabs">'+btn('bag','Inventário','bag',bag?'chosen':'')+btn('craft','Fabricação','work',bag?'':'chosen')+'</div>'+
   '<div class="station '+(bench?'available':'')+'">'+icon('bench')+(bench?'Bancada ativa':'Sem bancada')+'</div>'+
   '<button type="button" data-do="back" aria-label="Fechar" class="square">'+icon('close')+'</button></div>';
 }
 function page(isBag,tab,sub,items){
  const p=game.p;
  const nav='<div class="worknav">'+Object.keys(isBag?bagGroups:craftGroups).map(g=>btn((isBag?'pocket:':'category:')+g,g,glyph[g],g===tab?'on':'')).join('')+'</div>';
  const magicBtn=isBag?btn('magic','Grimório · '+p.slots.length+'/4','book',''):'';
  const buildTab=!isBag&&tab==='Construções';
  const subs=buildTab?'<div class="subtabs">'+Object.keys(categories).map(g=>btn('filter:'+g,g,'',g===sub?'on':'')).join('')+'</div>':'';
  const tiles=items.map(k=>{
   const count=amount(p,k),owns=tools.includes(k)&&(k==='hand'||count>0),equipped=Ocean.worn(p,k)||(Voyage.gear[k]?p.tool===Voyage.gear[k]&&p[p.tool+'Style']===k:p.tool===k&&!p[k+'Style']);
   let why=isBag?'':game.sim.need(p,k);
   const locked=!isBag&&why.startsWith('Construa uma bancada');
   const action=isBag?'inspect:':build.includes(k)?'piece:':'select:';
   const tag=isBag?(equipped?'Em uso':tools.includes(k)?'':count):owns?(equipped?'Em uso':'Pronto'):locked?icon('lock'):why?'':'✓';
   return '<button class="workcard '+(game.pick===k?'chosen ':'')+(locked?'locked ':'')+(isBag&&!count&&!owns?'empty':'')+'" data-do="'+action+k+'" data-model="'+k+'" aria-label="'+names[k]+'" aria-pressed="'+(game.pick===k)+'">'+
    '<span class="badge">'+tag+'</span>'+thumb(k)+'<strong>'+names[k]+'</strong></button>';
  }).join('');
  const count=items.filter(k=>isBag?(amount(p,k)||k==='hand'):!game.sim.need(p,k)).length;
  const help=isBag?'Escolha um item para ver seu uso.':buildTab?'Clique em uma peça liberada para posicionar.':'Escolha uma receita para ver os ingredientes.';
  const body=topBar(isBag)+nav.slice(0,-6)+magicBtn+'</div>'+'<div class="split"><div class="listing">'+subs+(isBag&&tab==='Vestir'?outfit(p):'')+
   '<div class="worktitle"><b>'+labels[tab]+'</b><small>'+count+' de '+items.length+(isBag?' na mochila':' disponíveis')+'</small></div>'+
   '<div class="workgrid">'+tiles+'</div><div class="workhelp">'+help+'</div></div><aside id="spec">'+details(game.pick,isBag)+'</aside></div>';
  modal(isBag?'bag':buildTab?'build':'craft',isBag?'Inventário':'Fabricação',body,true,true);
  showModel(game.pick);
 }
 function outfit(p){
  const row=Object.entries(Ocean.slotNames).map(([slot,title])=>{
   const k=p.outfit[slot],first=k||Object.keys(Ocean.slots).find(id=>Ocean.slots[id]===slot);
   return btn('inspect:'+first,'<small>'+title+'</small>'+(k?thumb(k):'<span>+</span>')+'<small>'+(names[k]||'Vazio')+'</small>','','kit');
  }).join('');
  return '<div class="loadout">'+row+'</div><div class="kitStats">Proteção de armadura &nbsp; '+Ocean.defense(p)+'% &nbsp; · &nbsp; Reserva de ar &nbsp; '+Ocean.capacity(p)+' s</div>';
 }
 function details(k,bag){
  const html=contents(k,bag),i=html.lastIndexOf('<button class="primary action"');
  return '<div class="recipeBody">'+(i<0?html:html.slice(0,i))+'</div>'+(i<0?'':'<div class="recipeFoot">'+html.slice(i)+'</div>');
 }
 function contents(k,bag){
  const p=game.p,amt=amount(p,k),equipped=p.tool===k;
  const style=Voyage.gear[k],active=style?p[style+'Style']===k:equipped&&!p[k+'Style'];
  const title=(k==='hand'?'<div class="showcase emptyHands">'+icon('hand')+'</div>':display(k))+
   '<div class="detailTitle"><h3>'+(k==='sword'&&p.tempered?'Espada de diamante':names[k])+'</h3><small>'+(bag?k==='hand'?'':amt+' na mochila':World.advanced.includes(k)?'Bancada':'Básico')+'</small></div><p>'+(k==='sword'&&p.tempered?'Aprimorada por Ivo. Dano 56.':info[k])+'</p>'+(k==='staff'?btn('magic','Abrir grimório','book','mini'):'');
  if(bag&&Object.hasOwn(Ocean.items,k)){
   if(!amt&&recipes[k])return title+confirm('recipe:'+k,'Ver receita',false);
   if(Object.hasOwn(Ocean.slots,k)){
    const current=p.outfit[Ocean.slots[k]];
    return title+'<span class="notice">'+Ocean.slotNames[Ocean.slots[k]]+' · '+(names[current]||'Vazio')+'</span>'+confirm('wear:'+k,Ocean.worn(p,k)?'Retirar':'Equipar',false);
   }
   if(k==='cutter')return title+(p.boat&&!p.boat.on?confirm('packBoat','Recolher veleiro',false):confirm('helm',p.boat?.on?'Ancorar e desembarcar':'Assumir o leme',false));
   if(k==='pod')return title+'<span class="notice">Carga · '+Math.ceil(p.battery)+' s &nbsp; · &nbsp; K troca a bateria</span>'+
    (p.moored?confirm('recall','Recolher submarino',false):confirm('recipe:cell','Fabricar bateria',false));
   if(k==='cell')return title+confirm('recipe:cell','Ver receita',false);
  }
  if(style&&amt)return title+confirm('style:'+k,active&&p.tool===style?'Em uso':'Equipar no espaço '+(style==='sword'?4:9),active&&p.tool===style);
  if(bag){
   const equip=tools.includes(k),eat=World.foods.includes(k),dest=build.includes(k)?'build':'craft';
   const others=Object.keys(recipes).filter(id=>recipes[id][k]).slice(0,4);
   return title+(others.length?'<div class="eyebrow">Usado em</div><div class="related">'+others.map(id=>btn('recipe:'+id,thumb(id)+'<span>'+names[id]+'</span>')).join('')+'</div>':'')+
    '<span class="notice">'+(active?'Equipado':eat?(amt?'Pronto para consumir':'Mochila vazia'):equip?'Atalho '+(tools.indexOf(k)+1):Voyage.wear.includes(k)||k==='mantle'?'Ativo enquanto estiver na mochila':'Material de fabricação')+'</span>'+
    (equip?confirm('equip:'+k,active?'Em uso':'Equipar',active||k!=='hand'&&!amt):eat?confirm('eat:'+k,'Comer',!amt):confirm(dest,'Ver receitas',false));
  }
  const why=game.sim.need(p,k),owned=tools.includes(k)&&p.bag[k],part=build.includes(k);
  return title+'<div class="eyebrow">Materiais &nbsp; · &nbsp; Tenho / preciso</div>'+
   '<div class="materials">'+Object.entries(recipes[k]).map(([id,v])=>tally(id,v)).join('')+'</div>'+
   '<span class="notice '+(why&&!owned?'missing':'')+'">'+(why||(part?'Pronto para posicionar':'Pronto para fabricar'))+'</span>'+
   (owned?confirm('equip:'+k,active?'Em uso':'Equipar',active):confirm((part?'place:':'make:')+k,part?'Posicionar peça':'Fabricar',!!why));
 }
 function inspect(k){
  if(!['bag','craft','build'].includes(section)||game.pick===k||!game.shown?.includes(k))return;
  game.pick=k;
  document.querySelectorAll('.workcard').forEach(el=>{
   const active=el.dataset.model===k;el.classList.toggle('chosen',active);el.setAttribute('aria-pressed',String(active));
  });
  $('spec').innerHTML=details(k,section==='bag');showModel(k);
 }
 function inventory(tab){
  const p=game.p;
  tab=tab??(section==='bag'?game.pocket:'Tudo');
  const owned=tools.filter(k=>p.bag[k]||k==='hand');
  const items=tab==='Tudo'?[...owned,...things.filter(k=>p.bag[k])]:tab==='Equipamento'?[...owned,...[...Voyage.wear,'mantle'].filter(k=>p.bag[k])]:bagGroups[tab];
  if(section!=='bag'||!items.includes(game.pick))game.pick=items.find(k=>p.bag[k])||items[0];
  game.pocket=tab;game.shown=items;page(true,tab,'',items);
 }
 function catalog(construction,category,choice,group){
  if(game.p.raid)return note('Volte ao Tear para fabricar ou construir.');
  const tab=construction?'Construções':group??(section==='craft'?game.category:'Início');
  const sub=category??(section==='build'?game.tab:'Todas');
  const items=construction?categories[sub]:craftGroups[tab];
  let k=choice??(game.category===tab?game.pick:null);
  if(!items.includes(k))k=items.find(id=>!game.sim.need(game.p,id))||items[0];
  game.pick=k;game.category=tab;game.tab=sub;game.shown=items;
  page(false,tab,sub,items);
 }
 function recipe(k){
  if(build.includes(k))return catalog(true,'Todas',k);
  const group=Object.keys(craftGroups).find(g=>craftGroups[g].includes(k));
  catalog(false,null,k,group);
 }
 function shop(selected,quantity){
  const n=aim();if(n?.k!=='shop'){if(section==='trade')back();return note('Olhe para a barraca de perto.')}
  const p=game.p,offers=World.trades(n,game.s.day);
  const j=selected??(section==='trade'?game.offer:0);
  const [cost,k,v]=offers[j],[[mat,price]]=Object.entries(cost);
  const bag=amount(p,mat),limit=min(99,floor(bag/price));
  const qty=clamp(quantity??(section==='trade'&&game.offer===j?game.qty:1),1,max(1,limit));
  game.offer=j;game.qty=qty;game.limit=limit;game.offerDay=game.s.day;
  const who=['Bento','Mira','Pingo','Tito'][floor(n.r*4)];
  const list=offers.map(([c,id,count],i)=>{
   const [[a,b]]=Object.entries(c);
   return '<button data-do="offer:'+i+'" aria-pressed="'+(i===j)+'" class="deal '+(i===j?'active':'')+'">'+thumb(id)+
    '<span><strong>'+count+' × '+names[id]+'</strong><small>Na mochila &nbsp; '+amount(p,id)+'</small></span>'+
    '<span class="price '+(amount(p,a)<b?'missing':'')+'">'+icon(a)+b+' '+names[a]+'</span></button>';
  }).join('');
  const right=display(k)+'<h3>'+qty*v+' × '+names[k]+'</h3>'+
   '<div class="exchange"><div><small>Você entrega</small><strong>'+qty*price+' '+names[mat]+'</strong></div><b>→</b><div><small>Você recebe</small><strong>'+qty*v+' '+names[k]+'</strong></div></div>'+
   '<div class="quantity">Lotes '+disabled('less','−',qty<=1,'Diminuir lotes')+'<b>'+qty+'</b>'+disabled('more','+',qty>=limit,'Aumentar lotes')+disabled('max','Máx.',qty>=limit,'Máximo de lotes')+'</div>'+
   '<span class="notice '+(limit?'':'missing')+'">'+(limit?names[mat]+' &nbsp; '+bag+' → '+(bag-qty*price)+' &nbsp; · &nbsp; '+names[k]+' &nbsp; '+amount(p,k)+' → '+(amount(p,k)+qty*v):'Faltam '+(price-bag)+' de '+names[mat])+'</span>'+
   confirm('buy:'+j,'Confirmar troca',!limit);
  modal('trade','Banca de '+who,'<div class="split"><div class="listing"><div class="row daily"><strong>Ofertas do dia '+game.s.day+'</strong><small>O estoque muda todo dia</small></div><div class="offers">'+list+'</div><div class="help">'+[...new Set(offers.map(d=>Object.keys(d[0])[0]))].map(x=>'<span>'+icon(x)+names[x]+' <b>'+amount(p,x)+'</b></span>').join('')+'</div></div><aside>'+right+'</aside></div>',true);
  showModel(k);
 }
 function belt(g){
  const start=clamp(build.indexOf(g.part)-5,0,build.length-11);
  return build.slice(start,start+11).map((k,j)=>{const i=start+j;return '<div class="slot '+(k===g.part?'sel':'')+(g.sim.need(g.p,k)?' lock':'')+'"><small>'+(i===10?'J':i>10?'':(i+1)%10)+'</small>'+thumb(k)+'</div>'}).join('');
 }
 function choose(k){
  if(k!==game.part)game.rot=0;
  game.snack=false;game.part=k;game.preview=game.sim.plan(game.p,k,game.rot);
  lastHUD=-100;audio.play('tap');
 }
 function cycle(dir){choose(build[(build.indexOf(game.part)+dir+build.length)%build.length])}
 return {topBar,catalog,shop,inventory,inspect,recipe,thumb,draw,animate,rotate,belt,cycle,choose};
})();
