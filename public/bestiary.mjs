import {cells,inScene,key,log} from './engine.mjs';
const types=[
 ['skeleton','Esqueleto','Mortos-vivos',6,'Combatente'],
 ['goblin','Goblin','Humanoides',5,'Saqueador'],
 ['rabbit','Coelho assassino','Feras',4,'Fera agressiva'],
 ['wolf','Lobo','Feras',8,'Predador'],
 ['dularank','Dularank','Monstruosidades',22,'Fera de carapaça'],
 ['skeleton-archer','Arqueiro esqueleto','Mortos-vivos',6,'Atirador'],
 ['zombie','Zumbi','Mortos-vivos',12,'Morto errante'],
 ['assassin','Assassino humano','Humanoides',10,'Emboscador'],
 ['hobgoblin','Hobgoblin','Humanoides',14,'Guerreiro'],
 ['troll','Troll','Monstruosidades',32,'Brutamontes'],
 ['wyvern','Wyvern','Dragões',40,'Predador alado'],
 ['dragon','Dragão','Dragões',80,'Chefe'],
 ['mage','Mago humano','Humanoides',14,'Conjurador'],
 ['royal-guard','Guarda real','Humanoides',18,'Guarda','npc'],
 ['fire-elemental','Elemental de fogo','Elementais',12,'Espírito elemental'],
 ['ice-elemental','Elemental de gelo','Elementais',16,'Espírito elemental'],
 ['bat','Morcego gigante','Voadores',5,'Voador · baixo'],
 ['griffin','Grifo','Voadores',22,'Voador · médio'],
 ['roc','Roc da tempestade','Voadores',60,'Voador · difícil'],
 ['spider','Aranha venenosa','Venenosos',10,'Veneno'],
 ['serpent','Serpente venenosa','Venenosos',14,'Veneno'],
 ['dog','Cão de caça','Companheiros',9,'Pet','npc']
];
export const bestiary=types.map(([id,name,category,hp,role,kind='enemy'])=>({id,name,category,hp,role,kind,portrait:'/bestiary-'+id+'.webp'}));
export const creature=id=>bestiary.find(t=>t.id===id);
export function spawnCreature(s,id,q,r,{hidden=true,hp,kind,tokenId}={}){
 const model=creature(id);if(!model)return {ok:false,reason:'Criatura inexistente'};
 if(!cells(s.size).some(c=>c.q===q&&c.r===r)||s.walls.includes(key(q,r)))return {ok:false,reason:'Hexágono inválido ou bloqueado'};
 if(s.tokens.some(t=>inScene(t,s)&&t.q===q&&t.r===r))return {ok:false,reason:'Hexágono ocupado'};
 let name=model.name,n=2;while(s.tokens.some(t=>t.name===name))name=model.name+' '+n++;
 const maxHp=Math.max(1,Math.min(9999,Math.floor(Number(hp)||model.hp))),type=['enemy','npc'].includes(kind)?kind:model.kind;
 const token={id:tokenId||globalThis.crypto.randomUUID(),name,kind:type,sceneId:s.sceneId,q,r,hp:maxHp,maxHp,hidden:Boolean(hidden),role:model.role,portrait:model.portrait,creatureId:id,color:type==='npc'?'#83bfd1':'#dc7776',important:type==='npc',known:false};
 s.tokens.push(token);log(s,'Inserido: '+name);return {ok:true,token};
}
