// Procedural 3D dice, with fixed numbering, perspective, lighting, bounce and friction.
// The cryptographically sampled result determines the resting face, not the animation.
const phi=(1+Math.sqrt(5))/2, V=[];
for(const a of [-1,1])for(const b of [-phi,phi])V.push([0,a,b],[a,b,0],[b,0,a]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const d=Math.hypot(...a);return a.map(x=>x/(d||1))},mul=(a,k)=>a.map(x=>x*k),add=(a,b)=>a.map((x,i)=>x+b[i]);
const avg=a=>a.reduce((p,q)=>add(p,q),[0,0,0]).map(x=>x/a.length);
const triangles=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if([[i,j],[j,k],[k,i]].every(([a,b])=>Math.abs(Math.hypot(...sub(V[a],V[b]))-2)<.001))triangles.push([i,j,k]);
const cube=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
function mesh(vertices,faces){const vs=vertices.map(unit);return {vs,faces:faces.map((f,i)=>{const center=avg(f.map(k=>vs[k]));let normal=unit(cross(sub(vs[f[1]],vs[f[0]]),sub(vs[f[2]],vs[f[0]])));if(dot(center,normal)<0)normal=mul(normal,-1);const u=unit(sub(vs[f[1]],vs[f[0]])),v=unit(cross(normal,u));return {f,n:normal,c:center,u,v,value:i+1}})}}
const meshes={20:mesh(V,triangles),6:mesh(cube,[[0,1,2,3],[0,1,5,4],[1,2,6,5],[0,3,7,4],[2,3,7,6],[4,5,6,7]])};
const qmul=([a,b,c,d],[e,f,g,h])=>[a*e-b*f-c*g-d*h,a*f+b*e+c*h-d*g,a*g-b*h+c*e+d*f,a*h+b*g-c*f+d*e];
const qaxis=(a,x)=>[Math.cos(x/2),...mul(unit(a),Math.sin(x/2))];
function qrot(q,v){return qmul(qmul(q,[0,...v]),[q[0],-q[1],-q[2],-q[3]]).slice(1)}
function align(a,b){const d=dot(a,b);if(d>0.999999)return [1,0,0,0];if(d<-.999999)return qaxis(cross(a,Math.abs(a[0])<.8?[1,0,0]:[0,1,0]),Math.PI);return unit([1+d,...cross(a,b)])}
function slerp(a,b,t){let d=dot(a,b);if(d<0){b=mul(b,-1);d=-d}if(d>.9995)return unit(a.map((x,i)=>x+(b[i]-x)*t));const th=Math.acos(Math.min(1,d)),s=Math.sin(th);return a.map((x,i)=>(x*Math.sin((1-t)*th)+b[i]*Math.sin(t*th))/s)}
function restQuaternion(m,n){const f=m.faces[n-1],q=align(f.n,[0,0,1]),u=qrot(q,f.u);return qmul(qaxis([0,0,1],-Math.atan2(u[1],u[0])),q)}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),palette={20:[18,106,112],6:[131,52,69]};
const rgb=(base,k,add=0)=>'rgb('+base.map(x=>Math.round(clamp(x*k+add,0,255))).join(',')+')';
const cache=new WeakMap();
function tray(canvas){const W=canvas.width,H=canvas.height;let b=cache.get(canvas);if(b&&b.width===W&&b.height===H)return b;b=document.createElement('canvas');b.width=W;b.height=H;const c=b.getContext('2d');const path=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#b47c4c');g.addColorStop(.27,'#50301b');g.addColorStop(.7,'#714521');g.addColorStop(1,'#2b1b12');c.fillStyle=g;path(1,1,W-2,H-2,25);c.fill();c.save();path(3,3,W-6,H-6,24);c.clip();for(let i=0;i<180;i++){c.beginPath();const y=(i*37.41)%H;c.moveTo(0,y);c.bezierCurveTo(W*.28,y+Math.sin(i)*5,W*.64,y-Math.cos(i)*10,W,y+4);c.lineWidth=i%4===0?1.4:.6;c.strokeStyle=i%2?'#ebbc7a19':'#160b0627';c.stroke()}c.restore();c.strokeStyle='#d5a86c';c.lineWidth=2;path(7,7,W-14,H-14,20);c.stroke();c.fillStyle='#1a110b';path(23,23,W-46,H-46,16);c.fill();g=c.createRadialGradient(W*.42,H*.34,10,W*.5,H*.5,W*.62);g.addColorStop(0,'#254c42');g.addColorStop(.58,'#17372e');g.addColorStop(1,'#0b211b');c.fillStyle=g;path(30,30,W-60,H-60,12);c.fill();c.save();path(30,30,W-60,H-60,12);c.clip();for(let i=0;i<22000;i++){let x=(i*97.123)%W,y=(i*41.371)%H;c.fillStyle=i%3===0?'#b2d8ae0a':'#0000000c';c.fillRect(x,y,1.1,1.2)}c.restore();c.strokeStyle='#48726399';c.lineWidth=1;path(35,35,W-70,H-70,10);c.stroke();c.save();c.setLineDash([3,5]);c.strokeStyle='#c3a26b66';path(42,42,W-84,H-84,9);c.stroke();c.restore();for(const x of [15,W-15])for(const y of [15,H-15]){c.fillStyle='#150e07';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();const g=c.createRadialGradient(x-1,y-2,0,x,y,4);g.addColorStop(0,'#edcc86');g.addColorStop(1,'#785024');c.fillStyle=g;c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill()}c.strokeStyle='#bda77818';c.lineWidth=1;c.beginPath();c.arc(W/2,H/2,74,0,Math.PI*2);c.stroke();c.beginPath();c.arc(W/2,H/2,64,0,Math.PI*2);c.stroke();cache.set(canvas,b);return b}
function drawDie(ctx,m,q,x,y,height,sides,size){const light=unit([-.5,-.7,1]),vs=m.vs.map(v=>qrot(q,v)),scale=size*(1+height*.0013),cy=y-height*.26,project=p=>{const k=360/(360-p[2]*scale);return [x+p[0]*scale*k,cy+p[1]*scale*k]};const shadow=ctx.createRadialGradient(x+height*.20+5,y+height*.13+9,0,x+height*.20+5,y+height*.13+9,size*1.35+height*.2);shadow.addColorStop(0,'rgba(0,0,0,.62)');shadow.addColorStop(.35,'rgba(0,0,0,.35)');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shadow;ctx.save();ctx.translate(x+height*.2+5,y+height*.13+9);ctx.scale(1,.72);ctx.translate(-x-height*.2-5,-y-height*.13-9);ctx.fillRect(x-size*2,y-size*2,size*4+height,size*4+height);ctx.restore();
 const ordered=m.faces.map(f=>({...f,n:qrot(q,f.n),c:qrot(q,f.c),u:qrot(q,f.u),v:qrot(q,f.v)})).filter(f=>f.n[2]>.015).sort((a,b)=>a.c[2]-b.c[2]);const base=palette[sides];for(const f of ordered){const pts=f.f.map(k=>project(vs[k]));const l=clamp(dot(f.n,light),0,1),cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,yy=pts.reduce((s,p)=>s+p[1],0)/pts.length;
 ctx.beginPath();pts.forEach(([X,Y],j)=>j?ctx.lineTo(X,Y):ctx.moveTo(X,Y));ctx.closePath();const g=ctx.createLinearGradient(pts[0][0],pts[0][1],cx+size*.45,yy+size*.7);g.addColorStop(0,rgb(base,.55+l*.95,15+l*17));g.addColorStop(.45,rgb(base,.52+l*.8,5));g.addColorStop(1,rgb(base,.28+l*.68,6));ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.15;ctx.strokeStyle=rgb(base,.78+l*.75,16);ctx.stroke();
 // subtle bevel lighting and engraved numerals projected onto each face
 ctx.save();ctx.clip();ctx.lineWidth=2;ctx.strokeStyle='rgba(238,242,230,'+(.06+l*.18)+')';ctx.beginPath();ctx.moveTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.stroke();const C=project(f.c),U=project(add(f.c,mul(f.u,.23))),D=project(add(f.c,mul(f.v,-.23)));let ax=(U[0]-C[0])/.23,ay=(U[1]-C[1])/.23,bx=(D[0]-C[0])/.23,by=(D[1]-C[1])/.23;if(by<0){ax=-ax;ay=-ay;bx=-bx;by=-by}if(ax*by-ay*bx<0){ax=-ax;ay=-ay}
 ctx.transform(ax,ay,bx,by,C[0],C[1]);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(sides===20?.46:.65)+'px Georgia';ctx.lineWidth=.035;ctx.strokeStyle='#17140e';ctx.strokeText(String(f.value),0,.025);ctx.fillStyle='#f5dda0';ctx.fillText(String(f.value),0,.025);if([6,9].includes(f.value)&&sides===20){ctx.fillRect(-.12,.25,.24,.025)}ctx.restore()
 }}
export function drawIdleDice(canvas){const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;ctx.drawImage(tray(canvas),0,0);drawDie(ctx,meshes[20],qmul(qaxis([1,0,0],-.25),restQuaternion(meshes[20],20)),W*.43,H*.49,0,20,57);drawDie(ctx,meshes[6],qmul(qaxis([1,1,0],.45),restQuaternion(meshes[6],6)),W*.60,H*.56,0,6,43)}
// Explicit die throws: paced by rendered frames so a slow frame cannot skip the ricochets.
export const ROLL_SECONDS=4.65;
export function rollPath(w,h,r,seed=0){
 const edge=r+30,L=edge,R=w-edge,T=edge,B=h-edge,mirror=seed%2===1;
 const points=[[0,L+8,B-6],[.88,R,T],[1.66,L,B],[2.44,R,B],[3.34,L,T+6],[4.04,w*.49,h*.50],[ROLL_SECONDS,w*.49,h*.50]];
 return points.map(([time,x,y])=>({time,x:mirror?w-x:x,y}));
}
export function animateDie(canvas,sides,result,seed=0,{onImpact=()=>{}}={}){return new Promise(resolve=>{
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,m=meshes[sides],r=sides===20?65:59,points=rollPath(W,H,r,seed),target=restQuaternion(m,result);
 const poses=[qaxis([1,2,1],(seed%997)/997*6)];
 for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;poses.push(unit(qmul(qaxis([dy,-dx,Math.hypot(dx,dy)*.48],Math.hypot(dx,dy)/r*2.1),poses[i-1])))}
 let elapsed=0,lastTime=performance.now(),impacts=0,finished=false,raf,timer;
 function finish(){if(finished)return;finished=true;cancelAnimationFrame(raf);clearTimeout(timer);ctx.drawImage(tray(canvas),0,0);drawDie(ctx,m,target,points.at(-1).x,points.at(-1).y,0,sides,r);resolve(result)}
 function frame(now){if(finished)return;elapsed=Math.min(ROLL_SECONDS,elapsed+Math.min(.06,Math.max(0,(now-lastTime)/1000)));lastTime=now;let i=1;while(i<points.length-1&&elapsed>points[i].time)i++;
 const a=points[i-1],b=points[i],p=clamp((elapsed-a.time)/(b.time-a.time),0,1),last=i===points.length-1,sliding=i===points.length-2,e=last||sliding?1-Math.pow(1-p,3):p,dx=b.x-a.x,dy=b.y-a.y,x=a.x+dx*e,y=a.y+dy*e;
 const q=last?slerp(poses[i-1],target,e):unit(qmul(qaxis([dy,-dx,Math.hypot(dx,dy)*.48],Math.hypot(dx,dy)/r*2.1*e),poses[i-1]));
 const z=last?0:Math.sin(Math.PI*p)*(i===1?53:i===2?29:i===3?19:i===4?10:3);
 const hitIndex=Math.min(4,i-1);if(hitIndex>impacts){impacts=hitIndex;onImpact(impacts)}
 const hit=hitIndex?points[hitIndex]:null,age=hit?elapsed-hit.time:99,pulse=clamp(1-age/.38,0,1);
 ctx.drawImage(tray(canvas),0,0);
 if(hit&&pulse>0){ctx.save();const color='rgba(255,205,120,'+pulse+')';ctx.strokeStyle=color;ctx.lineWidth=6*pulse+1;ctx.beginPath();const edge=r+30;if(Math.abs(hit.x-edge)<2||Math.abs(hit.x-(W-edge))<2){const ex=hit.x<W/2?29:W-29;ctx.moveTo(ex,Math.max(29,hit.y-42));ctx.lineTo(ex,Math.min(H-29,hit.y+42))}if(Math.abs(hit.y-edge)<9||Math.abs(hit.y-(H-edge))<9){const ey=hit.y<H/2?29:H-29;ctx.moveTo(Math.max(29,hit.x-42),ey);ctx.lineTo(Math.min(W-29,hit.x+42),ey)}ctx.stroke();
 for(let j=0;j<9;j++){const angle=j*2.399+seed%7,dx=Math.cos(angle)*(1-pulse)*55,dy=Math.sin(angle)*(1-pulse)*55;ctx.fillStyle=color;ctx.beginPath();ctx.arc(clamp(hit.x+dx,33,W-33),clamp(hit.y+dy,33,H-33),2.4*pulse+.6,0,Math.PI*2);ctx.fill()}ctx.restore()}
 if(!last){ctx.save();for(let j=4;j>=1;j--){const trail=Math.max(0,e-j*.035);ctx.fillStyle='rgba(232,220,174,'+(.025*(5-j))+')';ctx.beginPath();ctx.ellipse(a.x+dx*trail,a.y+dy*trail,r*(.16+j*.04),r*.09,0,0,Math.PI*2);ctx.fill()}ctx.restore()}
 drawDie(ctx,m,q,x,y,z,sides,r);
 if(elapsed>=ROLL_SECONDS)finish();else raf=requestAnimationFrame(frame)}
 // A hidden tab may be throttled; reveal the final face there without blocking the active window.
 timer=setTimeout(()=>{if(document.hidden)finish()},(ROLL_SECONDS+.7)*1000);raf=requestAnimationFrame(frame)
})}
export function faceLabels(sides){return meshes[sides].faces.map(f=>f.value)}
export function restingFace(sides,result){const m=meshes[sides],q=restQuaternion(m,result);return [...m.faces].sort((a,b)=>qrot(q,b.n)[2]-qrot(q,a.n)[2])[0].value}
