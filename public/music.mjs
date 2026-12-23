// One shared soundtrack override, independent of map/combat state.
export const tracks = [
 {id:'exploration',name:'Estradas de Valdória',label:'Exploração',src:'/music-exploration.mp3'},
 {id:'town',name:'Luzes de Valdória',label:'Cidade',src:'/music-town.mp3'},
 {id:'danger',name:'Sussurros do Brejo',label:'Suspense',src:'/music-danger.mp3'},
 {id:'combat',name:'Emboscada no Bosque',label:'Combate',src:'/music-combat.mp3'},
 {id:'boss',name:'A Coroa de Cinzas',label:'Chefão',src:'/music-boss.mp3'}
];
export function automaticTrack(s){
 if(s.mode!=='exploration')return s.mode;
 return /^(town|capital|forge|church|market|guild|story-town|story-guild|story-forge|story-church|story-market|story-capital)/.test(s.sceneId||'')?'town':'exploration';
}
export function soundtrack(s){
 const choice=s.music?.session?.choice||'auto',id=choice==='auto'?automaticTrack(s):choice;
 const track=tracks.find(t=>t.id===id);
 const src=choice==='off'?'':choice==='auto'?(s.music?.[id]||track?.src||''):(track?.src||'');
 return {src,name:src?(src===track?.src?track.name:'Faixa personalizada'):'Sem música',choice,startedAt:choice==='auto'?0:s.music?.session?.startedAt||0,volume:Math.max(0,Math.min(100,Number(s.music?.session?.volume??s.volume??35)))};
}
export function setSoundtrack(s,choice,volume=soundtrack(s).volume,now=Date.now()){
 if(!['auto','off',...tracks.map(t=>t.id)].includes(choice))throw Error('Trilha inválida');
 const session={choice,volume:Math.max(0,Math.min(100,Number(volume)||0)),startedAt:s.music?.session?.choice===choice?s.music.session.startedAt:now};
 for(const room of [s,...Object.values(s.scenes||{})]){room.music={...room.music,session:{...session}};room.volume=session.volume}
 return s;
}
// Preserve the shared override while entering a different map.
export function carrySoundtrack(from,to){if(from.music?.session){to.music={...to.music,session:{...from.music.session}};to.volume=from.music.session.volume}return to}
