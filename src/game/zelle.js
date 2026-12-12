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
  // Pritsche aus Brettern an der Rückwand links, Strohsack darauf, Decke
  {const x0=76,y0=96;for(let i=0;i<4;i++){R(x0+i*9,y0,9,4,i%2?'#6a4428':'#7a5030');R(x0+i*9,y0,1,4,'#3a2414');R(x0+i*9+1,y0,7,1,'#9a6a40')}R(x0,y0+4,36,2,'#3a2414');
   for(const lx of [x0+1,x0+33])R(lx,y0+6,2,10,'#4a2e1a');R(x0+1,y0+6,34,1,'#2a1a0e');
   for(let k=0;k<50;k++)R(x0+1+Math.round(hsh(k,17)*33),y0-2-Math.round(hsh(17,k)*3),2+Math.round(hsh(k,k)*2),1,['#a89040','#8a7030','#c8b060'][k%3]);
   R(x0+20,y0-4,14,4,'#5a3a3a');R(x0+20,y0-4,14,1,'#7a5050');R(x0+22,y0-2,10,1,'#4a2a2a');for(let k=0;k<6;k++)R(x0+21+k*2,y0,1,1,'#5a3a3a')}
  // Eimer mit Deckel, Blechteller mit Brotkruste und Krug vorn links (näher, daher grösser)
  {const bx=18,by=150;R(bx,by,16,18,'#4a2e1a');for(const yy of [by+3,by+11])R(bx,yy,16,2,'#2a2a30');R(bx+1,by,14,1,'#7a5030');R(bx-1,by-2,18,2,'#5a3a22');R(bx+7,by-4,3,2,'#3a2414');for(let k=0;k<4;k++)R(bx+2+k*4,by+5,1,5,'#3a2414');R(bx+16,by+2,1,14,'#1a120c')}
  {const px=44,py=168;R(px,py,16,3,'#7a7a84');R(px+1,py,14,1,'#a8a8b4');R(px+2,py+3,12,1,'#4a4a52');R(px+5,py-1,6,2,'#a87a40');R(px+6,py-2,4,1,'#c89a58');R(px+8,py-1,1,1,'#6a4a22')}
  {const jx=64,jy=154;R(jx,jy+2,8,12,'#8a5a3a');R(jx+1,jy,6,2,'#6a4428');R(jx+1,jy+2,6,1,'#b07a50');R(jx+8,jy+4,2,6,'#6a4428');R(jx,jy+13,8,1,'#4a2e1a');R(jx+2,jy+6,1,4,'#a87050')}
  // Fussfesseln an Ketten an der Rückwand
  for(const cx of [232,242]){for(let k=0;k<12;k++)R(cx+(k%2),60+k*2,1,2,k%2?'#5a5a66':'#8a8a96');R(cx-2,84,5,4,'#4a4a56');R(cx-1,85,3,2,'#1a1414')}R(230,58,15,3,'#4a4a56');
  // Strichkalender neben dem Fenster, Kerzenstummel auf einem Mauervorsprung
  for(let w=0;w<3;w++){for(let k=0;k<4;k++)R(240+w*10+k*2,40,1,7,'#d0c4ac');R(239+w*10,43,9,1,'#d0c4ac')}for(let k=0;k<2;k++)R(270+k*2,40,1,7,'#d0c4ac');
  R(150,92,16,3,'#6a5e5c');R(150,92,16,1,'#8a7e7a');R(156,86,3,6,'#d8d0b8');R(157,85,1,1,'#2a1a10');R(155,91,5,1,'#c8c0a8');
  // Wasserspuren von der Decke, Rattennest aus Stroh am Mauseloch
  for(const x of [120,186,262]){for(let y=10;y<106;y++)if(hsh(x,y>>2)>.35)R(x+((y>>4)%2),y,1,1,'rgba(20,24,30,.25)')}
  for(let k=0;k<20;k++)R(226+Math.round(hsh(k,23)*14),108+Math.round(hsh(23,k)*3),2,1,k%2?'#8a7030':'#6a5420');
  for(let k=-10;k<=10;k++){const w=Math.round(14*Math.sqrt(1-(k/10)**2));R(236-w,174+Math.round(k/3),2*w,1,k%3?'#2a3644':'#3a4a5a')}
  // Knochen-Ben vorn rechts in der Ecke, gespiegelt, zeigt nach links oben auf die Inschrift
  for(let y=160;y<178;y++)for(let x=232;x<306;x++){const e=((x-262)/40)**2+((y-170)/8)**2;if(e<1&&zdth(x,y)<.55*(1-e))R(x,y,1,1,'rgba(0,0,0,.45)')}// Schatten nach links
  {const t=document.createElement('canvas');t.width=48;t.height=52;const k=G;G=t.getContext('2d');knochenBen(14,8,true);if(!S().zettel){R(13,34,4,3,'#e8dcb8');R(13,34,4,1,'#fff4d8');R(14,36,2,1,'#a89c80')}G=k;for(const q of [G,ZBARS.getContext('2d')]){q.save();q.imageSmoothingEnabled=false;q.translate(318,0);q.scale(-1,1);q.drawImage(t,0,0,48,52,0,98,72,78);q.restore()}}
  G=keep;return c}
let zelleBG=null,zelleBGk='';
SCN.zelle=function(t){const first=t===undefined;t=t||0;const s=S(),key=(s.gangOffen?'o':'z')+JSON.stringify(s.fluchtSteine||[]);if(!zelleBG||zelleBGk!==key){zelleBG=zelleMalen(!!s.gangOffen);zelleBGk=key}
  g.drawImage(zelleBG,0,0);
  if(ZOPEN){const u=Math.max(0,(performance.now()-ZOPEN.t0)/3200);treppeMalen(g,PZ,zelleBG,r=>{const k=Math.max(0,Math.min(1,(u-(6-r)*.09)/.55));return k*k*(3-2*k)*(7-r)*4.6},r=>{const k=Math.max(0,Math.min(1,(u-(6-r)*.09)/.55));return k*(.3+(6-r)*.14)});
    if(u<1&&Math.random()<.8)for(let i=0;i<3;i++){const r=1+Math.floor(Math.random()*6),q=tileQ(PZ,r,1+Math.floor(Math.random()*6));ZOPEN.parts.push({x:q[0][0]+Math.random()*(q[1][0]-q[0][0]),y:q[0][1],vy:0,l:30})}
    for(const p of ZOPEN.parts){p.vy+=.25;p.y+=p.vy;p.l--;R(Math.round(p.x),Math.round(p.y),1,1,'#8a7e70')}ZOPEN.parts=ZOPEN.parts.filter(p=>p.l>0)}
  // gelöste Platten: leicht abgesenkt, goldener Schimmer
  if(!s.gangOffen&&!ZOPEN)for(const [r,c] of (s.fluchtSteine||[])){g.save();qPath(g,tileQ(PZ,r,c));g.fillStyle='rgba(210,160,60,.28)';g.fill();g.restore()}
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
// altes Papier prozedural: Flecken, Kaffeering, zwei Faltkanten, gerissene und angekohlte Ränder
let ZPAP=null;
function zettelPapier(){if(ZPAP)return ZPAP;const W=560,H=400,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),im=q.createImageData(W,H),D=im.data;
  const vn=(x,y,s,o)=>{const X=x/s,Y=y/s,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,h=(a,b)=>hsh(a+o*131,b+o*71),sm=t=>t*t*(3-2*t),a=h(x0,y0),b=h(x0+1,y0),cc=h(x0,y0+1),d=h(x0+1,y0+1);return a+(b-a)*sm(fx)+(cc-a)*sm(fy)+(a-b-cc+d)*sm(fx)*sm(fy)};
  const edge=(t,o)=>8+vn(t,0,26,o)*16+vn(t,0,6,o+5)*7;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const eL=edge(y,1),eR=edge(y,2),eT=edge(x,3),eB=edge(x,4),d=Math.min(x-eL,W-1-eR-x,y-eT,H-1-eB-y),i=(y*W+x)*4;
    if(d<0){D[i+3]=0;continue}
    let v=.86+.1*vn(x,y,90,7)+.06*vn(x,y,24,8)+.04*(hsh(x,y)-.5);
    const burn=Math.max(0,1-d/18);v*=1-.5*burn*burn;
    // Faltkanten: hell/dunkel nebeneinander, Felder leicht verschieden hell
    const fx=W*.52+vn(y,0,40,9)*4,fy=H*.47+vn(x,0,40,10)*4,dx=x-fx,dy=y-fy;if(Math.abs(dx)<1.2)v*=1.08;else if(dx>0&&dx<3)v*=.9;if(Math.abs(dy)<1.2)v*=1.07;else if(dy>0&&dy<3)v*=.9;
    if(dx>0)v*=.97;if(dy>0)v*=.98;
    // Kaffeering und Wasserfleck
    const rr=Math.hypot(x-W*.8,y-H*.76)+vn(x,y,12,12)*4,ring=Math.exp(-((rr-42)**2)/30)*.8,inr=rr<42?.5:0;
    const ws=vn(x,y,30,11);if(Math.hypot(x-W*.15,y-H*.25)<60+ws*20)v*=.95;
    if(hsh(Math.floor(x/3),Math.floor(y/3))>.996)v*=.7;
    const st=ring+inr*.25;const r=232*v*(1-.1*st),g=212*v*(1-.05*burn)*(1-.2*st),b=165*v*(1-.18*burn)*(1-.38*st);D[i]=r;D[i+1]=g;D[i+2]=b;D[i+3]=255}
  q.putImageData(im,0,0);ZPAP=c.toDataURL();return ZPAP}
// Zettel von Knochen-Ben: Hinweis zur Lage der Platten, ohne die Rechnung zu verraten
function zettelZeigen(){let o=$('zZet');if(o)o.remove();o=document.createElement('div');o.id='zZet';o.setAttribute('role','dialog');o.setAttribute('aria-label',_`Zettel`);
  o.innerHTML=`<div class="zZp" style="background-image:url(${zettelPapier()})"><p style="rotate:-1deg">${_`Ich habe verstanden, was die Zeichen an der Wand bedeuten, die meine Vorgänger hinterlassen haben...`}</p><p style="rotate:.6deg;margin-left:.6em">${_`Nur das letzte Rätsel habe ich nie lösen können.`}</p><p style="rotate:-.4deg">${_`Ich hoffe, du machst es besser als ich. Wer auch immer du bist.`}</p><p class="zZs">Elias Rook</p></div><button class="zZb">${_`Zettel einstecken`}</button>`;
  (document.getElementById('stage')||document.body).appendChild(o);const b=o.querySelector('.zZb');b.onclick=()=>o.remove();b.focus();
  if(typeof splay==='function')splay('schere',.12,.6)}
(function(){const st=document.createElement('style');st.textContent=`#zZet{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqh;background:#0009;container-type:size}
.zZp{position:relative;width:min(60%,540px);aspect-ratio:560/400;box-sizing:border-box;background-size:100% 100%;color:#2a170a;padding:5.5cqh 5.5cqh 4cqh;transform:rotate(-2.5deg);font:400 3.2cqh/1.75 'Homemade Apple',cursive;filter:drop-shadow(0 5px 3px #000a);text-shadow:0 0 .5px #2a170aaa}
.zZp p:nth-child(2){color:#33200f}
.zZp p{margin:.35em 0;position:relative}.zZs{text-align:right;font-size:1.15em;rotate:-4deg;margin-top:.6em!important}#zZet .zZb{font:400 2.6cqh/1.2 var(--px);padding:1.4cqh 2.4cqh;min-height:0;background:#d8a840;color:#2a1408;border:2px solid #8a6a30;border-radius:4px;box-shadow:none;cursor:pointer}
.zSch{position:absolute;left:50%;bottom:-1%;width:62%;height:6%;transform:translateX(-78%) skewX(35deg);background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 70%);pointer-events:none;z-index:-1}
#stage.shake{animation:shk .22s infinite}
.zLat{position:absolute;left:70%;top:52%;width:24%;image-rendering:pixelated;pointer-events:none}
.hs.gGo,.hs.gGo:hover,.hs.gGo:focus{border-color:transparent!important;background:transparent!important;cursor:pointer}
.zRat{position:absolute;width:3.2%;aspect-ratio:2;background-size:200% 100%;image-rendering:pixelated;z-index:3;transform:translate(-50%,-100%);cursor:pointer;border:0;padding:0;min-height:0;box-shadow:none;background-color:transparent}`;document.head.appendChild(st)})();
// Ratte huscht ab und zu an der Rückwand entlang ins Mauseloch
const RATTE_IMG=pix(32,8,R=>{for(const o of [0,16]){R(o+4,3,8,4,'#4a4048');R(o+5,2,6,1,'#5a5058');R(o+11,3,3,3,'#4a4048');R(o+13,4,1,1,'#1a1414');R(o+14,5,1,1,'#c89a9a');R(o+12,2,1,1,'#8a7078');R(o+1,5,3,1,'#8a6a6a');R(o+0,4,1,1,'#8a6a6a');
  const l=o?1:0;R(o+5+l,7,1,1,'#2a2228');R(o+9-l,7,1,1,'#2a2228');R(o+6,3,4,1,'#6a6068')}});
function zRatte(){if(RM)return;const go_=()=>{if(scene!=='zelle')return;const r=document.createElement('button');r.className='zRat';r.dataset.k='Ratte';r.setAttribute('aria-label',_`Ratte`);r.style.backgroundImage=`url(${RATTE_IMG})`;r.style.left=(70/3.2)+'%';r.style.top=(111/1.8)+'%';layer.appendChild(r);
  r.onmouseenter=()=>status.textContent=_`Ratte`;r.onmouseleave=()=>status.textContent='';r.onclick=()=>{if(!busy)say(me_(),pick([_`Eine Ratte! Die wohnt hier wohl schon länger als ich.`,_`Hau ab, du Biest! Na gut, du warst zuerst hier.`,_`Wenn die Ratte einen Weg nach draussen kennt... leider passt sie durch Löcher, ich nicht.`]))};
  let f=0;const an=setInterval(()=>{if(!r.isConnected){clearInterval(an);return}r.style.backgroundPosition=(f++%2?100:0)+'% 0'},90);
  r.animate([{left:(70/3.2)+'%'},{left:(150/3.2)+'%',offset:.45},{left:(150/3.2)+'%',offset:.6},{left:(236/3.2)+'%'}],{duration:4200,easing:'linear',fill:'forwards'}).onfinish=()=>{r.remove();setTimeout(go_,14000+Math.random()*12000)}};
  setTimeout(go_,5000+Math.random()*5000)}
function treppeHot(){document.querySelectorAll('[data-k="Steinplatten am Boden"]').forEach(h=>h.remove());hot(86,114,148,56,'Treppe nach unten',()=>{if(busy)return;
    if(!S().gangLicht){say(me_(),pick([_`Da unten ist es stockdunkel. Ohne Licht steige ich da nicht hinunter.`,_`Ich brauche Licht. So steige ich nicht hinunter.`]));return}
    busy=true;figWalk(PL,160,1500,()=>{PL.style.transform='';treppeRunter(PL,()=>{busy=false;go('geheimgang')})})});tag(160,170,_`Treppe ↓`)}
function zLatHand(){if(!PL||!S().gangLicht||PL.querySelector('.zLat'))return;const l=document.createElement('img');l.className='zLat';l.src=ICON.laterne;l.alt='';PL.appendChild(l)}
// Zurück aus dem Stollen: die Figur kommt die Treppe herauf, der Kopf zuerst
function treppeHoch(f,cb){f.dataset.noanim=1;f.style.transition='none';const T0=performance.now(),D=2400,y0=150,y1=176,w0=17;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u);f.style.bottom=((180-(y0+(y1-y0)*e))/1.8)+'%';f.style.width=(w0*(.75+.25*e))+'%';f.style.clipPath=`inset(${Math.max(0,100-u*115)}% 0 0 0)`;f.style.filter=`brightness(${.4+.6*e})`;
    if(u<1)requestAnimationFrame(st);else{f.style.clipPath='';f.style.filter='';f.style.width='';delete f.dataset.noanim;cb&&cb()}};requestAnimationFrame(st)}
// Die Platten sinken direkt in der Zelle zur Treppe ab (keine Kamerafahrt)
let ZOPEN=null;
function zelleTreppeAuf(){busy=true;const st=$('stage');ZOPEN={t0:performance.now()+500,parts:[]};
  if(typeof splay==='function'){splay('kerkertuer',.7,.45);setTimeout(()=>splay('steine',.9,.85),600);setTimeout(()=>splay('steine',.6,.7),2200)}
  st.classList.add('shake');let k=0;const loop=()=>{if(scene!=='zelle'||!ZOPEN)return;SCN.zelle(++k);const u=(performance.now()-ZOPEN.t0)/3200;if(u<1.15)requestAnimationFrame(loop);else{
    st.classList.remove('shake');ZOPEN=null;const s=S();s.gangOffen=true;save();quest();zelleBGk='';SCN.zelle(k);treppeHot();busy=false;
    say(_`Erzähler`,_`Mit einem dumpfen Grollen sinken die Steinplatten Reihe für Reihe in die Tiefe. Eine <b>Treppe</b> führt hinab ins Dunkle. Kalte, feuchte Luft steigt herauf.`)}};requestAnimationFrame(loop)}
// Hinabsteigen: die Figur geht nach hinten auf die Treppe und verschwindet von oben her, der Kopf zuerst
function treppeRunter(f,cb){f.dataset.noanim=1;f.style.transition='none';if(typeof LPC!=='undefined'&&LPC.ok&&LPC.okR&&P()){const e=Object.assign({},DEF,P().eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];f.style.backgroundImage=`url(${stripR(e)})`;f.classList.add('walk')}const T0=performance.now(),D=2600,y0=176,y1=150,w0=parseFloat(getComputedStyle(f).width)/f.parentElement.getBoundingClientRect().width*100||17;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u),yy=y0+(y1-y0)*Math.min(1,u*1.4);f.style.bottom=((180-yy)/1.8)+'%';f.style.width=(w0*(1-.25*e))+'%';
    f.style.clipPath=`inset(${Math.min(100,Math.max(0,(u-.12)/.88*100))}% 0 0 0)`;f.style.filter=`brightness(${1-.6*e})`;if(u<1)requestAnimationFrame(st);else{f.style.opacity=0;cb()}};requestAnimationFrame(st)}
ENTER.zelle=function(){const s=S();layer.classList.add('night');
  if(GL.hoch&&s.gangOffen){GL.hoch=false;PL=sprite(P()?P().eq:{},160,150,'big');PL.style.clipPath='inset(100% 0 0 0)';layer.appendChild(PL);busy=true;treppeHoch(PL,()=>{busy=false;figWalk(PL,206,900,()=>{PL.style.transform=''})})}
  else{GL.hoch=false;PL=player(206,178);
  // kommt vom Gitter rechts herein
  if(LPC.ok&&LPC.okR&&P()){PL.style.left=(334/3.2)+'%';PL.style.transform='translateX(-50%) scaleX(-1)';setTimeout(()=>{if(PL.isConnected&&!PL.dataset.noanim)PL.style.transform=''},1600)}}
  zLatHand();
  if(typeof splay==='function'&&Math.random()<.5)setTimeout(()=>splay('tropfen',.3),900);
  {const sh=document.createElement('i');sh.className='zSch';PL.appendChild(sh)}
  hot(250,100,66,76,'Skelett',()=>{const s=S();if(!s.zettel){say(me_(),_`Ein Skelett. Wer das wohl einmal war? Seine Hand zeigt genau auf die Kritzeleien an der Wand. Und in der anderen Hand steckt ein zerknitterter <b>Zettel</b>...`,[[_`Zettel nehmen`,()=>{s.zettel=true;save();hud();zelleBGk='';zettelZeigen()}],[_`Lieber nicht`,()=>say(me_(),_`Brrr. Vielleicht später.`)]]);return}
    say(me_(),s.gangOffen?_`Danke, Elias. Ohne dich hätte ich die Treppe nie gefunden.`:_`<b>Elias Rook</b> zeigt immer noch auf die Kritzeleien. Seinen Zettel habe ich im Beutel.`)});
  hot(232,100,10,10,'Mauseloch',()=>say(me_(),_`Ein Loch in der Mauer. Viel zu klein für mich, aber genau richtig für eine Ratte.`));
  zRatte();
  hot(80,24,128,64,'Kritzeleien an der Wand',()=>{if(S().gangOffen){say(me_(),_`Die Inschriften an der Wand. Hier kann ich weiter üben, wenn ich will.`);fluchtUeben();return}startFlucht()});tag(140,22,_`Kritzeleien`);
  if(s.gangOffen)treppeHot();
  else hot(86,114,148,56,'Steinplatten am Boden',()=>startFlucht());
  hot(206,14,32,24,'Fenster',()=>say(me_(),_`Viel zu hoch, und vergittert. Draussen rauscht das Meer.`));
  hot(14,144,24,26,'Eimer',()=>say(me_(),_`Igitt. Darüber denke ich lieber nicht nach.`));
  hot(74,88,40,22,'Pritsche',()=>say(me_(),_`Eine harte Pritsche mit einem Strohsack. Mein Bett für heute Nacht. Es piekst.`));
  hot(42,150,34,22,'Teller und Krug',()=>say(me_(),_`Eine Brotkruste, hart wie Stein, und ein Krug mit abgestandenem Wasser. Na, guten Appetit.`));
  hot(226,56,24,34,'Fesseln',()=>say(me_(),_`Rostige Fussfesseln. Zum Glück hat man mir die erspart.`));
  hot(236,36,44,14,'Strichkalender',()=>say(me_(),_`Jemand hat hier die Tage gezählt. Siebzehn Striche... und dann nicht mehr.`));
  hot(252,0,68,98,'Zurück zum Gitter',()=>{if(!busy)go('gefaengnis')});tag(292,6,_`Gitter →`);
  if(!s.zelleHi){s.zelleHi=true;save();setTimeout(()=>say(me_(),_`Endlich kann ich mir die Zelle in Ruhe ansehen. Die Knochenhand des Skeletts zeigt genau auf die <b>Kritzeleien</b> an der Wand. Und davor im Boden: ein Feld aus Steinplatten...`),1700)}
  else if(s.gangOffen&&!s.gangLicht)setTimeout(()=>say(me_(),_`Unten an der Treppe ist es stockdunkel.`),1700)};
// ---- Geheimgang: ohne Licht schwarz, mit der Laterne wird ein Labyrinth sichtbar ----
// ---- Geheimgang in Seitenansicht: ein langer, enger Stollen (zwei Bildschirme breit), die Kamera folgt der Figur ----
const GW=760,GSX=196,GG={ceil:x=>74+Math.round(4*Math.sin(x/23)+3*hsh(Math.floor(x/10),1)),flr:x=>x<GSX?999:152+Math.round(2*Math.sin(x/31)+2*hsh(Math.floor(x/12),2))};
const GARCH={x0:-99,x1:-98},GHOLE={x0:680,x1:710},GUP={x0:550,x1:576};
// Treppe links: Stufen von oben (Zellenboden) nach unten in den Stollen
const GSTW=14,GSTN=14,GST=k=>[k*GSTW,30+k*9],gStufeY=x=>x>=GSTN*GSTW?152:GST(Math.max(0,Math.floor(x/GSTW)))[1];
function gangMalen(){const c=document.createElement('canvas');c.width=GW;c.height=180;const keep=G;G=c.getContext('2d');const im=G.createImageData(GW,180),D=im.data;
  const put=(x,y,rgb)=>{const i=(y*GW+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.floor(rgb[k]/6+zdth(x,y))*6));D[i+3]=255};
  const stone=(a,b)=>{const n=hsh(a,b);return n<.3?[92,84,90]:n<.6?[100,90,94]:n<.85?[84,78,86]:[106,98,96]};
  for(let y=0;y<180;y++)for(let x=0;x<GW;x++){const cy=GG.ceil(x),fy=GG.flr(x);let rgb;
    const sy=x<GSX?gStufeY(x):999,inSchacht=x<GSX+6&&y<Math.min(176,x<GSX?sy:152)&&y>=Math.max(0,(x<GSX?sy:152)-70-Math.max(0,(x-GSX+6))),inUp=x>=GUP.x0+((cy-y)*.45)&&x<GUP.x1+((cy-y)*.45)&&y<cy&&y>14,inHole=x>=GHOLE.x0&&x<GHOLE.x1&&y>=GG.flr(x)&&y<178;
    const hohl=(x>=GSX&&y>=cy&&y<Math.min(fy,176))||inSchacht||inUp;
    if(hohl){const arch=x>=GARCH.x0&&x<GARCH.x1&&y>cy+8+Math.round(10*(1-Math.sqrt(Math.max(0,1-((x-(GARCH.x0+15))/15)**2))));
      if(arch){const e=Math.min(1,(x-GARCH.x0)/6,(GARCH.x1-1-x)/6,(y-cy-10)/8);rgb=[14,10,12].map(v=>v*(1-.6*e))}
      else{const r=Math.floor(y/8),fv=y/8-r,u=x/17+(r%2)*.5,k=Math.floor(u),fu=u-k,st=stone(k,r);let f=.78*(1+(hsh(x,y)-.5)*.16)*(fv<.13||fu<.06?.42:fv<.3?1.12:fv>.85?.8:1);
        if(y>fy-10&&hsh(Math.floor(x/4),Math.floor(y/3))>.5)f*=.86;if(inUp)f*=.7;if(inSchacht&&x<80)f*=.85;rgb=[st[0]*f,st[1]*f*(y>fy-8?1.05:1),st[2]*f]}}
    else if(x<GSX&&y>=sy&&y<sy+16){// Treppenkörper aus behauenen Blöcken
      const k=Math.floor(x/GSTW),fx=x-k*GSTW,d=y-sy,st=stone(k+40,Math.floor(d/8)).map(v=>v*1.15);let f=1.05*(1+(hsh(x,y)-.5)*.14);
      if(d===0)f*=1.35;else if(d===1)f*=1.15;else if(d===2)f*=.7;if(fx===GSTW-1)f*=.55;if(fx===0&&d<9)f*=1.1;if(d===8||d===15)f*=.5;if((fx+(Math.floor(d/8)%2)*7)%14===13)f*=.55;
      if(hsh(Math.floor(x/2),k)>.86&&d<2)f*=.8;// abgetretene Kanten
      rgb=[st[0]*f,st[1]*f*(d<2&&hsh(x,4)>.8?1.08:1),st[2]*f]}
    else if(inHole){const d=(y-GG.flr(x))/24;rgb=[10,8,8].map(v=>v*(1+(1-Math.min(1,d))*2))}
    else if(y>=fy&&y<fy+7){const u=x/14+(Math.floor((y-fy)/3)%2)*.5;let f=.72*(1+(hsh(x,y)-.5)*.14)*(u%1<.07||(y-fy)%3===0?.55:1);rgb=[78*f,70*f,68*f];if(hsh(Math.floor(x/9),5)>.8&&y<fy+3)rgb=rgb.map((v,i)=>v*1.3+[4,8,14][i])}
    else{const n=hsh(Math.floor(x/7)+Math.floor(y/5)*13,Math.floor(y/5)),band=.85+.18*Math.sin(y/5.3+Math.sin(x/37)*2),cr=hsh(Math.floor(x/3),Math.floor(y/9))>.965;
      let f=band*(n<.4?.85:n<.8?1:1.12)*(1+(hsh(x,y)-.5)*.12)*(cr?.5:1);rgb=[52*f,46*f,48*f]}
    put(x,y,rgb)}
  G.putImageData(im,0,0);
  // Treppe: Handlauf aus Seil an eisernen Ringen, Moos und Geröll auf den Stufen, verrosteter Fackelhalter
  for(let k=0;k<GSTN;k+=3){const px=k*14+6,py=Math.round(30+(px-7)*9/14-24);R(px,py,2,3,'#5a5a66');R(px+1,py+3,1,3,'#3a3a44')}
  for(let x=6;x<GSTN*GSTW;x++){const yy=Math.round(30+(x-7)*9/14-23+2.5*Math.sin(((x-6)%42)/42*Math.PI));R(x,yy,1,2,'#7a5a32');if(x%3===0)R(x,yy+1,1,1,'#5a4024')}
  for(let k=0;k<GSTN;k++){const [x0,y0]=GST(k);if(hsh(k,77)>.55)R(x0+2+Math.floor(hsh(k,3)*6),y0-1,3,1,'#3e5a34');if(hsh(k,78)>.7){R(x0+8,y0-2,2,2,'#6a5e5c');R(x0+10,y0-1,1,1,'#7a6e6a')}}
  {const [x0,y0]=GST(6);R(x0+4,y0-48,2,8,'#4a3a2a');R(x0+2,y0-42,6,2,'#3a2a1a');R(x0+3,y0-50,4,2,'#2a1a10')}
  for(let k=0;k<10;k++){R(2+k,2+k,1,1,'#8a8a90');R(2+k*2,2,1,1,'#6a6a70')}
  // Stollen: Holzstempel mit Kappe, Schienen mit Schwellen, Lore, Spitzhacke, Kisten, Geröll
  for(const px of [236,328,420,512,604,724]){const cy=GG.ceil(px),fy=GG.flr(px);for(const ox of [0,20]){R(px+ox,cy+2,4,fy-cy-2,'#5a3a22');R(px+ox,cy+2,1,fy-cy-2,'#7a5030');R(px+ox+3,cy+2,1,fy-cy-2,'#3a2414');for(let y=cy+6;y<fy-2;y+=9)R(px+ox+1,y,2,1,'#4a2e1a')}
    R(px-3,cy,30,4,'#6a4428');R(px-3,cy,30,1,'#8a5a34');R(px-3,cy+3,30,1,'#3a2414');R(px+6,cy+4,1,3,'#2a1a0e');R(px+18,cy+4,1,3,'#2a1a0e')}
  for(let x=GSX+8;x<GHOLE.x0-4;x++){const fy=GG.flr(x);if(x%7===0)R(x,fy-1,3,2,'#4a2e1a');R(x,fy-3,1,1,'#6a6a72');R(x,fy-2,1,1,'#3a3a40')}
  {const lx=640,fy=GG.flr(lx);R(lx,fy-16,26,11,'#4a4a52');R(lx,fy-16,26,1,'#7a7a84');R(lx+1,fy-15,24,2,'#2a2a30');for(let k=0;k<5;k++)R(lx+3+k*5,fy-13,1,7,'#3a3a42');R(lx+2,fy-17,22,2,'#6a5e5c');R(lx+5,fy-18,6,2,'#7a6e6a');
   for(const wx of [lx+5,lx+19]){R(wx-2,fy-5,5,5,'#2a2a30');R(wx-1,fy-4,3,3,'#5a5a62');R(wx,fy-3,1,1,'#1a1a1e')}}
  {const hx=260,fy=GG.flr(hx);for(let k=0;k<20;k++)R(hx+Math.round(k*.3),fy-20+k,1,1,'#6a4428');R(hx-4,fy-21,9,2,'#7a7a84');R(hx-5,fy-20,2,2,'#5a5a62')}
  for(const [cx,w,h] of [[690+50,14,10],[560,12,9]]){const fy=GG.flr(cx);R(cx,fy-h,w,h,'#6a4428');R(cx,fy-h,w,1,'#8a5a34');R(cx,fy-h+Math.floor(h/2),w,1,'#4a2e1a');R(cx+2,fy-h,1,h,'#4a2e1a');R(cx+w-3,fy-h,1,h,'#4a2e1a')}
  for(const gx of [380,470]){const fy=GG.flr(gx);for(let k=0;k<14;k++){const w=2+Math.floor(hsh(k,gx)*3);R(gx+Math.floor(hsh(gx,k)*18),fy-1-Math.floor(hsh(k*3,gx)*5),w,2,hsh(k,k+gx)>.5?'#6a5e5c':'#4e4448')}}
  for(let x=0;x<GW;x++){const cy=GG.ceil(x),fy=GG.flr(x);if(x>GSX+4&&!(x>=GUP.x0&&x<GUP.x1+8)){R(x,cy,1,1,'#1a1416');R(x,cy+1,1,1,'#2a2226')}if(fy<180)R(x,fy-1,1,1,'#5e5254')}
  // Leiter im Loch
  {const fl=GG.flr(GHOLE.x0+15);for(let y=fl;y<178;y+=4)R(GHOLE.x0+8,y,14,1,'#5a3a22');R(GHOLE.x0+7,fl-8,2,62,'#6a4a2a');R(GHOLE.x0+21,fl-8,2,62,'#6a4a2a');R(GHOLE.x0+7,fl-8,2,1,'#8a6a3a');R(GHOLE.x0+21,fl-8,2,1,'#8a6a3a')}
  // Wurzeln, Tropfsteine
  for(const [x,l] of [[216,9],[270,14],[332,7],[382,12],[492,8],[522,13],[620,10],[732,9]]){const cy=GG.ceil(x);for(let k=0;k<l;k++)R(x+Math.round(Math.sin(k/2)*1.2),cy+k,1,1,k%3?'#4a3a28':'#5e4a32');R(x+1,cy+3,2,1,'#4a3a28')}
  for(const x of [240,350,508,650]){const cy=GG.ceil(x);R(x,cy,3,2,'#6a5e5c');R(x+1,cy+2,1,3,'#7a6e6a')}
  // Gruseliges: angekettetes Skelett, Schädel, Kratzspuren, Warnung am Bogen, Käfig, zerbrochenes Fass, Kette
  knochenBen(360,114,false);
  const schaedel=(x,y)=>{R(x+1,y,5,1,'#c8bea8');R(x,y+1,7,3,'#b8ae98');R(x+1,y+2,2,1,'#1a1414');R(x+4,y+2,2,1,'#1a1414');R(x+1,y+4,5,1,'#a89e88');R(x+2,y+5,1,1,'#1a1414');R(x+4,y+5,1,1,'#1a1414')};
  for(const x of [252,416,590,668,724])schaedel(x,GG.flr(x)-6);R(406,GG.flr(406)-2,9,2,'#a89e88');R(600,GG.flr(600)-3,2,3,'#a89e88');R(640,GG.flr(640)-2,8,2,'#a89e88');
    for(let k=0;k<4;k++)for(let i=0;i<6;i++)R(500+k*3+i,96+i*2+k,1,1,'#2a1e1e');for(let k=0;k<4;k++)for(let i=0;i<7;i++)R(290+k*3+i,104+i*2+k,1,1,'#2a1e1e');
  {const cx=320,top=GG.ceil(cx);R(cx,top,1,8,'#5a5a66');R(cx-5,top+8,11,1,'#4a4a56');for(let k=-5;k<=5;k+=2)R(cx+k,top+8,1,12,'#4a4a56');R(cx-5,top+20,11,1,'#4a4a56');R(cx-2,top+15,4,4,'#c8bea8');R(cx-1,top+16,1,1,'#1a1414');R(cx+1,top+16,1,1,'#1a1414')}
  R(620,140,12,12,'#4a2e1a');R(620,140,12,1,'#6a4428');R(622,138,3,3,'#4a2e1a');R(629,142,4,2,'#2a1a0e');for(let k=0;k<4;k++)R(617+k*5,151,3,1,'#5a3a22');
  for(let k=0;k<9;k++)R(466+(k%2),GG.ceil(466)+6+k,1,1,k%2?'#5a5a66':'#8a8a96');R(465,GG.ceil(466)+3,4,3,'#4a4a56');
  for(let k=0;k<8;k++){R(740+k,GG.ceil(740)+k,1,1,'#8a8a90');R(740+k*2,GG.ceil(740+k*2),1,1,'#6a6a70');R(202+k,GG.ceil(202)+k,1,1,'#8a8a90')}
  G=keep;return c}
let gangBG=null;
const GL={r:0,t0:0,on:false,mask:null,mr:-1,px:40,py:152,cam:0,camY:0,hs:[]};
function gangMaske(r,lx,ly,lichtTreppe){const c=GL.mask||(GL.mask=document.createElement('canvas'));c.width=320;c.height=180;const q=c.getContext('2d'),im=q.createImageData(320,180),D=im.data;
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){const d=Math.hypot(x-lx,(y-ly)*1.1);let a=r<=0?1:Math.min(1,Math.max(0,(d-r*.45)/(r*.7)));
    const back=Math.max(0,1-Math.hypot(x-lichtTreppe,y-10)/60)*.6;a=Math.max(0,a-back);// schwaches Licht von der Zelle oben
    a=a+zdth(x,y)*.22-.11;const i=(y*320+x)*4;D[i]=D[i+1]=D[i+2]=0;D[i+3]=a>.66?255:a>.4?205:a>.18?125:0}
  q.putImageData(im,0,0);return c}
const gScreenX=wx=>wx-GL.cam;
function gKamera(){GL.cam=Math.max(0,Math.min(GW-320,Math.round(GL.px-130)));if(PL)PL.style.left=(gScreenX(GL.px)/3.2)+'%';for(const h of GL.hs)h.el.style.left=(gScreenX(h.x)/3.2)+'%';const l=$('gLat');if(l){l.style.left=((gScreenX(GL.px)+(GL.dir<0?-11:11))/3.2)+'%';l.style.top=((GL.py-26)/1.8)+'%'}}
SCN.geheimgang=function(t){const first=t===undefined;t=t||0;if(!gangBG)gangBG=gangMalen();const cam=GL.cam,cy=Math.round(GL.camY||0);g.drawImage(gangBG,cam,cy,320,180-cy,0,0,320,180-cy);
  if(cy>0){// Schacht unter dem Loch: Fels, enger Schacht mit Leiter, nach unten immer dunkler
    for(let y=180-cy;y<180;y++){const wy=y+cy;for(let x=0;x<320;x++){const wx=x+cam,inS=wx>=GHOLE.x0&&wx<GHOLE.x1;const dk=Math.max(.15,1-(wy-178)/140);
      if(inS)R(x,y,1,1,`rgb(${Math.round(12*dk)},${Math.round(10*dk)},${Math.round(10*dk)})`);else{const n=hsh(Math.floor(wx/7)+Math.floor(wy/5)*13,Math.floor(wy/5)),f=(.85+.18*Math.sin(wy/5.3))*(n<.4?.85:1)*dk;R(x,y,1,1,`rgb(${Math.round(52*f)},${Math.round(46*f)},${Math.round(48*f)})`)}}}
    const lx=GHOLE.x0+7-cam;for(let y=180-cy;y<180;y++){R(lx,y,2,1,'#6a4a2a');R(lx+14,y,2,1,'#6a4a2a');if((y+cy)%4===0)R(lx+1,y,14,1,'#5a3a22')}}
  const W=x=>x-cam;
  {const per=48,k=t%per,px=W(300);if(k<12){const y=Math.round(GG.ceil(300)+14+k*k*.6);if(y<GG.flr(300))R(px,y,1,2,'#9ab0c8')}else if(k<18){const r=(k-12)*1.3;g.strokeStyle=`rgba(170,195,220,${.45-(k-12)*.07})`;g.beginPath();g.ellipse(px,GG.flr(300)+1,r*2,r*.45,0,0,7);g.stroke()}}
  {const ph=(t%140)/140,dl=ph<.5?ph*2:2-ph*2,sx=W(260),sy=GG.ceil(260)+2+Math.round(30*dl*dl);R(sx,GG.ceil(260)+1,1,sy-GG.ceil(260)-1,'rgba(200,200,210,.35)');R(sx-1,sy,3,2,'#1a1414');R(sx-2,sy,1,1,'#1a1414');R(sx+2,sy,1,1,'#1a1414');R(sx-2,sy+2,1,1,'#1a1414');R(sx+2,sy+2,1,1,'#1a1414')}
  {const per=220,k=t%per;if(k<50){const bx=W(GW+10-k*13),by=GG.ceil(420)+10+Math.round(Math.sin(k/2)*5),w=k%4<2;R(bx,by,3,2,'#141012');R(bx-4,by+(w?-2:1),4,1,'#141012');R(bx+3,by+(w?-2:1),4,1,'#141012')}}
  const lx=gScreenX(GL.px)+(GL.dir<0?-11:11),ly=GL.py-26-(GL.camY||0);let r=0;if(GL.on){const k=Math.min(1,(performance.now()-GL.t0)/2600);r=(k<1?92*(1-Math.pow(1-k,3)):92)+Math.sin(t/2.3)*2.5+Math.sin(t*1.3)*1.5}
  if(GL.on){const gr=g.createRadialGradient(lx,ly,4,lx,ly,r*.9);gr.addColorStop(0,'rgba(255,190,100,.22)');gr.addColorStop(1,'rgba(255,190,100,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,320,180);g.restore()}
  const rr=Math.round(r),key=rr+'|'+Math.round(lx)+'|'+Math.round(ly)+'|'+cam+'|'+cy;if(key!==GL.mk||t%3===0){GL.mc=gangMaske(rr,Math.round(lx),Math.round(ly),W(10));GL.mk=key}g.drawImage(GL.mc,0,0);
  // glühende Augen in der Dunkelheit: blinzeln und verschwinden, wenn das Licht näher kommt
  for(const [ex,ey,ph] of [[GUP.x0+14,40,57],[GHOLE.x0+15,170,113],[750,120,30]]){const sx=W(ex),k=(t+ph)%170,far=!GL.on||Math.hypot(sx-lx,ey-ly)>r*.75;if(sx>-5&&sx<325&&far&&k>20&&k<90&&!(k>48&&k<52)){R(sx-3,ey,2,1,'#ff3a2a');R(sx+2,ey,2,1,'#ff3a2a');R(sx-3,ey,1,1,'#ffb0a0');R(sx+2,ey,1,1,'#ffb0a0')}}
  if(first&&!RM){clearInterval(SCN.geheimgang.tm);let k=0;SCN.geheimgang.tm=setInterval(()=>{if(scene!=='geheimgang'){clearInterval(SCN.geheimgang.tm);return}SCN.geheimgang(++k)},90)}};
// Figur im Stollen bewegen (Klick auf den Boden), Kamera folgt
function gFigurBild(walk){if(!PL||!LPC.ok||!LPC.okR||!P())return;const e=Object.assign({},DEF,P().eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];PL.style.backgroundImage=`url(${stripR(e)})`;PL.classList.toggle('walk',!!walk);if(!walk)PL.style.backgroundPosition='0 0'}
function gGehe(tx,cb,y1){if(!PL)return;cancelAnimationFrame(GL.raf);PL.dataset.noanim=1;PL.style.transition='none';const x0=GL.px,y0=GL.py,dist=Math.abs(tx-x0),T=Math.max(200,dist*22),T0=performance.now();GL.dir=tx<x0?-1:1;
  PL.style.transform=`translateX(-50%)${GL.dir<0?' scaleX(-1)':''}`;gFigurBild(true);
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/T);GL.px=x0+(tx-x0)*u;GL.py=y1!=null?y0+(y1-y0)*u:(GL.px<GSX?gStufeY(GL.px):152);PL.style.bottom=((180-GL.py)/1.8)+'%';gKamera();
    if(u<1)GL.raf=requestAnimationFrame(st);else{gFigurBild(false);cb&&cb()}};GL.raf=requestAnimationFrame(st)}
function gHot(x,y,w,h,k,fn){const el=hot(x-GL.cam,y,w,h,k,fn);GL.hs.push({x,el});return el}
function gangHots(){if(document.querySelector('[data-k="Leiter nach unten"]'))return;
  gHot(GHOLE.x0-6,GG.flr(GHOLE.x0+15)-30,GHOLE.x1-GHOLE.x0+12,52,'Leiter nach unten',labyrinthRein).style.zIndex=4;
  gHot(GUP.x0,20,40,56,'Schacht nach oben',()=>gGehe(GUP.x0-6,()=>say(me_(),_`Viel zu steil. Und von oben rieselt Sand. Irgendwo da oben kratzt etwas.`))).style.zIndex=4}
function gangLaterne(){const l=document.createElement('img');l.id='gLat';l.src=ICON.laterne;l.alt='';l.style.cssText=`position:absolute;width:3.6%;image-rendering:pixelated;z-index:5;pointer-events:none;top:${(GL.py-26)/1.8}%;transform:translate(-50%,-50%)`;layer.appendChild(l);gKamera();
  l.animate([{transform:'translate(-50%,-50%) rotate(-6deg)'},{transform:'translate(-50%,-50%) rotate(6deg)'}],{duration:1400,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})}
ENTER.geheimgang=function(){const s=S();GL.on=!!s.gangLicht;GL.t0=performance.now()-9999;GL.mk='';GL.hs=[];GL.dir=1;layer.classList.add('night');
  const vonOben=!GL.unten;GL.unten=false;GL.px=vonOben?2:GSX+4;GL.py=vonOben?GST(0)[1]:152;gKamera();
  PL=sprite(P()?P().eq:{},GL.px,GL.py,'big');layer.appendChild(PL);{const sh=document.createElement('i');sh.className='zSch';PL.appendChild(sh)}gKamera();
  // Boden anklicken = dorthin gehen
  {const b=document.createElement('button');b.className='hs gGo';b.dataset.k='Gehen';b.style.cssText='left:0;top:40%;width:100%;height:56%;z-index:1';b.setAttribute('aria-label',_`Gehen`);
   b.onclick=e=>{if(busy)return;if(!S().gangLicht){say(me_(),pick([_`Ohne Licht stolpere ich hier nur herum.`,_`Stockdunkel. Ich brauche Licht, bevor ich weitergehe.`]));return}const st=$('stage').getBoundingClientRect(),wx=(e.clientX-st.left)/st.width*320+GL.cam;gGehe(Math.max(GSX+4,Math.min(GW-30,wx)))};layer.appendChild(b)}
  gHot(0,0,GSX,150,'Treppe nach oben',()=>{if(busy)return;busy=true;gGehe(2,()=>{busy=false;GL.hoch=true;go('zelle')})}).style.zIndex=4;
  if(typeof splay==='function')setTimeout(()=>splay('tropfen',.35),1200);
  const weiter=()=>{if(scene!=='geheimgang')return;if(GL.on)gangHots();
    if(!S().gangLicht)say(me_(),_`Stockdunkel. Ich sehe nicht einmal meine eigene Hand. Kalte Luft weht mir ins Gesicht.`);else if(S().gangDrin)say(me_(),_`Die Leiter führt hinab in den Stollen.`);else if(!S().gangHi){S().gangHi=true;save();quest();say(me_(),_`Ein enger Gang, tief im Fels. Er führt weiter nach rechts ins Dunkle. Von irgendwo weht ein eisiger Luftzug...`)}};
  if(GL.on)gangLaterne();if(vonOben){busy=true;setTimeout(()=>gGehe(GSX+10,()=>{busy=false;weiter()}),300)}else setTimeout(weiter,300)};
function gangLicht(){const s=S();if(GL.on)return;busy=true;s.gangLicht=true;save();quest();GL.on=true;GL.t0=performance.now();gangLaterne();
  setTimeout(()=>{busy=false;gangHots();say(me_(),_`Ein enger Gang, tief im Fels. Er führt weiter nach rechts ins Dunkle. Von irgendwo weht ein eisiger Luftzug...`)},2700)}
function labyrinthRein(){if(busy||!PL)return;busy=true;const lx=GHOLE.x0+15;
  gGehe(lx,()=>{say(me_(),_`Also los. Die Leiter knarrt... hoffentlich hält sie.`);PL.style.transform='translateX(-50%)';PL.dataset.noanim=1;const l=$('gLat'),y0=GL.py,T0=performance.now(),D=4200;
    if(typeof splay==='function')splay('kerkertuer',.18,3.2);
    // Sprosse für Sprosse hinab, die Kamera schwenkt mit nach unten in den Schacht
    const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),step=Math.floor(u*14),yy=y0+step*7+Math.min(7,(u*14-step)*12);GL.py=yy;GL.camY=Math.min(110,Math.max(0,(yy-y0)*.85));
      PL.style.bottom=((180-(yy-GL.camY))/1.8)+'%';PL.style.left=((gScreenX(GL.px)+(step%2?-1:1))/3.2)+'%';PL.style.filter=`brightness(${1-.35*u})`;if(l){l.style.top=((yy-GL.camY-26)/1.8)+'%'}
      if(step%2!==GL.ls){GL.ls=step%2;if(typeof splay==='function'&&step<13)splay('kerkertuer',.05,4.2)}
      if(u<1)requestAnimationFrame(st);else{const d=$('dark');d.style.transition='background 1.4s';d.style.background='#000';setTimeout(()=>{d.style.transition='';busy=false;GL.camY=0;const s=S();s.gangDrin=true;save();quest();GL.unten=true;go('geheimgang');fluchtEnde()},1500)}};requestAnimationFrame(st)})}
function fluchtEnde(){['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});let o=$('endOv');if(!o){o=document.createElement('div');o.id='endOv';o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  o.innerHTML=`<div class="dlg" style="max-width:480px;text-align:center"><h2 style="margin-top:0">${_`Fortsetzung folgt!`}</h2>
   <p>${_`Unter dir liegt ein dunkler <b>Stollen</b>. Hier endet das Abenteuer vorläufig. <b>Neue Kapitel kommen bald.</b>`}</p>
   <p>${_`Bis dahin kannst du im <b>Logbuch</b> alle gelösten Kapitel wieder öffnen und weiter üben. An der Wand deiner Zelle warten weitere Inschriften. Jede richtige Aufgabe bringt eine Dublone.`}</p>
   <div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button class="main" id="endLog">${_`Logbuch öffnen`}</button><button id="endOk">${_`Im Gang bleiben`}</button></div></div>`;
  o.classList.add('show');const close=()=>o.classList.remove('show');$('endOk').onclick=close;$('endLog').onclick=()=>{close();openLog()};$('endOk').focus()}

// Musik im Geheimgang: tiefer Bordun, Tropfen mit Echo, ab und zu ein paar schiefe Spieldosen-Töne
if(typeof TRACKS!=='undefined'){TRACKS.geheimgang={bpm:40,spb:2,echo:true,parts:[
  {inst:'drone',vol:.16,...parse(['38 - - - - - - -','- - - - - - - -','- - - - - - - -','- - - - - - - .','34 - - - - - - -','- - - - - - - .','33 - - - - - - -','- - - - - - - .'])},
  {inst:'drone',vol:.06,...parse(['. . . . 45 - - -','- - - - - - - -','- - - - - - - -','- - - - - - . .','. . . . 41 - - -','- - - - - - . .','. . . . 40 - - -','- - - - - - . .'])},
  {inst:'musicbox',vol:.11,drips:true,...parse(['. . . . . . . .','. . 81 . 77 . 76 .','73 - - . . . . .','. . . . . . . .','. . . . . . . .','. . 74 . 77 . 82 .','81 - - . . . . .','. . . . . . . .'])},
  {kicks:[0],bar:16,vol:.05,len:64}]}}
