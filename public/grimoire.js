'use strict';
const Grimoire=(()=>{
 const {spells,runes,forge}=Arcana;
 const symbols={
  dart:'M5 10h15L29 4 35 10 29 16 20 10M2 26h14l9-6 6 6-6 6-9-6M11 18h8M8 34h8',
  bloom:'M20 35V17M11 25h18M4 18Q0 3 20 15Q42 3 35 18M8 31Q20 42 32 31M20 13Q11 2 20 2Q29 2 20 13Z',
  well:'M36 23Q37 6 21 5Q6 4 4 20Q4 35 18 36Q31 37 32 24Q33 12 22 11Q10 10 10 20Q10 30 20 30Q27 30 26 22Q25 16 20 17Q15 17 17 22L21 23',
  energy:'M20 3 7 20h9l-3 17 19-21H21l5-13Z',
  ice:'M20 2v36M4 11l32 18M4 29l32-18M15 6l5 5 5-5M15 34l5-5 5 5M5 17l6-2-1-6M30 31l-1-6 6-2M10 31l1-6-6-2M35 17l-6-2 1-6',
  ember:'M18 3Q29 11 25 20Q31 17 31 12C45 35 19 43 10 32Q1 24 12 12Q11 20 16 21Q21 14 18 3ZM20 22Q29 31 20 36Q11 31 20 22Z',
  storm:'M7 24Q-1 18 8 13Q11 4 20 8Q28 4 33 15Q42 21 31 25M20 14l-9 14 9-2-3 12 13-18-10 2 4-8Z',
  mend:'M5 36Q8 23 26 15M9 29C2 9 26 12 35 4Q37 33 9 29ZM21 20v8M15 23v-5',
  gale:'M3 14h21c10 0 8-13 0-9l-2 3M4 20h28c8 0 6-11 1-9M11 26h12c11 0 7 14-1 9l-1-2'
 };
 const glyph=k=>'<svg viewBox="0 0 40 40" class="sigil" aria-hidden="true" style="color:'+spells[k].color+'"><path d="'+symbols[k]+'"/></svg>';
 const price=cost=>'<div class="ingredients">'+Object.entries(cost).map(([k,v])=>'<span class="'+((game.p.bag[k]||0)<v?'missing':'')+'">'+icon(k)+names[k]+' <b>'+(game.p.bag[k]||0)+' / '+v+'</b></span>').join('')+'</div>';
 const submit=(op,label,off=false)=>'<button class="primary action" data-do="'+op+'" '+(off?'disabled':'')+'>'+label+'</button>';
 function book(k){
  const p=game.p;
  if(!Object.hasOwn(spells,k))k=p.spell;
  game.rune=k;
  const spell=spells[k],learned=k==='energy'||p.known.includes(k),equipped=k==='energy'||p.slots.includes(k);
  const bench=game.sim.by(p,'bench',Infinity)||game.s.sharedBench;
  const altar=game.sim.by(p,'altar',4.5),tier=Arcana.tier(k),ready=altar||tier===1&&bench;
  let actions=learned?
   (equipped?submit('selectSpell:'+k,p.spell===k?'Selecionado':'Usar no cajado',p.spell===k):'')+
   (k==='energy'?'':btn('bind:'+k,equipped?'Retirar dos espaços':'Equipar feitiço','','action')):
   price(spell.cost)+submit('inscribe:'+k,altar?'Gravar na mesa':tier>1?'Aproxime-se da mesa':bench?'Gravar na bancada':'Construa uma bancada',!ready||!World.enough(p,spell.cost)||p.raid);
  const cards=Object.entries(spells).map(([id,o])=>{
   const tag=id==='energy'?'Padrão':p.slots.includes(id)?'Espaço '+(p.slots.indexOf(id)+1):p.known.includes(id)?'Aprendido':'Para aprender';
   return '<button class="runeCard '+(k===id?'picked':'')+'" data-do="magic:'+id+'" style="--glow:'+o.color+'">'+glyph(id)+'<b>'+o.name+'</b><small>'+tag+'</small></button>';
  }).join('');
  const belt=Array.from({length:4},(_,i)=>p.slots[i]?btn('magic:'+p.slots[i],glyph(p.slots[i])+spells[p.slots[i]].name):'<span>Vazio</span>').join('');
  const body=Catalog.topBar(true)+'<div class="runeBook"><div><div class="row"><h2>Grimório</h2><small>'+p.slots.length+' de 4 espaços</small></div><div class="beltRunes">'+belt+'</div><div class="runeGrid">'+cards+'</div>'+
   '<p>Crie runas com materiais, encontre-as nas criaturas ou visite Lia na vila. O Pulso está sempre disponível.</p></div>'+
   '<aside class="spellSide" style="--glow:'+spell.color+'"><div class="amulet">'+glyph(k)+'</div><h2>'+spell.name+'</h2><small>'+(k==='dart'?'Automático  ·  ':spell.time.toLocaleString('pt-BR')+' s de carga  ·  ')+(spell.damage?spell.damage.toLocaleString('pt-BR')+' de dano':k==='bloom'?'Cura':'Controle')+' · '+spell.cd.toLocaleString('pt-BR')+' s de recarga'+'</small><p>'+spell.desc+'</p>'+(k==='energy'?'':'<small>'+['','I • Bancada ou mesa','II • Mesa de feitiços','III • Mesa e material raro'][tier]+'</small>')+actions+
   '<small>8 para equipar o cajado • Z para trocar</small></aside></div>';
  modal('grimoire','Grimório',body,true,true);
 }
 function route(){
  const p=game.p,v=game.w.land.nearest(p.x,p.z);
  if(!v)return '';
  const dx=v.x-p.x,dz=v.z-p.z;
  const dir=['N','NE','L','SE','S','SO','O','NO'][(round(atan2(dx,-dz)*4/PI)+8)%8];
  return '<div class="route"><div class="eyebrow">Vila mais próxima</div><h3>'+v.name+'  ·  '+round(hypot(dx,dz))+' m '+dir+'</h3><b>X '+v.x+' &nbsp; Z '+v.z+'</b><p>Ivo melhora espadas com diamante. Lia ensina feitiços em troca de vidro de lua.</p></div>';
 }
 function villager(){
  const p=game.p,t=aim();
  if(!t||!['smith','sage'].includes(t.k)){if(section==='villager')back();return}
  const smith=t.k==='smith';
  const body='<div class="eyebrow">'+t.village+'</div>'+(smith?
   '<div class="smithArt">'+Catalog.thumb('sword')+'<b>Espada de diamante</b><small>36 → 56 de dano</small></div>'+
   '<p>“Procure uma camada azul entre 6 e 11 metros abaixo da serra. Traga a gema e sua espada solar.”</p>'+
   (p.tempered?'<strong>Espada melhorada</strong>':price(forge)+submit('temper',p.bag.sword?'Melhorar espada':'Fabrique a espada solar',!p.bag.sword||p.raid||!World.enough(p,forge))):
   '<p>“Eu leio a luz presa no vidro. Traga três pedaços e ensino uma runa à sua escolha.”</p>'+price({glass:3})+
   '<div class="tutor">'+runes.map(id=>'<button data-do="learn:'+id+'" '+(p.known.includes(id)||!World.enough(p,{glass:3})||p.raid?'disabled':'')+'>'+glyph(id)+'<div><b>'+spells[id].name+(p.known.includes(id)?' · Aprendido':'')+'</b><small>'+spells[id].desc+'</small></div></button>').join('')+'</div>');
  modal('villager',names[t.k],body+btn('back','Voltar','','action'));
 }
 function hud(g){
  const p=g.p,h=$('spellHUD');
  if(p.swim){h.hidden=true;return}
  if(p.tool==='bow'&&!g.part){
   h.hidden=false;
   const hint=!p.bag.arrow?'C → Armas • Fabrique flechas':p.pull?'Solte para disparar':'Segure para mirar';
   set('spellHUD','<div style="--glow:#ffd678"><div class="runeSlots"><b>'+(names[p.bowStyle]||'Arco do vale')+'</b><kbd>'+(p.bag.arrow||0)+' flechas</kbd></div><div class="charge"><i style="width:'+Math.round(100*(p.pull||0))+'%"></i></div><small>'+hint+'</small></div>');return;
  }
  h.hidden=p.tool!=='staff'||!!g.part;
  if(h.hidden)return;
  const k=p.spell,s=spells[k],cd=max(p.castCD||0,p.cool?.[k]||0);
  const msg=k==='dart'?'Segure para disparar • 2 por segundo':cd>0?'Recarga '+cd.toFixed(1).replace('.',',')+' s':p.latch?'Solte o clique':p.charge?'Canalizando':'Segure o clique';
  const power=cd>0?1-cd/s.cd:k==='dart'?1:(p.charge||0)/s.time;
  set('spellHUD','<div style="--glow:'+s.color+'"><div class="runeSlots">'+['energy',...p.slots].map(id=>'<span class="'+(id===k?'current':'')+'">'+glyph(id)+(p.cool?.[id]>.01?'<em>'+Math.ceil(p.cool[id])+'</em>':'')+'</span>').join('')+
   '<b>'+s.name+'</b><kbd>Z</kbd></div><div class="charge"><i style="width:'+clamp(power*100,0,100)+'%"></i></div><small>'+msg+' &nbsp; · &nbsp; G Grimório</small></div>');
 }
 return {book,villager,hud,route,glyph};
})();
