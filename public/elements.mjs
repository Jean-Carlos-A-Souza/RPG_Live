import {center,inScene,log,reveal} from './engine.mjs';
export const elementInfo={
 fire:{name:'Calor extremo',hint:'−2 PV ao entrar e por turno',color:'#ff873e',damage:2,move:0,vision:0},
 ice:{name:'Frio intenso',hint:'−2 hex de movimento',color:'#8ddafd',damage:0,move:2,vision:0},
 earth:{name:'Terreno instável',hint:'−1 hex de movimento',color:'#e1b173',damage:0,move:1,vision:0},
 storm:{name:'Tempestade elétrica',hint:'−1 PV e −1 hex de visão',color:'#bca3ff',damage:1,move:0,vision:1}
};
export function elementalZone(s,t){if(s.sceneId!=='elemental'||s.elementalEnabled===false||!inScene(t,s))return null;const {x,y}=center(t.q,t.r,s.size);if((x>490&&x<710)||(y>330&&y<430)||y>690)return null;return y<380?(x<600?'fire':'ice'):(x<600?'earth':'storm')}
export function applyElement(s,t,{turn=false,damage=true}={}){
 if(t.kind!=='player'||!inScene(t,s))return;
 const zone=elementalZone(s,t),previous=t.element;t.element=zone;
 if(!zone)return;const e=elementInfo[zone];
 if(turn)t.remaining=Math.max(0,s.moveRange-e.move);
 else if(previous!==zone&&['combat','boss'].includes(s.mode))t.remaining=Math.max(0,(t.remaining??s.moveRange)-e.move);
 if(t.hp>0&&damage&&(turn||previous!==zone)&&e.damage){t.hp=Math.max(0,t.hp-e.damage);log(s,t.name+' · '+e.name+': −'+e.damage+' PV')}
 if(previous!==zone)log(s,t.name+' entrou em '+e.name.toLowerCase());
}
export function effectiveVision(s,t){return Math.max(0,(t.visionOverride??s.vision)+(s.lighting!=='day'&&t.sheet?.talents.includes('visao')?2:0)-(elementInfo[elementalZone(s,t)]?.vision||0))}
export function resetMovement(s){for(const t of s.tokens.filter(t=>t.kind==='player'&&inScene(t,s)))t.remaining=Math.max(0,s.moveRange+(t.sheet?.talents.includes('agil')?1:0)-(t.slow?1:0)-(elementInfo[elementalZone(s,t)]?.move||0))}
export function advanceTurn(s){resetMovement(s);for(const t of s.tokens.filter(t=>t.kind==='player'&&inScene(t,s)))applyElement(s,t,{turn:true});reveal(s);log(s,'Novo turno')}
