// ---- Kanonen-Effekte: Pixel-Partikel für Mündungsfeuer, Pulverrauch, Explosion, Trümmer ----
const KFX={P:[],c:null,raf:0};
function kfxCanvas(){let c=$('kfx');if(!c){c=document.createElement('canvas');c.id='kfx';c.width=320;c.height=180;
  c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:6';layer.appendChild(c)}KFX.c=c;return c}
const KB4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],kd=(x,y)=>KB4[(y&3)*4+(x&3)]/16,kr=(a,b)=>a+Math.random()*(b-a);
const KFIRE=['#fffbe0','#fff3b0','#ffd040','#ff9a30','#e8562c','#a8342c','#5a3a30'];
function kfxAdd(p){KFX.P.push(Object.assign({age:0,vx:0,vy:0,g:0,drag:1},p));if(!KFX.raf)KFX.raf=requestAnimationFrame(kfxStep)}
function kfxDisc(g,cx,cy,r,col,hi,sh,a){const R2=r*r;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const dx=x-cx,dy=y-cy,d=dx*dx+dy*dy;if(d>R2||kd(x,y)>=a)continue;
  g.fillStyle=(dx+dy<-r*.55&&hi)?hi:(dx+dy>r*.6&&sh)?sh:col;g.fillRect(x,y,1,1)}}
let kfxLast=0;
function kfxStep(t){const c=$('kfx');if(!c){KFX.P=[];KFX.raf=0;return}const g=c.getContext('2d');g.clearRect(0,0,320,180);
  const n=kfxLast?Math.min(3,Math.max(1,Math.round((t-kfxLast)/16.7))):1;kfxLast=t;
  for(let s=0;s<n;s++)for(const p of KFX.P){p.age++;p.vx*=p.drag;p.vy=p.vy*p.drag+p.g;p.x+=p.vx;p.y+=p.vy;
    if(p.k==='deb'&&p.y>=p.wy){p.dead=1;for(let i=0;i<5;i++)kfxAdd({k:'drop',x:p.x,y:p.wy,vx:kr(-.5,.5),vy:kr(-1.4,-.6),g:.12,life:kr(14,22),wy:p.wy+1})}
    if(p.k==='drop'&&p.age>3&&p.y>=p.wy)p.dead=1;
    if(p.age>=p.life)p.dead=1}
  KFX.P=KFX.P.filter(p=>!p.dead);
  // Rauch zuerst (hinten), dann Feuer und Funken
  for(const p of KFX.P)if(p.k==='smoke'){const u=p.age/p.life,r=p.r0+(p.r1-p.r0)*(1-Math.pow(1-u,2)),a=u<.08?u/.08:u<.45?1:Math.pow((1-u)/.55,1.1);kfxDisc(g,p.x,p.y,r,p.col,p.hi,p.sh,a*p.a)}
  for(const p of KFX.P)if(p.k==='ball'){const u=p.age/p.life,r=p.r*(.8+u*.7),ci=Math.min(KFIRE.length-1,Math.floor(u*u*KFIRE.length+1));kfxDisc(g,p.x,p.y,r,KFIRE[ci],KFIRE[Math.max(0,ci-1)],KFIRE[Math.min(KFIRE.length-1,ci+1)],u<.7?1:(1-u)/.3)}
  for(const p of KFX.P){const u=p.age/p.life,x=Math.round(p.x),y=Math.round(p.y);
    if(p.k==='flash'){const r=p.r*(.6+u*.6);kfxDisc(g,p.x,p.y,r,'#ff9a30',null,null,1-u);kfxDisc(g,p.x,p.y,r*.7,'#ffd040',null,null,1-u*.8);kfxDisc(g,p.x,p.y,r*.4,'#fffbe0',null,null,1)}
    else if(p.k==='fire'){const s=p.s*(1-u*.5);g.fillStyle=KFIRE[Math.min(KFIRE.length-1,Math.floor(u*KFIRE.length))];g.fillRect(Math.round(p.x-s/2),Math.round(p.y-s/2),Math.ceil(s),Math.ceil(s))}
    else if(p.k==='spark'){g.fillStyle=u<.4?'#fffbe0':u<.75?'#ffd040':'#ff8a30';g.fillRect(x,y,1,1);if(u<.5){g.fillStyle='#ff9a3088';g.fillRect(Math.round(p.x-p.vx),Math.round(p.y-p.vy),1,1)}}
    else if(p.k==='deb'){const o=(Math.floor(p.age/4+p.ph)&1);g.fillStyle=p.col;g.fillRect(x,y,o?p.l:1,o?1:p.l);g.fillStyle='#2a1608';g.fillRect(x,y,1,1)}
    else if(p.k==='drop'){g.fillStyle=u<.5?'#ffffff':'#cfeaf6';g.fillRect(x,y,1,1)}}
  if(KFX.P.length)KFX.raf=requestAnimationFrame(kfxStep);else{KFX.raf=0;kfxLast=0;g.clearRect(0,0,320,180)}}
// Mündungsfeuer mit Pulverrauch in Schussrichtung (Winkel in Grad)
function kfxMuzzle(x,y,deg){kfxCanvas();const a=-deg*Math.PI/180,cx=Math.cos(a),cy=Math.sin(a);
  kfxAdd({k:'flash',x:x+cx*3,y:y+cy*3,r:6,life:6});
  for(let i=0;i<18;i++){const sp=kr(1.2,3.4),da=kr(-.35,.35);kfxAdd({k:'fire',x,y,vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,drag:.86,life:kr(8,16),s:kr(2,3.5)})}
  for(let i=0;i<8;i++){const sp=kr(1.5,3),da=kr(-.5,.5);kfxAdd({k:'spark',x,y,vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,g:.05,drag:.95,life:kr(14,26)})}
  for(let i=0;i<12;i++){const sp=kr(.5,2),da=kr(-.4,.4);kfxAdd({k:'smoke',x:x+kr(-1,1),y:y+kr(-1,1),vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp-.15,g:-.012,drag:.9,life:kr(110,170),r0:kr(1.5,3),r1:kr(6,11),col:'#e4ded4',hi:'#f8f4ec',sh:'#bdb4a8',a:.95})}
  for(let i=0;i<4;i++)kfxAdd({k:'smoke',x:x-kr(2,6),y:y+kr(-2,2),vx:kr(-.3,.1),vy:kr(-.25,-.05),drag:.98,life:kr(120,180),r0:2,r1:kr(5,8),col:'#d8d0c4',hi:'#f0eae0',sh:'#b0a698',a:.8})}
// Explosion am Schiff: Feuerball, Funken, Holztrümmer ins Wasser, dunkle Rauchsäule
function kfxExplode(x,y,wy){kfxCanvas();
  kfxAdd({k:'flash',x,y,r:16,life:10});
  for(let i=0;i<14;i++){const a=kr(0,Math.PI*2),sp=kr(.2,1);kfxAdd({k:'ball',x:x+kr(-4,4),y:y+kr(-4,4),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.35,drag:.93,g:-.01,life:kr(22,40),r:kr(3,6)})}
  for(let i=0;i<40;i++){const a=kr(0,Math.PI*2),sp=kr(.8,3.4);kfxAdd({k:'fire',x:x+kr(-3,3),y:y+kr(-3,3),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.6,drag:.88,g:-.02,life:kr(16,34),s:kr(3,5.5)})}
  for(let i=0;i<22;i++){const a=kr(Math.PI*1.05,Math.PI*1.95),sp=kr(1.5,4);kfxAdd({k:'spark',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:.09,drag:.97,life:kr(20,42)})}
  for(let i=0;i<14;i++){const a=kr(Math.PI*1.1,Math.PI*1.9),sp=kr(1.2,3.4);kfxAdd({k:'deb',x:x+kr(-4,4),y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:.11,drag:.99,life:200,l:Math.random()<.5?2:3,ph:kr(0,4),col:Math.random()<.5?'#8a5a2c':'#6a4220',wy:wy+kr(-1,2)})}
  for(let i=0;i<10;i++){const a=kr(0,Math.PI*2),sp=kr(.3,1.4);kfxAdd({k:'smoke',x:x+kr(-3,3),y:y+kr(-3,3),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.3,g:-.004,drag:.95,life:kr(110,160),r0:kr(1,2),r1:kr(8,13),col:'#5c5450',hi:'#7a706a',sh:'#3a3432',a:.92})}
  for(let k=0;k<16;k++)setTimeout(()=>{if(!$('kfx'))return;kfxAdd({k:'smoke',x:x+kr(-5,5),y:wy-kr(0,4),vx:kr(-.25,0),vy:kr(-.55,-.3),g:-.003,drag:.99,life:kr(100,150),r0:kr(2,3),r1:kr(7,11),col:k<5?'#4a4442':'#6a625c',hi:'#857a72',sh:'#34302e',a:.85});
    if(k<6)kfxAdd({k:'fire',x:x+kr(-4,4),y:wy-kr(1,4),vx:kr(-.2,.2),vy:kr(-.8,-.3),drag:.95,life:kr(10,18),s:kr(2,3)})},200+k*110)}
