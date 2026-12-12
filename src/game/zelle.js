// ---- Kapitel 6 (nur Testlauf): Innenansicht der Zelle und der dunkle Geheimgang ----
const ZB4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],zdth=(x,y)=>ZB4[(y&3)*4+(x&3)]/16;
// Text als harte Pixel-Kratzer in die Wand ritzen (ohne weiche Kanten)
function zKratz(txt,x,y,px,col,sh){const c=document.createElement('canvas');c.width=200;c.height=24;const q=c.getContext('2d');q.font=`${px}px "STIX Two Text",serif`;q.fillStyle='#fff';q.textBaseline='top';q.fillText(txt,0,2);
  const d=q.getImageData(0,0,200,24).data;for(let j=0;j<24;j++)for(let i=0;i<200;i++)if(d[(j*200+i)*4+3]>120){if(sh)R(x+i,y+j+1,1,1,sh);R(x+i,y+j,1,1,col)}}
// Licht in der Zelle: Fackelschein durch die Gittertür rechts, Mondlicht vom Fenster auf den Boden, oben dunkler
const zLicht=(x,y)=>{const dt=Math.hypot(x-300,y-80),dm=Math.hypot(x-170,(y-140)*1.4);return Math.min(1.25,.42+.55*Math.exp(-dt/85)+.25*Math.exp(-dm/55))*(.72+.28*Math.min(1,y/100))};
// Bodenplatten in Perspektive: Projektion (X von −1 bis 1 über 6 Spalten, Tiefe z; Reihe 1 an der Wand, Reihe 6 vorn)
const PZ={cx:160,yh:20,F:148,G:70,zB:1.51},PC={cx:160,yh:-60,F:236,G:120,zB:1.639};
const prj=(P,X,z)=>[P.cx+X*P.G/z,P.yh+P.F/z];
const rowZ=(P,r)=>{const dz=(P.zB-1)/6;return[P.zB-(r-1)*dz,P.zB-r*dz]};
const tileQ=(P,r,c)=>{const [z0,z1]=rowZ(P,r),X0=-1+(c-1)/3,X1=-1+c/3;return[prj(P,X0,z0),prj(P,X1,z0),prj(P,X1,z1),prj(P,X0,z1)]};
const rowQ=(P,r)=>{const [z0,z1]=rowZ(P,r);return[prj(P,-1.02,z0),prj(P,1.02,z0),prj(P,1.02,z1),prj(P,-1.02,z1)]};
const qPath=(x,q)=>{x.beginPath();q.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()};
// ein Bodenpixel (Platten im Raster, eingefasst; aussen grobe Steinplatten)
function bodenPix(P,x,y,L){const z=P.F/(y-P.yh),X=(x-P.cx)*z/P.G,dz=(P.zB-1)/6,tex=(hsh(x,y)-.5)*.14;
  if(Math.abs(X)<=1&&z>=1&&z<=P.zB){const c=Math.min(6,Math.floor((X+1)*3)+1),r=Math.min(6,Math.floor((P.zB-z)/dz)+1),u=(X+1)*3-(c-1),v=(P.zB-z)/dz-(r-1);
    if(u<.05||u>.95||v<.07||v>.93)return[22,17,18].map(k=>k*L*1.4);const n=hsh(r*5,c+17),base=n<.33?[120,108,100]:n<.66?[112,102,98]:[126,114,104];
    let f=L*(1+tex)*(v<.2?1.16:v>.8?.78:1)*(u<.12?1.06:u>.88?.86:1);if(hsh(Math.floor(u*9)+c*13,Math.floor(v*7)+r*7)>.94)f*=.8;return base.map(k=>k*f)}
  const g=Math.abs(X)<=1.09&&z>=.955&&z<=P.zB+.05;if(g){const rim=Math.abs(X)>1.065||z<.968||z>P.zB+.035;return(rim?[96,86,80]:[16,12,12]).map(k=>k*L*(rim?1:1.3))}
  const sx=X/.42+(Math.floor(z/.2)%2)*.5,sz=z/.2,fu=sx-Math.floor(sx),fv=sz-Math.floor(sz),n=hsh(Math.floor(sx)+50,Math.floor(sz)),base=n<.5?[68,58,52]:[76,64,56];
  let f=L*(1+tex);if(fu<.04||fv<.07)f*=.45;return base.map(k=>k*f)}
// Treppe: die Reihen sinken verschieden tief ein (Reihe 1 an der Wand am tiefsten)
function treppeMalen(x,P,base,drop,dark){for(let r=1;r<=6;r++){const d=drop(r);if(d<=0)continue;x.save();qPath(x,rowQ(P,r));x.clip();x.fillStyle='#030202';x.fill();
    const dk=Math.min(.94,dark(r));x.drawImage(base,0,Math.round(d));x.fillStyle=`rgba(0,0,0,${dk})`;x.fillRect(0,0,320,180);
    // Stufenkante: helle Linie an der Vorderkante jeder Stufe
    const [z0]=rowZ(P,r),a=prj(P,-1,z0),b=prj(P,1,z0),yy=Math.round(a[1]+d);x.fillStyle=`rgba(220,205,180,${.55*(1-dk)})`;x.fillRect(Math.round(a[0]),yy,Math.round(b[0]-a[0]),1);x.restore()}}
// Zelle als Raum in Zentralperspektive (Fluchtpunkt wie die Bodenplatten): Rückwand, linke Steinwand, rechts das Gitter zum Gang
const ZR={W:2,ZW:148/92,H:16,FW:3.7};// halbe Raumbreite, Tiefe der Rückwand, Deckenhöhe, Gangwand hinter dem Gitter
const zTorch=[287,44],zTorch2=[258,52];let ZBARS=null;// Fackel an der Gangwand, durch das Gitter sichtbar
function zelleMalen(open){const c=document.createElement('canvas');c.width=320;c.height=180;const keep=G;G=c.getContext('2d');
  const im=G.createImageData(320,180),D=im.data,put=(x,y,rgb)=>{const i=(y*320+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.floor(rgb[k]/7+zdth(x,y))*7));D[i+3]=255};
  const {cx,yh,F,G:GG}=PZ,{W,ZW,H,FW}=ZR,stone=(a,b)=>{const n=hsh(a,b);return n<.3?[96,86,92]:n<.6?[104,92,96]:n<.85?[88,80,88]:[110,100,98]};
  const torch=(x,y,s)=>Math.exp(-Math.hypot(x-zTorch[0],(y-zTorch[1])*1.2)/s)+.6*Math.exp(-Math.hypot(x-zTorch2[0],(y-zTorch2[1])*1.2)/(s*.55));
  const brick=(u,v,rows,len,seedA)=>{const r=Math.floor(v*rows),fv=v*rows-r,uu=u/len+(r%2)*.5,k=Math.floor(uu),fu=uu-k;return{r,k,edge:fv<.1||fu<.05,top:fv<.22,bot:fv>.85,base:stone(k+seedA,r)}};
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){const dx=x-cx;
    const zf=y>yh?F/(y-yh):1e9,zc=y<yh?H/(yh-y):1e9,zs=Math.abs(dx)>.3?W*GG/Math.abs(dx):1e9;
    const zBack=Math.abs(dx*ZW/GG)<=W?ZW:1e9,zMin=Math.min(zf,zc,zs,zBack);let rgb;
    const fog=z=>1/(1+.05*z*z);
    if(dx>0&&zs===zMin&&zs<Math.min(zf,zc,zBack)){// hinter dem Gitter: der Gang mit Fackelschein
      const zw2=FW*GG/dx,z2=Math.min(zf,zc,zw2),warm=torch(x,y,70);
      if(z2===zw2){const yF=yh+F/zw2,yC=yh-H/zw2,v=(yF-y)/(yF-yC),b2=brick(zw2*3.4,v,9,1,7);let f=(.32+.95*warm)*(1+(hsh(x,y)-.5)*.14)*(b2.edge?.4:b2.top?1.15:b2.bot?.82:1);rgb=[b2.base[0]*f*1.1,b2.base[1]*f*.97,b2.base[2]*f*.9]}
      else if(z2===zf){const u=zf*2.6,f=(.22+.8*warm)*(1+(hsh(x,y)-.5)*.12)*(u%1<.08?.5:1);rgb=[70*f*1.08,62*f,58*f*.92];if(hsh(Math.floor(zf*7),Math.floor(dx/9))>.85)rgb=rgb.map((v,i)=>v*1.25+[10,6,0][i])}
      else rgb=[24,18,18].map(v=>v*(.5+warm));}
    else if(zMin===zBack){// Rückwand
      const X=dx*ZW/GG,yF=yh+F/ZW,yC=yh-H/ZW,v=(yF-y)/(yF-yC),b2=brick(X+2,v,10,.36,3),L=zLicht(x,y);let f=L*(1+(hsh(x,y)-.5)*.14)*(b2.edge?.38:b2.top?1.16:b2.bot?.82:1);
      if(v<.12&&hsh(Math.floor(x/3),5)>.55)f*=.8;// feuchter Sockel
      rgb=[b2.base[0]*f,b2.base[1]*f*(v<.1?1.04:1),b2.base[2]*f]}
    else if(zMin===zs&&dx<0){// linke Wand in Perspektive
      const yF=yh+F/zs,yC=yh-H/zs,v=(yF-y)/(yF-yC),b2=brick(zs*3.4,v,10,1,11),L=zLicht(x,y)*.82*(1-.12*Math.min(1,1.6-zs));let f=L*(1+(hsh(x,y)-.5)*.14)*(b2.edge?.36:b2.top?1.12:b2.bot?.8:1);
      if(v<.16&&hsh(Math.floor(zs*20),Math.floor(v*30))>.6)f*=.85;rgb=[b2.base[0]*f*(v<.15?.92:1),b2.base[1]*f*(v<.15?1.05:1),b2.base[2]*f*(v<.15?.9:1)]}
    else if(zMin===zc){const u=zc*3,X=dx*zc/GG;let f=.32*(1+(hsh(x,y)-.5)*.1)*(u%1<.12?.55:1)*(Math.abs((X*1.4)%1)<.06?.6:1);rgb=[70*f,58*f,50*f]}
    else rgb=bodenPix(PZ,x,y,zLicht(x,y)*(1+.25*torch(x,y,90)));
    put(x,y,rgb)}
  G.putImageData(im,0,0);
  // Kanten der Raumecken
  {const zBl=prj(PZ,-W,ZW),zBr=prj(PZ,W,ZW),top=yh-H/ZW;R(Math.round(zBl[0]),Math.round(top),1,Math.round(zBl[1]-top),'#1a1416');R(Math.round(zBl[0])-1,Math.round(top),1,Math.round(zBl[1]-top),'#2a2226')}
  // Fackel an der Gangwand (Halter), Flamme wird animiert
  R(zTorch[0]-1,zTorch[1],3,12,'#3a2414');R(zTorch[0]-3,zTorch[1]+10,7,2,'#2a1a0e');
  R(zTorch2[0],zTorch2[1],2,8,'#3a2414');R(zTorch2[0]-1,zTorch2[1]+7,4,1,'#2a1a0e');
  // Schlüsselbund am Haken an der Gangwand: so nah und doch so fern
  {const kx=306,ky=74;R(kx,ky,1,3,'#4a4a52');for(const [a,b] of [[-3,4],[0,5],[3,4],[-1,7]]){R(kx+a,ky+b,2,5,'#8a7a4a');R(kx+a,ky+b,1,1,'#c8b070')}R(kx-3,ky+3,8,2,'#6a6a72')}
  // Gitter in Perspektive: senkrechte Stäbe in gleichen Abständen in der Tiefe, zwei Querstreben (auch als eigene Ebene vor der animierten Flamme)
  {const kp=G,ov=document.createElement('canvas');ov.width=320;ov.height=180;ZBARS=ov;for(const tgt of [kp,ov.getContext('2d')]){G=tgt;
  for(let z=.9;z<ZW;z+=.085){const x=Math.round(cx+W*GG/z),yF=Math.round(yh+F/z),yC=Math.round(yh-H/z),w=Math.max(1,Math.round(2.6/z));if(x>320)continue;R(x,yC,w,yF-yC,'#2e2e38');R(x,yC,1,yF-yC,'#6a6a78');R(x+w,yC,1,yF-yC,'#1a1a20')}
  for(const hh of [.2,.78]){for(let z=.88;z<ZW;z+=.004){const x=Math.round(cx+W*GG/z),yF=yh+F/z,yC=yh-H/z,y=Math.round(yF-(yF-yC)*hh);if(x>319)continue;R(x,y,1,Math.max(2,Math.round(3/z)),'#2e2e38');R(x,y,1,1,'#6a6a78')}}
  {const z=1.12,x=Math.round(cx+W*GG/z),y=Math.round(yh+F/z-(F/z+H/z)*.48);R(x-3,y,7,10,'#4a3a2a');R(x-2,y+1,5,8,'#8a7a4a');R(x,y+3,1,4,'#1a1a1a')}// Schloss
  }G=kp}
  // Fenster in der Rückwand
  R(208,16,28,20,'#241c20');R(211,19,22,14,'#152040');for(const [a,b] of [[214,22],[225,26],[220,30],[230,21]])R(a,b,1,1,'#c8d4f0');for(let x=215;x<233;x+=5){R(x,19,2,14,'#2e2e38');R(x,19,1,14,'#5a5a68')}R(208,35,28,2,'#5a4e52');
  // Mauseloch unten in der Rückwand
  for(let k=0;k<5;k++)R(234-k+(k>2?2*(k-2):0),104+k,2*k+3-(k>2?4*(k-2):0),1,'#0c0808');R(233,108,9,2,'#0c0808');
  // Ring mit Kette an der linken Wand, Moos, Spinnweben
  {const [x,y]=prj(PZ,-W,1.25);const X=Math.round(x)+3,Y=Math.round(y-46);R(X,Y,5,5,'#3a3a44');R(X+1,Y+1,3,3,'#1a1414');for(let k=0;k<14;k++)R(X+2+(k%2),Y+5+k,1,1,k%2?'#5a5a66':'#8a8a96')}
  for(let k=0;k<26;k++){const x=78+Math.floor(hsh(k,3)*170),y=106+Math.floor(hsh(3,k)*6);R(x,y,2+Math.floor(hsh(k,9)*3),1,k%2?'#3e5a34':'#2e4626')}
  for(let k=0;k<7;k++){R(1+k,1+k,1,1,'#8a8a90');R(1+k*2,1,1,1,'#6a6a70');R(1,1+k*2,1,1,'#6a6a70')}
  // Inschrift direkt in die Quader geritzt
  zKratz('x + y = …',84,30,10,'#e0d4bc','#2a2024');zKratz('2x − y = …',84,44,10,'#e0d4bc','#2a2024');zKratz('x/2 … z',84,58,10,'#d0c4ac','#2a2024');
  zKratz('→ (x; y)',120,76,9,'#e8d8b0','#2a2024');for(let k=0;k<6;k++)R(148+k*3,32,1,8,'#d8ccb4');R(146,36,20,1,'#d8ccb4');
  for(let r=0;r<6;r++)for(let k=0;k<6;k++)R(178+k*4,34+r*4,2,2,'#c8bca4');R(190,60,1,14,'#d8ccb4');R(188,72,5,1,'#d8ccb4');R(189,73,3,1,'#d8ccb4');
  // Reihen- und Spaltennummern in den Rahmen des Plattenfelds geritzt
  for(let i=1;i<=6;i++){const q=tileQ(PZ,i,1),yy=(q[0][1]+q[3][1])/2,xx=(q[0][0]+q[3][0])/2-7;zKratz(String(i),Math.round(xx-2),Math.round(yy-4),7,'#cfc2a6','#1a1414');
    const f=tileQ(PZ,6,i);zKratz(String(i),Math.round((f[2][0]+f[3][0])/2-2),Math.round(f[3][1]+1),7,'#cfc2a6','#1a1414')}
  // Treppe, wenn offen (steil in die Tiefe)
  if(open){const base=document.createElement('canvas');base.width=320;base.height=180;base.getContext('2d').drawImage(c,0,0);treppeMalen(G,PZ,base,r=>(7-r)*4.6,r=>.3+(6-r)*.14)}
  // Strohlager hinten links, Eimer, Pfütze
  for(let k=0;k<80;k++){const x=82+Math.round(hsh(k,7)*30),y=113+Math.round(hsh(7,k)*6);R(x,y,2+Math.round(hsh(k,k)*3),1,['#a89040','#8a7030','#c8b060'][k%3])}
  R(66,104,11,11,'#4a2e1a');R(66,104,11,1,'#7a5030');R(67,107,9,1,'#2a1a0e');R(67,111,9,1,'#2a1a0e');R(68,105,7,1,'#1a120c');
  for(let k=-10;k<=10;k++){const w=Math.round(14*Math.sqrt(1-(k/10)**2));R(236-w,174+Math.round(k/3),2*w,1,k%3?'#2a3644':'#3a4a5a')}
  // Knochen-Ben vorn rechts in der Ecke, gespiegelt, zeigt nach links oben auf die Inschrift
  for(let y=160;y<178;y++)for(let x=232;x<306;x++){const e=((x-262)/40)**2+((y-170)/8)**2;if(e<1&&zdth(x,y)<.55*(1-e))R(x,y,1,1,'rgba(0,0,0,.45)')}// Schatten nach links
  {const t=document.createElement('canvas');t.width=48;t.height=52;const k=G;G=t.getContext('2d');knochenBen(14,8,true);if(!S().zettel){R(13,34,4,3,'#e8dcb8');R(13,34,4,1,'#fff4d8');R(14,36,2,1,'#a89c80')}G=k;for(const q of [G,ZBARS.getContext('2d')]){q.save();q.imageSmoothingEnabled=false;q.translate(318,0);q.scale(-1,1);q.drawImage(t,0,0,48,52,0,98,72,78);q.restore()}}
  G=keep;return c}
let zelleBG=null,zelleBGk='';
SCN.zelle=function(t){const first=t===undefined;t=t||0;const s=S(),key=(s.gangOffen?'o':'z')+JSON.stringify(s.fluchtSteine||[]);if(!zelleBG||zelleBGk!==key){zelleBG=zelleMalen(!!s.gangOffen);zelleBGk=key}
  g.drawImage(zelleBG,0,0);
  // gelöste Platten: leicht abgesenkt, goldener Schimmer
  if(!s.gangOffen)for(const [r,c] of (s.fluchtSteine||[])){g.save();qPath(g,tileQ(PZ,r,c));g.fillStyle='rgba(210,160,60,.28)';g.fill();g.restore()}
  // Mondstrahl mit Staub, flackernder Fackelschein an der Tür
  g.save();g.globalAlpha=.1+.02*Math.sin(t/9);g.fillStyle='#a8c0f0';g.beginPath();g.moveTo(211,34);g.lineTo(233,34);g.lineTo(206,150);g.lineTo(152,150);g.closePath();g.fill();g.restore();
  for(let k=0;k<6;k++){const u=((t*.6+k*37)%116)/116;R(Math.round(222-42*u+Math.sin(t/7+k)*3),Math.round(34+114*u),1,1,'rgba(220,230,255,.5)')}
  {const [fx,fy]=zTorch,fl=Math.sin(t*1.3)+Math.sin(t*2.7)*.5;R(fx-2,fy-6,5,6,'#ff9a2a');R(fx-1,fy-9+Math.round(fl),3,5,'#ffd34d');R(fx,fy-5,1,3,'#fff3b0');
   const f2=Math.sin(t*1.7+1)+Math.sin(t*3.1)*.5;R(zTorch2[0]-1,zTorch2[1]-4,3,4,'#ff9a2a');R(zTorch2[0],zTorch2[1]-6+Math.round(f2*.6),2,3,'#ffd34d');
   g.fillStyle=`rgba(255,150,70,${.07+.03*fl/1.5})`;g.beginPath();g.arc(fx,fy,46,0,7);g.fill();
   // flackernder Fackelschein, der durch das Gitter in die Zelle fällt
   const gr=g.createRadialGradient(fx,fy,10,fx-40,fy+40,230);gr.addColorStop(0,`rgba(255,150,70,${.13+.05*fl/1.5})`);gr.addColorStop(1,'rgba(255,150,70,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,320,180);g.restore();
   if(ZBARS)g.drawImage(ZBARS,0,0)}
  // Tropfen von der Decke in die Pfütze
  {const per=56,k=t%per,px=236;if(k<14){const y=Math.round(6+k*k*.85);if(y<172)R(px,y,1,2,'#9ab0c8')}else if(k<22){const r=(k-14)*1.4;g.strokeStyle=`rgba(170,195,220,${.5-(k-14)*.06})`;g.beginPath();g.ellipse(px,174,r*2,r*.5,0,0,7);g.stroke()}
   if(k===14&&scene==='zelle'&&typeof splay==='function'&&!busy)splay('tropfen',.12,1.1)}
  if(first&&!RM){clearInterval(SCN.zelle.tm);let k=0;SCN.zelle.tm=setInterval(()=>{if(scene!=='zelle'){clearInterval(SCN.zelle.tm);return}SCN.zelle(++k)},110)}};
// Zettel von Knochen-Ben: Hinweis zur Lage der Platten, ohne die Rechnung zu verraten
function zettelZeigen(){let o=$('zZet');if(o)o.remove();o=document.createElement('div');o.id='zZet';o.setAttribute('role','dialog');o.setAttribute('aria-label',_`Zettel`);
  o.innerHTML=`<div class="zZp"><p>${_`Wer das liest, sitzt in meiner Zelle.`}</p><p>${_`Die Zeichen an der Wand verraten, auf welche Platten man treten muss. Die erste Zahl ist die <b>Reihe</b>, die zweite die <b>Spalte</b>. Reihe 1 liegt an der Wand, Spalte 1 links.`}</p><p>${_`Drei Platten öffnen den Weg nach unten. Ich habe mich jedes Mal verrechnet. Rechne du besser!`}</p><p class="zZs">${_`Knochen-Ben`}</p></div><button class="zZb">${_`Zettel einstecken`}</button>`;
  (document.getElementById('stage')||document.body).appendChild(o);const b=o.querySelector('.zZb');b.onclick=()=>o.remove();b.focus();
  if(typeof splay==='function')splay('schere',.12,.6)}
(function(){const st=document.createElement('style');st.textContent=`#zZet{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqh;background:#0009;container-type:size}
.zZp{width:min(62%,520px);background:#e8dcb8;color:#3a2a1a;padding:3cqh 4cqh;transform:rotate(-2deg);font:italic 400 3.6cqh/1.4 'STIX Two Text',serif;box-shadow:0 6px 0 #0006;clip-path:polygon(0 3%,6% 0,20% 2%,38% 0,55% 3%,74% 0,90% 2%,100% 0,98% 30%,100% 58%,97% 80%,100% 100%,80% 97%,60% 100%,42% 97%,22% 100%,4% 98%,0 100%,2% 70%,0 45%,3% 22%);background-image:radial-gradient(circle at 80% 85%,#c8b88a55,transparent 40%),radial-gradient(circle at 15% 20%,#b8a47844,transparent 35%)}
.zZp p{margin:.5em 0}.zZs{text-align:right;font-weight:700}#zZet .zZb{font:400 2.6cqh/1.2 var(--px);padding:1.4cqh 2.4cqh;min-height:0;background:#d8a840;color:#2a1408;border:2px solid #8a6a30;border-radius:4px;box-shadow:none;cursor:pointer}
.zSch{position:absolute;left:50%;bottom:-1%;width:62%;height:6%;transform:translateX(-78%) skewX(35deg);background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 70%);pointer-events:none;z-index:-1}
.zRat{position:absolute;width:3.2%;aspect-ratio:2;background-size:200% 100%;image-rendering:pixelated;z-index:3;transform:translate(-50%,-100%);cursor:pointer;border:0;padding:0;min-height:0;box-shadow:none;background-color:transparent}`;document.head.appendChild(st)})();
// Ratte huscht ab und zu an der Rückwand entlang ins Mauseloch
const RATTE_IMG=pix(32,8,R=>{for(const o of [0,16]){R(o+4,3,8,4,'#4a4048');R(o+5,2,6,1,'#5a5058');R(o+11,3,3,3,'#4a4048');R(o+13,4,1,1,'#1a1414');R(o+14,5,1,1,'#c89a9a');R(o+12,2,1,1,'#8a7078');R(o+1,5,3,1,'#8a6a6a');R(o+0,4,1,1,'#8a6a6a');
  const l=o?1:0;R(o+5+l,7,1,1,'#2a2228');R(o+9-l,7,1,1,'#2a2228');R(o+6,3,4,1,'#6a6068')}});
function zRatte(){if(RM)return;const go_=()=>{if(scene!=='zelle')return;const r=document.createElement('button');r.className='zRat';r.dataset.k='Ratte';r.setAttribute('aria-label',_`Ratte`);r.style.backgroundImage=`url(${RATTE_IMG})`;r.style.left=(70/3.2)+'%';r.style.top=(111/1.8)+'%';layer.appendChild(r);
  r.onmouseenter=()=>status.textContent=_`Ratte`;r.onmouseleave=()=>status.textContent='';r.onclick=()=>{if(!busy)say(me_(),pick([_`Eine Ratte! Die wohnt hier wohl schon länger als ich.`,_`Hau ab, du Biest! Na gut, du warst zuerst hier.`,_`Wenn die Ratte einen Weg nach draussen kennt... leider passt sie durch Löcher, ich nicht.`]))};
  let f=0;const an=setInterval(()=>{if(!r.isConnected){clearInterval(an);return}r.style.backgroundPosition=(f++%2?100:0)+'% 0'},90);
  r.animate([{left:(70/3.2)+'%'},{left:(150/3.2)+'%',offset:.45},{left:(150/3.2)+'%',offset:.6},{left:(236/3.2)+'%'}],{duration:4200,easing:'linear',fill:'forwards'}).onfinish=()=>{r.remove();setTimeout(go_,14000+Math.random()*12000)}};
  setTimeout(go_,5000+Math.random()*5000)}
// Hinabsteigen: die Figur geht nach hinten auf die Treppe und verschwindet von oben her, der Kopf zuerst
function treppeRunter(f,cb){f.dataset.noanim=1;f.style.transition='none';if(typeof LPC!=='undefined'&&LPC.ok&&LPC.okR&&P()){const e=Object.assign({},DEF,P().eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];f.style.backgroundImage=`url(${stripR(e)})`;f.classList.add('walk')}const T0=performance.now(),D=2600,y0=176,y1=150,w0=parseFloat(getComputedStyle(f).width)/f.parentElement.getBoundingClientRect().width*100||17;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u),yy=y0+(y1-y0)*Math.min(1,u*1.4);f.style.bottom=((180-yy)/1.8)+'%';f.style.width=(w0*(1-.25*e))+'%';
    f.style.clipPath=`inset(${Math.min(100,Math.max(0,(u-.12)/.88*100))}% 0 0 0)`;f.style.filter=`brightness(${1-.6*e})`;if(u<1)requestAnimationFrame(st);else{f.style.opacity=0;cb()}};requestAnimationFrame(st)}
ENTER.zelle=function(){const s=S();layer.classList.add('night');PL=player(206,178);
  // kommt vom Gitter rechts herein
  if(LPC.ok&&LPC.okR&&P()){PL.style.left=(334/3.2)+'%';PL.style.transform='translateX(-50%) scaleX(-1)';setTimeout(()=>{if(PL.isConnected&&!PL.dataset.noanim)PL.style.transform=''},1600)}
  if(typeof splay==='function'&&Math.random()<.5)setTimeout(()=>splay('tropfen',.3),900);
  {const sh=document.createElement('i');sh.className='zSch';PL.appendChild(sh)}
  hot(250,100,66,76,'Knochen-Ben',()=>{const s=S();if(!s.zettel){say(me_(),_`Das muss <b>Knochen-Ben</b> sein. Seine Hand zeigt genau auf die Kritzeleien an der Wand. Und in der anderen Hand steckt ein zerknitterter <b>Zettel</b>...`,[[_`Zettel nehmen`,()=>{s.zettel=true;save();hud();zelleBGk='';zettelZeigen()}],[_`Lieber nicht`,()=>say(me_(),_`Brrr. Vielleicht später.`)]]);return}
    say(me_(),s.gangOffen?_`Danke, alter Knochen. Ohne dich hätte ich die Treppe nie gefunden.`:_`Knochen-Ben zeigt immer noch auf die Kritzeleien. Seinen Zettel habe ich im Beutel.`)});
  hot(232,100,10,10,'Mauseloch',()=>say(me_(),_`Ein Loch in der Mauer. Viel zu klein für mich, aber genau richtig für eine Ratte.`));
  zRatte();
  hot(80,24,128,64,'Kritzeleien an der Wand',()=>{if(S().gangOffen){say(me_(),_`Knochen-Bens Inschriften. Die Treppe führt hinab ins Dunkle. Dort unten hat er noch mehr davon hinterlassen.`);return}startFlucht()});tag(140,22,_`Kritzeleien`);
  if(s.gangOffen){hot(86,114,148,56,'Treppe nach unten',()=>{if(busy)return;busy=true;figWalk(PL,160,1500,()=>{PL.style.transform='';treppeRunter(PL,()=>{busy=false;go('geheimgang')})})});tag(160,170,_`Treppe ↓`)}
  else hot(86,114,148,56,'Steinplatten am Boden',()=>startFlucht());
  hot(206,14,32,24,'Fenster',()=>say(me_(),_`Viel zu hoch, und vergittert. Draussen rauscht das Meer.`));
  hot(62,100,18,18,'Eimer',()=>say(me_(),_`Igitt. Darüber denke ich lieber nicht nach.`));
  hot(80,110,36,12,'Stroh',()=>say(me_(),_`Mein Bett für heute Nacht. Es piekst.`));
  hot(252,0,68,98,'Zurück zum Gitter',()=>{if(!busy)go('gefaengnis')});tag(292,6,_`Gitter →`);
  if(!s.zelleHi){s.zelleHi=true;save();setTimeout(()=>say(me_(),_`Endlich kann ich mir die Zelle in Ruhe ansehen. Die Knochenhand des Skeletts zeigt genau auf die <b>Kritzeleien</b> an der Wand. Und davor im Boden: ein Feld aus Steinplatten...`),1700)}
  else if(s.gangOffen&&!s.gangLicht)setTimeout(()=>say(me_(),_`Unten an der Treppe ist es stockdunkel.`),1700)};
// ---- Geheimgang: ohne Licht schwarz, mit der Laterne wird ein Labyrinth sichtbar ----
const GVP=[160,74];
function gangMalen(){const c=document.createElement('canvas');c.width=320;c.height=180;const keep=G;G=c.getContext('2d');const im=G.createImageData(320,180),D=im.data;
  const put=(x,y,rgb)=>{const i=(y*320+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.floor(rgb[k]/6+zdth(x,y))*6));D[i+3]=255};
  const [VX,VY]=GVP,HW=150,FH=106,CH=74,ZE=7,
    sideOpen=(side,z)=>side<0?(z>2.1&&z<2.9)||(z>5.2&&z<5.8):(z>3.5&&z<4.3),stone=(a,b)=>{const n=hsh(a,b);return n<.3?[92,84,90]:n<.6?[100,90,94]:n<.85?[84,78,86]:[106,98,96]};
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){const dx=x-VX,dy=y-VY;let rgb=[6,5,6];
    const zw=Math.abs(dx)>.5?HW/Math.abs(dx):99,zf=dy>.5?FH/dy:99,zc=dy<-.5?CH/-dy:99,z=Math.min(zw,zf,zc);
    const fog=f=>f/(1+.32*z);
    if(z>=ZE){// Stirnwand mit zwei dunklen Öffnungen: der Weg teilt sich
      const wx=dx*ZE/HW,wy=dy*ZE/FH;if(Math.abs(wx)>.22&&Math.abs(wx)<.86&&wy>-.62)rgb=[8,6,8];else{const bx=Math.floor((wx+2)*9+(Math.floor(wy*7)%2)*.5),by=Math.floor(wy*7);const f=fog(1)*(1+(hsh(x,y)-.5)*.14)*((wy*7)%1<.12||((wx+2)*9+(Math.floor(wy*7)%2)*.5)%1<.06?.4:1);rgb=stone(bx,by).map(v=>v*f)}}
    else if(z===zw){const side=Math.sign(dx),h=(VY-y)*z/CH;// Seitenwände
      if(sideOpen(side,z)&&h<.9)rgb=[10,8,10].map(v=>v*(1+(h<-1.2?.4:0)));else{const u=z*3.2,bx=Math.floor(u+(Math.floor((h+2)*5)%2)*.5),by=Math.floor((h+2)*5),fr=(h+2)*5%1,fu=(u+(Math.floor((h+2)*5)%2)*.5)%1;
        const f=fog(1.05)*(1+(hsh(x,y)-.5)*.16)*(fr<.14||fu<.07?.4:fr>.86?.82:1);rgb=stone(bx*side,by).map(v=>v*f)}}
    else if(z===zf){const wx=dx*z/HW,u=z*2.4,bx=Math.floor(wx*3+(Math.floor(u)%2)*.5),fr=u%1;let f=fog(.82)*(1+(hsh(x,y)-.5)*.12)*(fr<.1?.45:1);// Boden, nass glänzend
      if(hsh(Math.floor(u),bx+40)>.78)f*=1.25;rgb=[70,64,70].map(v=>v*f)}
    else{const u=z*2.2;rgb=[60,54,60].map(v=>v*fog(.6)*(1+(hsh(x,y)-.5)*.1)*(u%1<.1?.5:1))}// Decke mit Balken
    put(x,y,rgb)}
  G.putImageData(im,0,0);
  // Inschriften-Platte links an der Wand: Knochen-Ben hat hier geübt
  const P1=[[38,58],[78,64],[78,104],[38,114]];G.fillStyle='#2a2024';G.beginPath();P1.forEach(([a,b],i)=>i?G.lineTo(a,b):G.moveTo(a,b));G.closePath();G.fill();
  G.fillStyle='#7a6c6c';G.beginPath();[[40,61],[76,66],[76,102],[40,111]].forEach(([a,b],i)=>i?G.lineTo(a,b):G.moveTo(a,b));G.closePath();G.fill();
  zKratz('x + y',44,66,8,'#e0d4bc','#3a2e30');zKratz('= ?',46,78,8,'#e0d4bc','#3a2e30');for(let r=0;r<3;r++)for(let k=0;k<3;k++)R(46+k*8,90+r*5+k,5,3,'#5a4c4e');
  // Wassertropfen und Spinnweben
  for(const [a,b] of [[120,20],[205,28]]){for(let k=0;k<6;k++){R(a+k,b+k,1,1,'#8a8a90');R(a+k,b+12-k,1,1,'#6a6a70')}R(a,b+6,7,1,'#6a6a70')}
  G=keep;return c}
let gangBG=null;
const GL={r:0,t0:0,on:false,mask:null,mr:-1};
function gangMaske(r,lx,ly,fl){const c=GL.mask||(GL.mask=document.createElement('canvas'));c.width=320;c.height=180;const q=c.getContext('2d'),im=q.createImageData(320,180),D=im.data;
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){const d=Math.hypot(x-lx,(y-ly)*1.15);let a=r<=0?1:Math.min(1,Math.max(0,(d-r*.5)/(r*.75)));
    const back=Math.max(0,(y-128)/52)*.45*Math.max(0,1-Math.abs(x-250)/110);a=Math.max(0,a-back);// etwas Licht von der Zelle hinten
    a=a+zdth(x,y)*.22-.11;const i=(y*320+x)*4;D[i]=D[i+1]=D[i+2]=0;D[i+3]=a>.66?255:a>.4?200:a>.18?120:0}
  if(fl){for(let i=3;i<D.length;i+=4)if(D[i]===0)D[i]=0}
  q.putImageData(im,0,0);return c}
SCN.geheimgang=function(t){const first=t===undefined;t=t||0;if(!gangBG)gangBG=gangMalen();g.drawImage(gangBG,0,0);
  const s=S(),lan=$('gLat');let lx=86,ly=132;if(lan&&PL){const st=$('stage').getBoundingClientRect(),r=lan.getBoundingClientRect();if(st.width){lx=(r.left+r.width/2-st.left)/st.width*320;ly=(r.top+r.height/2-st.top)/st.height*180}}
  let r=0;if(GL.on){const k=Math.min(1,(performance.now()-GL.t0)/2600);r=(k<1?165*(1-Math.pow(1-k,3)):165)+Math.sin(t/2.3)*2.5+Math.sin(t*1.3)*1.5}
  const rr=Math.round(r);if(rr!==GL.mr||t%3===0){GL.mc=gangMaske(rr,Math.round(lx),Math.round(ly));GL.mr=rr}g.drawImage(GL.mc,0,0);
  if(GL.on){g.fillStyle=`rgba(255,180,80,${.06+.02*Math.sin(t/2)})`;g.fillRect(0,0,320,180)}
  if(first&&!RM){clearInterval(SCN.geheimgang.tm);let k=0;SCN.geheimgang.tm=setInterval(()=>{if(scene!=='geheimgang'){clearInterval(SCN.geheimgang.tm);return}SCN.geheimgang(++k)},90)}};
function gangHots(){if(document.querySelector('[data-k="Ins Labyrinth"]'))return;
  hot(36,56,44,60,'Weitere Inschriften',()=>fluchtUeben());tag(58,54,_`Inschriften`);
  hot(110,40,100,74,'Ins Labyrinth',labyrinthRein);tag(160,40,_`Labyrinth`)}
function gangLaterne(PLx){const l=document.createElement('img');l.id='gLat';l.src=ICON.laterne;l.alt='';l.style.cssText=`position:absolute;width:3.6%;image-rendering:pixelated;z-index:5;pointer-events:none;left:${(PLx+11)/3.2}%;top:${154/1.8}%;transform:translate(-50%,-50%)`;layer.appendChild(l);
  l.animate([{transform:'translate(-50%,-50%) rotate(-6deg)'},{transform:'translate(-50%,-50%) rotate(6deg)'}],{duration:1400,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})}
ENTER.geheimgang=function(){const s=S();GL.on=!!s.gangLicht;GL.t0=performance.now()-9999;GL.mr=-1;PL=player(80,178);
  if(GL.on)setTimeout(()=>{if(scene==='geheimgang'){gangLaterne(80);gangHots()}},1600);
  hot(230,150,90,30,'Zurück in die Zelle',()=>{if(!busy)go('zelle')});tag(282,150,_`↑ Zelle`);
  if(typeof splay==='function')setTimeout(()=>splay('tropfen',.35),1200);
  setTimeout(()=>{if(scene!=='geheimgang')return;if(!S().gangLicht)say(me_(),_`Stockdunkel. Ich sehe nicht einmal meine eigene Hand. Kalte Luft weht mir ins Gesicht.`);else if(S().gangDrin)say(me_(),_`Der Eingang zum Labyrinth. Und an der Wand: noch mehr Inschriften von Knochen-Ben.`)},1700)};
function gangLicht(){const s=S();if(GL.on)return;busy=true;s.gangLicht=true;save();quest();gangLaterne(PL?parseFloat(PL.style.left)*3.2:80);GL.on=true;GL.t0=performance.now();
  setTimeout(()=>{busy=false;gangHots();say(me_(),_`Ein Gang... nein, viele Gänge! Sie verzweigen sich in alle Richtungen. Ein richtiges <b>Labyrinth</b>. Und links an der Wand sind wieder Kritzeleien.`,[[_`Eintreten`,labyrinthRein],[_`Noch nicht`,()=>say(me_(),_`Erst einmal tief durchatmen.`)]])},2700)}
function labyrinthRein(){if(busy||!PL)return;busy=true;const l=$('gLat');say(me_(),_`Also los. Mal sehen, wohin der Weg führt...`);
  PL.dataset.noanim=1;PL.style.transition='left 2.6s linear, bottom 2.6s linear, width 2.6s linear';requestAnimationFrame(()=>{PL.style.left=(150/3.2)+'%';PL.style.bottom=((180-112)/1.8)+'%';PL.style.width='7%'});
  if(l){l.style.transition='left 2.6s linear, top 2.6s linear, width 2.6s linear';requestAnimationFrame(()=>{l.style.left=(157/3.2)+'%';l.style.top=(98/1.8)+'%';l.style.width='1.6%'})}
  setTimeout(()=>{const d=$('dark');d.style.transition='background 1.2s';d.style.background='#000';setTimeout(()=>{d.style.transition='';busy=false;const s=S();s.gangDrin=true;save();quest();go('geheimgang');fluchtEnde()},1300)},2400)}
function fluchtEnde(){['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});let o=$('endOv');if(!o){o=document.createElement('div');o.id='endOv';o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  o.innerHTML=`<div class="dlg" style="max-width:480px;text-align:center"><h2 style="margin-top:0">${_`Fortsetzung folgt!`}</h2>
   <p>${_`Vor dir liegt ein dunkles <b>Labyrinth</b>. Hier endet das Abenteuer vorläufig. <b>Neue Kapitel kommen bald.</b>`}</p>
   <p>${_`Bis dahin kannst du im <b>Logbuch</b> alle gelösten Kapitel wieder öffnen und weiter üben. Im Geheimgang warten weitere Inschriften von Knochen-Ben. Jede richtige Aufgabe bringt eine Dublone.`}</p>
   <div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button class="main" id="endLog">${_`Logbuch öffnen`}</button><button id="endOk">${_`Im Gang bleiben`}</button></div></div>`;
  o.classList.add('show');const close=()=>o.classList.remove('show');$('endOk').onclick=close;$('endLog').onclick=()=>{close();openLog()};$('endOk').focus()}
