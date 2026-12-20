// Finale von Kapitel 7: Die Grabplatte im Boden der Kirche bricht auf, die Spielfigur steigt heraus.
let KIRCHE_BG=null,KI={t0:0,parts:[],pl:false,done:false};
function kircheMalen(){const c=document.createElement('canvas');c.width=320;c.height=180;const q=c.getContext('2d'),R=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h)};
  const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],dth=(x,y)=>B4[(y&3)*4+(x&3)]/16;
  const vg=(x0,x1,y0,y1,cols)=>{for(let y=y0;y<y1;y++){const u=(y-y0)/Math.max(1,y1-y0-1)*(cols.length-1),k=Math.min(cols.length-2,Math.floor(u)),f=u-k;for(let x=x0;x<x1;x++)R(x,y,1,1,f>dth(x,y)?cols[k+1]:cols[k])}};
  // Rückwand und Gewölbe
  vg(0,320,0,132,['#1a1420','#241c2c','#2e2638','#352c3e']);
  for(let y=8;y<132;y+=9)for(let x=((y/9)%2)*11;x<320;x+=22){R(x,y,22,1,'#1e1824');R(x,y,1,9,'#1e1824')}
  const bogen=(cx,w,top,base,col,th)=>{for(let x=cx-w;x<=cx+w;x++){const u=Math.abs(x-cx)/w,y=Math.round(base-(base-top)*Math.sqrt(Math.max(0,1-Math.pow(u,1.4))));R(x,y,1,th,col)}};
  for(const [cx,w] of [[60,52],[160,52],[260,52]]){bogen(cx,w,6,70,'#4a4058',3);bogen(cx,w-6,14,70,'#3a3248',1)}
  // Spitzbogenfenster mit bunten Scheiben
  const fenster=(x0,y0,w,h)=>{const cols=['#3a6ab0','#b04040','#c8a040','#3a8a5a','#7a4ab0','#d07a30'];for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const cx=x0+w/2,top=y0+Math.pow(Math.abs(x-cx)/(w/2),1.5)*w*.7;if(y<top)continue;const lead=(x-x0)%6===0||(y-y0)%8===0;R(x,y,1,1,lead?'#120e18':cols[(Math.floor((x-x0)/6)+Math.floor((y-y0)/8)*2)%cols.length])}
    for(let y=y0;y<y0+h;y++)for(const xx of [x0-1,x0+w]){R(xx,y,1,1,'#120e18')}R(x0-1,y0+h,w+2,2,'#4a4058')};
  fenster(46,26,28,58);fenster(246,26,28,58);
  // Rosette über dem Altar
  for(let y=14;y<56;y++)for(let x=140;x<180;x++){const d=Math.hypot(x-160,y-35),a=Math.atan2(y-35,x-160);if(d>19)continue;const seg=Math.floor((a+Math.PI)/(Math.PI/4));const lead=d>17.5||Math.abs(d-9)<.8||Math.abs(((a+Math.PI)%(Math.PI/4))-Math.PI/8)<.12;R(x,y,1,1,lead?'#120e18':d<9?(seg%2?'#c8a040':'#b04040'):(seg%2?'#3a6ab0':'#7a4ab0'))}
  // Pfeiler
  for(const px of [8,108,204,304]){vg(px,px+10,60,140,['#5a5068','#4a4058','#3e3448']);R(px,60,10,1,'#7a7088');R(px-2,58,14,4,'#6a6078');R(px-2,136,14,5,'#4a4058');R(px+2,62,2,76,'#6e6480')}
  // Altar mit Kreuz
  R(132,98,56,4,'#7a6650');R(136,102,48,26,'#5a4a3a');R(136,102,48,3,'#e8dcc0');for(let x=138;x<182;x+=4)R(x,105,2,8,'#c8a040');R(136,126,48,2,'#3a2c20');
  R(157,70,6,28,'#c8a040');R(149,77,22,5,'#c8a040');R(158,70,2,28,'#f0d070');R(150,78,20,1,'#f0d070');
  R(141,88,4,10,'#e8dcc0');R(175,88,4,10,'#e8dcc0');R(140,97,6,2,'#c8a040');R(174,97,6,2,'#c8a040');
  // Boden: Steinplatten
  vg(0,320,128,180,['#3a3238','#4a4048','#544a50']);for(let y=132,s=6;y<180;y+=s,s+=1.5){R(0,Math.round(y),320,1,'#2e282e')}
  for(let i=-12;i<=12;i++){const x0=160+i*14,x1=160+i*34;for(let y=128;y<180;y++){const u=(y-128)/52,x=Math.round(x0+(x1-x0)*u);R(x,y,1,1,'#2e282e')}}
  // Bänke links und rechts
  const bank=(x,y,w)=>{R(x,y,w,3,'#6a4428');R(x,y,w,1,'#8a5c38');R(x,y-9,3,12,'#5a3a24');R(x+w-3,y-9,3,12,'#5a3a24');R(x+2,y+3,2,8,'#3a2416');R(x+w-4,y+3,2,8,'#3a2416');R(x,y-9,w,2,'#5a3a24')};
  for(let r=0;r<3;r++){bank(14-r*6,140+r*12,86+r*4);bank(220+r*2,140+r*12,86+r*4)}
  // Grabplatte (Ruhezustand)
  return c}
function kirchePlatte(g2,ox,oy,crack){const R=(x,y,w,h,col)=>{g2.fillStyle=col;g2.fillRect(x+ox,y+oy,w,h)};
  R(134,150,52,14,'#2a2428');R(136,151,48,12,'#8a8090');R(136,151,48,1,'#a49aaa');R(136,162,48,1,'#5a5060');R(138,153,44,8,'#7a7080');R(158,153,4,8,'#5a5060');R(150,156,20,2,'#5a5060');
  for(let x=140;x<152;x+=3)R(x,159,2,1,'#5a5060');for(let x=168;x<180;x+=3)R(x,159,2,1,'#5a5060');
  if(crack>0){g2.strokeStyle='#1c1418';g2.lineWidth=1;g2.beginPath();const L=[[[146,151],[150,156],[147,160],[150,163]],[[171,151],[167,155],[172,158],[169,163]],[[136,157],[143,156],[150,158]],[[184,155],[177,157],[171,156]],[[158,151],[161,155],[158,159],[161,163]]];
    L.slice(0,Math.ceil(crack*L.length)).forEach(p=>{g2.moveTo(p[0][0]+ox+.5,p[0][1]+oy+.5);p.slice(1).forEach(q=>g2.lineTo(q[0]+ox+.5,q[1]+oy+.5))});g2.stroke()}}
SCN.kirche=function(t){const first=t===undefined;t=t||0;if(bg.width!==320){bg.width=320;bg.height=180}if(!KIRCHE_BG)KIRCHE_BG=kircheMalen();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(KIRCHE_BG,0,0);
  const el=(performance.now()-KI.t0)/1000,tm=performance.now()/1000;
  // Lichtstrahlen aus den Fenstern
  g.globalCompositeOperation='lighter';for(const [x0,cols] of [[46,['rgba(200,160,64,.10)','rgba(122,74,176,.08)']],[246,['rgba(58,106,176,.10)','rgba(176,64,64,.07)']]]){const dir=x0<160?1:-1;cols.forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.moveTo(x0+i*12,84);g.lineTo(x0+16+i*12,84);g.lineTo(x0+16+i*12+dir*80,164);g.lineTo(x0+i*12+dir*64,164);g.closePath();g.fill()})}g.globalCompositeOperation='source-over';
  // Kerzen flackern
  for(const cx of [143,177]){const h=2+Math.round(Math.sin(tm*9+cx)*1);g.fillStyle='#ffd27a';g.fillRect(cx-1,86-h,2,h);g.fillStyle='#fff6d0';g.fillRect(cx-1,86-1,1,1)}
  // Staub im Licht
  for(let i=0;i<26;i++){const x=(i*47+tm*3*(i%3+1))%320,y=(i*29+tm*2*(i%4+1))%140+10;g.fillStyle=`rgba(230,220,255,${.25+.2*Math.sin(tm+i)})`;g.fillRect(Math.round(x),Math.round(y),1,1)}
  // Grabplatte: Stösse, Risse, Bruch
  const stoss=[1.6,2.8,3.8].some(s=>el>s&&el<s+.28),ox=stoss?Math.round(Math.sin(el*90)*1.5):0,oy=stoss?-1:0;
  if(el<4.8){kirchePlatte(g,ox,oy,el<2.8?0:el<3.8?.4:1);if(stoss&&Math.random()<.9)for(let i=0;i<3;i++)KI.parts.push({x:134+Math.random()*52,y:150,vx:(Math.random()-.5)*.4,vy:-Math.random()*.8,l:30,c:'#8a8090',s:1})}
  else{g.fillStyle='#0c080c';g.fillRect(136,151,48,13);g.fillStyle='#2a2428';g.fillRect(134,150,2,14);g.fillRect(184,150,2,14);
    const gl=Math.min(1,(el-4.8)/1.2);g.globalCompositeOperation='lighter';const fade=el>9?Math.max(0,1-(el-9)/3):1,rg=g.createRadialGradient(160,157,2,160,150,46);rg.addColorStop(0,`rgba(200,170,255,${(.55*gl*fade).toFixed(3)})`);rg.addColorStop(.4,`rgba(160,120,255,${(.22*gl*fade).toFixed(3)})`);rg.addColorStop(1,'rgba(160,120,255,0)');g.fillStyle=rg;g.fillRect(110,100,100,70);g.globalCompositeOperation='source-over';
    if(!KI.bruch){KI.bruch=true;if(typeof splay==='function')try{splay('leiter',.5)}catch(e){}for(let i=0;i<42;i++)KI.parts.push({x:136+Math.random()*48,y:152+Math.random()*10,vx:(Math.random()-.5)*2.2,vy:-1.5-Math.random()*2.5,l:50+Math.random()*30,c:['#8a8090','#7a7080','#a49aaa','#5a5060'][i%4],s:1+(i%3===0)})}}
  for(const p of KI.parts){p.vy+=.12;p.x+=p.vx;p.y+=p.vy;if(p.y>166&&p.vy>0){p.vy*=-.25;p.vx*=.5;p.y=166}p.l--;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}KI.parts=KI.parts.filter(p=>p.l>0);
  if(el>6&&!KI.pl)kircheAufstieg();
  if(first&&!RM){clearInterval(SCN.kirche.tm);let k=0;SCN.kirche.tm=setInterval(()=>{if(scene!=='kirche'){clearInterval(SCN.kirche.tm);return}SCN.kirche(++k)},60)}};
function kircheAufstieg(){KI.pl=true;layer.querySelectorAll('.spr').forEach(e=>e.remove());PL=sprite(P()?P().eq:{},160,186,'big');PL.dataset.noanim=1;PL.style.clipPath='inset(0 0 100% 0)';layer.appendChild(PL);
  const l=document.createElement('img');l.className='zLat';l.src=ICON.laterne;l.alt='';l.style.filter='hue-rotate(225deg) saturate(1.3) drop-shadow(0 0 4px #b48cff)';PL.appendChild(l);
  const T0=performance.now(),D=2600,y0=186,y1=160;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u),y=y0+(y1-y0)*e;PL.style.bottom=((180-y)/1.8)+'%';const r=PL.getBoundingClientRect(),stg=$('stage').getBoundingClientRect(),boden=stg.top+stg.height*(162/180),hid=Math.max(0,Math.min(1,(r.bottom-boden)/Math.max(1,r.height)));PL.style.clipPath=`inset(0 0 ${(hid*100).toFixed(1)}% 0)`;PL.style.filter=`brightness(${.5+.5*e})`;
    if(u<1)requestAnimationFrame(st);else{PL.style.clipPath='';PL.style.filter='';delete PL.dataset.noanim;setTimeout(()=>{if(typeof figWalk==='function'&&scene==='kirche')figWalk(PL,196,1100,()=>{PL.style.transform='';setTimeout(kircheEnde,400)});else kircheEnde()},700)}};requestAnimationFrame(st)}
function kircheEnde(){if(scene!=='kirche'||KI.done)return;KI.done=true;const s=S();s.irrFrei=true;save();try{quest()}catch(e){}
  say(_`Erzähler`,_`Staub rieselt durch das bunte Licht der Fenster. Du stehst mitten in der Kirche über dem Gefängnis. Hinter dir liegt das Grab, durch das du gekommen bist. Niemand hat dich gesehen.`,[[_`Weiter`,()=>{if(typeof igEnde==='function')igEnde()}]])}
ENTER.kirche=function(){layer.querySelectorAll('.spr').forEach(e=>e.style.display='none');layer.classList.remove('night');KI={t0:performance.now(),parts:[],pl:false,done:false,bruch:false};['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});try{quest()}catch(e){}
  hot(120,60,80,60,'Altar',()=>say(me_(),_`Ein Altar mit einem goldenen Kreuz. Die Kerzen brennen, also war vor kurzem jemand hier.`));
  hot(40,20,40,70,'Fenster',()=>say(me_(),_`Bunte Glasfenster. Draussen scheint die Sonne.`))};
