import {normalizeLogin} from '../public/accounts.mjs';
import {createPlayer,createPending,mergePending,setPlayerPortrait,moveOwned,viewForAccount,validateMasterState} from './game.mjs';
import {log} from '../public/engine.mjs';
const base=Deno.env.get('SUPABASE_URL')!,secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const enc=new TextEncoder(),hex=(b:ArrayBuffer|Uint8Array)=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const rand=(n:number)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async(s:string)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
async function passwordHash(p:string,s:string){const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(s),iterations:600000},k,256))}
function same(a:string,b:string){if(a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
class Problem extends Error{status:number;constructor(message:string,status=400){super(message);this.status=status}}
async function db(path:string,opts:RequestInit={}){const r=await fetch(base+'/rest/v1/'+path,{...opts,headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json',Prefer:'return=representation',...opts.headers}});if(!r.ok){if(r.status===409)throw new Problem('Já existe um cadastro com este identificador.',409);console.error('DB',r.status);throw new Problem('Não foi possível acessar a mesa.',503)}const txt=await r.text();return txt?JSON.parse(txt):null}
const filter=(key:string,val:string)=>key+'='+encodeURIComponent('eq.'+val);
const getAccount=async(login:string)=>(await db('rpg_accounts?'+filter('login',login)+'&limit=1'))[0];
const readBoard=async()=> (await db('rpg_campaign?id=eq.1&select=rev,state,pending_characters'))[0];
async function updateBoard(row:any,state:any,pending=row.pending_characters||[]){const result=await db('rpg_campaign?id=eq.1&rev=eq.'+row.rev,{method:'PATCH',body:JSON.stringify({state,pending_characters:pending,rev:row.rev+1})});return result?.[0]}
async function session(login:string){const token=rand(32);await db('rpg_sessions',{method:'POST',body:JSON.stringify({token_hash:await hash(token),login,expires_at:new Date(Date.now()+7*86400000).toISOString()})});return token}
async function authorize(req:Request){const token=req.headers.get('authorization')?.replace(/^Bearer /i,'')||'';if(!/^[a-f0-9]{64}$/.test(token))throw new Problem('Entre na sua conta.',401);const th=await hash(token),sess=(await db('rpg_sessions?'+filter('token_hash',th)+'&limit=1'))[0];if(!sess||new Date(sess.expires_at).getTime()<Date.now())throw new Problem('Sua sessão expirou. Entre novamente.',401);const a=await getAccount(sess.login);if(!a)throw new Problem('Conta não encontrada.',401);return {...a,th}}
function goodPassword(p:any){if(typeof p!=='string'||p.length<6||p.length>128)throw new Problem('A senha deve ter de 6 a 128 caracteres.')}
const allowed=new Set(['https://rpg-live.vercel.app','http://localhost:4173','http://127.0.0.1:4173']);
const mediaTypes=new Set(['image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/wav','audio/ogg','audio/mp4','audio/x-wav']);
async function storage(path:string,opts:RequestInit={}){return fetch(base+'/storage/v1/'+path,{...opts,headers:{apikey:secret,Authorization:'Bearer '+secret,...opts.headers}})}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin')||'',cors={'Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://rpg-live.vercel.app','Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const response=(body:any,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});if(req.method!=='POST')return response({error:'Método inválido'},405);
 try{
 const actionParam=new URL(req.url).searchParams.get('action');
 const input=['upload','portrait'].includes(actionParam||'')?{action:actionParam}:await req.json(),action=input.action;
 if(action==='login'||action==='register'){
  const login=normalizeLogin(input.login),password=input.password;goodPassword(password);
  const attempts=await db('rpc/rpg_attempt',{method:'POST',body:JSON.stringify({p_login:login})});if(attempts>15)throw new Problem('Muitas tentativas. Aguarde alguns minutos.',429);
  let a=await getAccount(login);
  if(action==='register'){if(a)throw new Problem('Identificador já cadastrado. Entre com sua senha.',409);const salt=rand(16),digest=await passwordHash(password,salt);a=(await db('rpg_accounts',{method:'POST',body:JSON.stringify({login,salt,digest,role:'player'})}))[0]}
  else if(!a||!same(await passwordHash(password,a.salt),a.digest))throw new Problem('Identificador ou senha incorretos.',401);
  return response({token:await session(a.login),login:a.login,role:a.role});
 }
 const a=await authorize(req),master=a.role==='master';if(action==='me')return response({login:a.login,role:a.role});
 if(action==='logout'){await db('rpg_sessions?'+filter('token_hash',a.th),{method:'DELETE'});return response({ok:true})}
 if(action==='password'){goodPassword(input.password);if(!same(await passwordHash(String(input.oldPassword||''),a.salt),a.digest))throw new Problem('Senha atual incorreta.',403);const salt=rand(16);await db('rpg_accounts?'+filter('login',a.login),{method:'PATCH',body:JSON.stringify({salt,digest:await passwordHash(input.password,salt)})});return response({ok:true})}
 if(action==='upload'||action==='portrait'){if(action==='upload'&&!master)throw new Problem('Somente o mestre envia arquivos.',403);const type=req.headers.get('content-type')||'';if(!mediaTypes.has(type)||(action==='portrait'&&!type.startsWith('image/')))throw new Problem('Formato não suportado.');const bytes=await req.arrayBuffer();if(bytes.byteLength>(action==='portrait'?3:30)*1024*1024)throw new Problem(action==='portrait'?'Retrato acima de 3 MB.':'Arquivo acima de 30 MB.');const id=crypto.randomUUID();const r=await storage('object/rpg-media/'+id,{method:'POST',headers:{'Content-Type':type},body:bytes});if(!r.ok)throw new Problem('Falha ao enviar o arquivo.',503);return response({url:'cloud-media:'+id})}
 if(action==='asset'){if(!/^[a-f0-9-]{36}$/.test(input.id))throw new Problem('Arquivo inválido.');const r=await storage('object/sign/rpg-media/'+input.id,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600})});if(!r.ok)throw new Problem('Arquivo não encontrado.',404);const data=await r.json();return response({url:base+'/storage/v1'+data.signedURL})}
 if(action==='get'){const row=await readBoard();return response({rev:row.rev,rolls:row.state?.onlineRolls||[],...viewForAccount(row.state,a.login,master&&input.master===true,row.pending_characters)})}
 if(action==='init'||action==='put'){
  if(!master)throw new Problem('Somente o mestre administra a mesa.',403);
  for(let i=0;i<4;i++){const row=await readBoard();
   if(action==='init'&&row.state)return response({rev:row.rev,state:row.state});
   if(action==='put'&&row.rev!==input.rev)throw new Problem('A mesa mudou. Recarregue antes de editar novamente.',409);
   const state=validateMasterState(structuredClone(input.state));if(action==='init')mergePending(state,row.pending_characters||[]);const next=await updateBoard(row,state,action==='init'?[]:row.pending_characters);if(next)return response({rev:next.rev,state:next.state});if(action==='put')break;
  }throw new Problem('A mesa mudou. Tente novamente.',409);
 }
 if(!['create','move','roll','portrait-update'].includes(action))throw new Problem('Ação desconhecida.');
 for(let i=0;i<4;i++){const row=await readBoard();let st=row.state,pending=row.pending_characters||[];
  if(!st){
   if(master||!['create','portrait-update'].includes(action))throw new Problem('Aguarde o mestre abrir a mesa.',409);
   if(action==='create')pending=createPending(pending,a.login,input.draft||{});else setPlayerPortrait(null,pending,a.login,input.portrait);
   const next=await updateBoard(row,null,pending);if(next)return response({rev:next.rev,...viewForAccount(null,a.login,false,next.pending_characters)});continue;
  }
  if(action==='create'){if(master)throw new Problem('Crie a ficha no painel do mestre.');createPlayer(st,a.login,input.draft||{})}
  if(action==='portrait-update'){if(master)throw new Problem('Use o painel do mestre.');setPlayerPortrait(st,pending,a.login,input.portrait)}
  if(action==='move'){if(master)throw new Problem('Use o painel do mestre para movimentar.');st=moveOwned(st,a.login,input)}
  if(action==='roll'){const t=st.tokens.find((t:any)=>t.kind==='player'&&(master?t.id===input.actorId:t.accountLogin===a.login));if(!master&&!t)throw new Problem('Crie seu personagem primeiro.');if(![6,20].includes(input.sides)||!Number.isInteger(input.n)||input.n<1||input.n>input.sides||typeof input.id!=='string'||input.id.length>80)throw new Problem('Rolagem inválida.');st.onlineRolls=(st.onlineRolls||[]).filter((m:any)=>m.id!==input.id);const m={type:'dice-roll',id:input.id,sides:input.sides,n:master?input.n:1+crypto.getRandomValues(new Uint32Array(1))[0]%input.sides,seed:Number(input.seed)>>>0,actorId:t?.id||null,name:t?.name||'Mestre',origin:master?'master':'player',time:Date.now()};st.onlineRolls=[m,...st.onlineRolls].slice(0,12);log(st,m.name+' · D'+m.sides+' · '+m.n)}
  const next=await updateBoard(row,st,pending);if(next)return response({rev:next.rev,...viewForAccount(next.state,a.login,master,next.pending_characters),rolls:next.state.onlineRolls||[]});
 }
 throw new Problem('A mesa está ocupada. Tente novamente.',409);
 }catch(e){return response({error:e instanceof Error?e.message:'Falha inesperada'},e instanceof Problem?e.status:400)}
});
