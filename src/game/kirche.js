// Finale von Kapitel 7: Die Grabplatte im Boden der Kirche bricht auf, die Spielfigur steigt heraus.
let KIRCHE_BG=null,KI={t0:0,parts:[],pl:false,done:false};
// Perspektive der Kirche: Kamera in Raumhöhe 2.2, Fluchtpunkt (160|78), Raum x ±4, Decke 6, Rückwand z = 6
const KP_={f:65,vy:78,h:2.2},KPj=(X,Y,Z)=>[160+KP_.f*X/Z,KP_.vy+KP_.f*(KP_.h-Y)/Z];
const KFENSTER=[[-4,3.3],[-4,4.9],[4,3.3],[4,4.9]];
function kircheMalen(){const W=320,H=180,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),im=q.createImageData(W,H),D=im.data;
  const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],hs=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
  const gl=[[0,.6,1,['#3a6ab0','#b04040','#c8a040','#3a8a5a','#7a4ab0']]];
  const glas=(u,v,k)=>{const cols=['#4a7ac8','#c04a40','#d8b048','#4a9a62','#8a5ac0','#d8843a'];const gu=Math.floor(u*4),gv=Math.floor(v*6);const lead=(u*4%1)<.12||(v*6%1)<.1;return lead?[24,18,28]:hexc(cols[(gu+gv*2+k)%cols.length]).map(x=>x*1.15)};
  const hexc=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const spitz=(u,v,top)=>{const cx=Math.abs(u-.5)*2;return v<top+(1-top)*0||v>1?false:(v>=top*(1-Math.sqrt(Math.max(0,1-cx*cx)))*0+top*Math.pow(cx,1.4))};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x+.5-160)/KP_.f,dy=(KP_.vy-y-.5)/KP_.f;let Z=6,surf='back',X=dx*6,Y=KP_.h+dy*6;
    if(dy<0){const t=KP_.h/-dy;if(t<Z){Z=t;surf='floor';X=dx*t;Y=0}}if(dy>0){const t=(6-KP_.h)/dy;if(t<Z){Z=t;surf='ceil';X=dx*t;Y=6}}if(Math.abs(dx)>1e-6){const t=4/Math.abs(dx);if(t<Z){Z=t;surf=dx<0?'left':'right';X=Math.sign(dx)*4;Y=KP_.h+dy*t}}
    let col,em=0,L=.42;
    if(surf==='floor'){const tx=Math.floor(X*1.2+20),tz=Math.floor(Z*1.2),fx=(X*1.2%1+1)%1,fz=(Z*1.2%1+1)%1,gr=hs(tx,tz);col=(tx+tz)%2?[96,88,96]:[118,108,112];col=col.map(c=>c*(.9+.2*gr));if(fx<.05||fz<.06)col=[58,52,60];
      if(Math.abs(X)<.75&&Z>2.15){col=Math.abs(X)>.62?[176,140,60]:[122,30,36];if(Math.abs(X)<.62&&hs(Math.floor(X*30),Math.floor(Z*30))>.8)col=[134,40,44]}}
    else if(surf==='ceil'){const fa=((X+Z)*.7%1+1)%1,fb=((Z-X)*.7%1+1)%1,ra=Math.min(fa,1-fa),rb=Math.min(fb,1-fb),tz=(Z*.62%1+1)%1;col=[56,48,70];if(ra<.04||rb<.04||Math.min(tz,1-tz)<.03)col=[104,94,116];L=.3}
    else if(surf==='back'){const u=(X+4)/8;col=[84,76,92];const bx=Math.floor(X*2+(Math.floor(Y*3)%2)*.5),by=Math.floor(Y*3);col=col.map(c=>c*(.88+.24*hs(bx,by)));if(((X*2+(Math.floor(Y*3)%2)*.5)%1+1)%1<.06||(Y*3%1)<.07)col=[52,46,58];
      const ap=Math.abs(X)<1.6&&Y<3.6+1.0*Math.sqrt(Math.max(0,1-(X/1.6)**2))*1;if(ap){col=[40,32,46];L=.5;if(Math.abs(X)<.36&&Y>2.1&&Y<3.9-Math.pow(Math.abs(X)/.36,1.5)*.25){col=glas((X+.36)/.72,(Y-2.1)/1.8,1);em=1}if(Math.abs(Math.abs(X)-1.6)<.12||Math.abs(Y-(3.6+Math.sqrt(Math.max(0,1-(X/1.6)**2))))<.12)col=[120,108,128]}
      const rr=Math.hypot(X,Y-5.15);if(rr<.62){const a=Math.atan2(Y-5.15,X),sg=Math.floor((a+Math.PI)/(Math.PI/6));col=rr>.55||Math.abs(rr-.28)<.05?[30,24,34]:rr<.28?glas(.2,.3,sg):glas(sg/12,.5,sg+2);em=rr<.55?1:0}}
    else{const u=Z,v=Y,side=surf==='left'?0:1;const bx=Math.floor(u*2+(Math.floor(v*3)%2)*.5),by=Math.floor(v*3);col=[86,78,94].map(c=>c*(.86+.26*hs(bx+side*50,by)));if(((u*2+(Math.floor(v*3)%2)*.5)%1+1)%1<.06||(v*3%1)<.07)col=[50,44,56];
      for(const az of [2.6,3.9,5.2]){const du=(u-az)/.55;if(Math.abs(du)<1&&v<2.5+.8*Math.sqrt(1-du*du)){col=[34,28,40];L=.35;break}if(Math.abs(Math.abs(du)-1)<.12&&v<2.5+.8*Math.sqrt(Math.max(0,1-Math.min(1,du*du))))col=[110,100,120]}
      for(const [wx,wz] of KFENSTER){if((wx<0)!==(side===0))continue;const du=(u-wz)/.38;if(Math.abs(du)<1&&v>3.6&&v<5.1-.4*Math.pow(Math.abs(du),1.5)){col=glas((du+1)/2,(v-3.6)/1.5,Math.round(wz));em=1}}
      if(v<.9){col=col.map(c=>c*.8)}}
    // Licht: Altar, Fenster, Tiefe
    const al=Math.max(0,1-Math.hypot(X,Z-5.6,Y-1.2)/3.2);L+=al*al*.55;if(surf==='floor'){for(const [wx,wz] of KFENSTER){const fx=wx*.15,fz=wz-1.1;const d=Math.hypot(X-fx*Math.sign(wx)*-1-(wx<0?-1.8:1.8),Z-fz);if(d<.7)L+=.18*(1-d/.7)}}
    L*=1-Math.min(.35,(Z-1.4)*.06);if(em)L=1.05;
    const d=(B4[(y&3)*4+(x&3)]/16-.5)*.08,i=(y*W+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.round((col[k]*(L+d)+(em?0:al*al*[40,22,0][k]))/6)*6));D[i+3]=255}
  q.putImageData(im,0,0);
  const poly=(pts,f)=>{q.fillStyle=f;q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill()};
  // Säulen an den Seitenwänden zwischen den Arkaden
  for(const z of [1.9,3.25,4.55,5.85])for(const sx of [-1,1]){const X=sx*3.75,w=.32,a=KPj(X-w,0,z),b=KPj(X+w,0,z),t=KPj(X-w,3.3,z),cap=KPj(X+w,3.3,z);const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]);
    q.fillStyle='#6e6480';q.fillRect(Math.round(x0),Math.round(t[1]),Math.round(x1-x0),Math.round(a[1]-t[1]));q.fillStyle='#8a80a0';q.fillRect(Math.round(x0+(x1-x0)*.25),Math.round(t[1]),Math.max(1,Math.round((x1-x0)*.18)),Math.round(a[1]-t[1]));q.fillStyle='#4a4058';q.fillRect(Math.round(x1-(x1-x0)*.2),Math.round(t[1]),Math.max(1,Math.round((x1-x0)*.2)),Math.round(a[1]-t[1]));
    q.fillStyle='#9a90b0';q.fillRect(Math.round(x0-(x1-x0)*.15),Math.round(t[1]-2),Math.round((x1-x0)*1.3),3);q.fillStyle='#3a3248';q.fillRect(Math.round(x0-(x1-x0)*.1),Math.round(a[1]-2),Math.round((x1-x0)*1.2),2)}
  // Bänke, von hinten nach vorne
  for(let z=5.1;z>=2.35;z-=.55)for(const [xa,xb] of [[-3.3,-1],[1,3.3]]){const s0=KPj(xa,.45,z),s1=KPj(xb,.45,z),s2=KPj(xb,.45,z-.32),s3=KPj(xa,.45,z-.32);poly([s0,s1,s2,s3],'#7a4a2a');
    const f0=KPj(xa,.45,z-.32),f1=KPj(xb,.45,z-.32),f2=KPj(xb,.12,z-.32),f3=KPj(xa,.12,z-.32);poly([f0,f1,f2,f3],'#5a3620');
    const b0=KPj(xa,.45,z),b1=KPj(xb,.45,z),b2=KPj(xb,1.05,z),b3=KPj(xa,1.05,z);poly([b0,b1,b2,b3],'#6a4024');q.fillStyle='#9a6a40';q.fillRect(Math.round(Math.min(b3[0],b2[0])),Math.round(b3[1]),Math.round(Math.abs(b2[0]-b3[0])),1);
    for(const xx of [xa,xb]){const l0=KPj(xx,0,z-.3),l1=KPj(xx,1.05,z);q.fillStyle='#3e2414';q.fillRect(Math.round(l0[0])-1,Math.round(l1[1]),2,Math.round(l0[1]-l1[1]))}}
  // Altar mit Tuch, Kreuz, Kerzen
  {const a=KPj(-.95,1,5.4),b=KPj(.95,0,5.4);q.fillStyle='#6a5a48';q.fillRect(Math.round(a[0]),Math.round(a[1]),Math.round(b[0]-a[0]),Math.round(b[1]-a[1]));q.fillStyle='#ece2cc';q.fillRect(Math.round(a[0]),Math.round(a[1]),Math.round(b[0]-a[0]),3);q.fillStyle='#c8a040';for(let x=Math.round(a[0])+2;x<b[0]-2;x+=3)q.fillRect(x,Math.round(a[1])+3,1,4);
    const c0=KPj(0,1.75,5.5);q.fillStyle='#d8b048';q.fillRect(Math.round(c0[0])-1,Math.round(c0[1]),3,Math.round(a[1]-c0[1]));q.fillRect(Math.round(c0[0])-4,Math.round(c0[1])+3,9,2);q.fillStyle='#fff0a0';q.fillRect(Math.round(c0[0]),Math.round(c0[1]),1,Math.round(a[1]-c0[1]));
    for(const cx of [-.7,.7]){const k=KPj(cx,1.3,5.45);q.fillStyle='#ece2cc';q.fillRect(Math.round(k[0])-1,Math.round(k[1]),2,Math.round(a[1]-k[1]))}}
  kirchePlatte(q,0,0,0,true);
  // Vignette
  const vg=q.createRadialGradient(160,100,60,160,100,220);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(8,4,12,.55)');q.fillStyle=vg;q.fillRect(0,0,W,H);
  return c}
function kircheSlab(){const a=KPj(-.8,0,2.0),b=KPj(.8,0,2.0),c=KPj(.85,0,1.6),d=KPj(-.85,0,1.6);return[a,b,c,d]}
function kirchePlatte(g2,ox,oy,crack,stat){const P=kircheSlab().map(([x,y])=>[x+ox,y+oy]);const pl=(pts,f)=>{g2.fillStyle=f;g2.beginPath();pts.forEach((p,i)=>i?g2.lineTo(...p):g2.moveTo(...p));g2.closePath();g2.fill()};
  pl(P.map(([x,y],i)=>[x+(i===0||i===3?-2:2),y+(i<2?-1:2)]),'#2a2430');pl(P,'#8e8698');const ins=P.map(([x,y])=>[x+(160+ox-x)*.12,y+((P[0][1]+P[3][1])/2-y)*.18]);pl(ins,'#7a7286');
  const cx=(P[0][0]+P[1][0])/2,top=P[0][1],bot=P[3][1];g2.fillStyle='#5a5266';g2.fillRect(Math.round(cx)-1,Math.round(top+2),2,Math.round(bot-top-4));g2.fillRect(Math.round(cx)-6,Math.round(top+(bot-top)*.35),12,2);
  g2.fillStyle='#a8a0b2';g2.fillRect(Math.round(P[3][0])+1,Math.round(bot)-1,Math.round(P[2][0]-P[3][0])-2,1);
  if(crack>0){g2.strokeStyle='#1c1418';g2.lineWidth=1;g2.beginPath();const w=P[1][0]-P[0][0],h=bot-top,x0=P[0][0],L=[[[.2,0],[.28,.4],[.22,.7],[.3,1]],[[.78,0],[.7,.35],[.8,.6],[.72,1]],[[0,.5],[.16,.45],[.3,.55]],[[1,.4],[.86,.5],[.72,.45]],[[.5,0],[.56,.35],[.48,.7],[.55,1]]];
    L.slice(0,Math.ceil(crack*L.length)).forEach(p=>{p.forEach(([u,v],i)=>{const X=x0+u*w,Y=top+v*h;i?g2.lineTo(X+.5,Y+.5):g2.moveTo(X+.5,Y+.5)})});g2.stroke()}}
SCN.kirche=function(t){const first=t===undefined;t=t||0;if(bg.width!==320){bg.width=320;bg.height=180}if(!KIRCHE_BG)KIRCHE_BG=kircheMalen();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(KIRCHE_BG,0,0);
  const el=(performance.now()-KI.t0)/1000,tm=performance.now()/1000;
  // Lichtstrahlen aus den Seitenfenstern auf den Boden
  g.globalCompositeOperation='lighter';for(const [wx,wz] of KFENSTER){const sg=Math.sign(wx),w0=KPj(wx,5,wz-.35),w1=KPj(wx,5,wz+.35),w2=KPj(wx,3.7,wz+.35),f1=KPj(wx-sg*3.2,0,wz-1.0),f0=KPj(wx-sg*3.2,0,wz-1.7);const gr=g.createLinearGradient(w0[0],w0[1],f0[0],f0[1]);gr.addColorStop(0,'rgba(210,190,255,.16)');gr.addColorStop(1,'rgba(230,200,140,.03)');g.fillStyle=gr;g.beginPath();g.moveTo(...w0);g.lineTo(...w1);g.lineTo(...w2);g.lineTo(...f1);g.lineTo(...f0);g.closePath();g.fill()}g.globalCompositeOperation='source-over';
  // Kerzen flackern
  for(const cx of [-.7,.7]){const k=KPj(cx,1.3,5.45),h=2+Math.round(Math.sin(tm*9+cx*7)*1);g.fillStyle='#ffd27a';g.fillRect(Math.round(k[0])-1,Math.round(k[1])-h,2,h);g.fillStyle='#fff6d0';g.fillRect(Math.round(k[0])-1,Math.round(k[1])-1,1,1)}
  // Staub im Licht
  for(let i=0;i<26;i++){const x=(i*47+tm*3*(i%3+1))%320,y=(i*29+tm*2*(i%4+1))%140+10;g.fillStyle=`rgba(230,220,255,${.25+.2*Math.sin(tm+i)})`;g.fillRect(Math.round(x),Math.round(y),1,1)}
  // Grabplatte: Stösse, Risse, Bruch
  const stoss=[1.6,2.8,3.8].some(s=>el>s&&el<s+.28);[1.6,2.8,3.8].forEach((s0,i)=>{if(el>s0&&!KI['t'+i]){KI['t'+i]=1;if(typeof splay==='function')try{splay('kerkertuer',.55+.1*i,.45)}catch(e){};if(i===2&&typeof splay==='function')setTimeout(()=>{try{splay('steine',.5,.7)}catch(e){}},200)}}),ox=stoss?Math.round(Math.sin(el*90)*1.5):0,oy=stoss?-1:0;
  if(el<4.8){kirchePlatte(g,ox,oy,el<2.8?0:el<3.8?.4:1);const SP=kircheSlab();if(stoss&&Math.random()<.9)for(let i=0;i<3;i++)KI.parts.push({x:SP[0][0]+Math.random()*(SP[1][0]-SP[0][0]),y:SP[0][1],vx:(Math.random()-.5)*.4,vy:-Math.random()*.8,l:30,c:'#8a8090',s:1})}
  else{const SP=kircheSlab();g.fillStyle='#0c080c';g.beginPath();SP.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();g.strokeStyle='#3a3240';g.lineWidth=2;g.stroke();
    const gl=Math.min(1,(el-4.8)/1.2);g.globalCompositeOperation='lighter';const fade=el>9?Math.max(0,1-(el-9)/3):1,rg=g.createRadialGradient(160,157,2,160,150,46);rg.addColorStop(0,`rgba(200,170,255,${(.55*gl*fade).toFixed(3)})`);rg.addColorStop(.4,`rgba(160,120,255,${(.22*gl*fade).toFixed(3)})`);rg.addColorStop(1,'rgba(160,120,255,0)');g.fillStyle=rg;g.fillRect(110,100,100,70);g.globalCompositeOperation='source-over';
    if(!KI.bruch){KI.bruch=true;if(typeof splay==='function'){try{splay('steine',.9,.85)}catch(e){}setTimeout(()=>{try{splay('steine',.6,.7)}catch(e){}},900)}for(let i=0;i<42;i++)KI.parts.push({x:SP[0][0]+Math.random()*(SP[1][0]-SP[0][0]),y:SP[0][1]+Math.random()*(SP[3][1]-SP[0][1]),vx:(Math.random()-.5)*2.2,vy:-1.5-Math.random()*2.5,l:50+Math.random()*30,c:['#8a8090','#7a7080','#a49aaa','#5a5060'][i%4],s:1+(i%3===0)})}}
  for(const p of KI.parts){p.vy+=.12;p.x+=p.vx;p.y+=p.vy;if(p.y>170&&p.vy>0){p.vy*=-.25;p.vx*=.5;p.y=170}p.l--;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}KI.parts=KI.parts.filter(p=>p.l>0);
  if(el>6&&!KI.pl)kircheAufstieg();
  if(first&&!RM){clearInterval(SCN.kirche.tm);let k=0;SCN.kirche.tm=setInterval(()=>{if(scene!=='kirche'){clearInterval(SCN.kirche.tm);return}SCN.kirche(++k)},60)}};
function kircheAufstieg(){KI.pl=true;layer.querySelectorAll('.spr').forEach(e=>e.remove());PL=sprite(P()?P().eq:{},160,186,'big');PL.dataset.noanim=1;PL.style.clipPath='inset(0 0 100% 0)';layer.appendChild(PL);
  const l=document.createElement('img');l.className='zLat';l.src=ICON.laterne;l.alt='';l.style.filter='hue-rotate(225deg) saturate(1.3) drop-shadow(0 0 4px #b48cff)';PL.appendChild(l);
  const T0=performance.now(),D=2600,y0=186,y1=160;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u),y=y0+(y1-y0)*e;PL.style.bottom=((180-y)/1.8)+'%';const r=PL.getBoundingClientRect(),stg=$('stage').getBoundingClientRect(),boden=stg.top+stg.height*(164/180),hid=Math.max(0,Math.min(1,(r.bottom-boden)/Math.max(1,r.height)));PL.style.clipPath=`inset(0 0 ${(hid*100).toFixed(1)}% 0)`;PL.style.filter=`brightness(${.5+.5*e})`;
    if(u<1)requestAnimationFrame(st);else{PL.style.clipPath='';PL.style.filter='';delete PL.dataset.noanim;setTimeout(()=>{if(typeof figWalk==='function'&&scene==='kirche')figWalk(PL,196,1100,()=>{PL.style.transform='';setTimeout(kircheEnde,400)});else kircheEnde()},700)}};requestAnimationFrame(st)}
function kircheEnde(){if(scene!=='kirche'||KI.done)return;KI.done=true;const s=S();s.irrFrei=true;save();try{quest()}catch(e){}
  say(_`Erzähler`,_`Staub rieselt durch das bunte Licht der Fenster. Du stehst mitten in der Kirche über dem Gefängnis. Hinter dir liegt das Grab, durch das du gekommen bist. Niemand hat dich gesehen.`,[[_`Weiter`,()=>{if(typeof igEnde==='function')igEnde()}]])}
ENTER.kirche=function(){layer.querySelectorAll('.spr').forEach(e=>e.style.display='none');layer.classList.remove('night');KI={t0:performance.now(),parts:[],pl:false,done:false,bruch:false};['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});try{quest()}catch(e){}
  hot(120,60,80,60,'Altar',()=>say(me_(),_`Ein Altar mit einem goldenen Kreuz. Die Kerzen brennen, also war vor kurzem jemand hier.`));
  hot(40,20,40,70,'Fenster',()=>say(me_(),_`Bunte Glasfenster. Draussen scheint die Sonne.`))};
