import {animateDie,drawIdleDice,dieAt} from './dice.mjs';
import {die} from './rules.mjs';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HISTORY='rpg-live-roll-history-v2',PRIVATE_HISTORY='rpg-live-master-private-rolls-v1';
let queue=Promise.resolve(),channel,onlineSender,projection=false,hideTimer,pending=0,sending=false,players=()=>[],history=[],seen=new Set(),usedSeeds=new Set();
function uniqueSeed(){let seed;do{seed=crypto.getRandomValues(new Uint32Array(1))[0]}while(usedSeeds.has(seed));usedSeeds.add(seed);return seed}
export function validRoll(m){return m?.type==='dice-roll'&&[6,20].includes(m.sides)&&Number.isInteger(m.n)&&m.n>=1&&m.n<=m.sides&&Number.isInteger(m.seed)&&m.seed>=0&&m.seed<=4294967295&&['master','player'].includes(m.origin)}
export function recentRolls(items,roll,max=6){return [roll,...items.filter(v=>v.id!==roll.id)].slice(0,max)}
function readHistory(key){try{const list=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(list)?list.filter(validRoll).slice(0,6):[]}catch{return[]}}
export function rollIdentity(actor,visibility='anonymous',isPlayer=false){return isPlayer||visibility==='character'?{actorId:actor?.kind==='player'?actor.id:null,name:actor?.kind==='player'?String(actor.name).slice(0,60):'Anônimo'}:{actorId:null,name:'Anônimo',...(visibility==='private'?{private:true}:{})}}
const displayName=m=>m.private?'Secreta':m.origin==='master'&&!m.actorId?'Anônimo':m.name||'Anônimo';
function getHistory(){const shared=readHistory(HISTORY).filter(m=>!m.private);return (projection?shared:[...shared,...readHistory(PRIVATE_HISTORY)]).sort((a,b)=>b.time-a.time).slice(0,6)}
function renderHistory(){const box=$('diceHistory');if(!box)return;box.innerHTML=history.length?history.map(m=>'<div class="dice-history-row"><span title="'+esc(displayName(m))+'">'+esc(displayName(m))+'</span><small>D'+m.sides+'</small><strong>'+m.n+'</strong><time>'+esc(new Date(m.time||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))+'</time></div>').join(''):'<p class="hint">Nenhuma rolagem ainda.</p>';const last=history[0];$('diceDockLast').textContent=last?displayName(last)+' · '+last.n:''}
function remember(m){if(m.private&&projection)return;const key=m.private?PRIVATE_HISTORY:HISTORY;try{localStorage.setItem(key,JSON.stringify(recentRolls(readHistory(key),m)))}catch{}history=getHistory();renderHistory()}
export function refreshDiceActors(preferred){const select=$('diceActor');if(!select)return;const old=preferred??select.value,roster=players().filter(t=>t.kind==='player');const options=projection?'<option value="">Escolha quem vai rolar</option>':'<option value="">Mestre</option>';select.innerHTML=options+roster.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('');if(roster.some(t=>t.id===old))select.value=old;else if(projection&&roster.length===1)select.value=roster[0].id;else select.value='';}
export function selectedDiceActor(){return players().find(t=>t.kind==='player'&&t.id===$('diceActor')?.value)}
export function setupDicePanel({player=false,bus,onPlayerRoll,getPlayers=()=>[],sendOnline=null}={}){
 projection=player;channel=bus;onlineSender=sendOnline;players=getPlayers;history=getHistory();
 document.body.insertAdjacentHTML('beforeend',`<button id="diceDock" class="dice-dock" aria-label="Abrir mesa de dados" aria-expanded="false">🎲 <span>Dados <small id="diceDockLast"></small></span></button>
 <section id="ruleDialog" class="dice-panel dice-dialog" aria-label="Mesa de dados" hidden>
 <header class="dice-panel-head"><div><h2 id="ruleTitle">Mesa de dados</h2><p id="ruleSubtitle">Rolagem livre</p></div><button id="ruleClose" aria-label="Minimizar dados" title="Minimizar dados">−</button></header>
 <label class="dice-actor-label">Quem está rolando?<select id="diceActor" aria-label="Personagem que está rolando"></select></label>
 ${player?'':'<label class="dice-actor-label">Visibilidade<select id="diceVisibility" aria-label="Visibilidade da rolagem"><option value="anonymous">Anônima · todos veem</option><option value="private">Secreta · só o mestre</option><option value="character">Em nome do personagem</option></select></label>'}
 <div class="dice-tray-tools"><div class="dice-pickers"><button data-rule="d20" class="die-picker"><span class="die-icon d20-icon">20</span><b>D20</b></button><button data-rule="d6" class="die-picker"><span class="die-icon d6-icon">6</span><b>D6</b></button></div><span class="dice-status" id="diceStatus">Pronto para rolar</span></div>
 <div class="dice-tray" id="diceTray"><canvas id="diceBox" width="680" height="340" aria-label="Clique em um dado para lançar" title="Clique diretamente no dado"></canvas><div id="diceImpact" aria-hidden="true"></div></div><div id="diceResult" aria-live="polite">Clique em um dado na bandeja ou escolha D20/D6.</div><p id="ruleError" class="error" role="alert"></p>
 <details id="diceHistoryDetails" open><summary>Últimas 6 rolagens</summary><div id="diceHistory"></div></details>
 ${player?'':'<details id="diceActions" hidden><summary>Ações do personagem selecionado</summary><div id="ruleSummary"></div><div id="ruleActions"></div></details>'}</section>`);
 $('diceDock').onclick=()=>{refreshDiceActors();openDicePanel()};$('ruleClose').onclick=()=>closeDicePanel();
 drawIdleDice($('diceBox'));refreshDiceActors();renderHistory();
 const canvas=$('diceBox'),hit=e=>{const r=canvas.getBoundingClientRect();return dieAt(canvas,(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height)};
 canvas.addEventListener('pointermove',e=>{canvas.style.cursor=!diceBusy()&&hit(e)?'pointer':'default'});
 canvas.addEventListener('click',e=>{if(diceBusy())return;const sides=hit(e);if(sides)document.querySelector('[data-rule="d'+sides+'"]')?.click()});
 if(player){$('ruleDialog').addEventListener('click',e=>{const action=e.target.closest('[data-rule]')?.dataset.rule;if(!action||diceBusy())return;const t=selectedDiceActor();if(!t){$('ruleError').textContent='Selecione seu personagem antes de rolar.';$('diceActor').focus();return}$('ruleError').textContent='';const sides=action==='d6'?6:20,n=die(sides);rollShared(n,sides,'D'+sides+' · '+n,t)})}
 channel?.addEventListener('message',e=>{const m=e.data;if(!validRoll(m)||m.private||typeof m.id!=='string'||seen.has(m.id))return;seen.add(m.id);if(seen.size>250)seen.delete(seen.values().next().value);if(!player&&m.origin==='player'){const t=players().find(t=>t.kind==='player'&&t.id===m.actorId);if(!t)return;m.name=t.name}enqueue(m,'D'+m.sides+' · '+m.n).then(()=>{if(!player&&m.origin==='player')onPlayerRoll?.(m)})});
}
export function openDicePanel(){clearTimeout(hideTimer);$('ruleDialog').hidden=false;$('diceDock').hidden=true;$('diceDock').setAttribute('aria-expanded','true')}
export function closeDicePanel(){if(diceBusy())return;$('ruleDialog').hidden=true;$('diceDock').hidden=false;$('diceDock').setAttribute('aria-expanded','false')}
export function diceBusy(){return pending>0||sending}
function enqueue(m,title){
 pending++;const promise=queue.catch(()=>{}).then(async()=>{clearTimeout(hideTimer);openDicePanel();const panel=$('ruleDialog'),btns=[...panel.querySelectorAll('button,select')],disabled=btns.map(b=>b.disabled);btns.forEach(b=>b.disabled=true);const source=displayName(m);$('diceStatus').textContent='Rolando D'+m.sides+'…';$('diceResult').textContent=source+' está rolando D'+m.sides+'…';$('diceResult').dataset.outcome='neutral';$('diceImpact').textContent='';
 try{await animateDie($('diceBox'),m.sides,m.n,m.seed,{onImpact:(i,total)=>{const impact=$('diceImpact');impact.textContent='IMPACTO '+i;impact.classList.remove('impact-flash');void impact.offsetWidth;impact.classList.add('impact-flash');$('diceStatus').textContent='Ricochete '+i+' / '+total}});$('diceStatus').textContent='D'+m.sides+' · '+m.n;$('diceResult').textContent=source+' · '+title;$('diceResult').dataset.outcome=/falh/i.test(title)?'fail':/sucesso|acerto/i.test(title)?'success':'neutral';remember(m)}finally{pending--;btns.forEach((b,i)=>b.disabled=disabled[i]);if(projection&&!pending)hideTimer=setTimeout(closeDicePanel,12000)}
 });queue=promise;return promise
}
export async function rollShared(n,sides,title,actor){if(sending)return;const t=actor??selectedDiceActor(),seed=uniqueSeed(),visibility=projection?'character':$('diceVisibility')?.value||'anonymous',m={type:'dice-roll',id:crypto.randomUUID(),n,sides,seed,origin:projection?'player':'master',...rollIdentity(t,visibility,projection),time:Date.now()};seen.add(m.id);
 // Private rolls stay solely in the master's browser; never send to board, API or channel.
 if(!m.private){if(onlineSender){sending=true;try{const result=await onlineSender(m);Object.assign(m,result||{});if(projection)title='D'+m.sides+' · '+m.n}catch(e){$('ruleError').textContent=e.message;return}finally{sending=false}}else channel?.postMessage(m)}
 await enqueue(m,title);return m}
export function syncOnlineRolls(rolls,initial=false){for(const m of [...rolls].reverse()){if(!validRoll(m)||m.private||seen.has(m.id))continue;seen.add(m.id);if(initial||Date.now()-m.time>15000)remember(m);else enqueue(m,'D'+m.sides+' · '+m.n)}if(seen.size>250)seen=new Set([...seen].slice(-120))}
