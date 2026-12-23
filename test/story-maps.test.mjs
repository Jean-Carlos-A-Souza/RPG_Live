import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapters,chapterGroups,buildChapter,prepareStory,openChapter,upgradeStory,STORY_VERSION} from '../public/story.mjs';
import {makeScene} from '../public/catalog.mjs';
import {activate,publicState,key} from '../public/engine.mjs';
test('all campaign maps and groups are available, all routes reach their intended maps',()=>{
 assert.equal(chapters.length,16);
 assert.equal(new Set(chapterGroups.flatMap(g=>g.ids)).size,16);
 const s=prepareStory(makeScene('forest'));
 const all={...s.scenes,[s.sceneId]:s};
 for(const c of chapters){assert.ok(existsSync(new URL('../public'+c.map,import.meta.url)));assert.ok(all[c.id]);assert.ok(all[c.id].events.filter(e=>e.type==='passage').every(e=>all[e.targetScene]));assert.ok(all[c.id].tokens.filter(t=>t.kind==='enemy').every(t=>t.hidden));}
 for(const id of ['story-crypt','story-catacombs'])assert.ok(all[id].events.some(e=>e.targetScene==='story-ritual'));
 assert.equal(all['story-cemetery'].fog,true);assert.ok(all['story-cemetery'].walls.length>10);
});
test('common encounter reveals living minions, boss remains concealed until presentation',()=>{
 let s=prepareStory(makeScene('forest'));s=openChapter(s,'story-goblins');s.fog=false;
 const boss=s.tokens.find(t=>t.id.endsWith('-boss'));
 const encounter=s.events.find(e=>e.type==='combat');
 assert.ok(boss.hidden);assert.ok(publicState(s).tokens.every(t=>t.kind!=='enemy'));
 activate(s,encounter);assert.ok(boss.hidden);assert.ok(s.tokens.filter(t=>t.kind==='enemy'&&t!==boss).every(t=>!t.hidden));
 const e=s.events.find(e=>e.type==='boss');boss.hp-=2;activate(s,e);assert.equal(boss.hidden,false);assert.equal(s.boss.hp,boss.hp);assert.equal(s.boss.maxHp,boss.maxHp);
});
test('migration adds maps without resetting player progress or started encounter',()=>{
 let s=prepareStory(makeScene('forest'));s=openChapter(s,'story-ambush');
 const e=s.events.find(e=>e.type==='combat');activate(s,e);const enemy=s.tokens.find(t=>t.kind==='enemy');enemy.hp=1;s.story.done.push('story-road');s.story.version=2;
 delete s.scenes['story-cemetery'];delete s.scenes['story-catacombs'];
 const originalTokens=s.tokens.map(t=>t.id);
 upgradeStory(s);assert.equal(s.story.version,STORY_VERSION);assert.deepEqual(s.tokens.map(t=>t.id),originalTokens);assert.equal(enemy.hp,1);assert.equal(enemy.hidden,false);assert.ok(e.fired);assert.ok(s.story.done.includes('story-road'));assert.ok(s.scenes['story-cemetery']);assert.ok(s.scenes['story-catacombs']);
});
