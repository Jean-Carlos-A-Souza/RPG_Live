import test from 'node:test';
import assert from 'node:assert/strict';
import {libraryMaps} from '../public/map-library.mjs';
import {makeScene} from '../public/catalog.mjs';
import {chapters,chapterGroups,prepareStory} from '../public/story.mjs';
import {ambientProfiles,drawAmbient} from '../public/ambient.mjs';
test('one-shot catalog lists all 16 ordered maps before starting without changing the table',()=>{
 const s=makeScene('town'),before=JSON.stringify(s),lib=libraryMaps(s,'oneshot');
 assert.equal(lib.total,16);assert.equal(lib.needsPrepare,true);
 assert.deepEqual(lib.groups.map(g=>g.maps.map(m=>m.id)),chapterGroups.map(g=>g.ids));
 assert.ok(lib.groups.flatMap(g=>g.maps).every(p=>!p.prepared));assert.equal(JSON.stringify(s),before);
 assert.equal(libraryMaps(s,'oneshot','cemiterio').total,1);assert.equal(libraryMaps(s,'oneshot','unknown').total,0);
});
test('prepared chapters can be opened; ordinary map filters remain available',()=>{
 const s=prepareStory(makeScene('town')),lib=libraryMaps(s,'oneshot');
 assert.equal(lib.needsPrepare,false);assert.ok(lib.groups.flatMap(g=>g.maps).every(p=>p.prepared));
 assert.ok(libraryMaps(s,'Florestas').groups[0].maps.every(m=>m.id.startsWith('forest')));
});
test('every campaign map has animation and balanced canvas state across time',()=>{
 for(const {map} of chapters){
  assert.ok(ambientProfiles[map],map);
  const frame=t=>{let level=0;const calls=[];const ctx=new Proxy({},{
   get(o,k){if(k==='save')return ()=>level++;if(k==='restore')return ()=>{level--;assert.ok(level>=0,map)};
    if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});
    if(k in o)return o[k];return (...args)=>{assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite),map);calls.push([k,...args]);};
   },set(o,k,v){o[k]=v;return true;}});
   drawAmbient(ctx,map,t,{naturalWidth:900,naturalHeight:600});assert.equal(level,0,map);return calls;
  };
  const a=frame(.3),b=frame(2.7);assert.ok(a.length>0,map);assert.notDeepEqual(a,b,map);
 }
});
