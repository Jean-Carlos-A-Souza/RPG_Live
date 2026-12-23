import {sceneList} from './catalog.mjs';
import {chapters,chapterGroups,STORY_VERSION} from './story.mjs';
const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function mapCategory(p){return p.id.startsWith('story-')?'Campanha':p.id.startsWith('forest')?'Florestas':/forge|church|market|house|guild/.test(p.id)?'Interiores':/town|capital|goblinvillage/.test(p.id)?'Cidades':/crypt|undead|swamp|elemental/.test(p.id)?'Dungeons':'Personalizados'}
export function libraryMaps(s,group='all',query=''){
 const list=sceneList(s),q=normalize(query.trim()),match=p=>normalize(p.name+' '+p.id).includes(q);
 if(group==='oneshot'||group==='Campanha'){
  const rows=chapterGroups.map(g=>({name:g.name,maps:g.ids.map(id=>{
   const c=chapters.find(ch=>ch.id===id),actual=list.find(p=>p.id===id);
   return {...(actual||{id,name:c.title,map:c.map}),prepared:!!actual,optional:c.optional};
  }).filter(match)})).filter(g=>g.maps.length);
  return {groups:rows,total:rows.reduce((n,g)=>n+g.maps.length,0),needsPrepare:!s.story?.started||s.story.version!==STORY_VERSION};
 }
 const maps=list.filter(p=>(group==='all'||mapCategory(p)===group)&&match(p)).map(p=>({...p,prepared:true}));
 return {groups:[{name:'',maps}],total:maps.length,needsPrepare:false};
}
