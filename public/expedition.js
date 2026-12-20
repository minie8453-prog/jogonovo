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
  return [Voyage.biomes[q.kind]+' · '+d+' m',bearing(g.p,q)+' &nbsp; X '+q.x+' &nbsp; Z '+q.z+'<br>'+paths[q.kind]];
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
   }).join('')+'</div>'+ledger(p,s.day);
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
   ['viewRange','Horizonte',44,scene?.soft?76:160,[55,88,118]],
   ['detailRange','Objetos detalhados',24,scene?.soft?44:94,[34,51,67]],
   ['treeRange','Copas completas',10,scene?.soft?18:47,[13,24,33]],
   ['rainVolume','Volume da chuva',0,100,[55,55,55]]
  ];
  const sliders=ranges.map(([id,label,lo,hi,defaults])=>{
   const unit=id==='rainVolume'?'%':' m',v=clamp(opt[id]??defaults[opt.quality],lo,hi);
   return '<label><span>'+label+'<output>'+v+unit+'</output></span><input data-setting="'+id+'" data-unit="'+unit+'" type="range" min="'+lo+'" max="'+hi+'" value="'+v+'"></label>';
  }).join('');
  const bits=[['grass','Grama'],['shadows','Sombras'],['rays','Feixes de luz']];
  return '<div class="tuning">'+sliders+'</div><small>As copas respeitam o alcance dos objetos, e todos respeitam o horizonte. Distâncias maiores exigem mais da placa de vídeo.</small><div class="switches">'+bits.map(([key,v])=>{
   const off=key!=='grass'&&(opt.low||scene?.soft);
   return '<label>'+v+' <input data-setting="'+key+'" type="checkbox" '+(off?'disabled':opt[key]!==false?'checked':'')+'></label>';
  }).join('')+'</div>';
 }
 return {chart,compass,hud,settings,gear};
})();
