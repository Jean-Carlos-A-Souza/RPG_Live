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
const clickableDice=new WeakMap();
export function dieAt(canvas,x,y){return clickableDice.get(canvas)?.find(d=>Math.hypot(x-d.x,y-d.y)<=d.r)?.sides||null}
export function drawIdleDice(canvas){const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;ctx.drawImage(tray(canvas),0,0);drawDie(ctx,meshes[20],qmul(qaxis([1,0,0],-.25),restQuaternion(meshes[20],20)),W*.43,H*.49,0,20,57);drawDie(ctx,meshes[6],qmul(qaxis([1,1,0],.45),restQuaternion(meshes[6],6)),W*.60,H*.56,0,6,43);clickableDice.set(canvas,[{sides:20,x:W*.43,y:H*.49,r:65},{sides:6,x:W*.60,y:H*.56,r:49}])}
function randomSeed(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const mix=(a,b,t)=>a+(b-a)*t;
export function rollPath(w,h,r,seed=0){
 const rng=randomSeed(seed),edge=r+30,L=edge,R=w-edge,T=edge,B=h-edge;
 const count=3+Math.floor(rng()*3),wallNames=['left','right','top','bottom'];
 const origin={time:0,x:mix(L+10,R-10,rng()),y:mix(T+8,B-8,rng())},points=[origin];let previous='',time=0;
 for(let i=0;i<count;i++){
  const from=points.at(-1),candidates=wallNames.filter(wall=>wall!==previous).map(wall=>{const v=.08+rng()*.84;return {wall,x:wall==='left'?L:wall==='right'?R:mix(L,R,v),y:wall==='top'?T:wall==='bottom'?B:mix(T,B,v)}});
  // Select among meaningful travel distances, avoiding tiny double taps near a corner.
  const far=candidates.filter(p=>Math.hypot(p.x-from.x,p.y-from.y)>r*1.35),choices=far.length?far:candidates;
  const hit=choices[Math.floor(rng()*choices.length)],distance=Math.hypot(hit.x-from.x,hit.y-from.y);
  time+=clamp(distance/(760-i*85)*(1+rng()*.22),.27,.92);
  points.push({...hit,time,impact:true});previous=hit.wall;
 }
 const last=points.at(-1),x=mix(w*.30,w*.70,rng()),y=mix(h*.36,h*.64,rng());
 time+=clamp(Math.hypot(x-last.x,y-last.y)/290+.33,.72,1.22);
 points.push({time,x,y,rest:true});return points;
}
export function rollPose(sides,result,seed,points,elapsed){
 const m=meshes[sides],target=restQuaternion(m,result),rng=randomSeed(seed^0x9e3779b9),r=sides===20?65:59;
 let q=qaxis([rng()-.5,rng()-.5,rng()-.5],rng()*Math.PI*2);
 let i=1;while(i<points.length-1&&elapsed>points[i].time)i++;
 for(let j=1;j<=i;j++){
  const a=points[j-1],b=points[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy),last=b.rest;
  const p=j<i?1:clamp((elapsed-a.time)/(b.time-a.time),0,1),e=last?1-(1-p)**3:p;
  const spin=unit(qmul(qaxis([dy,-dx,dist*(rng()-.5)],(dist/r)*(1.65+rng()*.85)*e),q));
  if(j===i){
   // Blend to the true resting quaternion WHILE the die is still sliding, never after stopping.
   const u=last?clamp((p-.12)/.88,0,1):0,blend=u*u*(3-2*u);
   q=last?unit(qmul(qaxis([dy,-dx,dist*.2],Math.sin(Math.PI*p)*(1-p)*2.4),slerp(q,target,blend))):spin;
   return {q,x:a.x+dx*e,y:a.y+dy*e,z:last?Math.sin(Math.PI*p)*5*(1-p):Math.sin(Math.PI*p)*Math.max(5,42-8*(j-1)),i,p,e};
  }
  q=spin;
 }
}
export function topFace(sides,q){return [...meshes[sides].faces].sort((a,b)=>qrot(q,b.n)[2]-qrot(q,a.n)[2])[0].value}
export function animateDie(canvas,sides,result,seed=0,{onImpact=()=>{}}={}){return new Promise(resolve=>{
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,m=meshes[sides],r=sides===20?65:59,points=rollPath(W,H,r,seed),end=points.at(-1),total=points.length-2;
 clickableDice.delete(canvas);let elapsed=0,lastTime=performance.now(),impacts=0,finished=false,raf,timer;
 function finish(){if(finished)return;finished=true;cancelAnimationFrame(raf);clearTimeout(timer);const pose=rollPose(sides,result,seed,points,end.time);ctx.drawImage(tray(canvas),0,0);drawDie(ctx,m,pose.q,pose.x,pose.y,0,sides,r);clickableDice.set(canvas,[{sides,x:pose.x,y:pose.y,r:r+8}]);resolve(result)}
 function frame(now){if(finished)return;elapsed=Math.min(end.time,elapsed+Math.min(.045,Math.max(0,(now-lastTime)/1000)));lastTime=now;const pose=rollPose(sides,result,seed,points,elapsed);
 while(impacts<total&&elapsed>=points[impacts+1].time){impacts++;onImpact(impacts,total)}
 const hit=impacts?points[impacts]:null,age=hit?elapsed-hit.time:99,pulse=clamp(1-age/.28,0,1);ctx.drawImage(tray(canvas),0,0);
 if(hit&&pulse>0){ctx.save();const color='rgba(255,205,120,'+pulse+')';ctx.strokeStyle=color;ctx.lineWidth=5*pulse+1;ctx.beginPath();if(hit.wall==='left'||hit.wall==='right'){const x=hit.wall==='left'?29:W-29;ctx.moveTo(x,Math.max(29,hit.y-40));ctx.lineTo(x,Math.min(H-29,hit.y+40))}else{const y=hit.wall==='top'?29:H-29;ctx.moveTo(Math.max(29,hit.x-40),y);ctx.lineTo(Math.min(W-29,hit.x+40),y)}ctx.stroke();ctx.restore()}
 if(elapsed>=end.time){finish();return}drawDie(ctx,m,pose.q,pose.x,pose.y,pose.z,sides,r);raf=requestAnimationFrame(frame)}
 timer=setTimeout(()=>{if(document.hidden)finish()},(end.time+.7)*1000);raf=requestAnimationFrame(frame)
})}
export function faceLabels(sides){return meshes[sides].faces.map(f=>f.value)}
export function restingFace(sides,result){const m=meshes[sides],q=restQuaternion(m,result);return [...m.faces].sort((a,b)=>qrot(q,b.n)[2]-qrot(q,a.n)[2])[0].value}
