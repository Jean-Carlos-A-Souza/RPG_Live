import {cells,key,dist,line,inScene} from './engine.mjs';
export function followPets(s,owner,{transition=false,previous}={}){
 if(!owner||owner.kind!=='player'||!inScene(owner,s))return;
 for(const pet of s.tokens.filter(t=>t.kind==='pet'&&t.ownerId===owner.id)){
  if(pet.hp<=0&&!transition)continue;
  const same=(pet.sceneId||s.sceneId)===s.sceneId;
  if(same&&dist(owner,pet)===1)continue;
  const open=cells(s.size).filter(c=>!s.walls.includes(key(c.q,c.r))&&!s.tokens.some(t=>t.id!==pet.id&&inScene(t,s)&&t.q===c.q&&t.r===c.r));
  const candidates=open.filter(c=>dist(c,owner)===1).sort((a,b)=>dist(a,previous||pet)-dist(b,previous||pet));
  const spot=candidates.find(c=>transition||!same||!line(pet,c).slice(1).some(a=>s.walls.includes(key(a.q,a.r))));
  if(spot)Object.assign(pet,{sceneId:s.sceneId,q:spot.q,r:spot.r});
  else if(!same&&transition)Object.assign(pet,{sceneId:s.sceneId,q:owner.q,r:owner.r});
 }
}
