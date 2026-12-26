'use strict';
const Expedition=(()=>{
 const paths={
  sea:'Procure coral na areia e pérolas com o caranguejo da ilha central.',
  grove:'Umbra guarda o selo das raízes. Procure a clareira entre os cedros antigos.',
  snow:'Encontre Neval no pinhal e conquiste o coração de gelo.',
  cave:'Entre pelo sul, 22 m além do centro. O Vigia protege o núcleo da gruta.'
 };
 function bearing(p,q){
  return ['N','NE','L','SE','S','SO','O','NO'][(8+round(atan2(q.x-p.x,p.z-q.z)*4/PI))%8];
 }
 function compass(g){
  const q=g.track;
  if(!q)return;
  const d=round(distance(g.p,q));
  if(q.title)return [q.title+' · '+d+' m',bearing(g.p,q)+' &nbsp; X '+q.x+' &nbsp; Z '+q.z+'<br>'+sailing(q)];
  return [Voyage.biomes[q.kind]+' · '+d+' m',bearing(g.p,q)+' &nbsp; X '+q.x+' &nbsp; Z '+q.z+'<br>'+paths[q.kind]];
 }
 function sailing(q){
  if(q.pocket)return 'Abertura no fundo a '+Math.round(-q.y)+' m. Desça pelo centro e nade para o lado. Para sair, volte ao centro e suba com Espaço.';
  if(q.kind==='reef')return 'Rasos de areia e coral • Procure pequenos cardumes entre as colônias.';
  if(q.kind==='meadow')return 'Pradarias abrigadas • O peixe-boi passeia junto ao capim-marinho.';
  if(q.kind==='forest')return 'Algas gigantes • Procure lulas entre as folhas e colete brotos dourados.';
  if(q.kind==='crossing')return 'Mar aberto • Espere entre 7 e 17 m de profundidade. A baleia percorre o canal em um minuto.';
  if(q.kind==='grotto')return 'Túnel de coral • Entre pelo norte ou sul a 7 m e procure o peixe-vitral.';
  if(q.kind==='volcano')return 'Gruta vulcânica • Entrada a 63 m pelo norte ou sul. Leve o Náutilo e cuidado com a serpe.';
  if(q.kind==='vault')return 'Entrada a '+(-q.y-3)+' m de profundidade. Aproxime-se pelo norte ou pelo sul, a 12 m do centro.';
  if(q.kind==='islet')return 'Ilha costeira • Pare aqui para respirar e repor a bateria.';
  return 'Continente • '+['Vales da origem','Neve e pinhais','Bosques de cedros gigantes','Praias tropicais'][q.k];
 }
 function waters(p,w){
  const route=w.ocean.route(p.x,p.z);
  game.targets.push(...route);
  return '<div class="journey seaChart"><div class="eyebrow">Travessias &nbsp; / &nbsp; '+p.logs.length+' de '+Ocean.species.length+' espécies</div><h3>Diário de bordo</h3>'+
   '<p>Fabrique o veleiro em C · Viagem e pressione N na superfície. Para mergulhar, comece em C · Mergulho. Vista as peças em I · Vestir. Entre na água e segure Q para descer ou Espaço para subir. Nade na direção da mira. E registra animais e coleta materiais. J embarca e desembarca. K troca a bateria. L controla a lanterna.</p>'+
   '<p>Use R ou a roda para alternar entre a lança e o arpão. Clique e solte para atacar. Segure para carregar a lança (0,72 s) ou o arpão (1,12 s). Solte para ganhar alcance e dano. O botão direito afasta predadores e consome 30 de fôlego. A concha de choque amplia a proteção. No Náutilo, o sonar gasta 3 s de bateria por tiro e a defesa gasta 6 s.</p>'+
   route.map(q=>{
    const active=game.track?.kind===q.kind&&q.x===game.track.x&&q.z===game.track.z;
    return '<div class="destination"><div><b>'+q.title+'</b><small>'+bearing(p,q)+' &nbsp; '+round(distance(p,q))+' m &nbsp; · &nbsp; X '+q.x+' &nbsp; Z '+q.z+'</small><small>'+sailing(q)+'</small></div>'+btn('track:'+(active?'':q.kind),active?'Retirar':'Marcar')+'</div>';
   }).join('')+'<h3>Vida marinha</h3><p>Uma nova espécie vale 18 XP. Ao registrar oito, ganhe três pérolas. Com 16, ganhe três prismas abissais. Complete o diário e receba três diamantes.</p>'+
   Ocean.labels.slice(0,9).map((label,j)=>'<div class="destination"><div><b>'+label+'</b><small>'+Ocean.species.map(([name,zone],i)=>zone!==j?'':p.logs.includes(i)?'✓ '+name:'?').filter(Boolean).join(' &nbsp; · &nbsp; ')+'</small></div></div>').join('')+'</div>';
 }
 function air(p){
  if(!p.swim&&!p.pilot)return '';
  const bar=(label,amount,total,unit)=>'<div class="bar">'+label+'<i><b style="background:'+(amount<13?'#ff8466':'#7de9f8')+';width:'+Math.ceil(100*amount/total)+'%"></b></i><strong>'+unit+'</strong></div>';
  const on=Ocean.powered(p);
  return bar('Ar',on?Ocean.capacity(p):p.air,Ocean.capacity(p),on?'∞':Math.ceil(p.air)+' s')+
   (p.pilot?bar('Carga',p.battery,Ocean.charge,Math.ceil(p.battery)+' s'):'');
 }
 function dive(g){
  const p=g.p,sea=g.sim.sea,y=p.y+1.55,depth=max(0,round(-y)),tool=sea.weapon(p),pick=sea.focus(p);
  const depthZone=g.w.ocean.zone(p.x,y,p.z,g.w.height(p.x,p.z));
  const area=p.dive?Ocean.labels[depthZone]:'Superfície';
  set('location','<b>'+area+' &nbsp; · &nbsp; '+depth+' m</b><br><small>'+(p.pilot?'Náutilo · '+(Ocean.powered(p)?'Faróis ligados':'Sem energia'):Ocean.lit(p)?'Lanterna ligada':'Mergulho livre')+' &nbsp; · &nbsp; Dia '+g.s.day+'</small>');
  if(!g.track&&!p.raid)set('objective','<b>Diário de bordo &nbsp; '+p.logs.length+' / '+Ocean.species.length+'</b>'+(!p.dive?'Segure Q para mergulhar. Marque uma ilha ou uma gruta no atlas com M.':'Aponte para uma espécie e pressione E. Use M para escolher a próxima travessia.'));
  let hint='';
  if(pick){
   const v=pick.v;
   hint=pick.op==='scan'?'<strong>'+Ocean.species[v.kind][0]+'</strong> · '+v.hp+' PV<br>'+(p.logs.includes(v.kind)?'✓ Registrado':'<kbd>E</kbd> Registrar'):'<kbd>E</kbd> Coletar '+names[v.kind];
  }else if(sea.close(p))hint='<kbd>J</kbd> Embarcar no Náutilo';
  if(p.pilot&&p.battery<1)hint='Sem energia &nbsp; · &nbsp; K trocar bateria &nbsp; · &nbsp; J sair';
  if(!Ocean.powered(p)&&p.dive&&p.air<=12)hint='<strong class="missing">Pouco ar • Segure Espaço para subir</strong>';
  if(!hint&&!p.dive&&p.bag.cutter)hint='<kbd>N</kbd> Assumir o leme';
  if(p.priming&&(p.air>12||!p.dive))hint='<div class="drawMeter '+(p.seaDraw>=1?'ready':'')+'"><i style="width:'+Math.round(p.seaDraw*100)+'%"></i></div>'+hint;
  set('prompt',hint);
  const cooldown=p.ward>0?'Protegido':p.wardCD>0?Math.ceil(p.wardCD)+' s':p.energy<30&&!p.pilot?'Sem fôlego':p.pilot&&p.battery<6?'Sem carga':'Pronta';
  const progress=Math.round(100*(p.seaDraw||0));
  const action=p.priming?(progress===100?'Solte para atacar':'Carregando · '+progress+'%'):p.seaCD>0?'Recarga · '+p.seaCD.toFixed(1)+' s':'Segure e solte · R troca';
  set('quick','<div class="seaBelt"><div>'+icon('wave')+'<span><small>'+(p.pilot?'Clique · −3 s':action)+'</small>'+(p.pilot?'Sonar de impacto':names[tool]||'C · Mergulho')+'</span></div><div>'+icon('shield')+'<span><small>Direito · '+(p.pilot?'−6 s':p.bag.shellGuard?'Concha':'Repulsão')+'</small>'+cooldown+'</span></div></div>');
  set('tips','<kbd>Q</kbd> Descer &nbsp; <kbd>Espaço</kbd> Subir<br><kbd>J</kbd> '+(p.pilot?'Sair':'Embarcar')+' &nbsp; <kbd>K</kbd> Bateria<br><kbd>E</kbd> Coletar &nbsp; <kbd>L</kbd> Luz');
  set('info','<strong>'+(!tool?'Fabrique uma lança':p.pilot?'Náutilo · '+(p.bag.cell||0)+' baterias extras':'Armadura · '+Ocean.defense(p)+'%')+'</strong><br><kbd>I</kbd> Vestir &nbsp; <kbd>C</kbd> Fabricar');
 }
 function chart(){
  const {p,w,s}=game;
  game.targets=w.regions.nearest(p.x,p.z);
  const won=['grove','snow','cave'].filter(k=>s.victories[k]).length;
  return '<div class="journey"><div class="eyebrow">Expedição &nbsp; / &nbsp; '+won+' de 3 guardiões</div><h3>O manto das três luas</h3><p>'+(p.bag.mantle?'Manto equipado. Seu fôlego volta mais rápido e as quedas causam metade do dano.':'Erga uma forja, prepare suas armas e reúna os três troféus e uma pérola. Fabrique o manto em C • Viagem. Os guardiões voltam a cada amanhecer.')+'</p>'+
   game.targets.map(q=>{
    const done=q.k?s.victories[q.kind]:s.discovered.sea;
    const active=game.track?.id===q.id;
    return '<div class="destination"><div><b>'+(done?'✓ ':'')+Voyage.biomes[q.kind]+'</b><small>'+bearing(p,q)+' &nbsp; '+round(distance(p,q))+' m &nbsp; · &nbsp; X '+q.x+' &nbsp; Z '+q.z+'</small><small>'+paths[q.kind]+'</small></div>'+btn('track:'+(active?'':q.kind),active?'Retirar':'Marcar','','')+'</div>';
   }).join('')+'</div>'+waters(p,w)+ledger(p,s.day);
 }
 function ledger(p,day){
  const stats=Hunts.progress(p,day);
  const done=Hunts.trials.filter(([k,,,n])=>stats[k]>=n).length;
  return '<div class="journey trials"><div class="eyebrow">Desafios pessoais &nbsp; · &nbsp; '+done+' / '+Hunts.trials.length+'</div><h3>Caderno de caça</h3><p>'+(p.raid?'Desafios pausados durante a invasão.':game.away?'Volte pelo Tear para somar os feitos e receber as recompensas no seu mundo.':'As recompensas vão direto para a mochila. O progresso fica salvo com o personagem.')+'</p>'+
   Hunts.trials.map(([k,title,desc,n,xp,item,amt])=>'<div class="destination"><div><b>'+title+'</b><small>'+desc+'</small><small>'+xp+' XP &nbsp; · &nbsp; '+amt+' × '+names[item]+'</small></div><b>'+(stats[k]>=n?'✓':stats[k]+' / '+n)+'</b></div>').join('')+'</div>';
 }
 function hud(g){
  const p=g.p,m=g.mobs.find(m=>m.den&&m.hp>0&&distance(p,m)<32),b=m&&Arcana.beasts[m.type];
  const voice=link?.voice?.label;
  set('voiceStatus',voice?esc(voice)+' &nbsp; • &nbsp; T para desligar':link?.connected?'T · Voz por proximidade':'');
  set('boss',b?'<div class="row"><b>'+b.name+'</b></div><i><span style="width:'+clamp(100*m.hp/b.hp,0,100)+'%"></span></i><small>'+Math.ceil(m.hp)+' / '+b.hp+'</small>':'');
 }
 function gear(){
  return '<h3>Caderno de receitas</h3><p>Construa a bancada, a forja e a mesa em B • Oficina. Fique perto da forja para fundir barras. Com a mesa, abra G para gravar magias de níveis II e III. Confira a expedição no atlas com M.</p>'+
   Object.entries(Voyage.items).map(([k,[title,desc,cost]])=>'<details><summary>'+title+'</summary><p>'+desc+'</p>'+(cost?'<small>'+Object.entries(cost).map(([id,n])=>n+' × '+names[id]).join(' &nbsp; • &nbsp; ')+'</small>':'')+'</details>').join('');
 }
 function settings(){
  const ranges=[
   ...Ocean.ranges.map(([id,label,lo,hi,soft,levels])=>[id,label,lo,scene?.soft?soft:hi,levels]),
   ['scale','Resolução interna',55,100,[87,96,100,100]],
   ['rainVolume','Volume da chuva',0,100,[55,55,55,55]]
  ];
  const sliders=ranges.map(([id,label,lo,hi,defaults])=>{
   const unit=['rainVolume','scale'].includes(id)?'%':' m',v=clamp(opt[id]??defaults[scene?.soft?0:opt.quality],lo,hi);
   return '<label><span>'+label+'<output>'+v+unit+'</output></span><input data-setting="'+id+'" data-unit="'+unit+'" type="range" min="'+lo+'" max="'+hi+'" value="'+v+'"></label>';
  }).join('');
  const bits=[['grass','Grama'],['shadows','Sombras'],['rays','Feixes de luz'],['reflections','Reflexos na água']];
  const reach=scene?.soft?'':'<fieldset class="quality"><legend>Distância de visão</legend><div>'+['Curta','Longa','Ampla','Máxima'].map((n,i)=>btn('reach:'+i,n)).join('')+'</div><p>Os atalhos ajustam o horizonte e as criaturas sem aumentar o detalhe de perto.</p></fieldset>';
  return reach+'<div class="tuning">'+sliders+'</div><small>As copas respeitam o alcance dos objetos, e todos respeitam o horizonte. Distâncias maiores exigem mais da placa de vídeo.</small><div class="switches">'+bits.map(([key,v])=>{
   const off=key!=='grass'&&(opt.low||scene?.soft);
   return '<label>'+v+' <input data-setting="'+key+'" type="checkbox" '+(off?'disabled':opt[key]!==false?'checked':'')+'></label>';
  }).join('')+'</div>';
 }
 return {air,dive,chart,compass,hud,settings,gear};
})();
