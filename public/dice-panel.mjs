import {animateDie,drawIdleDice} from './dice.mjs';
import {die} from './rules.mjs';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HISTORY='rpg-live-roll-history-v2';
let queue=Promise.resolve(),channel,onlineSender,projection=false,hideTimer,pending=0,players=()=>[],history=[],seen=new Set();
export function validRoll(m){return m?.type==='dice-roll'&&[6,20].includes(m.sides)&&Number.isInteger(m.n)&&m.n>=1&&m.n<=m.sides&&Number.isInteger(m.seed)&&m.seed>=0&&m.seed<=4294967295&&['master','player'].includes(m.origin)}
export function recentRolls(items,roll,max=6){return [roll,...items.filter(v=>v.id!==roll.id)].slice(0,max)}
function getHistory(){try{const list=JSON.parse(localStorage.getItem(HISTORY)||'[]');return Array.isArray(list)?list.filter(validRoll).slice(0,6):[]}catch{return[]}}
function renderHistory(){const box=$('diceHistory');if(!box)return;box.innerHTML=history.length?history.map(m=>'<div class="dice-history-row"><span title="'+esc(m.name)+'">'+esc(m.name||'Mestre')+'</span><small>D'+m.sides+'</small><strong>'+m.n+'</strong><time>'+esc(new Date(m.time||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))+'</time></div>').join(''):'<p class="hint">Nenhuma rolagem ainda.</p>';const last=history[0];$('diceDockLast').textContent=last?(last.name||'Mestre')+' · '+last.n:''}
function remember(m){history=recentRolls(getHistory(),m);try{localStorage.setItem(HISTORY,JSON.stringify(history))}catch{}renderHistory()}
export function refreshDiceActors(preferred){const select=$('diceActor');if(!select)return;const old=preferred??select.value,roster=players().filter(t=>t.kind==='player');const options=projection?'<option value="">Escolha quem vai rolar</option>':'<option value="">Mestre</option>';select.innerHTML=options+roster.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('');if(roster.some(t=>t.id===old))select.value=old;else if(projection&&roster.length===1)select.value=roster[0].id;else select.value='';}
export function selectedDiceActor(){return players().find(t=>t.kind==='player'&&t.id===$('diceActor')?.value)}
export function setupDicePanel({player=false,bus,onPlayerRoll,getPlayers=()=>[],sendOnline=null}={}){
 projection=player;channel=bus;onlineSender=sendOnline;players=getPlayers;history=getHistory();
 document.body.insertAdjacentHTML('beforeend',`<button id="diceDock" class="dice-dock" aria-label="Abrir mesa de dados" aria-expanded="false">🎲 <span>Dados <small id="diceDockLast"></small></span></button>
 <section id="ruleDialog" class="dice-panel dice-dialog" aria-label="Mesa de dados" hidden>
 <header class="dice-panel-head"><div><h2 id="ruleTitle">Mesa de dados</h2><p id="ruleSubtitle">Rolagem livre</p></div><button id="ruleClose" aria-label="Minimizar dados" title="Minimizar dados">−</button></header>
 <label class="dice-actor-label">Quem está rolando?<select id="diceActor" aria-label="Personagem que está rolando"></select></label>
 <div class="dice-tray-tools"><div class="dice-pickers"><button data-rule="d20" class="die-picker"><span class="die-icon d20-icon">20</span><b>D20</b></button><button data-rule="d6" class="die-picker"><span class="die-icon d6-icon">6</span><b>D6</b></button></div><span class="dice-status" id="diceStatus">Pronto para rolar</span></div>
 <div class="dice-tray" id="diceTray"><canvas id="diceBox" width="680" height="340" aria-label="Bandeja de dados tridimensionais"></canvas><div id="diceImpact" aria-hidden="true"></div></div><div id="diceResult" aria-live="polite">Escolha D20 ou D6.</div><p id="ruleError" class="error" role="alert"></p>
 <details id="diceHistoryDetails" open><summary>Últimas 6 rolagens</summary><div id="diceHistory"></div></details>
 ${player?'':'<details id="diceActions" hidden><summary>Ações do personagem selecionado</summary><div id="ruleSummary"></div><div id="ruleActions"></div></details>'}</section>`);
 $('diceDock').onclick=()=>{refreshDiceActors();openDicePanel()};$('ruleClose').onclick=()=>closeDicePanel();
 drawIdleDice($('diceBox'));refreshDiceActors();renderHistory();
 if(player){$('ruleDialog').addEventListener('click',e=>{const action=e.target.closest('[data-rule]')?.dataset.rule;if(!action||pending)return;const t=selectedDiceActor();if(!t){$('ruleError').textContent='Selecione seu personagem antes de rolar.';$('diceActor').focus();return}$('ruleError').textContent='';const sides=action==='d6'?6:20,n=die(sides);rollShared(n,sides,'D'+sides+' · '+n,t)})}
 channel?.addEventListener('message',e=>{const m=e.data;if(!validRoll(m)||typeof m.id!=='string'||seen.has(m.id))return;seen.add(m.id);if(seen.size>250)seen.delete(seen.values().next().value);if(!player&&m.origin==='player'){const t=players().find(t=>t.kind==='player'&&t.id===m.actorId);if(!t)return;m.name=t.name}enqueue(m,'D'+m.sides+' · '+m.n).then(()=>{if(!player&&m.origin==='player')onPlayerRoll?.(m)})});
}
export function openDicePanel(){clearTimeout(hideTimer);$('ruleDialog').hidden=false;$('diceDock').hidden=true;$('diceDock').setAttribute('aria-expanded','true')}
export function closeDicePanel(){if(pending)return;$('ruleDialog').hidden=true;$('diceDock').hidden=false;$('diceDock').setAttribute('aria-expanded','false')}
export function diceBusy(){return pending>0}
function enqueue(m,title){
 pending++;const promise=queue.catch(()=>{}).then(async()=>{clearTimeout(hideTimer);openDicePanel();const panel=$('ruleDialog'),btns=[...panel.querySelectorAll('button,select')],disabled=btns.map(b=>b.disabled);btns.forEach(b=>b.disabled=true);const source=m.name||'Mestre';$('diceStatus').textContent='Rolando D'+m.sides+'…';$('diceResult').textContent=source+' está rolando D'+m.sides+'…';$('diceResult').dataset.outcome='neutral';$('diceImpact').textContent='';
 try{await animateDie($('diceBox'),m.sides,m.n,m.seed,{onImpact:i=>{const impact=$('diceImpact');impact.textContent='IMPACTO '+i;impact.classList.remove('impact-flash');void impact.offsetWidth;impact.classList.add('impact-flash');$('diceStatus').textContent='Ricochete '+i+' / 4'}});$('diceStatus').textContent='D'+m.sides+' · '+m.n;$('diceResult').textContent=source+' · '+title;$('diceResult').dataset.outcome=/falh/i.test(title)?'fail':/sucesso|acerto/i.test(title)?'success':'neutral';remember(m)}finally{pending--;btns.forEach((b,i)=>b.disabled=disabled[i]);if(projection&&!pending)hideTimer=setTimeout(closeDicePanel,12000)}
 });queue=promise;return promise
}
export async function rollShared(n,sides,title,actor){const t=actor??selectedDiceActor(),seed=crypto.getRandomValues(new Uint32Array(1))[0],m={type:'dice-roll',id:crypto.randomUUID(),n,sides,seed,origin:projection?'player':'master',actorId:t?.kind==='player'?t.id:null,name:t?.kind==='player'?String(t.name).slice(0,60):'Mestre',time:Date.now()};seen.add(m.id);if(onlineSender){try{const result=await onlineSender(m);Object.assign(m,result||{});if(projection)title='D'+m.sides+' · '+m.n}catch(e){$('ruleError').textContent=e.message;return}}else channel?.postMessage(m);return enqueue(m,title)}
export function syncOnlineRolls(rolls,initial=false){for(const m of [...rolls].reverse()){if(!validRoll(m)||seen.has(m.id))continue;seen.add(m.id);if(initial||Date.now()-m.time>15000)remember(m);else enqueue(m,'D'+m.sides+' · '+m.n)}if(seen.size>250)seen=new Set([...seen].slice(-120))}
