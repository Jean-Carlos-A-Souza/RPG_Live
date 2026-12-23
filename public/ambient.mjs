// Lightweight ambient effects painted over original raster maps; no game-engine dependency.
import {W,H} from './engine.mjs';
const clip=(ctx,points)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip()};
const mod=(x,m)=>(x%m+m)%m;
function glow(ctx,x,y,r,color,strength=1){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=strength;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
const riverBanks=[
 [[0,149],[42,157],[96,184],[144,206],[200,215],[248,234],[302,226],[354,226],[421,224],[421,322],[356,321],[300,330],[244,333],[190,334],[115,305],[65,286],[0,264]],
 [[478,235],[540,228],[607,236],[662,244],[735,244],[797,255],[900,267],[900,368],[840,367],[780,356],[723,334],[666,331],[610,325],[541,318],[478,322]]
];
function forest(ctx,t,img){for(const [i,bank] of riverBanks.entries()){ctx.save();clip(ctx,bank);
 // Displace narrow bands of the actual river texture, confined to the two river masks.
 if(img?.naturalWidth){const sx=img.naturalWidth/900,sy=img.naturalHeight/600;for(let y=145;y<375;y+=12){const dx=Math.sin(t*1.8+y*.09)*3.5+Math.sin(t*.9+y*.15)*1.8;const dy=Math.sin(t*1.3+y*.12)*1.5;ctx.drawImage(img,0,(y+dy)*sy,img.naturalWidth,13*sy,dx,y,900,13)}}
 ctx.globalCompositeOperation='screen';const min=i?478:0,max=i?900:421;for(let n=0;n<95;n++){const x=min+mod(n*73.13+t*(19+n%5*5),max-min),y=153+mod(n*46.7+Math.sin(t*.4+n)*6,218);const len=7+(n%6)*5;ctx.strokeStyle='rgba(174,235,225,'+(.055+.11*(.5+.5*Math.sin(t*1.9+n)))+')';ctx.lineWidth=.65+(n%3)*.45;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+len*.3,y-2,x+len*.65,y+2,x+len,y);ctx.stroke()}
 for(let n=0;n<45;n++){const x=min+mod(n*31+t*(30+n%8),max-min),y=171+mod(n*17.3,176);ctx.fillStyle='rgba(210,249,238,'+(.13+.13*Math.sin(t*2+n))+')';ctx.beginPath();ctx.ellipse(x,y,1+n%3*.5,.7,0,0,7);ctx.fill()}
 const shine=ctx.createLinearGradient(0,180,0,360);shine.addColorStop(0,'rgba(82,184,170,0)');shine.addColorStop(.5,'rgba(82,184,170,.12)');shine.addColorStop(1,'rgba(82,184,170,0)');ctx.fillStyle=shine;ctx.fillRect(min,150,max-min,220);ctx.restore()}
 // Sun flecks and drifting airborne leaves over open ground.
 for(let i=0;i<27;i++){const x=mod(i*79+t*(8+i%3),900),y=mod(i*53+Math.sin(t*.6+i)*15,600);ctx.save();ctx.translate(x,y);ctx.rotate(t*.44+i);ctx.globalAlpha=.2+.25*(.5+.5*Math.sin(t+i));ctx.fillStyle=i%3?'#b9c976':'#e4d597';ctx.beginPath();ctx.ellipse(0,0,3.4,1.2,0,0,7);ctx.fill();ctx.restore()}
 for(let i=0;i<4;i++){const x=mod(t*24+i*220,950)-25,y=75+i*103+Math.sin(t*.25+i)*18;ctx.save();ctx.translate(x,y);ctx.strokeStyle='#223326a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-2);ctx.quadraticCurveTo(-3,Math.sin(t*9+i)*4,0,0);ctx.quadraticCurveTo(3,Math.sin(t*9+i)*4,7,-2);ctx.stroke();ctx.restore()}
}
function pathPoint(route,t){const n=route.length-1,step=mod(t,n*2),j=Math.floor(step),f=step-j;const i=j<n?j:2*n-j;const k=j<n?i+1:i-1;return [route[i][0]+(route[k][0]-route[i][0])*f,route[i][1]+(route[k][1]-route[i][1])*f,Math.atan2(route[k][1]-route[i][1],route[k][0]-route[i][0])]}
const townRoutes=[[[420,515],[420,435],[417,360],[415,310],[465,285],[490,251],[497,222],[570,221]],[[213,160],[245,197],[326,215],[347,250],[347,292],[400,312],[460,303]],[[872,205],[803,227],[752,211],[717,181],[620,155],[595,169],[565,210],[498,208]]];
function walker(ctx,x,y,d,i,t){ctx.save();ctx.translate(x,y);ctx.rotate(d+Math.PI/2);ctx.fillStyle='#18191465';ctx.beginPath();ctx.ellipse(3,4,5,7,0,0,7);ctx.fill();ctx.strokeStyle='#29241f';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-1.8,4);ctx.lineTo(-2.3,7+Math.sin(t*10+i)*1.4);ctx.moveTo(1.8,4);ctx.lineTo(2.3,7-Math.sin(t*10+i)*1.4);ctx.stroke();ctx.fillStyle=['#7b3c34','#4c655b','#405d82','#86764c'][i%4];ctx.beginPath();ctx.ellipse(0,1,4,5,0,0,7);ctx.fill();ctx.strokeStyle='#d0b69c';ctx.lineWidth=.6;ctx.stroke();ctx.fillStyle='#cba88a';ctx.beginPath();ctx.arc(0,-3,2.5,0,7);ctx.fill();ctx.restore()}
function town(ctx,t){ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<12;i++){const a=i*2.4+t*.48,r=4+mod(i*7+t*6,20);ctx.fillStyle='rgba(189,240,233,'+(.25+.2*Math.sin(t*2+i))+')';ctx.beginPath();ctx.arc(409+Math.cos(a)*r,251+Math.sin(a)*r*.75,1,0,7);ctx.fill()}ctx.restore();for(let i=0;i<8;i++){const r=townRoutes[i%townRoutes.length];const [x,y,d]=pathPoint(r,t*.11+i*.85);walker(ctx,x,y,d,i,t)}for(let i=0;i<18;i++){const x=320+mod(i*73+t*1.4,260),y=190+mod(i*43-t*3,160);ctx.fillStyle='rgba(224,203,160,.14)';ctx.beginPath();ctx.arc(x,y,1.2,0,7);ctx.fill()}}
const torches2=[[36,93],[79,46],[160,46],[151,156],[268,78],[390,78],[303,242],[362,242],[450,208],[484,246],[745,246],[592,405],[646,405],[305,399],[362,400],[81,441],[123,441],[56,544],[143,544],[218,459],[320,440],[420,529],[635,460],[602,477],[725,468],[827,468]];
const torches1=[[29,127],[74,53],[132,53],[192,122],[326,71],[404,100],[531,100],[681,78],[771,67],[862,67],[33,267],[115,219],[218,222],[286,264],[362,231],[574,232],[738,228],[872,225],[361,376],[574,377],[169,417],[279,440],[332,439],[432,475],[506,475],[605,477],[729,427],[810,478],[700,342]];
function dungeon(ctx,t,deep){const torches=deep?torches2:torches1;for(const [i,[x,y]] of torches.entries()){const flicker=.64+.14*Math.sin(t*7+i*2)+.11*Math.sin(t*13+i);glow(ctx,x,y,28+Math.sin(t*3+i)*3,'rgba(251,148,52,.36)',flicker);ctx.save();ctx.globalCompositeOperation='screen';for(let j=0;j<3;j++){const rise=mod(t*7+j*4+i*2,12);ctx.fillStyle='rgba(255,185,76,'+(.55*(1-rise/12))+')';ctx.beginPath();ctx.arc(x+Math.sin(t*2+i+j)*2,y-rise,0.8,0,7);ctx.fill()}ctx.restore()}
 if(!deep){ctx.save();clip(ctx,[[42,440],[91,444],[110,465],[172,448],[224,464],[212,518],[153,533],[58,515]]);ctx.globalCompositeOperation='screen';for(let i=0;i<19;i++){const x=42+mod(i*31+t*7,180),y=445+mod(i*13,80);ctx.strokeStyle='rgba(156,230,189,'+(.08+.07*Math.sin(t+i))+')';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,y,5+i%3,1.5,0,0,Math.PI);ctx.stroke()}ctx.restore()}
 if(deep){ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle='rgba(255,158,64,'+(.13+.12*Math.sin(t*1.4))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(620,251,92,0,7);ctx.stroke();ctx.beginPath();ctx.arc(620,251,119,0,7);ctx.stroke();ctx.restore();glow(ctx,620,251,120,'rgba(255,142,42,.10)',.5+.3*Math.sin(t));for(let i=0;i<14;i++){const x=i%2?847+Math.sin(i)*25:18+Math.sin(i)*13,y=mod(i*49-t*9,600);ctx.fillStyle='rgba(255,112,35,.34)';ctx.beginPath();ctx.arc(x,y,1.2,0,7);ctx.fill()}}
}
function localGlow(ctx,t,spots){for(let i=0;i<spots.length;i++){const [x,y,r]=spots[i],f=.6+.18*Math.sin(t*7+i)+.12*Math.sin(t*11+i*2);glow(ctx,x,y,r,'rgba(255,159,68,.38)',f)}}
function waterRipples(ctx,t,polygons){for(let j=0;j<polygons.length;j++){ctx.save();clip(ctx,polygons[j]);ctx.globalCompositeOperation='screen';for(let i=0;i<100;i++){const x=mod(i*79.7+t*13,900),y=mod(i*51.2+Math.sin(t+i)*3,600);ctx.strokeStyle='rgba(165,228,208,'+(.09+.07*Math.sin(t*2+i))+')';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,y,4+i%7,1.1,0,0,Math.PI);ctx.stroke()}ctx.restore()}}
const newWater={
 '/capital.webp':[[[24,140],[108,134],[108,166],[40,170]],[[145,142],[410,135],[410,169],[162,179]],[[453,136],[645,141],[645,174],[453,166]],[[699,147],[826,161],[864,180],[861,212],[745,199],[699,182]]],
 '/forest2.webp':[[[85,95],[160,82],[220,130],[247,205],[193,239],[125,230],[92,183]],[[690,360],[770,355],[810,430],[779,479],[710,453]]],
 '/forest3.webp':[[[580,600],[640,551],[687,522],[731,501],[758,465],[820,445],[855,420],[875,421],[850,455],[796,474],[762,511],[716,533],[674,565],[635,600]]],
 '/forest4.webp':[[[0,20],[62,55],[100,199],[168,245],[176,275],[125,260],[80,205],[38,132]],[[408,430],[493,448],[498,516],[540,600],[486,600],[450,535]]],
 '/forest6.webp':[[[432,95],[477,118],[500,163],[545,208],[550,240],[511,248],[476,193],[453,143]],[[550,325],[606,376],[621,455],[702,532],[690,576],[625,528],[574,458],[550,386]]],
 '/swamp.webp':[[[190,150],[275,164],[280,242],[239,290],[180,273],[147,212]],[[437,250],[528,270],[605,225],[705,265],[730,353],[681,432],[578,463],[478,405]],[[138,420],[261,392],[355,440],[382,506],[334,580],[192,570]]]
};
// Profiles are keyed by the raster, so campaign chapters and free-play maps share effects.
export const ambientProfiles={
 '/story-road.webp':{leaves:true,birds:3,animals:[[130,420],[740,480]]},
 '/story-ambush.webp':{leaves:true,birds:2},
 '/forest.webp':{animals:[[140,460],[740,450]]},
 '/forest2.webp':{birds:3,animals:[[300,430]]},
 '/forest3.webp':{birds:3,animals:[[140,450]]},
 '/forest4.webp':{birds:2,animals:[[710,450]]},
 '/forest5.webp':{birds:2,mist:.12},
 '/forest6.webp':{birds:2,animals:[[250,460]]},
 '/town.webp':{dust:true},
 '/capital.webp':{birds:2},
 '/goblinvillage.webp':{smoke:[[435,270],[745,105]]},
 '/swamp.webp':{mist:.40,fireflies:true},
 '/story-cemetery.webp':{mist:.30,bats:2,lights:[[386,222,25],[538,225,25],[389,330,25],[534,334,25],[377,518,24],[517,518,24],[698,120,26]]},
 '/house.webp':{mist:.12,dust:true},
 '/undead.webp':{mist:.21,dust:true},
 '/dungeon1.webp':{mist:.10,dust:true},
 '/dungeon2.webp':{dust:true},
 '/story-ritual.webp':{mist:.16,ritual:true},
 '/market.webp':{dust:true},
 '/forge.webp':{dust:true,smoke:[[447,131]]},
 '/church.webp':{dust:true},
 '/capitalguild.webp':{dust:true},
 '/capitalforge.webp':{dust:true,smoke:[[450,105]]},
 '/capitalchurch.webp':{dust:true},
 '/capitalmarket.webp':{dust:true},
 '/elemental.webp':{mist:.10},
};
function drift(ctx,t,level){for(let i=0;i<7;i++){const x=mod(i*173+t*(4+i%3),1160)-130,y=60+mod(i*113+Math.sin(t*.17+i)*22,510);ctx.save();ctx.translate(x,y);ctx.scale(1,.30+.09*(i%3));glow(ctx,0,0,140+i%3*30,'rgba(185,203,199,.40)',level*(.67+.33*Math.sin(t*.3+i)));ctx.restore()}}
function airborne(ctx,t,n,bat=false){for(let i=0;i<n;i++){const x=mod(t*(bat?32:24)+i*307,980)-40,y=80+i*137+Math.sin(t*.8+i)*22,f=Math.sin(t*(bat?12:8)+i)*5;ctx.save();ctx.translate(x,y);ctx.strokeStyle=bat?'#121323cc':'#263421a6';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-8,-2);ctx.quadraticCurveTo(-4,f,0,0);ctx.quadraticCurveTo(4,f,8,-2);ctx.stroke();ctx.restore()}}
function fauna(ctx,t,spots){for(const [i,[x,y]] of spots.entries()){const phase=mod(t*.12+i*2,6),dx=Math.sin(phase)*22,dy=Math.cos(phase*.8)*10;ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(Math.cos(phase)>0?0:Math.PI);ctx.fillStyle='#252b22a0';ctx.beginPath();ctx.ellipse(1,2,5,2.5,0,0,7);ctx.fill();ctx.fillStyle=i%2?'#9c7851':'#b5a78a';ctx.beginPath();ctx.ellipse(0,0,3.8,2.4,0,0,7);ctx.ellipse(3,-1,2,1.7,0,0,7);ctx.fill();ctx.strokeStyle='#9b8d70';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(3,-1);ctx.lineTo(1,-5);ctx.moveTo(4,-1);ctx.lineTo(4,-5);ctx.stroke();ctx.restore()}}
function motes(ctx,t,leaves,fireflies=false){for(let i=0;i<(leaves?25:15);i++){const x=mod(i*113+t*(leaves?7:1.4),900),y=mod(i*73+Math.sin(t*.4+i)*16,600),f=.45+.55*Math.sin(t*1.8+i)**2;ctx.save();ctx.translate(x,y);ctx.rotate(t*.4+i);ctx.globalAlpha=f*(fireflies?.75:leaves?.40:.24);ctx.fillStyle=fireflies?'#c8e98e':leaves?'#d6c88b':'#e4d1b5';ctx.beginPath();ctx.ellipse(0,0,leaves?2.4:1.2,1,0,0,7);ctx.fill();ctx.restore();if(fireflies)glow(ctx,x,y,6,'rgba(173,224,86,.35)',f)}}
function smoke(ctx,t,spots){for(const [i,[x,y]] of spots.entries())for(let j=0;j<4;j++){const rise=mod(t*11+j*10,40),r=5+rise*.35;glow(ctx,x+rise*.36+Math.sin(t+i+j)*3,y-rise,r,'rgba(184,170,150,.20)',(1-rise/40)*.65)}}
function additionalAmbient(ctx,map,t){const p=ambientProfiles[map];if(!p)return;if(p.mist)drift(ctx,t,p.mist);if(p.lights)localGlow(ctx,t,p.lights);if(p.smoke)smoke(ctx,t,p.smoke);if(p.leaves||p.dust||p.fireflies)motes(ctx,t,p.leaves,p.fireflies);if(p.birds||p.bats)airborne(ctx,t,p.birds||p.bats,!!p.bats);if(p.animals)fauna(ctx,t,p.animals);if(p.ritual){for(const [i,[x,y]] of [[110,108],[348,130],[552,130],[790,108],[110,340],[790,340],[138,495],[342,497],[558,497],[762,495]].entries())glow(ctx,x,y,25,'rgba(179,91,255,.36)',.6+.22*Math.sin(t*7+i));glow(ctx,450,75,88,'rgba(162,93,255,.38)',.45+.35*Math.sin(t*1.8));glow(ctx,450,75,31,'rgba(217,174,255,.30)',.45+.35*Math.sin(t*2.3));}}
export function drawAmbient(ctx,map,t,img){ctx.save();ctx.scale(W/900,H/600);if(newWater[map])waterRipples(ctx,t,newWater[map]);switch(map){case'/forest.webp':forest(ctx,t,img);break;case'/town.webp':town(ctx,t);break;case'/dungeon1.webp':dungeon(ctx,t,false);break;case'/dungeon2.webp':dungeon(ctx,t,true);break;case'/goblinvillage.webp':localGlow(ctx,t,[[435,270,45],[745,105,32],[88,375,27],[790,385,29],[407,470,20]]);break;case'/elemental.webp':for(let i=0;i<38;i++){const x=25+mod(i*79+t*9,350),y=20+mod(i*29-t*30,230);ctx.fillStyle='rgba(255,143,47,.58)';ctx.beginPath();ctx.arc(x,y,1.3,0,7);ctx.fill();const X=525+mod(i*63+t*12,350),Y=20+mod(i*43+t*17,230);ctx.fillStyle='rgba(220,247,255,.65)';ctx.beginPath();ctx.arc(X,Y,1.5,0,7);ctx.fill()}glow(ctx,730,453,120,'rgba(105,181,255,.25)',.5+.4*Math.sin(t*11));break;case'/capitalforge.webp':localGlow(ctx,t,[[450,105,85],[165,98,25],[730,92,25]]);break;case'/capitalchurch.webp':localGlow(ctx,t,[[450,82,70],[90,145,30],[810,145,30],[90,450,30],[810,450,30]]);break;case'/capitalguild.webp':localGlow(ctx,t,[[87,300,42],[820,305,42],[450,98,24]]);break;case'/capitalmarket.webp':localGlow(ctx,t,[[450,90,40],[80,110,25],[820,110,25]]);break;case'/forge.webp':localGlow(ctx,t,[[447,131,79],[229,52,28],[667,50,28],[91,292,32]]);break;case'/church.webp':localGlow(ctx,t,[[449,105,72],[162,84,30],[730,85,30],[175,450,29],[727,450,29]]);break;case'/undead.webp':localGlow(ctx,t,[[80,450,42],[350,120,35],[435,322,39],[760,120,40],[760,515,32]]);break;case'/swamp.webp':localGlow(ctx,t,[[666,213,32],[740,220,32],[116,414,26]]);break;default:if(/^\/forest[2-6]\.webp$/.test(map)){for(let i=0;i<38;i++){const x=mod(i*73+t*(4+i%4),900),y=mod(i*59+Math.sin(t*.6+i)*13,600);ctx.globalAlpha=.18+.19*(.5+.5*Math.sin(t+i));ctx.fillStyle=i%4?'#d4d7a3':'#e9c97a';ctx.beginPath();ctx.ellipse(x,y,1.6,1,Math.sin(t+i),0,7);ctx.fill()}ctx.globalAlpha=1}}additionalAmbient(ctx,map,t);ctx.restore()}
