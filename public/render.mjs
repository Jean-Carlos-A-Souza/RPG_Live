import {elementInfo,effectiveVision} from './elements.mjs';
import {W,H,center,cells,key,visible,dist,inScene,tokenVisible,knownPoints} from './engine.mjs';
import {resolveAsset} from './web-store.mjs';
import {drawAmbient} from './ambient.mjs';
const cache=new Map();
function random(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
const rand=random(64),trees=Array.from({length:230},()=>({x:rand()*W,y:rand()*H,r:12+rand()*28,k:rand()})).filter(t=>Math.abs(t.y-(310+80*Math.sin(t.x/170)))>67&&Math.abs(t.y-(570-0.32*t.x))>43);
const stones=Array.from({length:90},()=>({x:rand()*W,y:rand()*H,r:2+rand()*5}));
function hex(ctx,x,y,r){ctx.beginPath();for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180;const xp=x+r*Math.cos(a),yp=y+r*Math.sin(a);if(i===0)ctx.moveTo(xp,yp);else ctx.lineTo(xp,yp)}ctx.closePath()}
function image(src){if(!src)return null;if(!cache.has(src)){const img=new Image();cache.set(src,img);resolveAsset(src).then(url=>{img.src=url}).catch(()=>{})}return cache.get(src)}
function background(ctx,s,t){const img=image(s.map);if(img?.complete&&img.naturalWidth){ctx.fillStyle='#0a0d0a';ctx.fillRect(0,0,W,H);ctx.drawImage(img,0,0,W,H);drawAmbient(ctx,s.map,t,img);return}
 if(s.map){ctx.fillStyle='#121a16';ctx.fillRect(0,0,W,H);return}
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#465b37');g.addColorStop(.55,'#667148');g.addColorStop(1,'#263e30');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.lineCap='round';ctx.lineJoin='round';function river(){ctx.beginPath();for(let x=-60;x<=W+70;x+=13){const y=310+80*Math.sin(x/170);x===-60?ctx.moveTo(x,y):ctx.lineTo(x,y)}}
 river();ctx.strokeStyle='#8a8560';ctx.lineWidth=110;ctx.stroke();river();ctx.strokeStyle='#245b65';ctx.lineWidth=83;ctx.stroke();river();ctx.strokeStyle='#45868a';ctx.lineWidth=57;ctx.stroke();ctx.strokeStyle='#9fc6bf50';ctx.lineWidth=2;for(let i=0;i<40;i++){const x=(i*61+t*15)%W,y=310+80*Math.sin(x/170)+Math.sin(i*2)*26;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+19,y+3);ctx.stroke()}
 ctx.beginPath();ctx.moveTo(-30,610);ctx.bezierCurveTo(230,450,450,540,600,360);ctx.bezierCurveTo(800,130,970,230,1250,130);ctx.strokeStyle='#93865a';ctx.lineWidth=62;ctx.stroke();ctx.strokeStyle='#b1a06b';ctx.lineWidth=38;ctx.stroke();
 ctx.save();ctx.translate(594,283);ctx.rotate(.33);ctx.fillStyle='#4c3824';ctx.fillRect(-55,-70,110,140);for(let i=-64;i<65;i+=12){ctx.fillStyle=i%24?'#a47e4d':'#8b6843';ctx.fillRect(-48,i,96,10)}ctx.strokeStyle='#c3a077';ctx.lineWidth=5;ctx.strokeRect(-49,-68,98,136);ctx.restore();
 for(const a of stones){ctx.fillStyle='#a0a58a50';ctx.beginPath();ctx.ellipse(a.x,a.y,a.r*1.6,a.r,0,0,7);ctx.fill()}
 for(const tr of trees){ctx.fillStyle='#0e221c55';ctx.beginPath();ctx.ellipse(tr.x+9,tr.y+12,tr.r*1.1,tr.r*.8,0,0,7);ctx.fill();for(let i=0;i<5;i++){const a=i*1.26+tr.k*4;ctx.fillStyle=['#274833','#34583a','#466742','#3a5e3b','#56764b'][i];ctx.beginPath();ctx.arc(tr.x+Math.cos(a)*tr.r*.48+Math.sin(t*.7+tr.x)*1.5,tr.y+Math.sin(a)*tr.r*.48,tr.r*.65,0,7);ctx.fill()}}
 // independent ambient creatures, deliberately cosmetic
 for(let i=0;i<4;i++){const x=120+i*270+Math.sin(t*.15+i)*38,y=160+i%2*420+Math.cos(t*.2+i)*20;ctx.fillStyle='#aa8357';ctx.beginPath();ctx.ellipse(x,y,10,5,.4,0,7);ctx.fill();ctx.beginPath();ctx.arc(x+10,y-3,4,0,7);ctx.fill()}
 ctx.strokeStyle='#e6e2ca90';ctx.lineWidth=2;for(let i=0;i<5;i++){const x=(t*25+i*217)%W,y=60+(i*113)%H+Math.sin(t+i)*9;ctx.beginPath();ctx.moveTo(x-8,y-4);ctx.quadraticCurveTo(x-3,y-6,x,y+1);ctx.quadraticCurveTo(x+4,y-5,x+8,y-4);ctx.stroke()}
}
export function render(ctx,s,{master=false,preview=false,selected='',showWalls=false,t=0}={}){
 if(s.lighting==='day'&&s.fog)s={...s,fog:false};ctx.clearRect(0,0,W,H);background(ctx,s,t);if(s.lighting==='night'){ctx.fillStyle='rgba(9,20,53,.48)';ctx.fillRect(0,0,W,H)}
 if(s.mode!=='exploration'){ctx.fillStyle=({danger:'#a3732630',combat:'#902b233b',boss:'#42236758'})[s.mode]||'transparent';ctx.fillRect(0,0,W,H)}
 const all=cells(s.size),vis=new Set(s.visible||visible(s)),explored=new Set(s.explored);for(const c of all){const k=key(c.q,c.r);hex(ctx,c.x,c.y,s.size);if(s.grid){const a=(s.gridContrast??70)/100;ctx.strokeStyle='rgba(4,10,12,'+(.25+a*.55)+')';ctx.lineWidth=2.5+a;ctx.stroke();ctx.strokeStyle='rgba(245,238,215,'+(.12+a*.68)+')';ctx.lineWidth=.8+a*.85;ctx.stroke()}if(master&&!preview){if(showWalls&&s.walls.includes(k)){ctx.fillStyle='#eb6d6669';ctx.fill()}if(s.fog&&!vis.has(k)){ctx.fillStyle='#00000030';ctx.fill()}}else if(s.fog&&!vis.has(k)){ctx.fillStyle='#080c0b';ctx.fill();ctx.strokeStyle='#080c0b';ctx.lineWidth=2;ctx.stroke()}}
 if((!master||preview)&&s.fog){ctx.beginPath();ctx.rect(0,0,W,H);for(const c of all){for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180,x=c.x+s.size*Math.cos(a),y=c.y+s.size*Math.sin(a);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath()}ctx.fillStyle='#080c0b';ctx.fill('evenodd')}
 if(master&&!preview&&s.fog){const focus=s.tokens.find(p=>p.id===selected&&p.kind==='player'&&inScene(p,s));if(focus){const range=effectiveVision(s,focus);for(const c of all){if(dist(focus,c)!==range||!vis.has(key(c.q,c.r)))continue;hex(ctx,c.x,c.y,s.size*.94);ctx.strokeStyle='#e2c68880';ctx.lineWidth=1.4;ctx.stroke()}}}
 if(master&&!preview){for(const e of s.events){const p=center(e.q,e.r,s.size);ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle=e.fired&&e.once?'#858f88':e.type==='boss'?'#c68de8':'#f6ce65';ctx.fillStyle='#18211dcc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,s.size*.42,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.fired&&e.once?'✓':e.type==='boss'?'B':e.type==='stairs'?'↕':e.type==='passage'?'➜':'!',0,0);ctx.restore()}}
 if(!master||preview){for(const e of (s.points||[...(s.events?.filter(e=>e.publicPoint)||[]),...knownPoints(s)])){if(s.fog&&!vis.has(key(e.q,e.r)))continue;const p=center(e.q,e.r,s.size);ctx.save();ctx.translate(p.x,p.y);ctx.beginPath();ctx.roundRect(-9,-9,18,18,4);ctx.fillStyle='#172621e8';ctx.fill();ctx.strokeStyle='#e2be7f';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#f4dba6';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.known?'★':'➜',0,0);const label=e.name.replace('Entrar na ','').replace('Entrar no ','').replace('Sair · ','');ctx.font='600 9px system-ui';const w=ctx.measureText(label).width+8;ctx.fillStyle='#13201bea';ctx.fillRect(-w/2,12,w,12);ctx.fillStyle='#f4dba6';ctx.fillText(label,0,18);ctx.restore()}}
 for(const token of s.tokens){if(!inScene(token,s))continue;if((!master||preview)&&!tokenVisible(token,s,vis))continue;const p=center(token.q,token.r,s.size),r=s.size*.57,physical=token.kind==='player'&&s.physical&&(!master||preview);drawToken(ctx,token,p,r,physical,selected===token.id,t)}
 if(s.weather==='rain'){ctx.strokeStyle='#d4e4f078';ctx.lineWidth=1;for(let i=0;i<110;i++){const x=(i*137+t*130)%W,y=(i*79+t*260)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6,y+15);ctx.stroke()}}
 if(s.mode!=='exploration'){const color={danger:'#f6b84e',combat:'#dd4d4d',boss:'#b77be4'}[s.mode];ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=.68+Math.sin(t*3)*.2;ctx.lineWidth=13;ctx.strokeRect(6,6,W-12,H-12);ctx.restore()}
 if(s.flash&&Date.now()-s.flash<450){ctx.fillStyle='rgba(240,190,120,.28)';ctx.fillRect(0,0,W,H)}
}

function drawToken(ctx,token,p,r,physical,selected,t){
 const color=token.color||'#e5bc71',hp=Math.max(0,Math.min(1,token.hp/(token.maxHp||1))),outer=r*1.24;
 ctx.save();ctx.translate(p.x,p.y);ctx.lineCap='round';ctx.lineJoin='round';
 if(selected){ctx.fillStyle=color+'55';hex(ctx,0,0,r*1.68);ctx.fill();ctx.strokeStyle='#071015';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#fff5cf';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,outer+3,0,7);ctx.stroke()}
 ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
 if(!physical){const g=ctx.createRadialGradient(-r*.35,-r*.4,1,0,0,r);g.addColorStop(0,'#52604d');g.addColorStop(.52,'#202d2a');g.addColorStop(1,'#070e12');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill()}
 ctx.strokeStyle='#0a1215';ctx.lineWidth=physical?4:4.5;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=color;ctx.lineWidth=physical?2.8:2;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
 ctx.strokeStyle='#f1e3b5aa';ctx.lineWidth=.75;ctx.beginPath();ctx.arc(0,0,r-2.5,Math.PI*1.06,Math.PI*1.94);ctx.stroke();
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;ctx.fillStyle=color;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,1.7,0,7);ctx.fill()}
 const portrait=image(token.portrait);if(!physical&&portrait?.complete&&portrait.naturalWidth){ctx.save();ctx.beginPath();ctx.arc(0,0,r-2,0,7);ctx.clip();const z=Math.min(portrait.naturalWidth,portrait.naturalHeight);ctx.drawImage(portrait,(portrait.naturalWidth-z)/2,(portrait.naturalHeight-z)/2,z,z,-r+2,-r+2,r*2-4,r*2-4);ctx.restore()}else if(!physical){const n=token.name.toLowerCase();ctx.fillStyle='#fff4db';ctx.strokeStyle='#fff4db';ctx.lineWidth=1.5;
 if(/bárbar|barbar|guerreir|warrior/.test(n)){ctx.beginPath();ctx.moveTo(-r*.42,r*.45);ctx.lineTo(r*.46,-r*.49);ctx.moveTo(-r*.05,r*.09);ctx.lineTo(-r*.46,-r*.22);ctx.moveTo(r*.46,-r*.49);ctx.lineTo(r*.35,-r*.05);ctx.stroke();ctx.beginPath();ctx.moveTo(r*.38,r*.43);ctx.lineTo(-r*.38,-r*.43);ctx.moveTo(r*.06,r*.04);ctx.lineTo(r*.43,-r*.3);ctx.stroke()}
 else if(/druida|druid/.test(n)){ctx.beginPath();ctx.moveTo(-r*.38,r*.45);ctx.quadraticCurveTo(-r*.7,-r*.3,r*.45,-r*.52);ctx.quadraticCurveTo(r*.63,r*.32,-r*.38,r*.45);ctx.stroke();ctx.beginPath();ctx.moveTo(-r*.38,r*.45);ctx.lineTo(r*.35,-r*.37);ctx.stroke()}
 else {ctx.font='bold '+Math.max(9,r*.86)+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(token.name.slice(0,2).toUpperCase(),0,0)}}
 if(physical&&token.marker!=null){ctx.font='bold 8px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#111b1b';ctx.fillRect(-5,-outer-5,10,9);ctx.fillStyle=color;ctx.fillText(token.marker,0,-outer-.5)}
 ctx.lineWidth=2.4;ctx.strokeStyle='#15201b';ctx.beginPath();ctx.arc(0,0,outer,.28,Math.PI-.28);ctx.stroke();ctx.strokeStyle=hp>.5?'#a8df84':hp>.25?'#efb65c':'#ef6e68';if(hp>0){ctx.beginPath();ctx.arc(0,0,outer,.28,.28+(Math.PI-.56)*hp);ctx.stroke()}
 if(token.element&&elementInfo[token.element]){ctx.strokeStyle=elementInfo[token.element].color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,outer+2,Math.PI,2*Math.PI);ctx.stroke()}
 if(token.kind==='npc'&&token.important&&token.known){ctx.fillStyle='#f9d885';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('★',0,-outer-3)}
 ctx.font='700 '+Math.max(10,r*.63)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const name=token.name.length>16?token.name.slice(0,15)+'…':token.name,w=ctx.measureText(name).width+9,y=outer+6;ctx.fillStyle='#0a1318ec';ctx.beginPath();ctx.roundRect(-w/2,y-7,w,14,3);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.stroke();ctx.fillStyle='#fff4dc';ctx.fillText(name,0,y);
 if(token.hp===0){ctx.strokeStyle='#c95f59';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r*.6,-r*.6);ctx.lineTo(r*.6,r*.6);ctx.stroke()}
 ctx.restore()
}
