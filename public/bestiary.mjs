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
// Defense, attack bonus, damage dice, damage modifier, range, ability, effect.
const profiles={
 skeleton:[11,1,1,0,1,'Estilhaço ósseo','guard'],goblin:[10,1,1,0,1,'Ataque traiçoeiro','strike'],rabbit:[10,1,1,0,1,'Salto feroz','strike'],wolf:[11,2,1,1,1,'Mordida derrubadora','slow'],dularank:[13,3,2,0,1,'Carapaça espinhosa','guard'],'skeleton-archer':[11,2,1,0,6,'Flecha debilitante','slow'],zombie:[9,1,1,1,1,'Agarrão pútrido','slow'],assassin:[12,3,1,2,1,'Lâmina envenenada','poison'],hobgoblin:[13,3,1,2,1,'Golpe de comando','strike'],troll:[12,3,2,1,1,'Regeneração','heal'],wyvern:[14,4,2,1,2,'Ferrão venenoso','poison'],dragon:[15,5,2,3,5,'Sopro dracônico','strike'],mage:[12,3,1,2,5,'Raio arcano','strike'],'royal-guard':[14,3,1,2,1,'Postura defensiva','guard'],'fire-elemental':[12,2,1,1,3,'Chama ardente','strike'],'ice-elemental':[12,2,1,1,3,'Geada paralisante','slow'],bat:[10,1,1,0,1,'Guincho desorientador','slow'],griffin:[13,3,2,0,1,'Investida aérea','strike'],roc:[14,4,2,2,2,'Rajada de vento','slow'],spider:[11,2,1,0,1,'Picada venenosa','poison'],serpent:[12,2,1,1,1,'Bote tóxico','poison'],dog:[11,2,1,0,1,'Mordida','slow']
};
export const monsterEffects={strike:'Ataque normal com +1D6 de dano se acertar.',slow:'Ataque normal; se acertar, reduz movimento em 1 por 2 rodadas.',poison:'Ataque normal; se acertar, veneno: 1 PV por rodada durante 3 rodadas.',guard:'Ganha escudo de 4 PV até ser consumido.',heal:'Recupera 1D6 PV, sem ultrapassar o máximo.'};
export function combatProfile(id){const [defense,attackBonus,damageDice,damageBonus,attackRange,name,effect]=profiles[id]||profiles.goblin;return {defense,attackBonus,damageDice,damageBonus,attackRange,ability:{name,effect,description:monsterEffects[effect],cooldown:3}}}
export const bestiary=types.map(([id,name,category,hp,role,kind='enemy'])=>({id,name,category,hp,role,kind,portrait:'/bestiary-'+id+'.webp',...combatProfile(id)}));
export const creature=id=>bestiary.find(t=>t.id===id);
export function spawnCreature(s,id,q,r,{hidden=true,hp,kind,tokenId}={}){
 const model=creature(id);if(!model)return {ok:false,reason:'Criatura inexistente'};
 if(!cells(s.size).some(c=>c.q===q&&c.r===r)||s.walls.includes(key(q,r)))return {ok:false,reason:'Hexágono inválido ou bloqueado'};
 if(s.tokens.some(t=>inScene(t,s)&&t.q===q&&t.r===r))return {ok:false,reason:'Hexágono ocupado'};
 let name=model.name,n=2;while(s.tokens.some(t=>t.name===name))name=model.name+' '+n++;
 const maxHp=Math.max(1,Math.min(9999,Math.floor(Number(hp)||model.hp))),type=['enemy','npc'].includes(kind)?kind:model.kind;
 const token={id:tokenId||globalThis.crypto.randomUUID(),name,kind:type,sceneId:s.sceneId,q,r,hp:maxHp,maxHp,hidden:Boolean(hidden),role:model.role,portrait:model.portrait,creatureId:id,...combatProfile(id),color:type==='npc'?'#83bfd1':'#dc7776',important:type==='npc',known:false};
 s.tokens.push(token);log(s,'Inserido: '+name);return {ok:true,token};
}
