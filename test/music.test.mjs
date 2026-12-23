import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tracks,soundtrack,setSoundtrack} from '../public/music.mjs';
import {makeScene,switchScene} from '../public/catalog.mjs';
import {publicState} from '../public/engine.mjs';
import {viewForAccount} from '../backend/game.mjs';

test('all five built-in tracks exist; automatic selection follows combat and city',()=>{
 for(const t of tracks)assert.ok(readFileSync(new URL('../public'+t.src,import.meta.url)).length>10000);
 const s=makeScene('forest');assert.equal(soundtrack(s).src,tracks[0].src);
 s.mode='combat';assert.equal(soundtrack(s).src,tracks[3].src);
 s.mode='boss';assert.equal(soundtrack(s).src,tracks[4].src);
 const town=makeScene('town');assert.equal(soundtrack(town).src,tracks[1].src);
 s.music.boss='/custom.mp3';assert.equal(soundtrack(s).src,'/custom.mp3');
});
test('master can select a soundtrack independently of combat, for both projection and remote players',()=>{
 let s=makeScene('forest');s.mode='combat';s.scenes={town:makeScene('town')};
 s.tokens.find(t=>t.kind==='player').accountLogin='alice';
 setSoundtrack(s,'boss',42,1000);
 assert.equal(s.mode,'combat');assert.equal(soundtrack(s).startedAt,1000);
 assert.equal(soundtrack(viewForAccount(s,'alice').state).src,tracks[4].src);
 assert.equal(soundtrack(s.scenes.town).src,tracks[4].src);
 s=switchScene(s,'town',null,{scope:'view'});
 assert.equal(soundtrack(publicState(s)).src,tracks[4].src);
 assert.equal(soundtrack(publicState(s)).volume,42);
 s=switchScene(s,'capital',null,{scope:'all'});
 assert.equal(soundtrack(s).src,tracks[4].src);
 setSoundtrack(s,'boss',20,2000);assert.equal(soundtrack(s).startedAt,1000);
 setSoundtrack(s,'off',20,3000);assert.equal(soundtrack(publicState(s)).src,'');
 setSoundtrack(s,'auto',20,4000);assert.equal(soundtrack(s).src,tracks[1].src);
});
