import {normalizeLogin,findOwned} from '../public/accounts.mjs';
import {cells,key,inScene,move,reveal,log,publicState} from '../public/engine.mjs';
import {switchScene,followTransition,ensureCatalog} from '../public/catalog.mjs';
import {buildSheet,classes,characterPortrait} from '../public/rules.mjs';
const validPortrait=v=>typeof v==='string'&&/^cloud-media:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
export function buildPlayer(login,draft){
 const name=String(draft.name||'').trim().slice(0,60);if(!name)throw Error('Informe o nome do personagem.');
 const {classId,perks,talents,spells,weapon}=draft;const attrs=Object.fromEntries(['for','des','con','int','pre'].map(k=>[k,draft.attrs?.[k]]));if(!Array.isArray(perks)||!Array.isArray(talents)||!Array.isArray(spells))throw Error('Ficha incompleta.');const sheet=buildSheet({classId,attrs,perks,talents,spells,weapon});
 return {id:crypto.randomUUID(),kind:'player',accountLogin:normalizeLogin(login),name,bio:String(draft.bio||'').trim().slice(0,400),role:classes[classId].name,color:/^#[0-9a-f]{6}$/i.test(draft.color)?draft.color:'#e9ad61',sheet,maxHp:sheet.maxHp,hp:sheet.maxHp,portrait:validPortrait(draft.portrait)?draft.portrait:'/portraits-'+classes[classId].portrait+'.webp'};
}
export function placePlayer(state,t){
 const c=cells(state.size).filter(c=>!state.walls.includes(key(c.q,c.r))&&!state.tokens.some(t=>inScene(t,state)&&t.q===c.q&&t.r===c.r)).sort((a,b)=>Math.hypot(a.x-600,a.y-650)-Math.hypot(b.x-600,b.y-650))[0];if(!c)throw Error('Não há espaço livre no mapa.');
 Object.assign(t,{sceneId:state.sceneId,q:c.q,r:c.r,marker:Math.max(0,...state.tokens.filter(t=>t.kind==='player').map(t=>t.marker||0))+1,remaining:state.moveRange});state.tokens.push(t);reveal(state);log(state,t.name+' entrou na aventura');return t;
}
export function createPlayer(state,login,draft){
 const old=findOwned(state,login);if(old?.sheet)throw Error('Sua conta já tem um personagem.');
 const next=buildPlayer(login,draft);
 if(old){const {id,kind,accountLogin,...profile}=next;Object.assign(old,profile);return old}
 return placePlayer(state,next);
}
export function createPending(pending,login,draft){if(pending.some(t=>t.accountLogin===login))throw Error('Sua conta já tem um personagem.');return [...pending,buildPlayer(login,draft)]}
export function mergePending(state,pending){for(const t of pending){const old=findOwned(state,t.accountLogin);if(!old)placePlayer(state,structuredClone(t));else if(!old.sheet){const {id,kind,accountLogin,...profile}=t;Object.assign(old,profile)}}return state}
export function setPlayerPortrait(state,pending,login,portrait){if(!validPortrait(portrait))throw Error('Retrato inválido.');const t=state?findOwned(state,login):pending.find(t=>t.accountLogin===login);if(!t)throw Error('Crie seu personagem primeiro.');t.portrait=portrait;return t}
export function moveOwned(state,login,{id,q,r,sceneId}){const p=findOwned(state,login);if(!p||p.id!==id)throw Error('Você só pode mover seu próprio personagem.');if(state.controlMode==='auto')throw Error('Movimentação por câmera está ativa.');if((p.sceneId||state.sceneId)!==sceneId)throw Error('Personagem está em outro cenário.');const prev=state.sceneId;if(sceneId!==prev)state=switchScene(state,sceneId,null,{scope:'view'});const result=move(state,id,q,r);if(!result.ok)throw Error(result.reason);if(state.nextScene)state=followTransition(state);else if(state.sceneId!==prev)state=switchScene(state,prev,null,{scope:'view'});if(state.boss?.tokenId){const t=state.tokens.find(t=>t.id===state.boss.tokenId);if(t)state.boss.hp=t.hp}return state}
function ownedView(t,pending=false){if(!t)return null;const {id,name,sheet,sceneId,kind,portrait,bio,role,color,hp,maxHp,marker}=t;return {id,name,sheet,sceneId,kind,portrait:characterPortrait(t)||portrait,bio,role,color,hp,maxHp,marker,pending}}
export function viewForAccount(state,login,master=false,pending=[]){if(!state){const t=pending.find(t=>t.accountLogin===login);return {state:null,owned:ownedView(t,true),party:pending.map(({id,name,portrait,bio,role,sheet})=>({id,name,portrait,bio,role,classId:sheet?.classId,level:sheet?.level}))}}const t=findOwned(state,login);return {state:master?state:publicState(state),owned:ownedView(t)}}
export function validateMasterState(next){if(!next||!Array.isArray(next.tokens)||!Array.isArray(next.events)||!Array.isArray(next.walls)||!next.sceneId||!Number.isFinite(next.size)||next.size<18||next.size>75)throw Error('Campanha inválida.');const used=new Set();for(const t of next.tokens){delete t.controlPin;if(t.kind==='player'&&t.accountLogin){t.accountLogin=normalizeLogin(t.accountLogin);if(used.has(t.accountLogin))throw Error('Um jogador não pode ter duas fichas.');used.add(t.accountLogin)}}return ensureCatalog(next)}
