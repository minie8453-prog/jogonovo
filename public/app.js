'use strict';
const $=id=>document.getElementById(id);
const {names,tools,things,biomes,recipes,build,info,clamp,distance}=World;
const {sin,cos,atan2,PI,hypot,floor,round,max,min,abs}=Math;
const clean=v=>String(v??'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,22)||'Nico';
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('avesso3.'+key))??d}catch{return d}};
const write=(key,data)=>{try{localStorage.setItem('avesso3.'+key,JSON.stringify(data));return true}catch{return false}};
const opt=read('options',{name:'Nico',color:0,low:false,volume:.52,sens:2.3,third:false});
opt.quality=Ocean.graphics(opt).quality;
let slots=read('slots',[]),game=null,link=null,scene=null,section='',pageBefore='',held={},swing=false,drag=false,slot='',toastTimer,lastHUD=0,lastSound=0,damage=0;
const audio=ForestSound(),view=$('view');
const art={
 diamond:'M3 9l5-6h8l5 6-9 12L3 9zm0 0h18M8 3l4 18 4-18',
 bag:'M6 9V7a6 6 0 0 1 12 0v2M4 8h16v13H4zM7 21v-7h10v7M8 10h8',
 work:'M4 21 17 8M8 4l5-2 8 7-3 3-5-5zM3 8l5 5M11 16l6 6 4-4-6-6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 soil:'M3 9l9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5',clay:'M2 9l14-5 6 4v8l-13 5-7-4zM2 9l7 4 13-5M9 13v8',
 sand:'M3 18q10-22 18 0zM8 18l5-7',
 play:'M6 4l14 8-14 8z',plus:'M12 4v16M4 12h16',users:'M2 20v-2q0-5 6-5t6 5v2M8 4a3.5 3.5 0 1 0 .1 0M16 5a3 3 0 0 1 0 6m1 3q5 0 5 5',
 settings:'M3 6h7m4 0h7M3 18h11m4 0h3M3 12h2m4 0h12M10 4v4h4V4zM5 10v4h4v-4zM14 16v4h4v-4z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',sound:'M3 10v4h4l5 4V6L7 10zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 10v4h4l5 4V6L7 10zM16 10l5 5m0-5-5 5',close:'M6 6l12 12M18 6 6 18',exit:'M15 4H4v16h11M9 12h13l-4-4m4 4-4 4',
 home:'M2 11l10-8 10 8m-17-2v12h14V9m-9 12v-7h4v7',
 hand:'M6 13V6q2-3 3 0v6-9q2-2 3 0v9-8q2-2 3 0v8-5q3-2 3 1v8l-3 5H8l-6-8q0-2 2-1l2 2z',
 axe:'M5 21 16 4M9 7l3-4 9 5-3 6-6-6z',pick:'M4 21 16 5M6 4q10-3 15 12l-7-7z',
 sword:'M3 21l6-6m-5-3 8 8M8 13 17 3l5-1-1 5-10 9z',
 torch:'M10 20l2-8h4l-4 9zM9 10Q5 6 13 2q-1 4 4 4 4 1 0 4z',
 fruit:'M12 8Q2 4 4 14q2 9 8 6 6 3 8-6 2-10-8-6M12 8q-1-6 5-6m-5 5L9 3',
 wood:'M3 13 15 3q7 0 6 7L9 21M4 13q-4 5 2 8 6 0 3-6zM9 12l8-6',
 fiber:'M4 21 18 6M8 17Q1 7 21 3 20 22 8 17Z',
 glass:'M4 10l5-7h7l5 7-9 11zM4 10h17M9 4l3 17 4-17',
 stone:'M2 14l6-9 9 1 5 9-5 5H7zM8 5l4 8 5-7m-5 7-5 7',
 fire:'M12 2Q5 12 8 12L5 9q-6 13 7 13 13 0 7-13l-3 4q3-3-4-11z',
 gate:'M3 21V10a9 9 0 0 1 18 0v11h-4V10a5 5 0 0 0-10 0v11zM12 11l2 3-2 3-2-3z',
 chest:'M3 9v11h18V9q0-5-4-5H7Q3 4 3 9zM3 10h18m-11 0v4h4v-4',bench:'M2 8h20v4H2zM5 13v7m14-7v7M6 5h9',
 wave:'M2 8q3-4 7 0t7 0q3-4 6 0M2 13q3-4 7 0t7 0q3-4 6 0M2 18q3-4 7 0t7 0q3-4 6 0',shield:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM12 7v10M7 12h10',
 stew:'M3 12h18q-1 9-9 9t-9-9M8 8V5m4 3V3m4 5V5'};
function icon(k){
 let hue=({wood:'#ffbb72',glass:'#68f4ec',fruit:'#ff8982',copper:'#ffa25e',fiber:'#addf88',torch:'#ffbf58',fire:'#ff9b51',gate:'#69edda',sword:'#d7edff'})[k]||'currentColor';
 return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="'+hue+'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+(art[k]||(['copper','iron'].includes(k)?art.stone:art.home))+'"/></svg>';
}
const btn=(id,label,ic='',cl='')=>'<button type="button" data-do="'+id+'" class="'+cl+'">'+(ic?icon(ic):'')+label+'</button>';
let holdUntil=0;
function note(msg,fx){
 if(fx)audio.play(fx);
 if(game?.impact&&['harvest','hit'].includes(fx)){
  const kind=game.impact.k;
  audio.play(['tree','twig','bush'].includes(kind)?'wood':['ore','rock','pebble','copperRock','crystal'].includes(kind)?'mineral':'pulse');
  $('reticle').animate?.([{outline:'2px solid #ffe09c',outlineOffset:'3px'},{outline:'1px solid transparent',outlineOffset:'14px'}],{duration:240});
 }
 if(game?.impact&&['harvest','hit','craft','earth','sand','stone','vein'].includes(fx)){
  Motion.burst(game.motion,game.impact,fx);game.motion.kick=.011;
 }
 if(fx==='hurt')damage=1;
 if(!msg)return;
 if(fx==='return'&&msg.includes(' XP'))holdUntil=Date.now()+1480;
 else if(holdUntil>Date.now()&&['hit','craft','harvest'].includes(fx))return;
 $('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2350);
}
function unlock(){stopDraw();held={};swing=drag=false;if(document.pointerLockElement)document.exitPointerLock?.()}
function lock(){
 if(!game||section)return;
 view.focus();try{view.requestPointerLock?.()?.catch(()=>{})}catch{}
}
function modal(id,title,content,wide=false,work=false){
 section=id;unlock();$('sheet').dataset.page=id;
 $('panel').setAttribute?.('aria-label',title);
 $('sheet').hidden=false;$('panel').className=wide?'wide':'';
 $('panel').innerHTML=work?content:'<header><div><div class="eyebrow">Avesso &nbsp; / &nbsp; '+(game?esc(game.s.title):'As Terras do Tear')+'</div><h2>'+title+'</h2></div>'+'<button type="button" class="square" data-do="back" aria-label="Fechar">'+icon('close')+'</button>'+'</header>'+content;
 $('panel').scrollTop=0;
}
function back(){
 if(section==='error'){location.reload();return}
 if(section==='wait'&&link){finish(0,'Conexão cancelada.');return}
 if(section==='cloud'||section==='options'||section==='guide'||section==='portal'&&pageBefore==='pause'){
  if(pageBefore==='pause'&&game){pageBefore='';pause();return}
 }
 section='';pageBefore='';$('sheet').hidden=true;
 if(game)lock();else lobby();
}
function lobby(){
 $('lobby').hidden=false;$('hud').hidden=true;
 $('menu').innerHTML=(slots.length?btn('continue','Continuar','play','primary')+btn('slots','Meus mundos','home'):'')+
 btn('new','Novo mundo',slots.length?'plus':'play',slots.length?'':'primary')+btn('join','Entrar com amigo','users')+btn('profile','Meu perfil • Convites','users')+btn('closet','Personalizar','bag')+btn('cloud','Mundos na nuvem','home')+btn('guide','Guia de campo','book');
 $('corner').innerHTML='<button data-do="sound" aria-label="Alternar som">'+icon(opt.volume?'sound':'mute')+'</button><button data-do="options" aria-label="Opções">'+icon('settings')+'</button>';
}
let draft,spin;
function closet(){
 const choices=[['Personagem','Nico','Íris','Dara','Otto'],['Roupa','Trilha','Maré','Manto','Guarda'],['Cabeça','Óculos','Palha','Capitão','Astral']];
 const palette=['Jade','Brasa','Ameixa','Azul','Mel'];
 const group=(label,entries,i)=>'<fieldset><legend>'+label+'</legend><div>'+entries.map((name,j)=>
  '<button data-do="look:'+i+j+'" aria-pressed="'+(draft[i]===j)+'" '+(i===3?'aria-label="'+name+'" title="'+name+'" style="background:#'+Art.coats[j].toString(16).padStart(6,'0')+'"':'')+'>'+(i===3?'':name)+'</button>').join('')+'</div></fieldset>';
 modal('closet','Personalizar','<div class="wardrobe"><div class="portrait"><canvas id="portrait" width="456" height="594"></canvas><div>'+
  btn('spin:left','↶ Girar')+btn('spin:right','Girar ↷')+'</div></div><div class="looks">'+
  choices.map(([label,...entries],i)=>group(label,entries,i)).join('')+group('Cor do tecido',palette,3)+
  '<small>O visual vale para todos os mundos neste navegador. Capacetes e lanternas cobrem o chapéu enquanto equipados.</small>'+
  btn('dress','Salvar visual','bag','primary action')+'</div></div>',true);
 portrait();
}
function portrait(){
 const canvas=$('portrait');if(!canvas?.width)return;
 const mesh=new Art.Mesh();
 mesh.place(0,0,0,spin);
 Art.hero(mesh,draft[3],0,0,'hand',false,{style:draft,time:.45});
 const zoom=draft[2]===3?2.58:3.06;
 Soft3D(canvas,true).render({eye:[0,draft[2]===3?1.08:.96,-3.55],look:[0,0,1],right:[-1,0,0],up:[0,1,0],
  focal:[zoom*canvas.height/canvas.width,zoom],sun:Art.unit([-.48,.81,-.6]),horizon:[1,1,1],day:1,dusk:0,
  light:[1.04,1,.95],time:0,fires:[],rain:0,dist:200},[],mesh.a,[]);
}
function character(){
 return '<label>Seu nome<input id="nickname" maxlength="15" value="'+esc(opt.name)+'"></label><div class="row"><b>Casaco</b><div class="row">'+Art.coats.map((c,i)=>'<button data-do="color:'+i+'" class="swatch '+(opt.color===i?'sel':'')+'" aria-label="Cor '+(i+1)+'" style="background:#'+c.toString(16).padStart(6,'0')+'"></button>').join('')+'</div></div>'+btn('turn','Ver outro lado','','mini turn');
}
function roomOptions(){
 return '<div class="roomSettings"><label>Jogadores, incluindo você<select id="seats"><option>2</option><option>3</option><option>4</option></select></label><label>Senha opcional<input type="password" id="roomPass" autocomplete="new-password" maxlength="48" placeholder="Só por código"></label></div><label class="row">Fogo amigo<input type="checkbox" id="friendly"></label>';
}
function configureRoom(){
 modal('room','Criar sala privada','<p>O progresso de cada participante fica neste mundo. Convide pessoas de confiança. A conexão direta pode revelar seu IP aos participantes.</p>'+roomOptions()+btn('host','Abrir e gerar código','users','primary action'));
}
async function profile(){
 modal('profile','Meu perfil','<p>Buscando convites…</p>');
 try{
  const r=await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'profile'})});
  const {id,list}=await r.json();
  if(section!=='profile'||!id)throw Error();
  modal('profile','Meu perfil','<div class="row"><span class="code">'+esc(id)+'</span>'+btn('copyId:'+id,'Copiar ID')+'</div><p>Este é seu ID neste navegador. Envie a um amigo para receber um convite. Ele dura cinco minutos.</p><h3>Convites</h3><div class="stack">'+
   (list.map(v=>btn('accept:'+v.code,esc(v.name)+' · Entrar'+(v.password?' com senha':''),'users')).join('')||'<p>Nenhum convite pendente.</p>')+btn('profile','Atualizar')+btn('closet','Personalizar personagem','bag')+'</div>');
 }catch{if(section==='profile')modal('profile','Meu perfil','<p>Não foi possível consultar os convites.</p>'+btn('profile','Tentar de novo'))}
}
function newWorld(){
 modal('new','Abrir um mapa','<p>A chuva juntou dois mapas antigos. Descubra os cinco biomas, erga seu abrigo e reconstrua o Tear para atravessar entre mundos.</p>'+
 '<label>Nome do mundo<input id="title" maxlength="22" value="Vale das Brumas"></label><label>Semente &nbsp; <small>Mesmo número, mesmo terreno</small><input id="seed" type="number" min="1" max="2147483647" value="'+(1+floor(Math.random()*2147483646))+'"></label>'+character()+roomOptions()+'<p>Para jogar com amigos, crie uma sala e envie o código. O mundo e os inventários ficam com o anfitrião. Convide alguém de confiança. Uma conexão direta pode revelar seu IP.</p>'+btn('together','Criar mundo com amigo','users','primary action')+btn('start','Começar sozinho','play','action'));
}
function identity(){opt.name=clean($('nickname')?.value||opt.name).slice(0,15);write('options',opt)}
function init(s,away=false){
 if(!away&&opt.style){s.p.style=opt.style.slice();s.p.color=opt.color}
 if(!Array.isArray(s.protectedAreas)){
  const centers=[];
  for(const b of [s.p,...Object.values(s.base)])if(!centers.some(([x,z])=>hypot(x-b.x,z-b.z)<16))centers.push([b.x,b.z]);
  s.protectedAreas=centers;s.preFrontier=true;
 }
 if(!Array.isArray(s.avoid)){
  const seen=new Set();s.avoid=[];
  for(const [x,z] of [[s.p.x,s.p.z],...Object.values(s.base).map(b=>[b.x,b.z]),...Object.keys(s.soil||{}).map(k=>k.split(',').map(Number))]){
   const key=floor(x/5)+','+floor(z/5);
   if(Number.isFinite(x+z)&&!seen.has(key)){seen.add(key);s.avoid.push([x,z])}
  }
 }
 if(!World.validAreas(s.shelters)||!Array.isArray(s.shelters)){
  const points=[[s.p.x,s.p.z],s.p.home,...Object.values(s.base).map(b=>[b.x,b.z]),...Object.keys(s.soil||{}).map(k=>k.split(',').map(Number))];
  s.shelters=[];
  for(const pt of points)if(pt?.length>=2&&Number.isFinite(pt[0]+pt[1])&&!s.shelters.some(([x,z])=>hypot(x-pt[0],z-pt[1])<10))s.shelters.push(pt.slice(0,2));
 }
 const w=World.make(s.seed,s.protectedAreas,s.avoid,s.shelters);
 delete s.p.contact;
 const sim=Simulation(s,w,(p,m,fx)=>{
  if(p===s.p){note(m,fx);if(section&&['bag','craft','trade','chest','build','grimoire','villager'].includes(section))refresh()}
  else link?.notify(m,fx,p);
 },away);
 if(!away&&(s.p.dive||s.p.pilot)){
  // Ao carregar, uma antiga fossa pode ter se transformado numa bancada de coral.
  const p=s.p,h=w.height(p.x,p.z),roof=w.ocean.roof(p.x,p.z);
  if(!w.wet(p.x,p.z)||h>-.55){
   p.y=h;p.pilot=p.swim=p.dive=false;
  }else{
   if(h> -2.35)p.pilot=false;
   p.y=max(p.y,h+(p.pilot?1.05:.45)-1.55);
   if(roof&&w.ocean.blocked(p.x,p.y+1.55,p.z,p.pilot?.93:.33))p.y=roof.top+1.1-1.55;
  }
 }
 game={s,w,p:s.p,sim,motion:Motion.create(),mobs:[],third:opt.third,away,part:'',rot:0,preview:null,other:null};
 $('lobby').hidden=true;$('sheet').hidden=true;$('hud').hidden=false;section='';pageBefore='';held={};lastHUD=-1;
 if(!away)lock();else note('Passagem aberta. Clique na cena para controlar a câmera.','return');
 return game;
}
function save(manual=false){
 if(!game||game.away||!slot)return;
 let s=game.s,copy=s,v=game.sim.guest;
 if(v?.reserved?.length){
  copy=JSON.parse(JSON.stringify(s));
  for(let [id,n] of v.reserved)if(copy.base[id])World.give(copy.base[id],'wood',n);else World.give(copy.p,'wood',n);
 }
 if(!write(slot,copy)){note('Sem espaço para salvar. Exporte seu mundo no menu.');return}
 let meta={slot,title:s.title,day:s.day,seed:s.seed,xp:s.p.xp};
 slots=[meta,...slots.filter(v=>v.slot!==slot)];
 write('slots',slots);Cloud.sync(slot,copy);if(manual)note('Mundo salvo neste navegador.','craft');
}
function load(id){
 let s=read(id,null);
 if(!s?.p){note('Não foi possível ler esse mundo.');return}
 slot=id;init(s);save();
}
function home(){
 if(link){let old=link;link=null;old.close()}
 if(game&&!game.away)save();
 game=null;slot='';section='';pageBefore='';unlock();scene.clear();$('sheet').hidden=true;lobby();
}
function pause(){
 save();let v=game.away,a=link?.host;
 modal('pause',v?'Em visita':esc(game.s.title),'<p>'+ (link?'A partida online continua com o menu aberto.':'O mundo está pausado. O progresso fica neste navegador.')+'</p><div class="stack">'+
 btn('back','Voltar ao jogo','play','primary')+(!link?btn('room','Criar sala com amigos','users'):'')+(!v?btn('save','Salvar agora','book')+btn('cloud','Nuvem','home')+btn('backup','Baixar cópia do mundo','home'):'')+
 (link?.connected?btn('voice',link.voice.on?'Desligar microfone':'Ativar voz por proximidade',link.voice.on?'mute':'sound')+'<small>Até 26 m, com amigos e invasores. Anfitrião e visitante precisam ativar. A voz funciona entre o dono e cada visitante. A conexão direta pode revelar seu IP à outra pessoa. T desliga.</small>':'')+
 (a?btn('portal','Minha sala • '+link.code,'gate'):'')+btn('options','Opções','settings')+btn('guide','Guia de campo','book')+btn('quit',v?(link?.coop?'Sair da sala':'Sair sem extrair'):'Salvar e voltar ao início','exit')+'</div>');
}
const levels=[
 ['Econômico','Até 30 quadros por segundo. Horizonte de 100 m, monstros até 78 m e grama até 6 m.'],
 ['Equilibrado','Grama até 18 m, sombras dinâmicas e feixes suaves de luz.'],
 ['Alto','Luz volumétrica, horizonte de 168 m, fauna até 102 m e recifes até 80 m.'],
 ['Ultra','Horizonte de 232 m e criaturas até 164 m. Indicado para placas de vídeo mais potentes.']
];
function options(){
 modal('options','Opções','<label>Volume<input id="volume" type="range" min="0" max="100" value="'+round(opt.volume*100)+'"></label><label>Sensibilidade do mouse<input id="sens" type="range" min="5" max="50" value="'+round(opt.sens*10)+'"></label><fieldset class="quality"><legend>Qualidade gráfica</legend><div>'+levels.map(([title,desc],i)=>'<button data-do="quality:'+i+'" aria-pressed="'+(i===opt.quality)+'">'+title+'</button>').join('')+'</div><p>'+(scene?.soft?'Modo de compatibilidade ativo. Sombras e feixes de luz exigem WebGL.':levels[opt.quality][1])+'</p></fieldset>'+Expedition.settings()+'<label class="row">Câmera em terceira pessoa<input type="checkbox" id="third" '+((game?.third??opt.third)?'checked':'')+'></label>'+btn('back','Concluir','','primary action'));
}
function guide(){
 const help=[['W A S D','Andar e nadar'],['Q • Espaço','Na água, descer e subir. E coleta ou registra espécies.'],['R • Clique','Na água, R troca a arma. Segure o clique e solte para atacar. Botão direito repele predadores.'],['J • K • L','Embarcar ou sair, trocar bateria e ligar a lanterna.'],['Mouse','Olhar ao redor. Se a câmera estiver livre, clique na cena ou arraste.'],['Shift • Espaço','Correr e pular'],['E • Clique','Interagir ou coletar. Clique também ataca.'],['I • C • B','Inventário, fabricação e construções'],['R • X','Girar a prévia e desmontar uma peça sua'],['Roda do mouse','Percorrer itens disponíveis. Em construção, mudar de peça.'],['1 a 9 • F','Equipar item e comer'],['6 • Q','Pá e aterro. Clique para escavar.'],['G • Z','Grimório e troca de feitiço'],['8 • Clique','Cajado. Segure o clique até completar a carga. Centelha repete a cada 0,5 s.'],['9 • Clique','Arco. Segure e solte para disparar. Fabrique flechas em Armas.'],['V • M','Alterar câmera e abrir o atlas'],['H','Arpéu • prender e soltar até 24 m'],['Espaço no ar','Segure na descida para planar com a Asa de brisa.'],['6 cliques','Escape da mordida do chacal, ou peça ajuda a um aliado.'],['T','Voz por proximidade na partida online'],['Esc • P','Fechar menu ou pausar']];
 modal('guide','Guia de campo','<p>Recolha o galho e a pedra à frente. Abra C, fabrique um machado e derrube árvores. A picareta extrai ferro das rochas prateadas e vidro de lua dos cristais azuis.</p>'+help.map(([k,v])=>'<div class="row line"><kbd>'+k+'</kbd><small>'+v+'</small></div>').join('')+
 '<h3>Escavações</h3><p>A pá remove terra, argila e areia. Quando aparecer rocha, troque para a picareta ou a marreta. A mina chega a 12 m de profundidade. Um golpe abre um recorte de até 62,5 cm na altura da mira. Cave em degraus para deixar uma rampa de saída. Com a pá, use Q para devolver material ao buraco.</p><h3>As vilas</h3><p>O atlas (M) indica a vila mais próxima. Procure Ivo para melhorar a espada e Lia para aprender feitiços. As criaturas de cada bioma também podem deixar runas. Na Serra Azul, procure diamantes entre 6 e 11 m de profundidade.</p><h3>Um lugar para voltar</h3><p>Escolha uma peça em B. Olhe para o chão, alinhe a prévia e clique. Verde permite construir. Use o botão direito para cancelar. Galhos e pedras soltas sob a peça vão para sua mochila. Mire perto da borda para estender o piso ou encaixar uma parede. Depois de erguer a bancada, escolha Janela e clique numa parede pronta. O baú aceita posição livre e giro contínuo com R. Chegue perto do fogo para se curar e espantar os Fiapos da noite. Apoie o primeiro telhado em uma parede. Mire no piso ou na borda de outra peça para cobrir o vão.</p><h3>A outra margem</h3><p>O mascate de toldo listrado troca materiais. Procure o primeiro em X −8, Z −8. Para viajar, construa uma bancada, erga o Tear e use E nele. Um convite permite cooperar. Fendas abertas permitem invasões com combate e saque de até três madeiras do baú. Retorne usando E no Tear.</p><p>Solo funciona sem rede após carregar. Durante o online, mantenha a aba aberta e visível. Jogue com teclado e mouse.</p>'+Expedition.gear()+btn('back','Entendi','','primary action'));
}
function bag(){Catalog.inventory()}
function book(isBuild){Catalog.catalog(isBuild)}
function atlas(){
 const p=game.p;
 let list=biomes.map((b,i)=>'<div class="row line"><b>'+(p.seen.includes(i)?'✓ ':'◇ ')+b+'</b><small>'+['Frutas e madeira','Fibras e ipês','Pinheiros e ferro','Cactos e cobre','Salgueiros e cristais'][i]+'</small></div>').join('');
 modal('atlas','Atlas do viajante',Expedition.chart()+Grimoire.route()+'<p>Dia '+game.s.day+' &nbsp; • &nbsp; Semente '+game.s.seed+' &nbsp; • &nbsp; '+p.seen.length+'/5 biomas</p>'+list+'<h3>Rumo ao acampamento</h3><p>X '+round(p.home[0])+' &nbsp; Z '+round(p.home[1])+' &nbsp; • &nbsp; '+round(hypot(p.x-p.home[0],p.z-p.home[1]))+' m</p><p>O norte diminui Z. O leste aumenta X. Explore as terras além da clareira e erga o Farol.</p>'+btn('back','Voltar','','primary action'));
}
function trade(){Catalog.shop()}
function chest(){
 let t=aim();if(t?.k!=='chest')return note('Olhe para o baú.');
 modal('chest','Baú de viagem','<p>Em invasões, até três unidades de madeira podem ser levadas. Os outros materiais ficam protegidos.</p>'+things.map(k=>'<div class="row line"><b>'+names[k]+'</b><div class="row">'+btn('put:'+k,'Guardar ('+(game.p.bag[k]||0)+')','','mini')+btn('take:'+k,'Retirar ('+(t.bag[k]||0)+')','','mini')+'</div></div>').join(''));
}
function refresh(){const pos=$('panel').scrollTop,grid=document.querySelector?.('.workgrid')?.scrollTop||0;({grimoire:()=>Grimoire.book(game.rune),villager:()=>Grimoire.villager(),bag,craft:()=>book(false),trade,chest,build:()=>book(true)})[section]?.();$('panel').scrollTop=pos;const tiles=document.querySelector?.('.workgrid');if(tiles)tiles.scrollTop=grid}

function join(code=""){
 modal('join','Entrar com amigo','<p>Peça o código ao anfitrião. Na sala privada, sua mochila e seu progresso ficam neste mundo. Para continuar, entre pelo mesmo navegador com os cookies ativos, mesmo se o código mudar.</p><label>Código de 8 caracteres<input id="code" value="'+esc(code)+'" placeholder="Ex. 5EA80D32" maxlength="8" autocomplete="off"></label><label>Senha da sala, se houver<input type="password" id="roomPass" maxlength="48" autocomplete="off"></label>'+character()+'<p>Use convites com pessoas de confiança. A conexão direta entre amigos pode revelar o endereço IP aos participantes.</p>'+btn('connect','Atravessar','gate','primary action'));
}
function portal(){
 if(link?.host){
  modal('portal','Sua sala','<p>'+link.count+' / '+link.capacity+' jogadores · '+(link.public?'Invasões abertas':game.s.friendly?'Fogo amigo ligado':'Aliados protegidos')+'</p><p>'+(link.public?'Fendas abertas para invasores.':'Sala privada. O progresso do grupo fica salvo neste mundo. Entre pelo mesmo navegador para recuperar sua mochila.')+'</p><div class="row"><span class="code">'+link.code+'</span>'+btn('copy','Copiar código')+'</div>'+(link.public?'':'<label>Convidar por ID de perfil</label><div class="row"><input id="inviteId" maxlength="12" placeholder="ID do amigo">'+btn('invite','Convidar','users')+'</div><small>O amigo recebe o convite em Meu perfil. Envie a senha separadamente.</small>')+'<p>'+(link.connected&&!link.raid?'Amigo conectado.':'Mantenha o jogo em primeiro plano.')+'</p><div class="stack">'+btn('back','Voltar ao mundo','play','primary')+btn('stop','Fechar a sala','exit')+'</div>');
 }else modal('portal','Tear dos mapas','<p>A linha de luz que costurava os mapas ainda vibra. Crie uma sala para até quatro pessoas ou abra uma fenda para invasões.</p><div class="stack">'+btn('room','Criar convite privado','users','primary')+btn('public','Hospedar com invasões','gate')+btn('raid','Invadir uma fenda aleatória','sword')+'</div><p>Convites usam conexão direta quando disponível. Compartilhe o código só com amigos de confiança. A conexão direta pode revelar seu IP ao amigo.</p><p>Com invasões, desconhecidos podem entrar de surpresa, lutar e levar até 3 madeiras do baú em 4 minutos. As construções ficam protegidas. Use E no Tear para extrair.</p>');
}
let awaySlot='';
function finish(loot=0,reason='Visita encerrada.',reward=null){
 let old=link;
 if(!old)return;
 const hosting=old.host;link=null;old.close();
 if(hosting){
  if(section==='portal'||section==='wait')back();note(reason);return;
 }
 if(game?.away)game=null;
 let restore=awaySlot;awaySlot='';
 if(loot||reward){
  const target=restore||slots[0]?.slot;
  let data=read(target,null)||World.fresh(floor(Math.random()*1e9),'Meu refúgio',opt.name,opt.color);
  World.give(data.p,'wood',loot);
  if(reward){
   if(reward.pod&&!data.p.bag.pod)data.p.battery=clamp(+reward.batteryLeft||0,0,Ocean.charge);
   if(Array.isArray(reward.logs))data.p.logs=[...new Set([...(data.p.logs||[]),...reward.logs.filter(i=>Number.isInteger(i)&&Ocean.species[i])])];
   for(let k of things)World.give(data.p,k,clamp(floor(+reward[k]||0),0,999));
   if(Array.isArray(reward.known))data.p.known=[...new Set([...(data.p.known||[]),...reward.known.filter(k=>Arcana.runes.includes(k))])];
   for(const [k,slot] of Object.entries(Voyage.gear))if(data.p.bag[k])data.p.bag[slot]=1;
   if(reward.tempered===true){data.p.bag.sword=1;data.p.tempered=true}
   Hunts.bringHome(World,data.p,data.day,reward.trials,Arcana.spells);
   data.p.xp+=clamp(floor(+reward.xp||0),0,3000);
  }
  slot=target||'world'+Date.now();init(data);save();
 }else if(restore)load(restore);else home();
 note(reason+(loot?' +'+loot+' madeira':reward?' Coleta guardada.':''),'return');
}
async function network(mode){
 if(link)return;
 const password=$('roomPass')?.value||'',seats=Number($('seats')?.value)||2,friendly=!!$('friendly')?.checked;
 const host=['host','public'].includes(mode),raid=mode==='raid',code=$('code')?.value.trim().toUpperCase();
 if(!host&&!raid&&!/^[A-F0-9]{8}$/.test(code))return note('Digite o código de 8 caracteres.');
 if(location.protocol==='file:')return note('Para jogar online, abra o endereço do jogo no Render.');
 if(game)save();
 if(!host){identity();awaySlot=game?slot:'';game=null;slot='';$('hud').hidden=true}
 modal('wait','Seguindo a luz…','<p>Procurando a outra ponta do Tear.</p>'+btn('back','Cancelar'));
 const session=link=Party({game:()=>game,volume:()=>min(1,opt.volume*1.6),clean,save,note,finish,start:m=>{
  let s=World.fresh(m.seed,clean(m.title));s.base=m.map.base;s.cut=m.map.cut;s.p=m.p;s.protectedAreas=m.map.protectedAreas||[];s.avoid=m.map.avoid||[];s.shelters=m.map.shelters||[];return init(s,true);
 }});
 try{
  await session.open(host,{code,password,seats,friendly,style:opt.style,name:opt.name,color:opt.color,public:mode==='public',raid});
  if(link!==session)return;
  if(host)portal();
  else setTimeout(()=>{if(link===session&&!session.connected)finish(0,'Sem resposta do anfitrião. Tente novamente.')},18000);
 }catch(e){if(link===session)finish(0,e.message.includes('fetch')?'Serviço online indisponível.':e.message)}
}
function cmd(op,k,extra={}){
 const g=game;if(!g)return;
 const p=g.p,m=g.motion,n=(op==='hit'||op==='use'||op==='fill')?aim():null;
 const c={op,k,...extra};
 function perform(){
  if(g!==game)return false;
  const t=(op==='hit'||op==='use'||op==='fill')?aim():null;
  if(op==='use'&&n&&(!t||t.k!==n.k||n.id&&t.id!==n.id))return false;
  g.impact=t;
  if(g.away){link?.command(c);if(t&&op==='hit')Motion.burst(m,t,'hit')}
  else g.sim.act(p,c);
  g.impact=null;
  return !!t;
 }
 if(op==='eat'&&World.food(p)){
  game.part='';
  if(section==='bag')back();
  return Motion.begin(m,World.foods.includes(k)&&p.bag[k]?k:World.food(p),perform);
 }
 if(op==='fill'||op==='hit'||op==='use'&&n&&!build.includes(n.k)&&n.k!=='shop'){
  if(m.cycle||p.cd>.12)return;
  return Motion.begin(m,p.tool,perform,k=>audio.play('swish-'+k));
 }
 if(op==='tool'||op==='craft')m.cycle=null;
 if(op==='remove'||op==='craft'&&Object.hasOwn(recipes,k))Motion.begin(m,'hammer');
 else if(op==='grapple'||op==='store'||op==='use'&&n&&build.includes(n.k))Motion.begin(m,'hand');
 perform();
}
function aim(){return game?.sim.target(game.p,game.mobs,game.other,game.company)}
function use(){
 if(game.part){place();return}
 const {p,sim}=game;
 if(p.swim&&(p.dive||sim.sea.focus(p)||sim.sea.close(p)))return cmd('observe');
 let t=aim();
 if(t?.k==='shop')return trade();
 if(t?.k==='smith'||t?.k==='sage')return Grimoire.villager();
 if(t?.k==='sign'||t?.k==='well')return note(t.village+'  ·  Encontre Ivo e Lia na praça.');
 if(t?.k==='forge')return Catalog.catalog(false,null,'steel','Forja');
 if(t?.k==='altar')return Grimoire.book(game.p.known.includes('ice')?'storm':'ice');
 if(t?.k==='bench')return book(false);
 if(t?.k==='gate'&&!game.away)return portal();
 if(t?.k==='chest'&&!game.p.raid)return chest();
 if(t?.k==='beacon')return atlas();
 cmd('use');
}
function place(){
 if(!game?.preview?.why)Motion.begin(game.motion,'hammer');
 cmd('build',game.part,{rot:game.rot});
}
function equip(k,basic=false){
 game.part='';game.preview=null;game.snack=false;
 swing=false;cmd('tool',k,{basic});
 if(game.away&&(k==='hand'||game.p.bag[k]))game.p.tool=k;
 lastHUD=-100;
}
function cycleItem(step){
 const p=game.p,food=World.food(p);
 const available=tools.filter(k=>k==='hand'||p.bag[k]>0);
 if(food)available.push(food);
 const current=game.snack&&food?food:p.tool;
 const i=max(0,available.indexOf(current)),k=available[(i+step+available.length)%available.length];
 if(k===current)return;
 if(k===food){equip('hand');game.snack=true}
 else equip(k);
 audio.play('tap');
}
function action(id){
 let [op,k]=id.split(':');
 if(op!=='sound')audio.wake(opt.volume);
 if(op!=='back')audio.play('tap');
 if(op==='cloud'&&!k)pageBefore=section;
 if(op==='cloud'||op==='restoreCloud')return Cloud.handle(op,k);
 if(['guide','options','portal'].includes(op))pageBefore=section;
 switch(op){
  case 'back':back();break;
  case 'quit':if(game.away)finish(0,'Você deixou a visita.');else home();break;
  case 'new':newWorld();break;
  case 'together':case 'start':{
   identity();slot='world'+Date.now();let seed=clamp(floor(Number($('seed').value)||1),1,2147483647);
   init(World.fresh(seed,clean($('title').value),opt.name,opt.color));save();if(op==='together')network('host');else note('Procure um galho e uma pedra solta.','return');break}
  case 'continue':load(slots[0].slot);break;
  case 'slots':modal('slots','Meus mundos','<div class="stack">'+slots.map((s,i)=>btn('load:'+i,esc(s.title)+' &nbsp; · Dia '+s.day+' · '+s.xp+' XP','home')).join('')+'</div><small>Os mundos são salvos neste navegador.</small><label>Restaurar cópia (.json)<input id="restore" type="file" accept=".json"></label>');break;
  case 'load':load(slots[+k].slot);break;
  case 'save':save(true);break;
  case 'backup':{
   save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(read(slot,game.s))],{type:'application/json'}));a.download='Avesso-'+game.s.seed+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break}
  case 'join':join();break;
  case 'room':configureRoom();break;
  case 'accept':join(k);break;
  case 'profile':profile();break;
  case 'closet':draft=[...(opt.style||[0,0,0]),opt.color];spin=-.25;closet();break;
  case 'look':draft[Number(k[0])]=Number(k[1]);closet();break;
  case 'spin':spin+=k==='right'?Math.PI/4:-Math.PI/4;portrait();break;
  case 'dress':opt.style=draft.slice(0,3);opt.color=draft[3];write('options',opt);back();note('Visual salvo. Use V para ver seu personagem.');break;
  case 'copyId':navigator.clipboard?.writeText(k).then(()=>note('ID copiado.')).catch(()=>note('Selecione o ID para copiar.'));break;
  case 'invite':{
   const id=$('inviteId').value.trim().toUpperCase();
   if(!/^[0-9A-F]{12}$/.test(id))return note('Informe as 12 letras e números do ID.');
   link.invite(id,opt.name).then(()=>note('Convite enviado para esse ID.')).catch(e=>note(e.message));break}

  case 'portal':portal();break;
  case 'connect':case 'host':case 'public':case 'raid':network(op);break;
  case 'stop':finish(0,'Sala fechada.');break;
  case 'copy':navigator.clipboard?.writeText(link.code).then(()=>note('Código copiado.')).catch(()=>note('Selecione o código para copiar.'));break;
  case 'options':options();break;
  case 'guide':guide();break;
  case 'turn':scene.turn();break;
  case 'reach':{
   const [viewRange,creatureRange]=[[80,60],[116,96],[172,127],[264,198]][Number(k)];
   Object.assign(opt,{viewRange,creatureRange});write('options',opt);options();break}
  case 'quality':for(const id of [...Ocean.ranges.map(row=>row[0]),'grass','rays','shadows','reflections','scale'])delete opt[id];opt.quality=Number(k);opt.low=opt.quality===0;write('options',opt);options();break;
  case 'color':opt.color=Number(k);document.querySelectorAll('.swatch').forEach((b,i)=>b.classList.toggle('sel',i===opt.color));break;
  case 'sound':opt.volume=opt.volume?0:.52;audio.wake(opt.volume);write('options',opt);lobby();break;
  case 'craft':book(false);break;
  case 'bag':bag();break;
  case 'magic':Grimoire.book(k);break;
  case 'temper':case 'bind':case 'inscribe':case 'learn':case 'selectSpell':cmd(op,k);break;
  case 'category':Catalog.catalog(k==='Construções','Todas',null,k);break;
  case 'wear':cmd('wear',k);break;
  case 'packBoat':case 'helm':game.pan=0;cmd(op);back();break;
  case 'recall':cmd('recall');break;
  case 'pocket':Catalog.inventory(k);break;
  case 'recipe':Catalog.recipe(k);break;
  case 'inspect':Catalog.inspect(k);break;
  case 'build':book(true);break;
  case 'rotate':Catalog.rotate();break;
  case 'filter':Catalog.catalog(true,k);break;
  case 'select':Catalog.inspect(k);break;
  case 'piece':
   Catalog.inspect(k);
   if(game.sim.need(game.p,k))break;
  case 'place':if(!game.sim.need(game.p,k)){game.motion.cycle=null;game.rot=0;Catalog.choose(k);back()}break;
  case 'offer':Catalog.shop(+k,1);break;
  case 'less':Catalog.shop(game.offer,game.qty-1);break;
  case 'more':Catalog.shop(game.offer,game.qty+1);break;
  case 'max':Catalog.shop(game.offer,game.limit);break;
  case 'make':game.part='';game.snack=false;cmd('craft',k);break;
  case 'track':game.track=game.targets?.find(q=>q.kind===k);back();break;
  case 'voice':if(link?.connected){if(link.voice.on)link.voice.stop();else link.voice.start();back()}break;
  case 'style':game.part='';game.snack=false;cmd('style',k);back();break;
  case 'equip':equip(k,true);back();break;
  case 'eat':cmd('eat',k);break;
  case 'buy':cmd('trade',null,{idx:Number(k),qty:game.qty,day:game.offerDay});break;
  case 'put':case 'take':cmd('store',k,{take:op==='take'});break;
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-do]');if(b)action(b.dataset.do);else if(e.target===$('sheet'))back()});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset?.setting){
  const key=t.dataset.setting;
  opt[key]=t.type==='checkbox'?t.checked:+t.value;
  if(t.type==='range')t.closest('label').querySelector('output').textContent=t.value+t.dataset.unit;
 }
 if(t.id==='sens')opt.sens=t.value/10;
 if(t.id==='volume'){opt.volume=t.value/100;audio.wake(opt.volume)}

 if(t.id==='third'){opt.third=t.checked;if(game)game.third=opt.third}
 write('options',opt);
});
function validSave(s){
  if(!s?.p?.bag||!Array.isArray(s.p.seen)||!Array.isArray(s.p.home)||!s.base||!s.cut||!World.validSoil(s.soil)||!World.validAreas(s.avoid)||!World.validAreas(s.protectedAreas)||![s.p.x,s.p.y,s.p.z,s.seed,s.time,s.day].every(x=>Number.isFinite(x)&&abs(x)<1e10)||!tools.includes(s.p.tool))return false;
  if(JSON.stringify(s).match(/[<>&]|__proto__/))return false;
  s.title=clean(s.title);s.p.name=clean(s.p.name);
  if(!Object.values(s.base).every(n=>build.includes(n.k)&&Number.isFinite(n.x)&&Number.isFinite(n.z)&&Number.isFinite(n.y)))return false;
  return true;
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='restore')return;
 try{
  const file=e.target.files[0];if(!file||file.size>3800000)throw Error();
  const s=JSON.parse(await file.text());
  if(!validSave(s))throw Error();
  slot='world'+Date.now();init(s);save();note('Mundo restaurado.');
 }catch{note('Não foi possível ler a cópia de mundo.')}
});
const menuKeys={KeyI:bag,KeyC:()=>book(false),KeyB:()=>book(true),KeyM:atlas};
document.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.code==='Escape'){if(section)back();else if(game?.part)game.part='';else if(game)pause();return}
 if(!game||section){
  if(game&&['bag','craft','build','atlas','chest','trade','grimoire','villager'].includes(section)){
   if(e.code==='KeyG'&&section==='grimoire')return back();
   if(menuKeys[e.code]){
    if(({KeyB:'build',KeyC:'craft',KeyI:'bag',KeyM:'atlas'})[e.code]===section)back();else menuKeys[e.code]();
   }
   if(e.code==='Enter'&&['bag','trade','craft','build'].includes(section)&&e.target?.tagName!=='BUTTON'){
    e.preventDefault();document.querySelector('#panel aside .primary:not(:disabled)')?.click();
   }
  }
  return;
 }
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(k==='Space'){e.preventDefault();game.jumpPress=true}
 held[k]=true;
 if(k==='KeyN'){stopDraw();game.pan=0;game.part='';game.preview=null;swing=false;cmd('helm');return}
 if(game.p.boat?.on){
  if(k==='KeyR'){game.pan=0;game.p.pitch=-.21}
  if(!['KeyP','KeyV','KeyI','KeyM','KeyC','KeyT','KeyF'].includes(k))return;
 }
 if(menuKeys[k])return menuKeys[k]();
 if(game.part&&/^Digit[0-9]$/.test(k))return Catalog.choose(build[(+k.slice(-1)+9)%10]);
 if(game.part&&k==='KeyJ')return Catalog.choose('window');
 if(/^Digit[1-9]$/.test(k)){const item=tools[+k.slice(-1)-1];if(item==='hand'||game.p.bag[item])equip(item);else note('Fabrique em C • '+names[item]);return}
 switch(k){
  case 'KeyP':pause();break;
  case 'KeyT':if(!link?.connected)note('Entre em uma sala com outras pessoas para usar a voz.');else if(link.voice.on){link.voice.stop();note('Microfone desligado.')}else pause();break;
  case 'KeyH':if(!game.part)cmd('grapple');break;
  case 'KeyZ':if(!game.part&&game.p.tool==='staff'){
   const list=['energy',...game.p.slots];
   cmd('selectSpell',list[(list.indexOf(game.p.spell)+1)%list.length]);
  }break;
  case 'KeyG':Grimoire.book();break;
  case 'KeyE':use();break;
  case 'KeyF':if(!game.part)cmd('eat');break;
  case 'KeyL':cmd('lamp');break;
  case 'KeyK':cmd('battery');break;
  case 'KeyJ':cmd('pod');break;
  case 'KeyQ':if(!game.p.swim&&!game.part&&game.p.tool==='shovel')cmd('fill');break;
  case 'KeyX':cmd('remove');break;
  case 'KeyR':
   if(game.p.swim&&!game.part){cmd('change');break}
   if(game.part){
    game.rot=(game.rot+(['chest','bench','fire','lamp','altar','forge'].includes(game.part)?1/6:1))%4;
    game.spinDelay=.24;
   }break;
  case 'KeyV':game.third=!game.third;break;
 }
});
document.addEventListener('keyup',e=>delete held[e.code]);
view.addEventListener('wheel',e=>{
 if(!game||section||!e.deltaY||e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 const dir=Math.sign(e.deltaY),now=Number(e.timeStamp)||0;
 // Cada dente da roda conta. Agrupa somente a sequência de pequenos deltas do touchpad.
 if(!e.deltaMode&&Math.abs(e.deltaY)<32&&now&&game.wheelAt&&now-game.wheelAt<85&&game.wheelDir===dir){
  game.wheelCarry+=Math.abs(e.deltaY);
  if(game.wheelCarry<42)return;
 }
 game.wheelAt=now;game.wheelDir=dir;game.wheelCarry=0;
 if(game.part)Catalog.cycle(dir);else if(game.p.swim)cmd('change');else cycleItem(dir);
},{passive:false});
view.addEventListener('contextmenu',e=>e.preventDefault());
let drawing=false;
function stopDraw(fire=false){
 if(!drawing)return;
 drawing=false;
 if(game?.p.swim)cmd(fire?'release':'cancelDraw');
}
view.addEventListener('mousedown',e=>{
 if(section||!game)return;
 audio.wake(opt.volume);drag=true;
 if(e.button===2){stopDraw();if(game.p.swim&&!game.part)cmd('ward');game.part='';game.preview=null;drag=swing=false;return}
 if(!document.pointerLockElement&&view.requestPointerLock)lock();
 if(game.p.boat?.on)return;
 if(game.p.pinned){swing=false;cmd('struggle');return}
 if(game.part)place();
 else if(game.p.swim){
  if(game.p.pilot){cmd('marineHit');swing=true}
  else if(e.button===0){swing=false;drawing=true;cmd('draw')}
 }
 else if(game.snack&&World.food(game.p)){cmd('eat');swing=false}
 else{if(!['bow','staff'].includes(game.p.tool))cmd('hit');swing=true}
});
document.addEventListener('mouseup',e=>{
 if((e.button??0)===0)stopDraw(!section);
 if((e.button??0)===0&&swing&&!section&&game?.p.tool==='bow'&&!game.p.swim&&!game.part)cmd('shoot');
 drag=false;swing=false;
});
document.addEventListener('mousemove',e=>{
 if(!game||section||(!document.pointerLockElement&&!drag))return;
 const p=game.p,m=opt.sens*.001;
 game.motion.sway=clamp(game.motion.sway+(e.movementX||0)*m*.25,-.073,.073);
 game.motion.nod=clamp(game.motion.nod+(e.movementY||0)*m*.23,-.056,.056);
 if(p.boat?.on)game.pan=(game.pan||0)+clamp(e.movementX||0,-270,270)*m;
 else p.yaw+=clamp(e.movementX||0,-270,270)*m;
 p.pitch=clamp(p.pitch-(e.movementY||0)*m,-1.47,1.47);
});
document.addEventListener('pointerlockchange',()=>{
 if(!document.pointerLockElement&&game&&!section&&document.hasFocus())pause();
});
window.addEventListener('blur',()=>{stopDraw();held={};swing=false;if(game&&!section&&!link)pause()});
window.addEventListener('pagehide',()=>{save();link?.close()});
setInterval(()=>save(),15000);

function objective(g){
 let p=g.p,b=p.bag,has=k=>g.sim.by(p,k,Infinity);
 if(p.raid)return ['Fenda • '+max(0,Math.ceil((link.end-Date.now())/1000))+' s','Madeira saqueada '+(p.loot||0)+'/3. Volte pelo Tear antes que feche.'];
 if(g.track)return Expedition.compass(g);
 if(g.away)return ['Em cooperação',link?.coop?'Sua mochila fica neste mundo. Saia por P e volte pelo mesmo navegador.':'Explore com seu amigo. Use E no Tear para voltar com sua coleta.'];
 if(!b.axe&&!b.wood)return ['Primeiros passos','Recolha um galho com E ou derrube uma árvore.'];
 if(!b.axe&&!b.stone)return ['Pedra solta','Pegue uma pedra cinza com E.'];
 if(!b.axe)return ['Primeiro machado','Abra C e fabrique o machado.'];
 if(!b.pick)return ['Pedra e ferro','Pegue pedras soltas e corte árvores. Em C, faça uma picareta para quebrar rochas.'];
 if(!has('fire'))return ['Acenda uma fogueira','Colete 3 madeiras e 3 pedras. Construa com B.'];
 if(!has('bench'))return ['Oficina','Construa uma bancada para liberar novas receitas.'];
 if(b.diamond&&!p.tempered&&b.sword)return ['Pedra preciosa','Abra M para localizar o ferreiro da vila.'];
 if(!has('gate'))return ['O Tear dos mapas','Reúna pedra, ferro e vidro de lua. Encontre o Tear em B, na aba Viagem.'];
 if(!g.s.win)return ['Atlas • '+p.seen.length+'/5','Explore os biomas e erga o Farol. Use E no Tear para abrir uma sala.'];
 if(!has('forge'))return ['Metais do vale','Construa a forja em B • Oficina e funda barras com E.'];
 if(!has('altar'))return ['Runas antigas','Use cobre fundido e vidro de lua para erguer a mesa de feitiços.'];
 if(!b.mantle)return ['O manto das três luas','Marque os destinos em M. Reúna três troféus e uma pérola.'];
 const stats=Hunts.progress(p,g.s.day);
 const open=Hunts.trials.find(([id,,,n])=>stats[id]<n);
 if(open)return [open[1]+' · '+stats[open[0]]+'/'+open[3],open[2]+' M • Caderno de caça'];
 return ['Três luas','Todos os desafios do caderno foram concluídos.'];
}
function set(id,html){if($(id)._last!==html){$(id)._last=html;$(id).innerHTML=html}}
function hud(g){
 const {p,s}=g,b=p.bag;
 const bar=(label,value,color)=>'<div class="bar">'+label+'<i><b style="width:'+clamp(round(value),0,100)+'%;background:'+color+'"></b></i><strong>'+round(value)+'</strong></div>';
 set('vitals','<div class="row"><b>'+esc(p.name)+'</b><small>Nv. '+World.level(p)+' • '+p.xp+' XP</small></div>'+bar('Vida',p.hp,'#ff826b')+bar('Fome',p.food,'#ffcb60')+bar('Fôlego',p.energy,'#65e4bc')+Expedition.air(p));
 const time=floor(s.time*2);
 Expedition.hud(g);
 set('location','<b>'+(Voyage.biomes[g.w.regions.zone(p.x,p.z)?.kind]||biomes[g.w.biome(p.x,p.z)])+'</b><br><small>Dia '+s.day+' &nbsp; '+String(floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0')+' &nbsp; '+(s.rain?'Chuva':time<316||time>1124?'Noite':time<439?'Amanhecer':time>1000?'Entardecer':'Céu limpo')+'</small>');
 const obj=objective(g);
 set('objective','<b>'+obj[0]+'</b>'+obj[1]);
 const dir=['N','NE','L','SE','S','SO','O','NO'];
 let bearing=((round(p.yaw*4/PI)%8)+8)%8;
 const home=atan2(p.home[0]-p.x,p.z-p.home[1]);
 set('direction',dir[bearing]+' &nbsp; · &nbsp; X '+round(p.x)+' &nbsp; Z '+round(p.z)+'<br><small>⌂ '+round(hypot(p.home[0]-p.x,p.home[1]-p.z))+' m &nbsp; '+dir[(round(home*4/PI)+8)%8]+'</small>');
 if(p.boat?.on){
  const boat=p.boat;$('hud').dataset.mode='sail';
  $('spellHUD').hidden=true;
  set('prompt',boat.blocked?'Banco de areia ou obstáculo • Dê ré ou gire o leme':'');
  set('info','<strong>Andorinha</strong><br>Profundidade · '+Math.round(-g.w.height(p.x,p.z))+' m');
  set('quick','<div class="seaBelt">'+icon('wave')+' '+(boat.speed*1.944).toFixed(1)+' nós &nbsp; · &nbsp; Leme '+round(boat.rudder*44)+'°</div>');
  set('tips','W / S · Avançar / ré &nbsp; A / D · Leme<br>Espaço · Frear &nbsp; R · Centralizar<br>V · Câmera &nbsp; N · Desembarcar');return
 }
 let t=p.swim&&!g.part?null:aim(),hint='';
 if(!World.food(p)||p.tool!=='hand'||g.part)g.snack=false;
 const active=g.snack?World.food(p):p.tool;
 Grimoire.hud(g);
 $('hud').dataset.mode=g.part?'build':'play';
 if(g.part&&g.preview){
  const {why,tip}=g.preview,needs=Object.entries(recipes[g.part]);
  const available=Math.min(...needs.map(([k,n])=>floor((p.bag[k]||0)/n)));
  hint='<div class="planTitle"><strong>'+names[g.part]+'</strong><b>'+available+' ×</b></div>'+
   '<div class="'+(why?'missing':'ready')+'">'+(why||tip||'Clique para colocar')+'</div><div class="stock">'+
   needs.map(([k,n])=>'<span class="'+((p.bag[k]||0)<n?'missing':'')+'">'+icon(k)+names[k]+' <b>'+(p.bag[k]||0)+' / '+n+'</b></span>').join('')+'</div>';
 }
 else if(g.snack)hint='<kbd>Clique</kbd> Comer '+names[active].toLowerCase();
 else if(t?.k==='ground'){
  const correct=t.kind==='soft'?p.tool==='shovel':t.kind==='hard'&&['pick','hammer'].includes(p.tool);
  hint='<strong>'+t.label+'</strong> &nbsp; · &nbsp; '+(t.meters??t.d*.5).toLocaleString('pt-BR')+' m<br><small>'+
   (t.kind==='bed'?'Limite de escavação':correct?'Clique para escavar':t.kind==='soft'?'Pá (6)':'Picareta (3)')+
   (p.tool==='shovel'&&t.d?' &nbsp; · &nbsp; Q para aterrar':'')+'</small>';
 }
 else if(['bow','staff'].includes(p.tool)&&(!t||t.k==='mob'||t.k==='visitor')){
  hint=t?.k==='mob'?Arcana.beasts[t.type??5].name+' · '+Math.ceil(t.hp)+' PV':'';
 }
 else if(t){
  const object=t.k==='animal'?names[t.kind]+' · '+Math.ceil(t.hp)+' PV':t.k==='mob'?Arcana.beasts[t.type??5].name+' · '+Math.ceil(t.hp)+' PV':(t===g.other||g.sim.members.includes(t)||g.company?.includes(t))?esc(t.name)+' • '+round(t.hp)+' PV':t.form==='palm'?'Coqueiro':t.form==='grove'?'Cedro do bosque':t.form==='snow'?'Pinheiro nevado':t.k==='tree'?['Árvore','Ipê','Pinheiro','Cacto','Salgueiro'][t.b]:names[t.k];
  let label=t.k==='animal'?'Clique • Caçar':['smith','sage'].includes(t.k)?'E • Conversar':t===g.other||g.sim.members.includes(t)||g.company?.includes(t)||t.k==='mob'?'Clique':t.k==='chest'&&p.raid?'E • Saquear':t.k==='gate'&&g.away?'E • Voltar':t.k==='shop'?'E • Trocar':World.doors.includes(t.k)?t.open?'E • Fechar':'E • Abrir':t.k==='window'?'X • Retirar janela':[...World.walls,'floor',...World.roofs,'bridge','lamp'].includes(t.k)?'X • Desmontar':'E';
  hint='<kbd>'+label+'</kbd> &nbsp; '+object;
 }else if(!document.pointerLockElement)hint='Clique para controlar a câmera';
 if(p.swim&&!g.part&&!p.pinned)return Expedition.dive(g);
 if(p.pinned)hint='<strong class="missing">Mordida • Clique para escapar</strong><br>'+p.pinned+' cliques restantes';
 else if(p.hook)hint='Arpéu preso • H para soltar';
 else if(p.gliding)hint='Planando • Solte Espaço para recolher';
 set('prompt',hint);
 if(g.part){
  set('quick',Catalog.belt(g));
  set('info','<strong>Construção</strong><br><kbd>B</kbd> Escolher peça');
  set('tips','<kbd>R</kbd> Girar &nbsp; · &nbsp; Roda para trocar<br>Botão direito para sair');
  return;
 }
 set('quick',[...tools,World.food(p)||'fruit'].map((k,i)=>'<div class="slot '+(active===k&&!g.part?'sel':'')+(k!=='hand'&&!b[k]?' lock':'')+'"><small>'+(i===tools.length?'F':i+1)+'</small>'+Catalog.thumb(p[k+'Style']||k)+(k==='bow'?'<b>'+(b.arrow||0)+'</b>':i===tools.length?'<b>'+World.foods.reduce((n,k)=>n+(b[k]||0),0)+'</b>':'')+'</div>').join(''));
 set('info','<strong>'+(names[p[active+'Style']]||(p.tempered&&p.tool==='sword'?'Espada de diamante':names[g.part||active]))+'</strong><br>Madeira '+(b.wood||0)+' &nbsp; · &nbsp; Pedra '+(b.stone||0)+(link?.host?'<br><span class="micro">'+link.code+(link.public?' • Fendas':' • Privado')+'</span>':''));
 set('tips','<kbd>I</kbd> Inventário &nbsp; <kbd>C</kbd> Fabricar<br><kbd>B</kbd> Construir &nbsp; <kbd>M</kbd> Atlas<br>Roda do mouse · Trocar item');
}
function weather(t,wet,env){
 let c=$('rain'),ctx=c.getContext('2d');
 if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
 const glow=!opt.low&&env?.fires[3]&&typeof ctx.createRadialGradient==='function';
 if(wet<.02&&!glow&&!c.active)return;
 ctx.clearRect(0,0,c.width,c.height);c.active=wet>=.02||!!glow;
 if(glow){
  const {eye,fires,look,up,right,focal}=env;
  for(let i=0;i<16&&fires[i+3];i+=4){
   const cool=fires[i+3]<0;
   const x=fires[i]-eye[0],y=fires[i+1]-eye[1]-(cool?0:.32),z=fires[i+2]-eye[2];
   const dot=v=>v[0]*x+v[1]*y+v[2]*z,d=dot(look);
   if(d<1.12||d>11||game&&d>4.8)continue;
   const X=.5*c.width*(1+dot(right)*focal[0]/d),Y=.5*c.height*(1-dot(up)*focal[1]/d);
   const r=c.height*focal[1]*(cool?.93:.42+.025*sin(t*5))/d;
   let light=ctx.createRadialGradient(X,Y,r*.03,X,Y,r);
   if(!light?.addColorStop)continue;
   light.addColorStop(0,cool?'#36ece33d':'#ffb6398f');light.addColorStop(1,cool?'#41eee900':'#ff662200');
   ctx.globalCompositeOperation='lighter';ctx.fillStyle=light;ctx.fillRect(X-r,Y-r,2*r,2*r);ctx.globalCompositeOperation='source-over';
  }
 }
 if(wet<.02)return;
 const player=game?.p;
 if(player&&game.s.base['r'+World.key(round(player.x/3),round(player.z/3))])return;
 // Três planos de garoa com rajadas. Os respingos pertencem à cena 3D.
 const scale=clamp(c.height/820,.63,1.66),wind=.136+.085*sin(t*.76)+.035*sin(t*1.77);
 const bearing=(env?.right[0]??1)*wind+(env?.right[2]??0)*.12;
 const drift=59*sin(.8*t)*scale;
 for(let layer=0;layer<(opt.low?2:3);layer++){
  const count=[214,124,39][layer]*(opt.low?.55:1)*min(1,c.width/1280);
  ctx.strokeStyle='rgba(211,232,245,'+wet*[.17,.284,.39][layer]+')';
  ctx.lineWidth=scale*[.68,1,1.44][layer];ctx.beginPath();
  for(let j=0;j<count;j++){
   const id=layer*240+j,speed=scale*(470+layer*392+(id*217%323));
   const travel=t*speed+id*427.32,y=travel%(c.height+53)-32;
   const x=((id*257.21+drift+travel*.071+layer*71)%(c.width+80)+c.width+80)%(c.width+80)-40;
   const h=(.009+layer*.0046)*speed;
   ctx.moveTo(x,y);ctx.lineTo(x+bearing*h,y+h);
  }
  ctx.stroke();
 }
}
let last=-100,paused=-100;
function loop(ms){
 const elapsed=ms-last;
 if(elapsed<(scene.soft?(game?40:75):opt.low?32:game?15:30)){requestAnimationFrame(loop);return}
 let dt=min(.089,elapsed*.001);last=ms;const t=ms*.001;
 if(section&&!link&&!['new','join'].includes(section)&&ms-paused<110){requestAnimationFrame(loop);return}
 paused=ms;
 if(game){
  const g=game,p=g.p;
  const input={f:(+!!held.KeyW)-(+!!held.KeyS),a:(+!!held.KeyD)-(+!!held.KeyA),run:!!(held.ShiftLeft||held.ShiftRight),jump:!!(held.Space||g.jumpPress),down:!!held.KeyQ,channel:!!(!p.swim&&swing&&!section&&!g.part&&['staff','bow'].includes(p.tool)),yaw:p.yaw,pitch:p.pitch};
  if(!section||link){
   if(drawing&&(!p.swim||p.pilot||g.part))stopDraw();
   if(p.swim){
    if(p.pilot&&swing&&!section&&!g.part&&!(p.seaCD>0)&&g.sim.sea.weapon(p)&&(!p.pilot||p.battery>=3)){
     cmd('marineHit');
     if(g.away)p.seaCD=.16;
    }
   }else if(swing&&!['staff','bow'].includes(p.tool)&&!section&&p.cd<.12&&!g.motion.cycle)cmd('hit');
   for(let left=dt;left>0;left-=.025){
    let d=min(.025,left);
    if(!g.away){g.sim.tick(d,input,link?.input()||{});g.mobs=g.sim.mobs}
    else{
     link.predict(g,input,d);p.cd=max(0,p.cd-d);World.advanceTime(g.s,d);
     // Apenas os relógios de animação avançam entre pacotes. O anfitrião resolve o impacto.
     g.sim.sea.poseTick(p,d);
     if(g.other){
      g.other.seaCD=max(0,(g.other.seaCD||0)-d);
      g.other.guardPose=max(0,(g.other.guardPose||0)-d);
      if(g.other.priming&&Ocean.drawTime[g.other.priming])g.other.seaDraw=min(1,g.other.seaDraw+d/Ocean.drawTime[g.other.priming]);
     }
    }
   }
   g.jumpPress=false;
   if((p.casts||0)!==g.lastCast){
    if(g.lastCast!==undefined&&!g.motion.cycle)Motion.begin(g.motion,p.spell==='dart'?'dart':'staff');
    g.lastCast=p.casts||0;
   }
   if((p.releases||0)!==g.lastArrow){
    if(g.lastArrow!==undefined&&!g.motion.cycle)Motion.begin(g.motion,'bow');
    g.lastArrow=p.releases||0;
   }
   Motion.update(g.motion,p,input,dt);
   if(link)input.pose=Motion.snapshot(g.motion,p,input);
   link?.step(input);
   if(g.other){
    const other=g.other,om=g.remoteMotion??=Motion.create();
    Motion.receive(om,other,g.away?other.pose:link?.input()?.pose,dt);
    if(other.contact&&other.contact.id!==om.contactId){
     if(om.contactId!==undefined&&distance(p,other.contact)<48)Motion.burst(om,other.contact,'hit');
     om.contactId=other.contact.id;
    }else if(!other.contact)om.contactId=0;
   }else g.remoteMotion=null;
  }
  if(link&&['trade','build','craft','bag','grimoire','villager'].includes(section)){
   const stamp=g.s.day+JSON.stringify([p.known,p.slots,p.spell,p.tempered,p.bag])+p.seen.length+Object.keys(g.s.base).length;
   if(stamp!==g.shopStamp){g.shopStamp=stamp;refresh()}
  }
  if(g.part&&!section&&held.KeyR&&['chest','bench','fire','lamp','altar','forge'].includes(g.part)){
   g.spinDelay-=dt;if(g.spinDelay<=0)g.rot=(g.rot+dt*.94)%4;
  }
  g.preview=g.part?g.sim.plan(p,g.part,g.rot):null;
  if(ms-lastHUD>85){hud(g);lastHUD=ms}
  damage=max(0,damage-dt*2.4);$('red').style.opacity=damage;
 }
 Catalog.animate(t);
 const sky=scene.frame(t,game,opt,dt);
 if(game?.flicker>ms)$('shade').style.background='radial-gradient(ellipse,transparent 54%,rgba(79,255,236,'+(.15+.1*sin(t*3))+'))';
 else $('shade').style.background='';
 const underRock=game&&game.w.regions.cavern(game.p.x,game.p.z)?.ceiling;
 const frost=game&&game.w.regions.zone(game.p.x,game.p.z)?.k===2;
 weather(t,underRock||frost||game?.p.dive?0:sky.rain,sky.env);
 if(t-lastSound>.115){audio.ambient(t,underRock||frost||game?.p.dive?0:sky.rain,sky.day,game,opt.rainVolume??55);lastSound=t}
 requestAnimationFrame(loop);
}
try{
 Cloud.init();lobby();scene=Scene(view);requestAnimationFrame(loop);
}catch(e){
 modal('error','Gráficos 3D indisponíveis','<p>'+esc(e.message)+'</p><p>Abra em um PC com WebGL e aceleração gráfica ativos.</p>');
}

