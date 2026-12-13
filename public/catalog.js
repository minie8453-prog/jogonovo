'use strict';
// Usa as mesmas malhas da partida para os ícones e a vitrine.
const Catalog=(()=>{
 const thumbnails=new Map(),models=new Map();
 const groups={'Todas':World.build,'Abrigo':['floor','wall','door','roof','bridge'],'Acampamento':['fire','bench','chest'],'Viagem':['gate','beacon']};
 const equipment=Object.keys(World.recipes).filter(k=>!World.build.includes(k));
 const {Mesh,unit,cross,add,mul}=Art;
 let stage,angle=0,last=0;
 function mesh(k){
  if(models.has(k))return models.get(k);
  const g=new Mesh();
  if(World.build.includes(k))Art.building(g,{x:0,y:0,z:0,rot:0,k,icon:true},0,1);
  else if(k==='glass')Art.node(g,{k:'crystal',x:0,y:0,z:0,b:0,r:.055});
  else if(k==='stone'){
   g.gem(0,.42,0,.79,.71,.623,0xa3afc1);g.gem(.42,.15,-.37,.48,.34,.44,0x8193a6);
  }else if(k==='copper'||k==='iron'){
   for(let i=0;i<3;i++){
    const col=k==='copper'?0xff8745:0xabcee6,y=i===2?.4:0,z=i===2?0:i*.8-.4;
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
  }else Art.implement(g,k,[0,0,0],[.23,0,World.tools.includes(k)?-.61:0],1,1.5);
  const a=new Float32Array(g.a);
  if(k==='bridge'||k==='floor')for(let i=1;i<a.length;i+=10)a[i]=Math.max(-.54,a[i]);
  models.set(k,a);return a;
 }
 function draw(dst,k,offset=0){
  const a=mesh(k),{canvas,render}=dst;
  let yaw=(World.tools.includes(k)?.03:-.61)+offset;
  const tilt=['wall','door','gate','beacon'].includes(k)?.218:World.tools.includes(k)?.14:.445;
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
 function catalog(construction,category,choice){
  const p=game.p;
  if(p.raid)return note('Volte ao Tear para fabricar ou construir.');
  const page=construction?'build':'craft';
  const tab=category??(section===page?game.tab:'Todas');
  const items=construction?groups[tab]:equipment;
  let k=choice??(section===page?game.pick:construction?game.part:null);
  if(!items.includes(k))k=items.find(x=>!game.sim.need(p,x))||items[0];
  game.tab=tab;game.pick=k;
  const why=game.sim.need(p,k),base=recipes[k];
  const tabs=construction?'<div class="filters">'+Object.keys(groups).map(g=>btn('filter:'+g,g,'',g===tab?'active':'')).join('')+'</div>':
    '<p class="subtitle">Ferramentas novas são equipadas ao fabricar.</p>';
  const cards=items.map(id=>{
   let reason=game.sim.need(p,id),owns=tools.includes(id)&&p.bag[id];
   return '<button data-do="select:'+id+'" aria-pressed="'+(k===id)+'" class="tile '+(k===id?'active':'')+'" title="'+(reason||'Pronto')+'">'+
    '<span class="status '+(!reason?'ready':'')+'">'+(owns?'✓':!reason?'◆':'◇')+'</span>'+thumb(id)+'<strong>'+names[id]+'</strong></button>';
  }).join('');
  const status=why|| (construction?'Pronto para posicionar':'Materiais disponíveis');
  const right=display(k)+'<h3>'+names[k]+'</h3><p>'+info[k]+'</p><div class="eyebrow">Na mochila / necessário</div>'+
   '<div class="materials">'+Object.entries(base).map(([id,v])=>tally(id,v)).join('')+'</div>'+
   '<span class="notice '+(why?'missing':'')+'">'+status+'</span>'+
   confirm((construction?'place:':'make:')+k,construction?'Posicionar peça':'Fabricar',!!why);
  const foot=construction?'<b>◆</b> Disponível &nbsp; · &nbsp; <kbd>R</kbd> Girar &nbsp; · &nbsp; Roda do mouse para trocar':'<kbd>B</kbd> Abrir construção';
  modal(page,construction?'Construção':'Fabricação','<div class="split"><div class="listing">'+tabs+'<div class="tiles">'+cards+'</div><div class="help">'+foot+'</div></div><aside>'+right+'</aside></div>',true);
  showModel(k);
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
  return build.map((k,i)=>'<div class="slot '+(k===g.part?'sel':'')+(g.sim.need(g.p,k)?' lock':'')+'"><small>'+((i+1)%10)+'</small>'+thumb(k)+'</div>').join('');
 }
 function choose(k){
  game.part=k;game.preview=game.sim.plan(game.p,k,game.rot);
  lastHUD=-100;audio.play('tap');
 }
 function cycle(dir){choose(build[(build.indexOf(game.part)+dir+build.length)%build.length])}
 return {catalog,shop,thumb,draw,animate,rotate,belt,cycle,choose};
})();
