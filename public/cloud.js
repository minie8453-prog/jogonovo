'use strict';
// Apenas a chave publicável. A sessão do dono é usada só com a API do Supabase.
const Cloud=(()=>{
 const origin='https://ixtttajywyspyfqpdczu.supabase.co',apikey='sb_publishable_5csjqkGOIIGYdWO3Z1APig_oR8mDVzX';
 const table='/rest/v1/avesso_worlds',jobs=new Map(),states=new Map();
 let session,refresh,rows=[],busy=false;
 const account=()=>session?.user?.id;
 const config=id=>read('sync.'+id,null);
 const enabled=id=>!!account()&&config(id)?.owner===account();
 function remember(data){
  session=data?{user:{id:data.user.id,email:data.user.email},access_token:data.access_token,
   refresh_token:data.refresh_token,expires_at:Date.now()+data.expires_in*1000}:null;
  write('account',session);
 }
 async function call(path,method='GET',data=null,token=null){
  const headers={apikey,'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(path.startsWith(table)&&method!=='GET')headers.Prefer='return=representation';
  const r=await fetch(origin+path,{method,headers,body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(15000)});
  const value=await r.json().catch(()=>null);
  if(!r.ok){
   if(r.status===429)throw Error('Aguarde antes de tentar de novo.');
   if(r.status===401||value?.code==='refresh_token_not_found')throw Error('Entre novamente para sincronizar.');
   if(value?.code==='email_not_confirmed')throw Error('Confirme seu e-mail antes de entrar.');
   if(value?.code==='invalid_credentials')throw Error('Confira o e-mail e a senha.');
   throw Error('Não foi possível concluir. Confira a conexão e os dados.');
  }
  return value;
 }
 async function access(){
  if(!session)throw Error('Entre para ver seus mundos.');
  if(session.expires_at<Date.now()+60000){
   const prev=session;
   refresh??=call('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:prev.refresh_token})
    .then(next=>{if(prev===session)remember(next)}).finally(()=>refresh=null);
   await refresh;
  }
  return session?.access_token;
 }
 async function request(path,method,data){
  const owner=account(),token=await access();
  if(!token||account()!==owner)throw Error('Entre de novo.');
  return call(table+path,method,data,token);
 }
 // Fila por mundo. Duas abas com a mesma revisão não podem sobrescrever
 // o progresso uma da outra. Em conflito as duas cópias são preservadas.
 function sync(id,world){
  if(!enabled(id))return;
  const job=jobs.get(id)||{};
  job.next=JSON.stringify(world);
  if(job.running)return job.running;
  jobs.set(id,job);
  job.running=(async()=>{
   while(job.next&&enabled(id)){
    const c=config(id),snapshot=job.next;job.next=null;
    if(job.last===snapshot)continue;
    states.set(id,'Salvando na nuvem…');
    const state=JSON.parse(snapshot),v=c.revision;
    const data={title:state.title,state,revision:v+1,saved_at:new Date().toISOString()};
    const created=!v;
    if(created)data.world_id=c.id;
    const q=created?'?select=revision':'?world_id=eq.'+c.id+'&revision=eq.'+v+'&select=revision';
    const result=await request(q,created?'POST':'PATCH',data);
    if(!enabled(id)||config(id).id!==c.id)break;
    if(!result?.length){
     write('sync.'+id,null);
     states.set(id,'Outra cópia foi alterada. Seu progresso local foi mantido.');
     note(states.get(id));break;
    }
    c.revision=result[0].revision;
    if(!write('sync.'+id,c))throw Error('Espaço local insuficiente.');
    job.last=snapshot;states.set(id,'Salvo na nuvem · '+new Date().toLocaleTimeString('pt-BR'));
   }
  })().catch(e=>{
   states.set(id,'Cópia local mantida. Sincronização pendente.');
   if(!job.warned){job.warned=true;note(states.get(id)+' '+e.message)}
  }).finally(()=>job.running=null);
  return job.running;
 }
 function menu(){
  if(session===undefined)session=read('account',null);
  let body='<p>O anfitrião salva a paisagem, as construções e o progresso de cada jogador. O amigo continua pelo mesmo navegador. O mundo só fica aberto enquanto o anfitrião joga.</p>';
  if(!account()){
   body+='<label>E-mail<input id="mail" type="email" autocomplete="email" maxlength="254"></label><label>Senha<input id="pass" type="password" autocomplete="current-password" maxlength="128" placeholder="Pelo menos 8 caracteres"></label><div class="stack">'+btn('cloud:login','Entrar','','primary')+btn('cloud:signup','Criar conta')+'</div><small>Ao criar a conta, verifique seu e-mail. Entre novamente aqui após confirmar.</small>';
  }else{
   body+='<p>'+esc(session.user.email)+'</p><div class="stack">';
   if(game&&!game.away){
    body+='<small>'+esc(states.get(slot)||(enabled(slot)?'Sincronização ativa':'Somente neste navegador'))+'</small>';
    body+=btn('cloud:backup',enabled(slot)?'Sincronizar agora':'Ativar salvamento na nuvem','home','primary');
    if(enabled(slot))body+=btn('cloud:disable','Pausar e manter cópia local');
   }else if(!game){
    body+=btn('cloud:list','Meus mundos na nuvem','home','primary');
    if(rows.length)body+='<small>Carregar cria uma cópia neste navegador e mantém a sincronização.</small>';
    for(const [i,row] of rows.entries())body+=btn('restoreCloud:'+i,esc(row.title)+' · '+new Date(row.saved_at).toLocaleString('pt-BR'),'play');
    body+='<small>Em uma partida sua, abra P → Nuvem para ativar o salvamento.</small>';
   }
   body+=btn('cloud:logout','Sair da conta','exit')+'</div>';
  }
  modal('cloud','Mundos na nuvem',body+btn('back','Voltar','','action'));
 }
 async function handle(op,k){
  if(busy)return;
  if(!k){menu();return}
  busy=true;
  try{
   if(k==='login'||k==='signup'){
    const email=$('mail').value.trim(),password=$('pass').value;
    if(!email.includes('@')||password.length<8)throw Error('Informe seu e-mail e uma senha de pelo menos 8 caracteres.');
    const result=await call('/auth/v1/'+(k==='login'?'token?grant_type=password':'signup'),'POST',{email,password});
    if(!result?.access_token){note('Confira o e-mail de confirmação e depois entre aqui.');return}
    remember(result);
   }else if(k==='logout'){
    const token=session.access_token;remember(null);rows=[];jobs.clear();states.clear();
    call('/auth/v1/logout?scope=local','POST',null,token).catch(()=>{});
   }else if(k==='list'){
    rows=await request('?select=world_id,title,saved_at&order=saved_at.desc');
    if(!rows.length)note('Nenhum mundo salvo na nuvem ainda.');
   }else if(op==='restoreCloud'&&!game){
    const id=rows[+k].world_id;
    const [row]=await request('?select=state,revision&world_id=eq.'+id);
    if(section!=='cloud'||game)return;
    if(!row||!validSave(row.state))throw Error('Cópia inválida.');
    const name='world'+Date.now();
    if(!write(name,row.state))throw Error('Sem espaço no navegador.');
    write('sync.'+name,{id,owner:account(),revision:row.revision});
    load(name);return;
   }else if(k==='backup'&&game&&!game.away){
    if(!enabled(slot)){
     jobs.delete(slot);
     if(!write('sync.'+slot,{id:crypto.randomUUID(),owner:account(),revision:0}))throw Error('Sem espaço no navegador.');
    }
    save();await jobs.get(slot)?.running;
   }else if(k==='disable'&&slot){
    write('sync.'+slot,null);jobs.delete(slot);states.delete(slot);
   }
   if(section==='cloud')menu();
  }catch(e){note(e.message||'Falha de conexão. O mundo local continua disponível.')}
  finally{busy=false}
 }
 return {handle,sync,init:()=>{session=read('account',null)}};
})();
