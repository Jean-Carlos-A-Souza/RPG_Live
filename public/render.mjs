import {W,H,center,cells,key,visible} from './engine.mjs';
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
 ctx.clearRect(0,0,W,H);background(ctx,s,t);
 if(s.mode!=='exploration'){ctx.fillStyle=({danger:'#a3732630',combat:'#902b233b',boss:'#42236758'})[s.mode]||'transparent';ctx.fillRect(0,0,W,H)}
 const all=cells(s.size),vis=new Set(s.visible||visible(s)),explored=new Set(s.explored);for(const c of all){const k=key(c.q,c.r);hex(ctx,c.x,c.y,s.size);if(s.grid){ctx.strokeStyle=master&&!preview?'rgba(230,229,210,.34)':'rgba(230,229,210,.20)';ctx.lineWidth=.75;ctx.stroke()}if(master&&!preview){if(showWalls&&s.walls.includes(k)){ctx.fillStyle='#eb6d6669';ctx.fill()}if(s.fog&&!vis.has(k)){ctx.fillStyle='#00000030';ctx.fill()}}else if(s.fog&&!vis.has(k)){ctx.fillStyle=explored.has(k)?'rgba(0,0,0,.62)':'#080c0b';ctx.fill();ctx.strokeStyle=explored.has(k)?'#101b16':'#080c0b';ctx.lineWidth=2;ctx.stroke()}}
 if((!master||preview)&&s.fog){ctx.beginPath();ctx.rect(0,0,W,H);for(const c of all){for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180,x=c.x+s.size*Math.cos(a),y=c.y+s.size*Math.sin(a);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath()}ctx.fillStyle='#080c0b';ctx.fill('evenodd')}
 if(master&&!preview){for(const e of s.events){const p=center(e.q,e.r,s.size);ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle=e.fired?'#858f88':e.type==='boss'?'#c68de8':'#f6ce65';ctx.fillStyle='#18211dcc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,s.size*.42,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.fired?'✓':e.type==='boss'?'B':e.type==='stairs'?'↕':'!',0,0);ctx.restore()}}
 for(const token of s.tokens){if((!master||preview)&&token.kind!=='player'&&(token.hidden||(s.fog&&!vis.has(key(token.q,token.r)))))continue;const p=center(token.q,token.r,s.size),r=s.size*.43,physical=token.kind==='player'&&s.physical&&(!master||preview);ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=physical?token.color+'35':'#132019e8';ctx.fill();ctx.lineWidth=selected===token.id?4:2;ctx.strokeStyle=token.color||'#e5bc71';ctx.stroke();if(!physical){ctx.font='bold '+Math.max(13,r*.9)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#eee';ctx.fillText(token.name.slice(0,2).toUpperCase(),p.x,p.y)}if(master||!physical){ctx.fillStyle='#07110ddd';ctx.fillRect(p.x-r,p.y+r+4,r*2,4);ctx.fillStyle=token.kind==='enemy'?'#de776b':'#9bc38a';ctx.fillRect(p.x-r,p.y+r+4,r*2*Math.max(0,token.hp/token.maxHp),4)}}
 if(s.weather==='rain'){ctx.strokeStyle='#d4e4f078';ctx.lineWidth=1;for(let i=0;i<110;i++){const x=(i*137+t*130)%W,y=(i*79+t*260)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6,y+15);ctx.stroke()}}
 if(s.mode!=='exploration'){const color={danger:'#f6b84e',combat:'#dd4d4d',boss:'#b77be4'}[s.mode];ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=.68+Math.sin(t*3)*.2;ctx.lineWidth=13;ctx.strokeRect(6,6,W-12,H-12);ctx.restore()}
 if(s.flash&&Date.now()-s.flash<450){ctx.fillStyle='rgba(240,190,120,.28)';ctx.fillRect(0,0,W,H)}
}
