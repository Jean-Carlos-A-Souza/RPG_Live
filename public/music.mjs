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
 const data=s.music?.session||{},choice=data.choice||'auto',id=choice==='auto'?automaticTrack(s):choice;
 const track=tracks.find(t=>t.id===id);
 const src=choice==='off'?'':choice==='auto'?(s.music?.[id]||track?.src||''):(track?.src||'');
 const status=choice==='off'?'stopped':(['playing','paused','stopped'].includes(data.status)?data.status:(data.choice?'playing':'stopped'));
 return {src,name:src?(src===track?.src?track.name:'Faixa personalizada'):'Sem música',choice,status,
  startedAt:Number(data.startedAt)||0,offset:Math.max(0,Number(data.offset)||0),
  volume:Math.max(0,Math.min(100,Number(data.volume??s.volume??35)))};
}
function publish(s,session){
 for(const room of [s,...Object.values(s.scenes||{})]){room.music={...room.music,session:{...session}};room.volume=session.volume}
 return s;
}
export function setSoundtrack(s,choice,volume=soundtrack(s).volume,now=Date.now()){
 if(!['auto','off',...tracks.map(t=>t.id)].includes(choice))throw Error('Trilha inválida');
 const old=soundtrack(s),same=choice===old.choice;
 return publish(s,{choice,volume:Math.max(0,Math.min(100,Number(volume)||0)),
  status:choice==='off'?'stopped':same?old.status:'playing',
  startedAt:same?old.startedAt:now,offset:same?old.offset:0});
}
export function playbackPosition(m,now=Date.now()){
 return m.offset+(m.status==='playing'&&m.startedAt?Math.max(0,(now-m.startedAt)/1000):0);
}
export function controlSoundtrack(s,action,now=Date.now()){
 let {choice,status,startedAt,offset,volume}=soundtrack(s);
 if(action==='play'){
  if(status==='playing')return s;
  if(choice==='off')choice='exploration';
  startedAt=now;status='playing';
 }else if(action==='pause'){
  if(status!=='playing')return s;
  offset=playbackPosition({offset,status,startedAt},now);startedAt=0;status='paused';
 }else if(action==='stop'){
  status='stopped';startedAt=0;offset=0;
 }else throw Error('Comando de música inválido');
 return publish(s,{choice,status,startedAt,offset,volume});
}
// Preserve the shared override while entering a different map.
export function carrySoundtrack(from,to){if(from.music?.session){to.music={...to.music,session:{...from.music.session}};to.volume=from.music.session.volume}return to}
