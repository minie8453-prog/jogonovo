'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const W=require('../public/world'),Sim=require('../public/sim'),M=require('../public/motion');
const Art=require('../public/models');

test('movimento contínuo com um impacto por uso mesmo pulando quadros',()=>{
 for(const k of [...W.tools,'fruit','stew']){
  const state=M.create(),p=W.player();p.tool=W.tools.includes(k)?k:'hand';
  let fx=[];
  assert.ok(M.begin(state,k,()=>fx.push('contato'),()=>fx.push('som')));
  assert.ok(!M.begin(state,k));
  const curve=M.tracks[state.cycle.track];
  const near=(curve.hit-.01)*curve.length;
  M.update(state,p,{},near);
  assert.deepEqual(fx,['som']);
  M.update(state,p,{},.087);
  assert.deepEqual(fx,['som','contato']);
  M.update(state,p,{},1);
  assert.deepEqual(fx,['som','contato']);assert.equal(state.cycle,null);
 }
 for(let track in M.tracks){
  const curve=M.tracks[track];
  for(let [u,...q] of curve.keys){
   const v=M.sample(track,u);
   assert.ok(v.every((x,i)=>Math.abs(x-q[i])<1e-6));
   assert.ok(v.every((x,i)=>Math.abs(x-M.sample(track,u-.000001)[i])<.001));
  }
  assert.deepEqual(curve.keys[0].slice(1),curve.keys.at(-1).slice(1));
 }
});
test('espada alterna o corte e reinicia após uma pausa. O rastro permanece finito',()=>{
 const m=M.create(),p=W.player();p.tool='sword';
 for(let [track,wait] of [['sword',.59],['reverse',.6],['sword',2],['sword',.6]]){
  assert.ok(M.begin(m,'sword'));assert.equal(m.cycle.track,track);
  M.update(m,p,{},.204);
  const g=new Art.Mesh();M.trail(g,M.pose(m,p,1),1.78);
  assert.ok(g.a.length>0&&g.a.every(Number.isFinite));M.update(m,p,{},wait);
 }
});
test('trocas em lote são atômicas. Quantidade inválida e preço vencido não debitam',()=>{
 const s=W.fresh(1154,'Prado'),w=W.make(s.seed),game=Sim(s,w),p=s.p;
 Object.assign(p,{x:-8,y:w.height(-8,-6),z:-6,pitch:-.15,bag:{wood:16}});
 assert.equal(game.target(p).k,'shop');
 const buy=(qty,day=s.day)=>game.act(p,{op:'trade',idx:0,qty,day});
 for(let invalid of [0,5,-1,1.5,'2',null,100])buy(invalid);
 buy(3,s.day+1);assert.deepEqual(p.bag,{wood:16});
 buy(3);assert.deepEqual(p.bag,{wood:4,fruit:9});
 buy(2);assert.deepEqual(p.bag,{wood:4,fruit:9});
 buy(1);assert.deepEqual(p.bag,{wood:0,fruit:12});
});
function browser(){
 const events={},elements={},storage={};
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData(f){ctx.last=f}};
 const el=id=>elements[id]??={style:{},dataset:{},id,clientWidth:800,clientHeight:500,focus(){},
   getContext:type=>type==='2d'?ctx:null,addEventListener:(type,f)=>events[id+type]=f};
 const sandbox=vm.createContext({addEventListener(){},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},
   localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
   document:{getElementById:el,querySelectorAll:()=>[],addEventListener:(type,f)=>events[type]=f}});
 sandbox.window=sandbox;
 const run=s=>vm.runInContext(s,sandbox);
 const file=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
 for(const [,name] of file('index.html').matchAll(/<script src="([^"]+)"/g))run(file(name));
 el('seed').value=1154;el('title').value='Vale';el('nickname').value='Lua';
 run("action('new');action('start')");
 return {run,el,events,ctx};
}
test('catálogos, atalhos, encaixe de parede, troca pelo mascate e retorno ao mundo salvo',()=>{
 const {run,events,el}=browser();
 const key=code=>events.keydown({code});
 run("game.sim.act(game.p,{op:'use'});game.p.bag={wood:21,stone:4};game.p.pitch=-.5");
 key('KeyB');assert.equal(run('section'),'build');
 run("action('filter:Abrigo');action('select:floor')");
 assert.match(el('panel').innerHTML,/Posicionar peça/);
 run("action('place:floor')");key('KeyE');
 events.viewwheel({deltaY:16,preventDefault(){}});
 assert.equal(run('game.part'),'wall');key('KeyR');key('KeyE');
 assert.equal(run('Object.keys(game.s.base).length'),2);
 key('Digit0');assert.equal(run('game.part'),'beacon');
 events.viewmousedown({button:2});assert.equal(run('game.part'),'');
 key('KeyC');assert.equal(run('section'),'craft');
 run("action('make:pick');back()");assert.equal(run('game.p.tool'),'pick');
 run("Object.assign(game.p,{x:-8,y:game.w.height(-8,-6),z:-6,pitch:-.15})");
 key('KeyE');assert.equal(run('section'),'trade');
 run("action('offer:0');action('max')");assert.equal(run('game.qty'),3);
 assert.match(el('panel').innerHTML,/Você recebe/);
 run("action('buy:0');back();home();action('continue')");
 assert.equal(run('game.p.bag.wood'),3);assert.equal(run('game.p.bag.fruit'),9);
 assert.equal(run('Object.keys(game.s.base).length'),2);
});
test('todas as miniaturas 3D têm fundo transparente e silhueta visível',()=>{
 const {run,ctx}=browser();
 run("const tile={canvas:{width:96,height:74,getContext:()=>document.getElementById('view').getContext('2d')}};Object.assign(tile,Soft3D(tile.canvas,true))");
 for(const k of [...W.build,...W.tools.slice(1),...W.things]){
  run('Catalog.draw(tile,"'+k+'")');
  const a=ctx.last.data;
  let count=0;for(let j=3;j<a.length;j+=4)if(a[j])count++;
  assert.ok(count>120&&count<.9*96*74,k+' '+count);
 }
});
test('Inventário e Fabricação compartilham o cabeçalho. Um clique inicia o posicionamento',()=>{
 const {run,el}=browser();
 run("game.p.bag={wood:30,stone:6};action('bag')");
 for(const text of ['Inventário','Fabricação','Sem bancada','Equipamento'])assert.ok(el('panel').innerHTML.includes(text));
 run("action('craft')");
 for(const text of ['Início','Ferramentas','Armas','Construções','Comida','Bancada'])assert.ok(el('panel').innerHTML.includes(text));
 run("action('category:Construções');action('filter:Abrigo')");
 assert.match(el('panel').innerHTML,/piece:window/);
 run("action('piece:window')");assert.equal(run('section'),'build');
 run("action('piece:floor')");assert.equal(run('section'),'');assert.equal(run('game.part'),'floor');
});
test('abre o grimório pelo inventário, grava uma runa, seleciona e consulta o atlas',()=>{
 const {run,el,events}=browser();
 run("game.s.base.table={k:'bench',x:25,z:28};game.p.bag={stone:6,glass:4,staff:1};action('bag')");
 assert.match(el('panel').innerHTML,/Grimório/);
 run("action('magic:ice');action('inscribe:ice');action('selectSpell:ice')");
 assert.equal(run('game.p.spell'),'ice');
 assert.match(el('panel').innerHTML,/Selecionado/);
 run("back();equip('staff');hud(game)");
 assert.match(el('spellHUD').innerHTML,/Geada/);
 events.keydown({code:'KeyZ'});assert.equal(run('game.p.spell'),'energy');
 events.keydown({code:'KeyM'});assert.match(el('panel').innerHTML,/Boa Aurora/);
});
test('roda percorre o que está disponível, inclui comida, volta ao começo e respeita menus e construção',()=>{
 const {events,run,el}=browser();
 const scroll=(deltaY,extra={})=>events.viewwheel({deltaY,...extra,preventDefault(){}});
 run('game.p.bag={staff:1,pick:1,fruit:2,wood:10}');
 scroll(100);assert.equal(run('game.p.tool'),'pick');
 scroll(100);assert.equal(run('game.p.tool'),'staff');
 scroll(100);run('hud(game)');assert.ok(run('game.snack'));assert.match(el('prompt').innerHTML,/Comer fruta/);
 assert.equal(run('game.p.bag.fruit'),2);
 events.viewmousedown({button:0});run("Motion.update(game.motion,game.p,{},1)");
 assert.equal(run('game.p.bag.fruit'),1);
 scroll(100);assert.equal(run('game.p.tool'),'hand');assert.ok(!run('game.snack'));
 scroll(-100);scroll(-100);assert.equal(run('game.p.tool'),'staff');
 run("bag()");scroll(-100);assert.equal(run('game.p.tool'),'staff');
 run("back();Catalog.choose('floor')");scroll(100);assert.equal(run('game.part'),'wall');
 events.viewmousedown({button:2});scroll(-1,{timeStamp:10});scroll(-1,{timeStamp:15});
 assert.equal(run('game.p.tool'),'pick');
 scroll(100,{ctrlKey:true});assert.equal(run('game.p.tool'),'pick');
});
test('Opções mantém o nível gráfico, o livro detalha recarga e a barra mostra o tempo restante',()=>{
 const {run,el}=browser();
 run("action('options');action('quality:2')");
 assert.equal(run('opt.quality'),2);assert.equal(run('opt.low'),false);
 assert.match(el('panel').innerHTML,/exigem WebGL/);run("scene.soft=false;options()");assert.match(el('panel').innerHTML,/volumétrica/);
 run("action('quality:0')");
 assert.equal(run('opt.low'),true);
 run("back();action('magic:storm')");
 assert.match(el('panel').innerHTML,/30 s de recarga/);
 run("back();game.p.tool='staff';game.p.spell='storm';game.p.slots=['storm'];game.p.cool.storm=23.5;hud(game)");
 assert.match(el('spellHUD').innerHTML,/Recarga 23,5 s/);
});

test('Atlas marca destino, HUD acompanha e menus apresentam coberturas, equipamentos e níveis de magia',()=>{
 const {run,el}=browser();
 run("atlas()");assert.match(el('panel').innerHTML,/Bosque das Alturas/);
 assert.match(el('panel').innerHTML,/Caderno de caça/);
 assert.match(el('panel').innerHTML,/Eco da gruta/);
 assert.doesNotMatch(el('panel').innerHTML,/undefined/);
 run("action('track:grove');hud(game)");assert.match(el('objective').innerHTML,/Umbra/);
 run("book(true);action('filter:Telhados')");assert.match(el('panel').innerHTML,/Canto em L/);
 run("action('category:Forja')");assert.match(el('panel').innerHTML,/Barra de ferro/);
 run("action('category:Viagem')");assert.match(el('panel').innerHTML,/Asa de brisa/);
 run("action('magic:storm')");assert.match(el('panel').innerHTML,/III • Mesa/);
 run("game.p.bag.saber=1;game.p.bag.sword=1;bag();action('pocket:Equipamento')");
 assert.match(el('panel').innerHTML,/Sabre de coral/);
 run("action('style:saber');hud(game)");assert.match(el('info').innerHTML,/Sabre de coral/);
 run("options()");assert.match(el('panel').innerHTML,/Objetos detalhados/);
 run("back();guide()");assert.match(el('panel').innerHTML,/Arpéu de escalada/);
});


test('Mergulho, slots de roupa, rotas do oceano e barra de combate usam os controles reais',()=>{
 const {run,el,events}=browser(),key=code=>events.keydown({code});
 key('KeyC');run("action('category:Mergulho')");
 assert.match(el('panel').innerHTML,/Arpão de mola/);
 run("Object.assign(game.p.bag,{wood:5,stone:2,fiber:8,headlamp:1,pod:1,speargun:1});action('make:trident');back()");
 key('KeyI');run("action('pocket:Vestir');action('wear:headlamp')");
 assert.match(el('panel').innerHTML,/Reserva de ar/);
 assert.equal(run('game.p.outfit.head'),'headlamp');run('back()');
 key('KeyM');assert.match(el('panel').innerHTML,/Gruta das Lanternas/);run("action('track:vault')");
 run('Object.assign(game.p,{x:393,z:180,y:-6,dive:true,swim:true,battery:145});hud(game)');
 assert.match(el('objective').innerHTML,/Gruta das Lanternas/);
 assert.match(el('vitals').innerHTML,/26 s/);
 key('KeyR');events.viewmousedown({button:0});
 assert.equal(run('game.p.priming'),'speargun');assert.equal(run('game.sim.sea.shots.length'),0);
 events.mouseup({button:0});assert.equal(run('game.sim.sea.shots.length'),1);
 events.viewmousedown({button:2});assert.ok(run('game.p.ward>0'));
 key('KeyJ');run('hud(game)');assert.match(el('quick').innerHTML,/Sonar/);assert.match(el('vitals').innerHTML,/∞/);
 key('KeyJ');assert.ok(run('game.p.moored&&!game.p.pilot'));
});
test('O ateliê salva o visual, e passar o mouse preserva a receita fixada',()=>{
 const {run,events,el}=browser();
 run("home();action('closet');action('look:02');action('look:11');action('look:23');action('look:34');action('dress');action('continue')");
 assert.equal(run('game.p.style.join()'),'2,1,3');assert.equal(run('game.p.color'),4);
 run("action('craft');action('category:Viagem');action('select:cutter')");
 assert.equal(run('game.pick'),'cutter');
 const target={closest:()=>({dataset:{model:'hook'}})};
 events.pointerover?.({target});events.focusin?.({target});
 assert.equal(run('game.pick'),'cutter');
 assert.match(el('panel').innerHTML+el('spec').innerHTML,/class="recipeFoot"><button class="primary action" data-do="make:cutter"/);
 run("action('options');scene.soft=false;action('quality:0');action('reach:2')");
 assert.equal(run('Ocean.graphics(opt).creatureRange'),127);
 assert.equal(run('Ocean.graphics(opt).grassRange'),6);
});
