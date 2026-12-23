import {animateDie,drawIdleDice} from './dice.mjs';
import {die} from './rules.mjs';
const $=id=>document.getElementById(id);
let queue=Promise.resolve(),channel,projection=false,hideTimer,rolling=false,pending=0;
export function validRoll(m){return m?.type==='dice-roll'&&[6,20].includes(m.sides)&&Number.isInteger(m.n)&&m.n>=1&&m.n<=m.sides&&Number.isInteger(m.seed)&&m.seed>=0&&m.seed<=4294967295&&['master','player'].includes(m.origin)}
export function setupDicePanel({player=false,bus,onPlayerRoll}={}){
 projection=player;channel=bus;
 document.body.insertAdjacentHTML('beforeend',`<button id="diceDock" class="dice-dock" aria-label="Abrir mesa de dados" aria-expanded="false">🎲 <span>Dados</span></button>
 <section id="ruleDialog" class="dice-panel dice-dialog" aria-label="Mesa de dados" hidden>
 <header class="dice-panel-head"><div><h2 id="ruleTitle">Mesa de dados</h2><p id="ruleSubtitle">Rolagem livre</p></div><button id="ruleClose" aria-label="Minimizar dados" title="Minimizar dados">−</button></header>
 <div class="dice-tray-tools"><div class="dice-pickers"><button data-rule="d20" class="die-picker"><span class="die-icon d20-icon">20</span><b>D20</b></button><button data-rule="d6" class="die-picker"><span class="die-icon d6-icon">6</span><b>D6</b></button></div><span class="dice-status" id="diceStatus">Pronto para rolar</span></div>
 <div class="dice-tray"><canvas id="diceBox" width="600" height="340" aria-label="Bandeja de dados tridimensionais"></canvas></div><div id="diceResult" aria-live="polite">Escolha D20 ou D6.</div><p id="ruleError" class="error"></p>
 ${player?'':'<details id="diceActions" hidden><summary>Ações do personagem</summary><div id="ruleSummary"></div><div id="ruleActions"></div></details>'}</section>`);
 $('diceDock').onclick=()=>openDicePanel();$('ruleClose').onclick=()=>closeDicePanel();
 drawIdleDice($('diceBox'));
 if(player){$('ruleDialog').addEventListener('click',e=>{const action=e.target.closest('[data-rule]')?.dataset.rule;if(!action||pending)return;const sides=action==='d6'?6:20,n=die(sides);rollShared(n,sides,'D'+sides+' · '+n)})}
 channel?.addEventListener('message',e=>{const m=e.data;if(!validRoll(m))return;if(!player&&m.origin==='player')onPlayerRoll?.(m);enqueue(m,'D'+m.sides+' · '+m.n,m.origin==='player'?'Jogador':'Mestre',true)});
}
export function openDicePanel(){clearTimeout(hideTimer);$('ruleDialog').hidden=false;$('diceDock').hidden=true;$('diceDock').setAttribute('aria-expanded','true')}
export function closeDicePanel(){if(pending)return;$('ruleDialog').hidden=true;$('diceDock').hidden=false;$('diceDock').setAttribute('aria-expanded','false')}
export function diceBusy(){return pending>0}
function enqueue(m,title,source,remote=false){
 pending++;const promise=queue.catch(()=>{}).then(async()=>{clearTimeout(hideTimer);openDicePanel();rolling=true;const panel=$('ruleDialog'),btns=[...panel.querySelectorAll('button')],disabled=btns.map(b=>b.disabled);btns.forEach(b=>b.disabled=true);$('diceStatus').textContent=source+' · rolando D'+m.sides+'…';$('diceResult').textContent='Rolando…';$('diceResult').dataset.outcome='neutral';
 try{await animateDie($('diceBox'),m.sides,m.n,m.seed);$('diceStatus').textContent=source+' · D'+m.sides;$('diceResult').textContent=title;$('diceResult').dataset.outcome=/falh/i.test(title)?'fail':/sucesso|acerto/i.test(title)?'success':'neutral'}finally{rolling=false;pending--;btns.forEach((b,i)=>b.disabled=disabled[i]);if(projection&&!pending)hideTimer=setTimeout(closeDicePanel,7500)}
 });queue=promise;return promise
}
export function rollShared(n,sides,title){const seed=crypto.getRandomValues(new Uint32Array(1))[0],m={type:'dice-roll',n,sides,seed,origin:projection?'player':'master'};channel?.postMessage(m);return enqueue(m,title,projection?'Jogador':'Mestre')}
