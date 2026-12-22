// ---- Kapitel 6 (nur Testlauf): Innenansicht der Zelle und der dunkle Geheimgang ----
const ZB4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],zdth=(x,y)=>ZB4[(y&3)*4+(x&3)]/16;
// Text als harte Pixel-Kratzer in die Wand ritzen (ohne weiche Kanten)
function zKratz(txt,x,y,px,col,sh){const c=document.createElement('canvas');c.width=200;c.height=24;const q=c.getContext('2d');q.font=`${px}px "STIX Two Text",serif`;q.fillStyle='#fff';q.textBaseline='top';q.fillText(txt,0,2);
  // eingeritzt: hell abgeschabte Rille, dunkler Schattenrand oben und links, ungleichmässig tief
  const d=q.getImageData(0,0,200,24).data,A=(i,j)=>i>=0&&i<200&&j>=0&&j<24&&d[(j*200+i)*4+3]>110;
  for(let j=0;j<24;j++)for(let i=0;i<200;i++){const n=hsh(x*7+i,y*3+j);
    if(A(i,j)){R(x+i,y+j,1,1,col);if(n<.22)R(x+i,y+j,1,1,'rgba(40,28,24,.35)');if(!A(i,j-1))R(x+i,y+j,1,1,'rgba(30,20,18,.45)')}
    else if(sh&&(A(i,j+1)||A(i+1,j))&&!A(i,j-1))R(x+i,y+j,1,1,sh)}}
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
      if(z2===zw2){const yF=yh+F/zw2,yC=yh-H/zw2,v=(yF-y)/(yF-yC),b2=brick(zw2*3.4,v,9,1,7);let f=Math.min(1.15,.36+.7*warm)*.62*(1+(hsh(x,y)-.5)*.12)*(b2.edge?.38:b2.top?1.2:b2.bot?.75:1);rgb=[b2.base[0]*f*1.1,b2.base[1]*f*.95,b2.base[2]*f*.82]}
      else if(z2===zf){const u=zf*2.6,f=Math.min(1.15,.36+.7*warm)*.62*(1+(hsh(x,y)-.5)*.12)*(u%1<.08?.5:1);rgb=[96*f*1.1,86*f*.95,90*f*.82];if(hsh(Math.floor(zf*7),Math.floor(dx/9))>.85)rgb=rgb.map((v,i)=>v*1.25+[10,6,0][i])}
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
  for(const [[x,y],k] of [[zTorch,1],[zTorch2,.62]]){R(x-Math.round(1.3*k),y,Math.max(1,Math.round(3*k)),Math.round(14*k),'#3a2414');R(x-Math.round(3*k),y+Math.round(12*k),Math.round(7*k),Math.max(1,Math.round(2*k)),'#3a3a44')}
  // Schlüsselbund am Haken an der Gangwand: so nah und doch so fern
  {const kx=306,ky=74;R(kx,ky,1,3,'#4a4a52');for(const [a,b] of [[-3,4],[0,5],[3,4],[-1,7]]){R(kx+a,ky+b,2,5,'#8a7a4a');R(kx+a,ky+b,1,1,'#c8b070')}R(kx-3,ky+3,8,2,'#6a6a72')}
  // Gitter in Perspektive: senkrechte Stäbe in gleichen Abständen in der Tiefe, zwei Querstreben (auch als eigene Ebene vor der animierten Flamme)
  {const kp=G,ov=document.createElement('canvas');ov.width=320;ov.height=180;ZBARS=ov;for(const tgt of [kp,ov.getContext('2d')]){G=tgt;
  for(let z=.9;z<ZW;z+=.085){const x=Math.round(cx+W*GG/z),yF=Math.round(yh+F/z),yC=Math.round(yh-H/z),w=Math.max(1,Math.round(2.6/z));if(x>320)continue;R(x,yC,w,yF-yC,'#2e2e38');R(x,yC,1,yF-yC,'#6a6a78');R(x+w,yC,1,yF-yC,'#1a1a20')}
  for(const hh of [.2,.78]){for(let z=.88;z<ZW;z+=.004){const x=Math.round(cx+W*GG/z),yF=yh+F/z,yC=yh-H/z,y=Math.round(yF-(yF-yC)*hh);if(x>319)continue;R(x,y,1,Math.max(2,Math.round(3/z)),'#2e2e38');R(x,y,1,1,'#6a6a78')}}
  {const z=1.12,x=Math.round(cx+W*GG/z),y=Math.round(yh+F/z-(F/z+H/z)*.48);R(x-3,y,7,10,'#4a3a2a');R(x-2,y+1,5,8,'#8a7a4a');R(x,y+3,1,4,'#1a1a1a')}// Schloss
  }G=kp}
  // Fenster in der linken Seitenwand (in Perspektive), Gitterstäbe, Nachthimmel
  zSeitenfenster();
  // Mauseloch unten in der Rückwand
  for(let y=105;y<=111;y++){const w=Math.round(5*Math.sqrt(Math.max(0,1-((111.5-y)/7)**2)));R(237-w,y,2*w,1,'#0c0808');if(w>1){R(237-w-1,y,1,1,'rgba(10,6,6,.5)');R(237+w,y,1,1,'rgba(150,130,110,.35)')}}
  // Ring mit Kette an der linken Wand, Moos, Spinnweben
  {const [x,y]=prj(PZ,-W,1.25);const X=Math.round(x)+3,Y=Math.round(y-46);R(X,Y,5,5,'#3a3a44');R(X+1,Y+1,3,3,'#1a1414');for(let k=0;k<14;k++)R(X+2+(k%2),Y+5+k,1,1,k%2?'#5a5a66':'#8a8a96')}
  // Moos in der Ecke zwischen Rückwand und Boden: Polster, die auf dem Boden aufliegen und an der Mauer hochwachsen
  for(let k=0;k<16;k++){const x=78+Math.floor(hsh(k,3)*165),w=3+Math.floor(hsh(k,9)*5),h=1+Math.floor(hsh(9,k)*3);for(let i=0;i<w;i++){const hh=Math.round(h*Math.sin(Math.PI*(i+.5)/w));R(x+i,112-hh,1,hh+1,(i+k)%3?'#2e4626':'#3e5a34');if(hh>0)R(x+i,112-hh,1,1,'#4e6e40')}R(x,113,w,1,'rgba(10,14,8,.35)')}
  for(let k=0;k<7;k++){R(1+k,1+k,1,1,'#8a8a90');R(1+k*2,1,1,1,'#6a6a70');R(1,1+k*2,1,1,'#6a6a70')}
  // Inschrift direkt in die Quader geritzt
  zKratz('x + y = …',84,30,10,'#e0d4bc','#2a2024');zKratz('2x − y = …',84,44,10,'#e0d4bc','#2a2024');zKratz('x/2 … z',84,58,10,'#d0c4ac','#2a2024');
  zKratz('→ (x; y)',120,76,9,'#e8d8b0','#2a2024');for(let k=0;k<6;k++){R(148+k*3,32,1,8,'rgba(10,6,6,.72)');R(149+k*3,33,1,8,'rgba(232,216,188,.5)')}R(146,36,20,1,'rgba(10,6,6,.72)');R(146,37,20,1,'rgba(232,216,188,.5)');
  for(let r=0;r<6;r++)for(let k=0;k<6;k++)R(178+k*4,34+r*4,2,2,'#c8bca4');R(190,60,1,14,'#d8ccb4');R(188,72,5,1,'#d8ccb4');R(189,73,3,1,'#d8ccb4');
  // Reihen- und Spaltennummern in den Rahmen des Plattenfelds geritzt
  for(let i=1;i<=6;i++){const q=tileQ(PZ,i,1),yy=(q[0][1]+q[3][1])/2,xx=(q[0][0]+q[3][0])/2-7;zKratz(String(i),Math.round(xx-2),Math.round(yy-4),7,'#cfc2a6','#1a1414');
    const f=tileQ(PZ,6,i);zKratz(String(i),Math.round((f[2][0]+f[3][0])/2-2),Math.round(f[3][1]+1),7,'#cfc2a6','#1a1414')}
  // Treppe, wenn offen (steil in die Tiefe)
  if(open){const base=document.createElement('canvas');base.width=320;base.height=180;base.getContext('2d').drawImage(c,0,0);treppeMalen(G,PZ,base,r=>(7-r)*4.6,r=>.3+(6-r)*.14)}
  zObjekte3D();
  // Fussfesseln an Ketten an der Rückwand
  for(const cx of [232,242]){for(let k=0;k<12;k++)R(cx+(k%2),60+k*2,1,2,k%2?'#5a5a66':'#8a8a96');R(cx-2,84,5,4,'#4a4a56');R(cx-1,85,3,2,'#1a1414')}R(230,58,15,3,'#4a4a56');
  // Strichkalender neben dem Fenster, Kerzenstummel auf einem Mauervorsprung
  {const kv=(x,y,h)=>{R(x,y,1,h,'rgba(10,6,6,.72)');R(x+1,y+1,1,h,'rgba(232,216,188,.5)')},kh=(x,y,w)=>{R(x,y,w,1,'rgba(10,6,6,.72)');R(x,y+1,w,1,'rgba(232,216,188,.5)')};
   for(let w=0;w<3;w++){for(let k=0;k<4;k++)kv(203+w*11+k*2,40+(k&1),7);kh(202+w*11,43,9)}for(let k=0;k<2;k++)kv(236+k*2,40,7)}
  
  // Wasserspuren von der Decke, Rattennest aus Stroh am Mauseloch
  for(const x of [120,186,262]){for(let y=10;y<106;y++)if(hsh(x,y>>2)>.35)R(x+((y>>4)%2),y,1,1,'rgba(20,24,30,.25)')}
  for(let k=0;k<22;k++)R(225+Math.round(hsh(k,23)*18),110+Math.round(hsh(23,k)*3),2,1,k%2?'#8a7030':'#6a5420');R(226,113,18,1,'rgba(10,6,6,.3)');
  for(let k=-10;k<=10;k++){const w=Math.round(14*Math.sqrt(1-(k/10)**2));R(236-w,174+Math.round(k/3),2*w,1,k%3?'#2a3644':'#3a4a5a')}
  // Knochen-Ben vorn rechts in der Ecke, gespiegelt, zeigt nach links oben auf die Inschrift
  for(let y=160;y<178;y++)for(let x=232;x<306;x++){const e=((x-262)/40)**2+((y-170)/8)**2;if(e<1&&zdth(x,y)<.55*(1-e))R(x,y,1,1,'rgba(0,0,0,.45)')}// Schatten nach links
  {const t=document.createElement('canvas');t.width=48;t.height=52;const k=G;G=t.getContext('2d');knochenBen(14,8,true);if(!S().zettel){R(37,5,8,7,'#8a7a5a');R(38,6,6,5,'#eadfbc');R(38,6,6,1,'#fff6dc');R(39,8,4,1,'#7a6a50');R(39,10,3,1,'#7a6a50');R(43,11,1,1,'#c8b88a')}G=k;for(const q of [G,ZBARS.getContext('2d')]){q.save();q.imageSmoothingEnabled=false;q.translate(318,0);q.scale(-1,1);q.drawImage(t,0,0,48,52,0,98,72,78);q.restore()}}
  G=keep;return c}

// ---- räumliche Gegenstände in der Zelle: Flächen pixelgenau gefüllt, Licht von der Fackel rechts ----
const wP=(X,z,h)=>{const yF=PZ.yh+PZ.F/z,yC=PZ.yh-ZR.H/z;return[PZ.cx+X*PZ.G/z,yF-(yF-yC)*h]};// h: 0 Boden bis 1 Decke
function polyPix(pts,col){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [a,b] of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>y+.5)!==(yj>y+.5))&&(x+.5<(xj-xi)*(y+.5-yi)/(yj-yi)+xi))ins=!ins}if(ins){const c=col(x,y);if(c)R(x,y,1,1,c)}}}
const rgbS=(c,f)=>`rgb(${Math.max(0,Math.min(255,Math.round(c[0]*f)))},${Math.max(0,Math.min(255,Math.round(c[1]*f)))},${Math.max(0,Math.min(255,Math.round(c[2]*f)))})`;
function kiste(X0,X1,z0,z1,h0,h1,c,tex){// sichtbar: Deckfläche, Vorderseite (z1), Seite zur Mitte
  const top=[wP(X0,z0,h1),wP(X1,z0,h1),wP(X1,z1,h1),wP(X0,z1,h1)],front=[wP(X0,z1,h1),wP(X1,z1,h1),wP(X1,z1,h0),wP(X0,z1,h0)],sx=X1<0?X1:X0,side=[wP(sx,z0,h1),wP(sx,z1,h1),wP(sx,z1,h0),wP(sx,z0,h0)];
  polyPix(side,(x,y)=>rgbS(c,(X1<0?.78:.55)*(1+(hsh(x,y)-.5)*.12)*(tex?tex(x,y,'s'):1)));polyPix(front,(x,y)=>rgbS(c,.62*(1+(hsh(x,y)-.5)*.12)*(tex?tex(x,y,'f'):1)));polyPix(top,(x,y)=>rgbS(c,1.05*(1+(hsh(x,y)-.5)*.1)*(tex?tex(x,y,'t'):1)))}
function zylinder(cx,by,rx,ry,h,c,band){// stehender Zylinder in Bildschirmkoordinaten, rund schattiert (Licht von rechts)
  for(let x=-rx;x<=rx;x++){const u=x/rx,f=.55+.5*Math.max(0,(u+.4)/1.4)+.15*Math.sqrt(1-u*u),e=Math.round(ry*Math.sqrt(Math.max(0,1-u*u)));for(let y=by-h-e+ry;y<=by+e;y++){const yy=y-(by-h);let ff=f;if(band&&band(yy))ff*=.55;R(cx+x,y,1,1,rgbS(c,ff))}}
  for(let x=-rx;x<=rx;x++){const e=Math.round(ry*Math.sqrt(Math.max(0,1-(x/rx)**2)));R(cx+x,by-h-e,1,1,rgbS(c,1.2));R(cx+x,by-h+e,1,1,rgbS(c,.7))}}
function schatten(cx,cy,rx,ry){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const e=(x/rx)**2+(y/ry)**2;if(e<1&&zdth(cx+x,cy+y)<.6*(1-e))R(cx+x,cy+y,1,1,'rgba(0,0,0,.5)')}}
function zObjekte3D(){
  // Pritsche an der Rückwand links: Bettkasten aus Brettern steht auf dem Boden, Strohsack, Decke hängt vorn herunter
  schatten(70,134,30,4);
  kiste(-1.97,-1.3,1.14,1.6,0,.15,[118,78,46],(x,y,f)=>f==='f'?((x%5===0)?.62:1)*(y%4===0?.92:1):f==='s'?(y%4===0?.85:1)*((x%9===0)?.8:1):f==='t'?((y%3===0)?.88:1):1);
  {const a=wP(-1.97,1.14,0),b=wP(-1.3,1.14,0);for(let x=Math.round(a[0]);x<=Math.round(b[0]);x++)R(x,Math.round(a[1])-1,1,2,'#1e140c');const c=wP(-1.3,1.6,0);for(let t=0;t<=1;t+=.02){R(Math.round(b[0]+(c[0]-b[0])*t),Math.round(b[1]+(c[1]-b[1])*t)-1,1,2,'#1e140c')}}
  kiste(-1.92,-1.35,1.17,1.58,.15,.19,[176,148,80],(x,y)=>hsh(x,y)>.7?.82:hsh(x*3,y)>.85?1.15:1);// Strohsack
  for(let k=0;k<70;k++){const p=wP(-1.92+.57*hsh(k,17),1.17+.41*hsh(17,k),.19);R(Math.round(p[0]),Math.round(p[1])-1,2,1,['#a89040','#8a7030','#c8b060'][k%3])}
  kiste(-1.9,-1.37,1.46,1.57,.19,.215,[196,176,140]);// Kissen aus Sackleinen
  kiste(-1.9,-1.33,1.18,1.42,.19,.205,[132,64,64]);// Decke
  {const q=[wP(-1.33,1.42,.205),wP(-1.33,1.18,.205),wP(-1.33,1.18,.05),wP(-1.33,1.36,.08)];polyPix(q,(x,y)=>rgbS([132,64,64],.8*(y%4===0?.85:1)*(1+(hsh(x,y)-.5)*.1)))}// Decke hängt seitlich herab
  // Mauervorsprung mit Kerzenstummel
  kiste(-.18,.12,1.56,1.61,.4,.43,[110,100,98]);{const [x,y]=wP(-.03,1.585,.43);zylinder(Math.round(x),Math.round(y),2,1,7,[216,208,184]);R(Math.round(x),Math.round(y)-9,1,2,'#2a1a10');for(let k=0;k<3;k++)R(Math.round(x)-3+k*3,Math.round(y)+1+k,1,2,'#d8d0b8')}
  // Eimer mit Deckel vorn links, Krug, Blechteller mit Brotkruste
  schatten(18,168,14,3);zylinder(26,166,9,3,18,[90,58,34],yy=>yy%8<2);{for(let x=-10;x<=10;x++){const e=Math.round(3.4*Math.sqrt(Math.max(0,1-(x/10)**2)));for(let y=-e;y<=e;y++)R(26+x,148+y,1,1,rgbS([110,72,42],.8+.4*(x+10)/20))}R(25,144,3,3,'#3a2414');R(16,152,1,10,'#2a2a30');R(35,152,1,10,'#2a2a30')}
  schatten(64,170,8,2);zylinder(68,168,5,2,13,[150,96,62],yy=>yy===3);R(73,158,2,1,'#6a4428');R(74,159,1,5,'#6a4428');R(73,164,2,1,'#6a4428');R(64,154,3,1,'#b07a50');
  schatten(46,172,12,2);for(let x=-11;x<=11;x++){const e=Math.round(3.2*Math.sqrt(Math.max(0,1-(x/11)**2)));for(let y=-e;y<=e;y++){const r=(x/11)**2+(y/3.2)**2;R(48+x,170+y,1,1,r>.6?'#a8a8b4':'#6a6a74')}}
  for(let k=0;k<12;k++){const x=44+Math.floor(hsh(k,51)*8),y=167+Math.floor(hsh(51,k)*3);R(x,y,2,1,hsh(k,52)>.5?'#c89a58':'#a87a40')}R(45,166,6,1,'#d8aa68')}
// Seitenfenster in der linken Wand: Laibung in Perspektive, Nachthimmel, Gitter
function zSeitenfenster(){const W=ZR.W,q=[wP(-W,1.16,.84),wP(-W,1.36,.84),wP(-W,1.36,.62),wP(-W,1.16,.62)];
  const pad=[wP(-W,1.13,.87),wP(-W,1.39,.87),wP(-W,1.39,.59),wP(-W,1.13,.59)];polyPix(pad,()=>'#241c20');
  polyPix(q,(x,y)=>{const n=hsh(x,y);return n>.985?'#c8d4f0':y%2&&n>.6?'#18284a':'#152040'});
  for(let z=1.19;z<1.35;z+=.04){const a=wP(-W,z,.84),b=wP(-W,z,.62);R(Math.round(a[0]),Math.round(a[1]),1,Math.round(b[1]-a[1]),'#3a3a46');R(Math.round(a[0])+1,Math.round(a[1]),1,Math.round(b[1]-a[1]),'#6a6a78')}
  const s1=wP(-W,1.36,.62),s2=wP(-W,1.16,.62);for(let x=Math.round(s2[0]);x<=Math.round(s1[0]);x++){const t=(x-s2[0])/(s1[0]-s2[0]),y=Math.round(s2[1]+(s1[1]-s2[1])*t);R(x,y,1,2,'#5a4e52')}}
let zelleBG=null,zelleBGk='';
SCN.zelle=function(t){const first=t===undefined;t=t||0;const s=S(),key=(s.gangOffen?'o':'z')+JSON.stringify(s.fluchtSteine||[]);if(!zelleBG||zelleBGk!==key){zelleBG=zelleMalen(!!s.gangOffen);zelleBGk=key}
  g.drawImage(zelleBG,0,0);
  if(ZOPEN){const u=Math.max(0,(performance.now()-ZOPEN.t0)/3200);treppeMalen(g,PZ,zelleBG,r=>{const k=Math.max(0,Math.min(1,(u-(6-r)*.09)/.55));return k*k*(3-2*k)*(7-r)*4.6},r=>{const k=Math.max(0,Math.min(1,(u-(6-r)*.09)/.55));return k*(.3+(6-r)*.14)});
    if(u<1&&Math.random()<.8)for(let i=0;i<3;i++){const r=1+Math.floor(Math.random()*6),q=tileQ(PZ,r,1+Math.floor(Math.random()*6));ZOPEN.parts.push({x:q[0][0]+Math.random()*(q[1][0]-q[0][0]),y:q[0][1],vy:0,l:30})}
    for(const p of ZOPEN.parts){p.vy+=.25;p.y+=p.vy;p.l--;R(Math.round(p.x),Math.round(p.y),1,1,'#8a7e70')}ZOPEN.parts=ZOPEN.parts.filter(p=>p.l>0)}
  // gelöste Platten: leicht abgesenkt, goldener Schimmer
  if(!s.gangOffen&&!ZOPEN)for(const [r,c] of (s.fluchtSteine||[])){g.save();qPath(g,tileQ(PZ,r,c));g.fillStyle='rgba(210,160,60,.28)';g.fill();g.restore()}
  // Mondstrahl mit Staub, flackernder Fackelschein an der Tür
  {const W=ZR.W,a=wP(-W,1.16,.84),b=wP(-W,1.36,.84),c=wP(-W,1.36,.62),d=wP(-W,1.16,.62),fl=[[118,150],[150,140],[176,160],[134,178]];
   g.save();g.globalAlpha=.11+.02*Math.sin(t/9);g.fillStyle='#a8c0f0';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(fl[1][0],fl[1][1]);g.lineTo(fl[2][0],fl[2][1]);g.lineTo(fl[3][0],fl[3][1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();
   g.globalAlpha=.07;g.beginPath();g.moveTo(fl[0][0],fl[0][1]);g.lineTo(fl[1][0],fl[1][1]);g.lineTo(fl[2][0],fl[2][1]);g.lineTo(fl[3][0],fl[3][1]);g.closePath();g.fill();g.restore();
   for(let k=0;k<12;k++){const u=((t*.45+k*29)%120)/120,ox=(a[0]+c[0])/2,oy=(a[1]+c[1])/2,x=ox+(148-ox)*u+Math.sin(t/6+k*1.7)*4,y=oy+(156-oy)*u+Math.cos(t/8+k)*3;R(Math.round(x),Math.round(y),1,1,`rgba(220,230,255,${.35+.3*Math.sin(t/5+k)})`)}}
  // Laternenschein, wenn die Laterne brennt
  if(S().gangLicht&&PL){const p=latPos();if(p){const gr=g.createRadialGradient(p[0],p[1],3,p[0],p[1],70);gr.addColorStop(0,`rgba(255,190,100,${.32+.04*Math.sin(t*1.7)})`);gr.addColorStop(1,'rgba(255,190,100,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,320,180);g.restore()}}
  {const [fx,fy]=zTorch,fl=Math.sin(t*1.3)+Math.sin(t*2.7)*.5;
   const flame=(fx,fy,s,ph)=>{const f=ph%6,H=[7,9,8,10,7,9][f]*s*1.4,W=Math.max(2,Math.round(4.5*s*1.3)),sway=[0,1,0,-1,0,1][f];
     for(let k=0;k<H;k++){const u=k/H,w=Math.max(1,Math.round(W*(1-u*u)*(u<.25?.8+u:1))),x=Math.round(fx-w/2+sway*u*u*2),y=Math.round(fy-k);R(x,y,w,1,u<.35?'#ffe8a0':u<.7?'#ff9a30':'#d84a20');if(u<.5&&w>2)R(x+1,y,w-2,1,'#fff6d0')}
     for(let q=0;q<2;q++){const a=((ph*3+q*7)%14)/14,sx2=Math.round(fx+Math.sin(ph*.7+q*2)*3*s),sy2=Math.round(fy-H-a*14*s);if(a<.8)R(sx2,sy2,1,1,a<.4?'#ffd060':'#ff7a30')}};
   flame(fx+.5,fy,1,t);flame(zTorch2[0]+.5,zTorch2[1],.62,t+3);
   g.fillStyle=`rgba(255,150,70,${.07+.03*fl/1.5})`;g.beginPath();g.arc(fx,fy,46,0,7);g.fill();
   // flackernder Fackelschein, der durch das Gitter in die Zelle fällt
   const gr=g.createRadialGradient(fx,fy,10,fx-40,fy+40,230);gr.addColorStop(0,`rgba(255,150,70,${.13+.05*fl/1.5})`);gr.addColorStop(1,'rgba(255,150,70,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,320,180);g.restore();
   if(ZBARS)g.drawImage(ZBARS,0,0)}
  // Tropfen von der Decke in die Pfütze
  {const per=56,k=t%per,px=236;if(k<14){const y=Math.round(6+k*k*.85);if(y<172)R(px,y,1,2,'#9ab0c8')}else if(k<22){const r=(k-14)*1.4;g.strokeStyle=`rgba(170,195,220,${.5-(k-14)*.06})`;g.beginPath();g.ellipse(px,174,r*2,r*.5,0,0,7);g.stroke()}
   if(k===14&&scene==='zelle'&&typeof splay==='function'&&!busy)splay('tropfen',.12,1.1)}
  if(first&&!RM){clearInterval(SCN.zelle.tm);let k=0;SCN.zelle.tm=setInterval(()=>{if(scene!=='zelle'){clearInterval(SCN.zelle.tm);return}SCN.zelle(++k)},110)}};
// altes Papier prozedural: Flecken, Kaffeering, zwei Faltkanten, gerissene und angekohlte Ränder
let ZPAP=null,ZFEN=null;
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
// Rückseite des Zettels: Handskizze im Schnitt: Zelle, Platte, Leiter, Stollen mit Lore, Krypta mit Fragezeichen (keine Schrift)
function zettelRueck(){const k='#3e352c';return `<svg viewBox="70 30 550 400" aria-label="${_`Bleistiftskizze der Zelle`}" fill="none" stroke="${k}" stroke-linecap="round" stroke-linejoin="round">
<path d="M161.8 60.5 L161.5 74.8 L163.0 89.5 L163.1 103.7 L162.8 117.9 L161.6 132.6 L163.2 146.7 L161.9 159.5" stroke-width="2.30" opacity="1.00"/>
<path d="M162.2 59.7 L162.5 73.8 L162.5 89.1 L162.0 104.5 L162.9 118.7 L162.3 132.0 L162.6 147.0 L163.4 161.7" stroke-width="1.03" opacity="0.50"/>
<path d="M357.6 58.1 L357.7 72.4 L358.8 86.1 L358.9 102.9 L357.8 116.7 L359.4 131.3 L360.1 146.8 L359.1 162.2" stroke-width="2.30" opacity="1.00"/>
<path d="M358.9 59.6 L358.4 73.2 L359.0 88.3 L358.6 102.5 L358.5 117.7 L360.3 131.3 L358.8 147.5 L361.0 162.3" stroke-width="1.03" opacity="0.50"/>
<path d="M147.6 61.6 L160.8 62.4 L176.4 61.6 L190.1 61.6 L205.1 61.4 L218.5 61.1 L231.4 61.3 L247.2 60.6 L259.4 59.6 L275.4 58.6 L288.9 60.1 L302.3 60.3 L317.7 58.9 L331.7 59.1 L345.7 59.2 L359.4 57.9 L374.6 57.9" stroke-width="2.30" opacity="1.00"/>
<path d="M149.5 61.7 L162.5 61.7 L178.3 61.3 L194.2 60.5 L209.0 60.1 L222.6 61.1 L238.8 61.0 L253.2 60.2 L268.0 60.2 L282.7 59.8 L298.1 59.3 L313.1 59.4 L328.8 59.0 L342.2 58.3 L357.3 58.8 L372.0 58.2" stroke-width="1.03" opacity="0.50"/>
<path d="M135.9 160.2 L151.7 160.1 L166.0 160.2 L181.2 159.3 L197.5 159.8 L210.3 159.4 L225.4 159.3 L238.6 158.9 L255.8 158.3 L269.9 159.6" stroke-width="2.30" opacity="1.00"/>
<path d="M138.2 159.8 L153.5 160.3 L168.9 158.0 L183.3 158.7 L197.4 158.6 L211.5 160.2 L225.7 159.4 L240.8 159.3 L254.6 160.1 L269.8 158.8" stroke-width="1.03" opacity="0.50"/>
<path d="M300.8 160.9 L314.8 161.3 L329.3 161.2 L342.6 159.6 L358.5 159.8 L371.9 159.3 L387.8 160.6 L402.4 159.4 L415.9 159.1 L430.9 160.8 L444.3 160.6 L460.0 159.3 L472.5 160.2 L488.2 158.7 L503.0 159.3 L518.2 158.2 L532.4 159.7 L547.0 158.4 L560.1 159.1 L575.1 158.3 L590.4 157.9 L602.5 157.7" stroke-width="2.30" opacity="1.00"/>
<path d="M302.5 160.6 L316.6 161.4 L331.0 161.6 L345.3 161.3 L360.6 161.5 L373.5 160.9 L387.1 159.4 L401.4 160.7 L416.2 159.8 L431.2 159.7 L445.3 159.7 L461.2 159.4 L474.7 159.9 L488.6 158.3 L502.7 159.7 L516.4 158.4 L532.4 159.2 L546.1 159.1 L560.6 157.6 L573.8 157.8 L589.7 157.7 L602.9 157.5" stroke-width="1.03" opacity="0.50"/>
<path d="M139.2 168.3 L152.7 168.1 L168.2 166.5 L183.4 167.5 L195.8 167.0 L211.7 167.1 L226.3 167.8 L240.6 167.4 L255.3 167.5 L269.1 165.6" stroke-width="0.90" opacity="0.50"/>
<path d="M303.2 167.7 L318.8 166.8 L332.0 169.4 L345.3 168.2 L361.3 167.5 L374.6 168.1 L387.8 167.4 L402.7 167.9 L416.7 167.1 L430.2 166.9 L445.6 167.1 L458.7 166.4 L475.1 167.6 L488.0 165.1 L502.1 167.0 L517.0 166.8 L530.0 166.8 L542.9 167.0 L558.6 165.8 L573.4 167.3 L585.8 165.6 L601.1 166.1" stroke-width="0.90" opacity="0.50"/>
<path d="M144.6 172.9 L150.8 180.1" stroke-width="0.70" opacity="0.30"/>
<path d="M147.5 170.1 L154.3 178.7" stroke-width="0.70" opacity="0.30"/>
<path d="M153.8 170.7 L161.4 178.9" stroke-width="0.70" opacity="0.30"/>
<path d="M157.1 172.3 L164.4 180.2" stroke-width="0.70" opacity="0.30"/>
<path d="M161.0 170.2 L168.1 177.7" stroke-width="0.70" opacity="0.30"/>
<path d="M165.1 176.0 L171.6 183.8" stroke-width="0.70" opacity="0.30"/>
<path d="M170.7 172.3 L177.9 181.5" stroke-width="0.70" opacity="0.30"/>
<path d="M176.8 172.5 L184.2 180.5" stroke-width="0.70" opacity="0.30"/>
<path d="M183.3 171.3 L190.3 178.7" stroke-width="0.70" opacity="0.30"/>
<path d="M186.8 171.8 L193.9 179.8" stroke-width="0.70" opacity="0.30"/>
<path d="M193.8 174.1 L200.9 181.5" stroke-width="0.70" opacity="0.30"/>
<path d="M196.6 172.8 L204.0 180.8" stroke-width="0.70" opacity="0.30"/>
<path d="M200.9 172.4 L208.0 180.6" stroke-width="0.70" opacity="0.30"/>
<path d="M206.0 174.1 L213.6 182.3" stroke-width="0.70" opacity="0.30"/>
<path d="M210.5 170.5 L218.3 179.1" stroke-width="0.70" opacity="0.30"/>
<path d="M217.2 174.3 L223.9 182.4" stroke-width="0.70" opacity="0.30"/>
<path d="M222.9 174.6 L230.4 182.5" stroke-width="0.70" opacity="0.30"/>
<path d="M227.3 170.9 L234.7 178.5" stroke-width="0.70" opacity="0.30"/>
<path d="M232.8 174.1 L240.2 181.6" stroke-width="0.70" opacity="0.30"/>
<path d="M238.3 174.2 L245.1 182.1" stroke-width="0.70" opacity="0.30"/>
<path d="M241.9 170.4 L248.8 179.2" stroke-width="0.70" opacity="0.30"/>
<path d="M246.5 174.3 L254.2 182.7" stroke-width="0.70" opacity="0.30"/>
<path d="M250.8 171.8 L258.3 179.9" stroke-width="0.70" opacity="0.30"/>
<path d="M256.5 174.4 L263.4 182.1" stroke-width="0.70" opacity="0.30"/>
<path d="M260.7 171.1 L267.6 179.2" stroke-width="0.70" opacity="0.30"/>
<path d="M306.0 172.9 L313.4 180.6" stroke-width="0.70" opacity="0.30"/>
<path d="M311.5 173.1 L318.7 180.8" stroke-width="0.70" opacity="0.30"/>
<path d="M318.2 171.2 L325.1 179.4" stroke-width="0.70" opacity="0.30"/>
<path d="M323.0 172.0 L329.8 180.3" stroke-width="0.70" opacity="0.30"/>
<path d="M326.3 175.5 L332.9 182.4" stroke-width="0.70" opacity="0.30"/>
<path d="M330.4 172.4 L337.0 180.6" stroke-width="0.70" opacity="0.30"/>
<path d="M334.2 170.4 L341.5 178.5" stroke-width="0.70" opacity="0.30"/>
<path d="M337.6 171.7 L345.8 178.8" stroke-width="0.70" opacity="0.30"/>
<path d="M343.2 175.5 L351.4 183.8" stroke-width="0.70" opacity="0.30"/>
<path d="M348.5 174.0 L355.8 181.8" stroke-width="0.70" opacity="0.30"/>
<path d="M353.3 171.0 L360.6 180.2" stroke-width="0.70" opacity="0.30"/>
<path d="M357.7 172.5 L365.0 181.0" stroke-width="0.70" opacity="0.30"/>
<path d="M362.9 175.4 L369.9 183.6" stroke-width="0.70" opacity="0.30"/>
<path d="M366.0 170.8 L372.6 178.3" stroke-width="0.70" opacity="0.30"/>
<path d="M371.7 172.4 L379.1 180.6" stroke-width="0.70" opacity="0.30"/>
<path d="M375.6 170.7 L383.4 178.6" stroke-width="0.70" opacity="0.30"/>
<path d="M379.4 172.6 L387.7 179.9" stroke-width="0.70" opacity="0.30"/>
<path d="M383.5 174.1 L390.4 182.3" stroke-width="0.70" opacity="0.30"/>
<path d="M388.3 174.3 L395.0 183.1" stroke-width="0.70" opacity="0.30"/>
<path d="M391.9 173.9 L398.3 181.7" stroke-width="0.70" opacity="0.30"/>
<path d="M396.3 170.0 L403.8 178.0" stroke-width="0.70" opacity="0.30"/>
<path d="M400.1 171.2 L407.7 179.6" stroke-width="0.70" opacity="0.30"/>
<path d="M405.6 172.7 L413.0 180.3" stroke-width="0.70" opacity="0.30"/>
<path d="M410.6 173.6 L417.6 182.1" stroke-width="0.70" opacity="0.30"/>
<path d="M417.6 171.9 L424.3 179.6" stroke-width="0.70" opacity="0.30"/>
<path d="M421.3 175.6 L428.3 183.8" stroke-width="0.70" opacity="0.30"/>
<path d="M427.0 174.4 L434.4 183.5" stroke-width="0.70" opacity="0.30"/>
<path d="M431.3 171.9 L438.2 180.1" stroke-width="0.70" opacity="0.30"/>
<path d="M435.8 171.6 L443.6 179.3" stroke-width="0.70" opacity="0.30"/>
<path d="M440.9 175.9 L448.3 184.0" stroke-width="0.70" opacity="0.30"/>
<path d="M448.1 174.4 L454.5 182.6" stroke-width="0.70" opacity="0.30"/>
<path d="M454.0 169.9 L461.1 178.4" stroke-width="0.70" opacity="0.30"/>
<path d="M457.4 172.3 L465.6 180.2" stroke-width="0.70" opacity="0.30"/>
<path d="M461.8 174.6 L469.2 183.0" stroke-width="0.70" opacity="0.30"/>
<path d="M465.7 171.6 L473.6 179.2" stroke-width="0.70" opacity="0.30"/>
<path d="M472.5 170.3 L479.8 178.1" stroke-width="0.70" opacity="0.30"/>
<path d="M478.3 172.8 L485.4 179.9" stroke-width="0.70" opacity="0.30"/>
<path d="M484.7 171.7 L491.8 179.4" stroke-width="0.70" opacity="0.30"/>
<path d="M490.3 171.5 L498.5 179.3" stroke-width="0.70" opacity="0.30"/>
<path d="M495.2 172.9 L502.4 180.5" stroke-width="0.70" opacity="0.30"/>
<path d="M501.2 173.9 L508.2 182.0" stroke-width="0.70" opacity="0.30"/>
<path d="M504.6 174.6 L512.2 182.6" stroke-width="0.70" opacity="0.30"/>
<path d="M509.2 175.3 L516.2 183.4" stroke-width="0.70" opacity="0.30"/>
<path d="M513.9 173.0 L520.8 180.4" stroke-width="0.70" opacity="0.30"/>
<path d="M520.3 174.4 L527.0 182.4" stroke-width="0.70" opacity="0.30"/>
<path d="M524.4 171.4 L532.0 179.7" stroke-width="0.70" opacity="0.30"/>
<path d="M530.1 172.4 L537.0 180.9" stroke-width="0.70" opacity="0.30"/>
<path d="M534.8 170.7 L542.9 178.1" stroke-width="0.70" opacity="0.30"/>
<path d="M538.8 171.5 L545.1 178.4" stroke-width="0.70" opacity="0.30"/>
<path d="M542.9 173.2 L550.3 180.6" stroke-width="0.70" opacity="0.30"/>
<path d="M548.2 171.4 L555.6 179.5" stroke-width="0.70" opacity="0.30"/>
<path d="M554.0 171.2 L560.9 179.0" stroke-width="0.70" opacity="0.30"/>
<path d="M557.9 174.7 L565.4 183.0" stroke-width="0.70" opacity="0.30"/>
<path d="M563.4 170.9 L570.2 178.7" stroke-width="0.70" opacity="0.30"/>
<path d="M567.2 171.8 L574.1 180.2" stroke-width="0.70" opacity="0.30"/>
<path d="M574.4 171.0 L582.3 179.2" stroke-width="0.70" opacity="0.30"/>
<path d="M579.4 172.2 L586.3 180.5" stroke-width="0.70" opacity="0.30"/>
<path d="M584.7 175.7 L591.3 183.7" stroke-width="0.70" opacity="0.30"/>
<path d="M588.0 173.1 L594.6 181.2" stroke-width="0.70" opacity="0.30"/>
<path d="M595.5 170.5 L601.9 178.8" stroke-width="0.70" opacity="0.30"/>
<path d="M174.3 127.2 L192.0 128.7 L207.7 128.2 L224.5 126.2 L240.2 127.4 L240.4 148.5 L224.8 148.5 L209.0 149.5 L193.2 148.6 L176.0 148.6 L177.1 126.5" stroke-width="1.70" opacity="1.00"/>
<path d="M174.9 127.7 L191.6 128.4 L207.3 127.2 L223.6 126.7 L239.9 127.1 L240.4 147.5 L225.1 149.3 L209.1 147.8 L193.3 149.4 L177.3 149.2 L175.7 126.9" stroke-width="0.77" opacity="0.50"/>
<path d="M180.9 147.5 L180.9 162.6" stroke-width="1.50" opacity="1.00"/>
<path d="M180.7 146.1 L178.9 163.2" stroke-width="0.68" opacity="0.50"/>
<path d="M237.1 147.4 L236.2 163.0" stroke-width="1.50" opacity="1.00"/>
<path d="M237.4 143.7 L236.6 163.0" stroke-width="0.68" opacity="0.50"/>
<path d="M179.6 138.0 L198.4 137.9 L214.7 137.5 L232.7 136.6" stroke-width="0.70" opacity="0.45"/>
<path d="M270.0 163.8 L259.7 147.8 L249.7 132.7" stroke-width="2.10" opacity="1.00"/>
<path d="M270.4 162.9 L259.4 146.6 L247.6 130.6" stroke-width="0.95" opacity="0.50"/>
<path d="M266.0 163.9 L257.2 148.4 L248.1 133.0" stroke-width="0.70" opacity="0.40"/>
<path d="M254.1 129.7 L261.8 126.0" stroke-width="0.80" opacity="0.50"/>
<path d="M270.0 165.0 L270.6 180.8 L271.4 194.4 L270.3 209.2 L271.3 222.4 L270.3 236.2 L270.8 250.9 L271.3 265.8 L270.2 279.6 L271.3 293.2" stroke-width="1.60" opacity="1.00"/>
<path d="M270.0 167.1 L269.9 181.5 L269.9 195.8 L269.6 209.2 L270.7 224.6 L270.2 238.0 L271.1 251.9 L271.0 266.5 L270.1 279.4 L271.2 294.0" stroke-width="0.72" opacity="0.50"/>
<path d="M300.5 166.3 L300.2 183.3 L299.1 198.7 L300.2 213.4 L300.2 229.4 L299.1 245.0 L299.5 261.0 L299.3 276.3 L297.5 291.6" stroke-width="1.60" opacity="1.00"/>
<path d="M300.4 166.9 L300.0 182.2 L300.8 199.3 L300.2 214.6 L300.9 229.4 L299.7 245.7 L300.1 260.6 L298.2 277.4 L298.5 292.9" stroke-width="0.72" opacity="0.50"/>
<path d="M277.6 165.7 L277.1 178.7 L277.8 193.0 L277.3 208.9 L276.4 222.6 L277.1 236.3 L276.6 249.2 L278.1 265.9 L278.4 278.8 L278.1 294.0" stroke-width="1.20" opacity="0.90"/>
<path d="M276.3 163.4 L276.9 177.4 L278.0 191.2 L277.0 205.6 L278.2 221.1 L278.1 235.1 L278.1 250.2 L277.7 264.6 L277.7 280.7 L277.8 294.8" stroke-width="0.54" opacity="0.45"/>
<path d="M294.3 162.4 L294.5 176.6 L293.9 191.4 L294.6 206.0 L292.9 219.5 L293.4 234.5 L292.8 248.8 L293.7 262.5 L293.3 278.0 L294.0 291.5" stroke-width="1.20" opacity="0.90"/>
<path d="M294.1 162.5 L295.1 177.0 L294.2 190.3 L294.1 204.8 L293.5 220.4 L294.3 235.2 L293.5 249.6 L293.1 263.6 L293.1 278.5 L292.9 291.8" stroke-width="0.54" opacity="0.45"/>
<path d="M276.6 183.3 L295.2 183.6" stroke-width="1.20" opacity="1.00"/>
<path d="M276.0 184.8 L294.3 183.3" stroke-width="0.54" opacity="0.50"/>
<path d="M276.9 204.0 L295.1 206.2" stroke-width="1.20" opacity="1.00"/>
<path d="M275.3 204.0 L294.1 204.7" stroke-width="0.54" opacity="0.50"/>
<path d="M276.5 225.6 L294.7 224.4" stroke-width="1.20" opacity="1.00"/>
<path d="M277.0 224.6 L295.5 224.5" stroke-width="0.54" opacity="0.50"/>
<path d="M275.8 244.5 L293.5 245.5" stroke-width="1.20" opacity="1.00"/>
<path d="M277.4 244.1 L294.8 246.0" stroke-width="0.54" opacity="0.50"/>
<path d="M276.7 264.7 L293.8 263.8" stroke-width="1.20" opacity="1.00"/>
<path d="M275.9 264.5 L295.3 265.0" stroke-width="0.54" opacity="0.50"/>
<path d="M275.2 284.4 L293.9 284.3" stroke-width="1.20" opacity="1.00"/>
<path d="M276.6 284.4 L294.6 285.5" stroke-width="0.54" opacity="0.50"/>
<path d="M70.1 199.9 L80.1 188.2" stroke-width="0.70" opacity="0.30"/>
<path d="M74.8 201.8 L85.1 189.7" stroke-width="0.70" opacity="0.30"/>
<path d="M80.3 203.8 L90.0 190.9" stroke-width="0.70" opacity="0.30"/>
<path d="M85.1 204.5 L94.4 193.1" stroke-width="0.70" opacity="0.30"/>
<path d="M90.1 205.5 L99.8 194.1" stroke-width="0.70" opacity="0.30"/>
<path d="M109.9 239.9 L120.1 228.3" stroke-width="0.70" opacity="0.30"/>
<path d="M115.3 241.6 L125.1 229.1" stroke-width="0.70" opacity="0.30"/>
<path d="M119.6 243.0 L129.8 231.0" stroke-width="0.70" opacity="0.30"/>
<path d="M124.8 244.3 L135.0 231.8" stroke-width="0.70" opacity="0.30"/>
<path d="M129.6 246.2 L140.0 233.7" stroke-width="0.70" opacity="0.30"/>
<path d="M410.1 195.5 L420.4 182.6" stroke-width="0.70" opacity="0.30"/>
<path d="M414.8 195.9 L424.8 184.1" stroke-width="0.70" opacity="0.30"/>
<path d="M419.8 198.1 L429.9 185.9" stroke-width="0.70" opacity="0.30"/>
<path d="M424.5 199.8 L434.9 187.1" stroke-width="0.70" opacity="0.30"/>
<path d="M430.0 201.3 L439.6 189.1" stroke-width="0.70" opacity="0.30"/>
<path d="M499.6 240.2 L510.2 227.9" stroke-width="0.70" opacity="0.30"/>
<path d="M504.7 241.1 L514.7 229.7" stroke-width="0.70" opacity="0.30"/>
<path d="M510.1 243.0 L519.8 231.0" stroke-width="0.70" opacity="0.30"/>
<path d="M515.1 243.8 L524.9 232.5" stroke-width="0.70" opacity="0.30"/>
<path d="M519.7 245.8 L529.9 233.6" stroke-width="0.70" opacity="0.30"/>
<path d="M559.6 199.6 L569.7 188.0" stroke-width="0.70" opacity="0.30"/>
<path d="M565.2 201.4 L574.9 189.2" stroke-width="0.70" opacity="0.30"/>
<path d="M570.0 202.8 L580.3 191.0" stroke-width="0.70" opacity="0.30"/>
<path d="M575.2 204.6 L585.0 192.5" stroke-width="0.70" opacity="0.30"/>
<path d="M579.7 206.2 L589.9 193.7" stroke-width="0.70" opacity="0.30"/>
<path d="M80.0 380.2 L90.0 367.3" stroke-width="0.70" opacity="0.30"/>
<path d="M84.8 381.5 L95.1 369.2" stroke-width="0.70" opacity="0.30"/>
<path d="M90.0 383.2 L100.1 370.5" stroke-width="0.70" opacity="0.30"/>
<path d="M94.8 384.2 L104.8 372.4" stroke-width="0.70" opacity="0.30"/>
<path d="M100.3 385.9 L109.6 373.6" stroke-width="0.70" opacity="0.30"/>
<path d="M150.1 399.7 L159.9 388.4" stroke-width="0.70" opacity="0.30"/>
<path d="M155.4 401.9 L164.6 390.0" stroke-width="0.70" opacity="0.30"/>
<path d="M160.0 403.3 L170.0 391.3" stroke-width="0.70" opacity="0.30"/>
<path d="M165.0 404.5 L175.0 392.3" stroke-width="0.70" opacity="0.30"/>
<path d="M170.0 406.3 L179.7 394.0" stroke-width="0.70" opacity="0.30"/>
<path d="M579.7 299.7 L589.6 288.5" stroke-width="0.70" opacity="0.30"/>
<path d="M585.1 301.4 L595.3 288.9" stroke-width="0.70" opacity="0.30"/>
<path d="M590.0 302.8 L600.2 290.6" stroke-width="0.70" opacity="0.30"/>
<path d="M595.0 304.5 L605.4 292.4" stroke-width="0.70" opacity="0.30"/>
<path d="M600.0 306.1 L610.1 294.2" stroke-width="0.70" opacity="0.30"/>
<path d="M330.0 384.7 L340.4 373.5" stroke-width="0.70" opacity="0.30"/>
<path d="M335.0 386.3 L345.3 374.2" stroke-width="0.70" opacity="0.30"/>
<path d="M340.1 387.6 L350.4 375.7" stroke-width="0.70" opacity="0.30"/>
<path d="M345.1 389.3 L354.9 377.2" stroke-width="0.70" opacity="0.30"/>
<path d="M350.0 390.7 L360.3 378.7" stroke-width="0.70" opacity="0.30"/>
<path d="M99.4 292.6 L113.8 292.1 L127.7 292.3 L140.6 291.5 L155.7 291.3 L170.2 290.6 L183.1 290.6 L198.4 290.3 L210.8 291.5 L227.3 290.9 L240.5 290.2 L254.0 289.5 L269.5 289.7" stroke-width="2.20" opacity="1.00"/>
<path d="M94.7 292.2 L111.6 292.1 L124.7 291.3 L140.0 291.1 L153.3 291.5 L168.6 290.7 L182.4 291.3 L196.4 290.4 L211.7 291.8 L225.9 290.9 L240.9 291.1 L256.5 290.0 L270.2 289.4" stroke-width="0.99" opacity="0.50"/>
<path d="M299.9 289.5 L315.5 289.9 L329.9 288.9 L344.6 290.3 L359.5 290.6 L374.8 292.0 L388.2 290.2 L404.0 289.5 L417.6 290.5 L432.3 290.5 L446.9 290.8 L462.6 292.4 L476.0 291.9 L492.1 292.0 L507.6 292.1 L522.0 291.5" stroke-width="2.20" opacity="1.00"/>
<path d="M300.7 289.2 L315.3 290.7 L329.7 290.5 L344.2 290.8 L360.1 290.4 L374.6 290.6 L390.5 291.6 L403.2 290.3 L419.2 291.1 L433.5 291.8 L450.7 290.7 L463.2 291.6 L479.5 292.2 L493.7 292.1 L508.5 291.9 L523.2 291.7" stroke-width="0.99" opacity="0.50"/>
<path d="M94.4 341.8 L109.4 342.1 L122.6 342.9 L136.8 342.0 L151.1 340.7 L165.8 340.9 L180.2 342.1 L193.4 340.8 L208.2 341.3 L223.0 341.2 L236.3 341.4 L249.7 340.3 L265.1 341.5 L278.8 340.8 L293.5 340.5 L307.8 341.2 L320.8 340.6 L335.5 340.5 L350.0 340.2 L363.5 340.0 L377.7 341.0 L392.8 339.1 L406.9 339.7 L420.8 340.7 L436.1 340.2 L449.6 339.8 L462.1 339.2 L478.2 339.4 L491.7 340.8 L506.6 339.7 L520.0 339.2" stroke-width="2.20" opacity="1.00"/>
<path d="M94.4 342.1 L108.7 342.6 L122.0 341.3 L137.4 341.7 L152.2 340.7 L166.5 341.1 L180.0 342.9 L194.8 340.6 L209.3 341.2 L223.8 341.8 L237.5 340.9 L251.6 339.8 L266.0 342.1 L279.9 340.5 L294.7 341.5 L308.8 339.8 L322.8 341.0 L337.8 339.8 L351.8 341.6 L367.1 339.9 L379.6 340.6 L394.2 340.4 L409.0 340.9 L423.0 339.9 L436.9 340.1 L451.4 340.3 L468.2 340.9 L480.1 340.4 L493.9 339.3 L509.4 340.8 L522.8 340.6" stroke-width="0.99" opacity="0.50"/>
<path d="M520.2 292.0 L526.4 296.7 L528.4 301.7 L532.8 307.7 L533.6 312.0 L536.1 314.6 L535.8 320.7 L533.4 325.7 L529.5 330.7 L525.9 335.5 L520.6 339.4" stroke-width="1.30" opacity="0.70"/>
<path d="M179.5 290.7 L181.7 308.5 L181.1 324.5 L180.8 338.9" stroke-width="1.00" opacity="0.55"/>
<path d="M360.8 292.9 L360.6 307.9 L360.9 324.3 L359.9 341.5" stroke-width="1.00" opacity="0.55"/>
<path d="M470.2 290.2 L469.5 306.1 L471.4 323.9 L471.7 338.6" stroke-width="1.00" opacity="0.55"/>
<path d="M104.6 336.5 L119.7 337.2 L133.4 337.2 L147.2 336.9 L161.6 337.1 L175.6 336.8 L189.6 336.5 L204.9 337.0 L218.0 337.9 L232.6 335.9 L246.3 337.1 L261.0 337.3 L274.5 336.0 L287.7 336.7 L302.5 336.0 L316.1 336.3 L330.4 336.6 L344.3 335.8 L359.1 337.2 L372.5 336.9 L386.8 336.6 L400.9 335.9 L415.0 336.7 L428.4 337.2 L443.9 337.1 L457.9 336.5 L470.8 335.8 L484.7 336.1 L499.1 336.4 L512.2 337.2" stroke-width="0.90" opacity="0.70"/>
<path d="M118.5 336.0 L120.1 341.1" stroke-width="0.70" opacity="0.50"/>
<path d="M140.1 336.0 L142.0 340.8" stroke-width="0.70" opacity="0.50"/>
<path d="M162.0 336.0 L164.1 340.8" stroke-width="0.70" opacity="0.50"/>
<path d="M184.0 336.0 L186.1 340.8" stroke-width="0.70" opacity="0.50"/>
<path d="M206.1 336.2 L208.1 340.9" stroke-width="0.70" opacity="0.50"/>
<path d="M227.9 336.0 L230.1 341.3" stroke-width="0.70" opacity="0.50"/>
<path d="M250.0 335.9 L252.1 341.0" stroke-width="0.70" opacity="0.50"/>
<path d="M271.8 335.9 L274.0 341.1" stroke-width="0.70" opacity="0.50"/>
<path d="M293.8 335.8 L296.1 340.8" stroke-width="0.70" opacity="0.50"/>
<path d="M316.0 336.1 L318.0 340.8" stroke-width="0.70" opacity="0.50"/>
<path d="M338.0 335.9 L340.1 340.8" stroke-width="0.70" opacity="0.50"/>
<path d="M360.2 335.7 L362.0 341.0" stroke-width="0.70" opacity="0.50"/>
<path d="M382.2 335.9 L384.1 340.9" stroke-width="0.70" opacity="0.50"/>
<path d="M404.1 336.3 L405.9 341.1" stroke-width="0.70" opacity="0.50"/>
<path d="M425.8 336.2 L428.2 341.0" stroke-width="0.70" opacity="0.50"/>
<path d="M447.8 336.1 L450.2 341.2" stroke-width="0.70" opacity="0.50"/>
<path d="M470.2 335.6 L471.9 341.3" stroke-width="0.70" opacity="0.50"/>
<path d="M491.8 336.2 L494.4 341.2" stroke-width="0.70" opacity="0.50"/>
<path d="M377.3 312.0 L392.4 311.7 L407.5 311.4 L421.6 311.5 L436.0 312.2 L430.3 331.1 L415.2 330.9 L401.5 331.8 L385.3 331.6 L379.6 310.8" stroke-width="1.80" opacity="1.00"/>
<path d="M378.6 312.1 L391.9 311.8 L407.1 311.8 L421.3 311.5 L434.9 310.3 L430.5 331.7 L415.3 330.9 L401.4 330.3 L385.5 332.4 L380.0 310.0" stroke-width="0.81" opacity="0.50"/>
<path d="M398.0 334.4 L398.0 335.8 L396.7 337.9 L394.1 338.7 L392.8 337.8 L391.0 336.7 L390.0 335.5 L390.1 333.1 L390.4 331.6 L391.8 329.8 L393.9 329.5 L395.8 330.1 L397.8 331.4 L398.9 333.2 L398.6 335.3" stroke-width="1.30" opacity="1.00"/>
<path d="M426.7 333.5 L426.1 336.0 L424.5 337.5 L422.6 338.3 L420.1 338.1 L418.7 337.0 L417.5 335.4 L417.8 333.2 L418.2 331.7 L420.2 330.2 L422.3 329.4 L424.0 330.3 L425.5 331.3 L426.5 333.4 L426.2 335.6" stroke-width="1.30" opacity="1.00"/>
<path d="M401.9 313.3 L418.1 294.5" stroke-width="1.40" opacity="1.00"/>
<path d="M400.7 314.6 L418.0 294.3" stroke-width="0.63" opacity="0.50"/>
<path d="M407.4 296.6 L427.0 295.6" stroke-width="1.40" opacity="1.00"/>
<path d="M409.1 296.1 L427.6 294.5" stroke-width="0.63" opacity="0.50"/>
<path d="M499.5 341.7 L500.0 355.6 L500.8 369.4 L501.5 383.5" stroke-width="1.60" opacity="1.00"/>
<path d="M499.0 342.1 L500.9 362.9 L502.1 383.3" stroke-width="0.72" opacity="0.50"/>
<path d="M519.4 342.2 L518.5 361.5 L519.3 382.6" stroke-width="1.60" opacity="1.00"/>
<path d="M520.1 338.3 L519.9 353.4 L519.6 369.5 L519.0 384.9" stroke-width="0.72" opacity="0.50"/>
<path d="M502.0 351.6 L517.2 353.0" stroke-width="0.70" opacity="0.40"/>
<path d="M501.7 361.9 L518.1 362.4" stroke-width="0.70" opacity="0.40"/>
<path d="M501.8 371.8 L517.7 373.1" stroke-width="0.70" opacity="0.40"/>
<path d="M439.9 405.5 L439.7 401.4 L440.5 396.3 L442.2 389.9 L442.9 386.2 L445.6 381.9 L448.2 377.6 L450.3 372.6 L454.0 368.5 L457.6 364.1 L461.1 361.5 L463.7 359.0 L469.2 355.8" stroke-width="2.00" opacity="1.00"/>
<path d="M439.4 405.7 L441.1 400.5 L439.0 395.5 L441.3 390.9 L443.3 385.7 L445.0 382.1 L447.0 378.1 L450.2 372.1 L454.0 369.0 L456.4 365.4 L459.7 361.1 L465.4 358.3 L468.3 356.1" stroke-width="0.90" opacity="0.50"/>
<path d="M498.5 406.0 L496.8 400.8 L497.3 396.4 L497.0 390.8 L494.2 386.1 L493.2 381.0 L490.9 375.5 L487.9 372.4 L484.7 369.1 L480.4 364.9 L477.4 361.9 L472.8 357.9 L467.9 357.2" stroke-width="2.00" opacity="1.00"/>
<path d="M497.9 405.9 L497.0 401.5 L496.8 396.7 L496.5 391.0 L494.9 385.6 L492.4 381.2 L489.5 377.0 L487.4 373.5 L482.6 368.3 L480.5 364.7 L477.5 361.8 L473.3 358.2 L469.3 356.0" stroke-width="0.90" opacity="0.50"/>
<path d="M439.1 429.3 L440.1 402.7" stroke-width="2.00" opacity="1.00"/>
<path d="M439.9 430.5 L440.2 405.2" stroke-width="0.90" opacity="0.50"/>
<path d="M497.5 428.1 L497.4 402.6" stroke-width="2.00" opacity="1.00"/>
<path d="M496.6 427.4 L497.2 402.8" stroke-width="0.90" opacity="0.50"/>
<path d="M522.0 406.2 L523.2 400.5 L522.4 397.0 L524.2 390.6 L524.4 385.3 L526.1 381.5 L529.8 377.5 L532.4 372.4 L535.2 369.8 L538.0 365.1 L542.7 361.9 L546.5 358.8 L551.4 355.7" stroke-width="2.00" opacity="1.00"/>
<path d="M521.7 405.9 L521.7 400.8 L522.7 396.0 L524.7 391.7 L525.3 386.5 L527.6 381.9 L529.8 377.1 L532.2 372.3 L536.0 369.4 L539.4 365.2 L542.9 361.3 L545.8 358.9 L551.1 355.5" stroke-width="0.90" opacity="0.50"/>
<path d="M579.5 406.7 L578.8 401.9 L579.5 397.2 L577.6 391.0 L576.2 386.2 L574.5 381.1 L572.8 376.6 L569.2 373.0 L566.1 368.5 L563.2 364.8 L558.6 361.5 L555.1 359.4 L550.4 356.3" stroke-width="2.00" opacity="1.00"/>
<path d="M579.6 405.8 L579.6 401.1 L579.6 396.9 L577.7 391.7 L577.0 386.6 L574.1 382.0 L572.2 377.2 L569.4 373.1 L567.0 369.3 L562.9 365.5 L560.1 361.1 L556.1 357.8 L551.3 356.1" stroke-width="0.90" opacity="0.50"/>
<path d="M521.7 427.6 L521.2 403.8" stroke-width="2.00" opacity="1.00"/>
<path d="M522.3 430.3 L521.7 404.7" stroke-width="0.90" opacity="0.50"/>
<path d="M579.9 427.4 L580.2 402.4" stroke-width="2.00" opacity="1.00"/>
<path d="M579.8 429.2 L580.5 405.3" stroke-width="0.90" opacity="0.50"/>
<path d="M499.8 387.3 L520.1 387.5" stroke-width="1.10" opacity="0.60"/>
<path d="M445.0 413.7 L452.5 421.2" stroke-width="0.60" opacity="0.25"/>
<path d="M449.9 417.0 L457.2 425.2" stroke-width="0.60" opacity="0.25"/>
<path d="M457.4 418.2 L464.5 426.0" stroke-width="0.60" opacity="0.25"/>
<path d="M465.2 406.0 L471.1 413.9" stroke-width="0.60" opacity="0.25"/>
<path d="M471.3 416.4 L479.1 424.8" stroke-width="0.60" opacity="0.25"/>
<path d="M477.5 418.9 L484.8 426.7" stroke-width="0.60" opacity="0.25"/>
<path d="M485.0 410.8 L491.6 418.9" stroke-width="0.60" opacity="0.25"/>
<path d="M488.6 408.5 L496.0 416.6" stroke-width="0.60" opacity="0.25"/>
<path d="M495.0 404.8 L502.8 412.7" stroke-width="0.60" opacity="0.25"/>
<path d="M576.2 371.9 L576.2 368.3 L578.3 364.8 L580.5 362.4 L583.3 360.4 L586.4 360.2 L590.8 360.1 L593.9 362.0 L596.8 364.0 L598.8 367.1 L599.7 369.8 L600.1 374.0 L598.4 377.3 L596.9 380.3 L595.2 382.5" stroke-width="2.20" opacity="1.00"/>
<path d="M590.0 383.9 L586.8 395.2" stroke-width="2.20" opacity="1.00"/>
<path d="M586.9 406.0 L587.8 409.0" stroke-width="2.60" opacity="1.00"/>
<path d="M400.7 92.1 L413.3 90.9 L429.3 90.8 L443.0 91.3 L457.7 90.5 L472.4 88.7" stroke-width="0.80" opacity="0.30"/>
<path d="M408.0 103.1 L430.1 103.3 L451.0 101.8" stroke-width="0.80" opacity="0.30"/></svg>`}
// Zettel von Elias Rook
function zettelZeigen(){let o=$('zZet');if(o)o.remove();o=document.createElement('div');o.id='zZet';o.setAttribute('role','dialog');o.setAttribute('aria-label',_`Zettel`);
  o.innerHTML=`<div class="zZp" style="background-image:url(${zettelPapier()})"><p style="rotate:-1deg">${_`Ich habe verstanden, was die Zeichen an der Wand bedeuten, die meine Vorgänger hinterlassen haben...`}</p><p style="rotate:.6deg;margin-left:.6em">${_`Den Weg bis in die Krypta habe ich gefunden. Für den Ausgang haben mir die Kräfte nicht mehr gereicht.`}</p><p style="rotate:-.4deg">${_`Ich hoffe, du machst es besser als ich. Wer auch immer du bist.`}</p><p class="zZs">Elias Rook</p></div><div class="zZp zZr" style="background-image:url(${zettelPapier()});display:none">${zettelRueck()}</div><div class="zZk">${S().ohnePlan||S().zettelRueck?`<button class="zZb zZu">${_`Umdrehen`}</button>`:''}<button class="zZb zZe">${_`Zettel einstecken`}</button></div>`;
  (document.getElementById('stage')||document.body).appendChild(o);const b=o.querySelector('.zZe');b.onclick=()=>o.remove();b.focus();
  const u=o.querySelector('.zZu'),vs=o.querySelector('.zZp:not(.zZr)'),rs=o.querySelector('.zZr');if(u)u.onclick=()=>{const zur=rs.style.display==='none';const a=zur?vs:rs,n=zur?rs:vs;a.style.transition='transform .25s';a.style.transform='rotate(-2.5deg) scaleX(0)';setTimeout(()=>{a.style.display='none';a.style.transform='';n.style.display='';n.style.transform='rotate(-2.5deg) scaleX(0)';requestAnimationFrame(()=>{n.style.transition='transform .25s';n.style.transform=''});u.textContent=zur?_`Vorderseite`:_`Umdrehen`;if(zur&&!S().zettelRueck){const s=S();s.zettelRueck=true;save();setTimeout(()=>say(me_(),_`Auf der Rückseite... ein Plan! Die Zelle, die Platten im Boden und darunter die Stollen. Elias war schon unten.`),500)}if(typeof splay==='function')splay('schere',.08,.7)},250)};
  if(typeof splay==='function')splay('schere',.12,.6)}
(function(){const st=document.createElement('style');st.textContent=`#zZet{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqh;background:#0009;container-type:size}
.zZp{position:relative;width:min(60%,540px);aspect-ratio:560/400;box-sizing:border-box;background-size:100% 100%;color:#2a170a;padding:5.5cqh 5.5cqh 4cqh;transform:rotate(-2.5deg);font:400 3.2cqh/1.75 'Homemade Apple',cursive;filter:drop-shadow(0 5px 3px #000a);text-shadow:0 0 .5px #2a170aaa}
.zZp p:nth-child(2){color:#33200f}
.zZp p{margin:.35em 0;position:relative}.zZk{display:flex;gap:2cqh}.zZr svg{position:absolute;inset:6% 5%;width:90%;height:88%}.zZs{text-align:right;font-size:1.15em;rotate:-4deg;margin-top:.6em!important}#zZet .zZb{font:400 2.6cqh/1.2 var(--px);padding:1.4cqh 2.4cqh;min-height:0;background:#d8a840;color:#2a1408;border:2px solid #8a6a30;border-radius:4px;box-shadow:none;cursor:pointer}
.zSch{position:absolute;left:50%;bottom:-1%;width:62%;height:6%;transform:translateX(-78%) skewX(35deg);background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 70%);pointer-events:none;z-index:-1}
#stage.zshake{animation:shk .22s infinite}
#stage .quest{z-index:9}#stage .tag{z-index:8}
.zLat{position:absolute;left:66%;top:56%;width:22%;image-rendering:pixelated;pointer-events:none;transform-origin:50% 4%;animation:zLs 1.6s ease-in-out infinite alternate;filter:drop-shadow(0 0 3px #ffb84499)}@keyframes zLs{from{rotate:-9deg}to{rotate:7deg}}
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
function latPos(){const l=PL&&PL.querySelector('.zLat');if(!l||!l.isConnected)return null;const p=headPos(l,.62);return[p[0]*3.2,p[1]*1.8]}
// Zurück aus dem Stollen: die Figur kommt die Treppe herauf, der Kopf zuerst
function treppeHoch(f,cb){treppenTon(2400);f.dataset.noanim=1;f.style.transition='none';const T0=performance.now(),D=2400,y0=150,y1=176,w0=17;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u);f.style.bottom=((180-(y0+(y1-y0)*e))/1.8)+'%';f.style.width=(w0*(.75+.25*e))+'%';f.style.clipPath=`inset(${Math.max(0,100-u*115)}% 0 0 0)`;f.style.filter=`brightness(${.4+.6*e})`;
    if(u<1)requestAnimationFrame(st);else{f.style.clipPath='';f.style.filter='';f.style.width='';delete f.dataset.noanim;cb&&cb()}};requestAnimationFrame(st)}
// Die Platten sinken direkt in der Zelle zur Treppe ab (keine Kamerafahrt)
let ZOPEN=null;
function zelleTreppeAuf(){busy=true;const st=$('stage');ZOPEN={t0:performance.now()+500,parts:[]};
  if(typeof splay==='function'){splay('kerkertuer',.7,.45);setTimeout(()=>splay('steine',.9,.85),600);setTimeout(()=>splay('steine',.6,.7),2200)}
  st.classList.add('zshake');let k=0;const loop=()=>{if(scene!=='zelle'||!ZOPEN){st.classList.remove('zshake');return}SCN.zelle(++k);const u=(performance.now()-ZOPEN.t0)/3200;if(u<1.15)requestAnimationFrame(loop);else{
    st.classList.remove('zshake');ZOPEN=null;const s=S();s.gangOffen=true;save();quest();zelleBGk='';SCN.zelle(k);treppeHot();busy=false;
    say(_`Erzähler`,_`Mit einem dumpfen Grollen sinken die Steinplatten Reihe für Reihe in die Tiefe. Eine <b>Treppe</b> führt hinab ins Dunkle. Kalte, feuchte Luft steigt herauf.`)}};requestAnimationFrame(loop)}
// Schritte auf der Treppe (Ausschnitt, wird nach ms ausgeblendet)
function treppenTon(ms,vol){if(typeof splay!=='function'||!splay('treppe',vol||.5))return;const {s:src,g:gn}=splay.last,c=MUS.ctx;try{gn.gain.setTargetAtTime(0,c.currentTime+ms/1000,.12);src.stop(c.currentTime+ms/1000+.8)}catch(e){}}
// Hinabsteigen: die Figur geht nach hinten auf die Treppe und verschwindet von oben her, der Kopf zuerst
function treppeRunter(f,cb){treppenTon(2600);f.dataset.noanim=1;f.style.transition='none';if(typeof LPC!=='undefined'&&LPC.ok&&LPC.okR&&P()){const e=Object.assign({},DEF,P().eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];f.style.backgroundImage=`url(${stripR(e)})`;f.classList.add('walk')}const T0=performance.now(),D=2600,y0=176,y1=150,w0=parseFloat(getComputedStyle(f).width)/f.parentElement.getBoundingClientRect().width*100||17;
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
  hot(230,103,14,10,'Mauseloch',()=>say(me_(),_`Ein Loch in der Mauer. Viel zu klein für mich, aber genau richtig für eine Ratte.`));
  zRatte();
  hot(80,24,128,64,'Kritzeleien an der Wand',()=>{if(S().gangOffen){say(me_(),_`Die Inschriften an der Wand. Hier kann ich weiter üben, wenn ich will.`);fluchtUeben();return}startFlucht()});tag(140,22,_`Kritzeleien`);
  if(s.gangOffen)treppeHot();
  else hot(86,114,148,56,'Steinplatten am Boden',()=>startFlucht());
  {const P4=[wP(-ZR.W,1.16,.84),wP(-ZR.W,1.36,.84),wP(-ZR.W,1.36,.62),wP(-ZR.W,1.16,.62)],xs=P4.map(p=>p[0]),ys=P4.map(p=>p[1]);ZFEN=[Math.floor(Math.min(...xs))-2,Math.floor(Math.min(...ys))-2,Math.ceil(Math.max(...xs)-Math.min(...xs))+4,Math.ceil(Math.max(...ys)-Math.min(...ys))+4]}
  hot(ZFEN[0],ZFEN[1],ZFEN[2],ZFEN[3],'Fenster',()=>say(me_(),_`Ein kleines vergittertes Fenster. Draussen scheint der Mond, und das Meer rauscht.`));
  hot(14,144,24,26,'Eimer',()=>say(me_(),_`Igitt. Darüber denke ich lieber nicht nach.`));
  hot(36,86,52,64,'Pritsche',()=>say(me_(),_`Eine harte Pritsche mit einem Strohsack. Mein Bett für heute Nacht. Es piekst.`));
  hot(42,150,34,22,'Teller und Krug',()=>say(me_(),_`Eine Brotkruste, hart wie Stein, und ein Krug mit abgestandenem Wasser. Na, guten Appetit.`));
  hot(226,56,24,34,'Fesseln',()=>say(me_(),_`Rostige Fussfesseln. Zum Glück hat man mir die erspart.`));
  hot(198,34,46,16,'Strichkalender',()=>say(me_(),_`Jemand hat hier die Tage gezählt. Siebzehn Striche... und dann nicht mehr.`));
  hot(252,0,68,98,'Zurück zum Gitter',()=>{if(!busy)go('gefaengnis')});tag(292,6,_`Gitter →`);
  if(!s.zelleHi){s.zelleHi=true;save();setTimeout(()=>say(me_(),_`Endlich kann ich mir die Zelle in Ruhe ansehen. Die Knochenhand des Skeletts zeigt genau auf die <b>Kritzeleien</b> an der Wand. Und davor im Boden: ein Feld aus Steinplatten...`),1700)}
  else if(s.gangOffen&&!s.gangLicht)setTimeout(()=>say(me_(),_`Unten an der Treppe ist es stockdunkel.`),1700)};
// ---- Geheimgang: ohne Licht schwarz, mit der Laterne wird ein Labyrinth sichtbar ----
// ---- Geheimgang in Seitenansicht: ein langer, enger Stollen (zwei Bildschirme breit), die Kamera folgt der Figur ----
const GW=560,GSX=196,GG={ceil:x=>74+Math.round(4*Math.sin(x/23)+3*hsh(Math.floor(x/10),1)),flr:x=>x<GSX?999:152+Math.round(2*Math.sin(x/31)+2*hsh(Math.floor(x/12),2))};
const GARCH={x0:-99,x1:-98},GHOLE={x0:466,x1:496},GUP={x0:368,x1:394},GSTURZ=512;
// Treppe links: Stufen von oben (Zellenboden) nach unten in den Stollen
const GSTW=14,GSTN=14,GST=k=>[k*GSTW,30+k*9],gStufeY=x=>x>=GSTN*GSTW?152:GST(Math.max(0,Math.floor(x/GSTW)))[1];
function gangMalen(){const c=document.createElement('canvas');c.width=GW;c.height=180;const keep=G;G=c.getContext('2d');const im=G.createImageData(GW,180),D=im.data;
  const put=(x,y,rgb)=>{const i=(y*GW+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.floor(rgb[k]/6+zdth(x,y))*6));D[i+3]=255};
  const stone=(a,b)=>{const n=hsh(a,b);return n<.3?[92,84,90]:n<.6?[100,90,94]:n<.85?[84,78,86]:[106,98,96]};
  // unregelmässiges Mauerwerk: Lagen verschiedener Höhe, Steine verschiedener Länge
  const RY=[0];while(RY[RY.length-1]<190)RY.push(RY[RY.length-1]+6+Math.floor(hsh(RY.length,71)*5));const RW=new Int16Array(190);for(let r=0;r<RY.length-1;r++)for(let y=RY[r];y<Math.min(190,RY[r+1]);y++)RW[y]=r;
  const BI=[],BS=[],BW=[];for(let r=0;r<RY.length-1;r++){const bi=new Int16Array(GW),bs=[],bw=[];let x=-Math.floor(hsh(r,72)*14),k=0;while(x<GW){const w=11+Math.floor(hsh(k,r*13+5)*15);bs.push(x);bw.push(w);for(let i=Math.max(0,x);i<Math.min(GW,x+w);i++)bi[i]=k;x+=w;k++}BI.push(bi);BS.push(bs);BW.push(bw)}
  const CRK=[[214,80,30,.15],[262,96,22,-.2],[338,78,40,.1],[402,90,26,-.12],[452,84,34,.18],[498,100,24,-.1]],WET=[[244,4],[336,5],[450,4],[300,3]];
  for(let y=0;y<180;y++)for(let x=0;x<GW;x++){const cy=GG.ceil(x),fy=GG.flr(x);let rgb;
    const sy=x<GSX?gStufeY(x):999,inSchacht=x<GSX+6&&y<Math.min(176,x<GSX?sy:152)&&y>=Math.max(0,(x<GSX?sy:152)-70-Math.max(0,(x-GSX+6))),inUp=x>=GUP.x0+((cy-y)*.45)&&x<GUP.x1+((cy-y)*.45)&&y<cy&&y>14,inHole=x>=GHOLE.x0&&x<GHOLE.x1&&y>=GG.flr(x)&&y<178;
    const endX=GSTURZ+Math.round(5*Math.sin(y/9)+4*hsh(Math.floor(y/6),17)),hohl=(x>=GSX&&x<endX&&y>=cy&&y<Math.min(fy,176))||inSchacht||inUp;
    if(hohl){const arch=x>=GARCH.x0&&x<GARCH.x1&&y>cy+8+Math.round(10*(1-Math.sqrt(Math.max(0,1-((x-(GARCH.x0+15))/15)**2))));
      if(arch){const e=Math.min(1,(x-GARCH.x0)/6,(GARCH.x1-1-x)/6,(y-cy-10)/8);rgb=[14,10,12].map(v=>v*(1-.6*e))}
      else{const r=RW[y],fv=(y-RY[r])/(RY[r+1]-RY[r]),bi=BI[r][x],bw=BW[r][bi],fu=(x-BS[r][bi])/bw,st=stone(bi,r),hv=RY[r+1]-RY[r];
        let f=.78*(1+(hsh(x,y)-.5)*.16)*(1+(hsh(bi,r*3)-.5)*.22)*(fv*hv<1||fu*bw<1?.42:fv*hv<2?1.14:fv*hv>hv-2?.8:fu*bw<2?1.06:fu*bw>bw-2?.86:1);
        // ausgebrochene Ecken, Risse, Feuchtigkeit und Moos
        if(hsh(bi,r)>.9&&fu<.3&&fv<.4)f*=.55;
        {const cr=CRK.find(c=>Math.abs(x-c[0]-Math.round(Math.sin((y-c[1])/3)*1.5+(y-c[1])*c[3]))<1&&y>=c[1]&&y<c[1]+c[2]);if(cr)f*=.45}
        {const wt=WET.find(w=>Math.abs(x-w[0])<w[1]*(1-(y-cy)/90)&&y>cy);if(wt)f*=.78}
        let mo=0;if(y>fy-12)mo=hsh(x>>2,y>>1)*(1-(fy-y)/12)*(hsh(x>>4,9)>.45?1:0);if(y<cy+9)mo=Math.max(mo,hsh(x>>2,y>>1)*(1-(y-cy)/9)*(hsh(x>>4,10)>.6?1:0));
        if(y>fy-10&&hsh(Math.floor(x/4),Math.floor(y/3))>.5)f*=.86;if(inUp)f*=.7;if(inSchacht&&x<80)f*=.85;rgb=[st[0]*f,st[1]*f*(y>fy-8?1.05:1),st[2]*f];if(mo>.45)rgb=[rgb[0]*.7,rgb[1]*.95+10,rgb[2]*.6]}}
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
  // Stollen: Schienen mit Schwellen, Lore, Spitzhacke, Kisten, Geröll
  for(let x=GSX+8;x<GHOLE.x0-4;x++){const fy=GG.flr(x);if(x%7===0)R(x,fy-1,3,2,'#4a2e1a');R(x,fy-3,1,1,'#6a6a72');R(x,fy-2,1,1,'#3a3a40')}
  for(const gx of [330,446]){const fy=GG.flr(gx);for(let k=0;k<14;k++){const w=2+Math.floor(hsh(k,gx)*3);R(gx+Math.floor(hsh(gx,k)*18),fy-1-Math.floor(hsh(k*3,gx)*5),w,2,hsh(k,k+gx)>.5?'#6a5e5c':'#4e4448')}}
  for(let x=0;x<GW;x++){const cy=GG.ceil(x),fy=GG.flr(x);if(x>GSX+4&&!(x>=GUP.x0&&x<GUP.x1+8)){R(x,cy,1,1,'#1a1416');R(x,cy+1,1,1,'#2a2226')}if(fy<180)R(x,fy-1,1,1,'#5e5254')}
  // Ende des Stollens: Kante zum nackten Fels abdunkeln
  for(let y=60;y<170;y++){const ex=GSTURZ+Math.round(5*Math.sin(y/9)+4*hsh(Math.floor(y/6),17));R(ex-3,y,3,1,'rgba(10,8,8,.45)');R(ex,y,1,1,'#6a5e5c')}
  // Leiter im Loch
  {const fl=GG.flr(GHOLE.x0+15);for(let y=fl;y<178;y+=4)R(GHOLE.x0+8,y,14,1,'#5a3a22');R(GHOLE.x0+7,fl-8,2,62,'#6a4a2a');R(GHOLE.x0+21,fl-8,2,62,'#6a4a2a');R(GHOLE.x0+7,fl-8,2,1,'#8a6a3a');R(GHOLE.x0+21,fl-8,2,1,'#8a6a3a')}
  // Wurzeln, Tropfsteine
  for(const [x,l] of [[210,9],[244,14],[290,7],[336,12],[404,8],[450,13],[488,10]]){const cy=GG.ceil(x);for(let k=0;k<l;k++)R(x+Math.round(Math.sin(k/2)*1.2),cy+k,1,1,k%3?'#4a3a28':'#5e4a32');R(x+1,cy+3,2,1,'#4a3a28')}
  for(const x of [222,300,384,458]){const cy=GG.ceil(x);R(x,cy,3,2,'#6a5e5c');R(x+1,cy+2,1,3,'#7a6e6a')}
  // Gruseliges: angekettetes Skelett, Schädel, Kratzspuren, Warnung am Bogen, Käfig, zerbrochenes Fass, Kette
  knochenBen(268,114,false);
  const schaedel=(x,y)=>{R(x+1,y,5,1,'#c8bea8');R(x,y+1,7,3,'#b8ae98');R(x+1,y+2,2,1,'#1a1414');R(x+4,y+2,2,1,'#1a1414');R(x+1,y+4,5,1,'#a89e88');R(x+2,y+5,1,1,'#1a1414');R(x+4,y+5,1,1,'#1a1414')};
  for(const x of [240,322,440,506])schaedel(x,GG.flr(x)-6);R(312,GG.flr(312)-2,9,2,'#a89e88');R(436,GG.flr(436)-3,2,3,'#a89e88');R(454,GG.flr(454)-2,8,2,'#a89e88');
    for(let k=0;k<4;k++)for(let i=0;i<6;i++)R(346+k*3+i,96+i*2+k,1,1,'#2a1e1e');for(let k=0;k<4;k++)for(let i=0;i<7;i++)R(206+k*3+i,104+i*2+k,1,1,'#2a1e1e');
  {const cx=296,top=GG.ceil(cx);R(cx,top,1,8,'#5a5a66');R(cx-5,top+8,11,1,'#4a4a56');for(let k=-5;k<=5;k+=2)R(cx+k,top+8,1,12,'#4a4a56');R(cx-5,top+20,11,1,'#4a4a56');R(cx-2,top+15,4,4,'#c8bea8');R(cx-1,top+16,1,1,'#1a1414');R(cx+1,top+16,1,1,'#1a1414')}
  for(let k=0;k<9;k++)R(358+(k%2),GG.ceil(358)+6+k,1,1,k%2?'#5a5a66':'#8a8a96');R(357,GG.ceil(358)+3,4,3,'#4a4a56');
  for(let k=0;k<8;k++)R(202+k,GG.ceil(202)+k,1,1,'#8a8a90');
  G=keep;return c}
// Gegenstände im Stollen, hinter denen die Figur vorbeigeht (eigene Ebene vor ihr)
let gangOB=null;
function gangObjMalen(){const c=document.createElement('canvas');c.width=GW;c.height=180;const keep=G;G=c.getContext('2d');
  // Spitzhacke schräg in der Lore (wird vor der Lore gemalt, damit die Wand den Stiel verdeckt) und aufgerolltes Seil daneben
  {const s=S(),lx=408,fy=GG.flr(lx);
   if(!s.spitzhacke){const ax=lx+7,ay=fy-9,hx=lx+22,hy=fy-31,n=Math.ceil(Math.hypot(hx-ax,hy-ay)),dx=(hx-ax)/n,dy=(hy-ay)/n;
     // Stiel: Umriss, Schatten, Holz, Glanzkante, Maserung; oben ragt er ein Stück über den Kopf hinaus
     for(let k=-2;k<=n+3;k++){const x=Math.round(ax+dx*k),y=Math.round(ay+dy*k);R(x-2,y,5,1,'#24160c')}
     for(let k=-2;k<=n+3;k++){const x=Math.round(ax+dx*k),y=Math.round(ay+dy*k),gr=hsh(k>>1,3)>.72;R(x-1,y,1,1,'#c89058');R(x,y,1,1,gr?'#6a4424':'#966236');R(x+1,y,1,1,'#5e3a1e')}
     R(Math.round(hx+dx*3)-1,Math.round(hy+dy*3)-1,3,1,'#24160c');R(Math.round(ax-dx*2)-1,Math.round(ay-dy*2),3,2,'#5e3a1e');
     // Kopf: gebogene Doppelspitze (links Pickel, rechts Flachmeissel), oben blank, unten dunkel
     const T=k=>{const t=k/10;return[hx+k,hy+Math.round(3.2*t*t)-1]},th=k=>Math.abs(k)>9?1:Math.abs(k)>6?2:3;
     for(let k=-11;k<=10;k++){const [x,y]=T(k),h=th(k);R(x,y-1,1,h+2,'#18181e')}
     for(let k=-10;k<=9;k++){const [x,y]=T(k),h=th(k);for(let r=0;r<h;r++)R(x,y+r,1,1,r===0?(Math.abs(k)<7?'#f2f6fc':'#c8ced8'):r===h-1&&h>1?'#5a5e68':'#9aa2ae')}
     R(hx+9,T(9)[1],2,2,'#7a808a');R(hx+10,T(10)[1],1,1,'#dfe5ee');R(hx-10,T(-10)[1]+1,1,1,'#c8ced8');
     // Öhr mit Keil, wo der Stiel durch den Kopf geht
     R(hx-2,hy-3,5,7,'#18181e');R(hx-1,hy-2,3,5,'#4a4e58');R(hx-1,hy-2,1,5,'#7a808a');R(hx,hy-3,1,1,'#966236')}
   if(!s.seil&&!s.seilWeg){const sx=382,sy=GG.flr(sx)-1;
     // Schatten, dann drei Windungen von unten nach oben; jede Windung erst hinten, dann vorne, mit gedrehter Litze
     for(let x=-11;x<=11;x++){const h=Math.round(2*Math.sqrt(1-(x/11.5)**2));R(sx+x,sy-h+1,1,h+1,'rgba(10,6,4,.45)')}
     const lit=['#e2c27e','#c09a58','#8e6a34','#5e4220'];
     const ring=(cy,rx,ry,front)=>{for(let a=0;a<6.283;a+=.035){const sn=Math.sin(a);if(front!==(sn>0))continue;const x=Math.round(sx+rx*Math.cos(a)),y=Math.round(cy+ry*sn),tw=Math.floor(a*rx/1.6)%3,sh=sn>0?0:2;
       R(x,y-1,1,3,'#3a2810');R(x,y,1,1,lit[Math.min(3,tw+sh*.5|0)]);if(sn>0)R(x,y-1,1,1,tw===0?'#f0d898':lit[1])}};
     const L=[[sy-3,10,3.4],[sy-6,9,3.1],[sy-9,7.5,2.7]];for(const [cy,rx,ry] of L){ring(cy,rx,ry,false)}for(let k=0;k<3;k++){const [cy,rx,ry]=L[k];ring(cy,rx,ry,true)}
     R(sx-3,sy-10,7,2,'#24180a');R(sx-2,sy-10,5,1,'#3a2810');
     // loses Ende über den Rand, ausgefranst
     for(let k=0;k<14;k++){const x=sx+9+k,y=Math.round(sy-4+k*.28+Math.sin(k/2.2)*1.2),tw=k%3;R(x,y-1,1,3,'#3a2810');R(x,y,1,1,tw===0?'#e2c27e':tw===1?'#c09a58':'#8e6a34')}
     const ex=sx+23,ey=Math.round(sy-4+14*.28+Math.sin(14/2.2)*1.2);R(ex,ey-1,2,1,'#c09a58');R(ex+1,ey+1,2,1,'#a8844a');R(ex+2,ey,1,1,'#e2c27e')}}
  {const lx=408,fy=GG.flr(lx);R(lx,fy-16,26,11,'#4a4a52');R(lx,fy-16,26,1,'#7a7a84');R(lx+1,fy-15,24,2,'#2a2a30');for(let k=0;k<5;k++)R(lx+3+k*5,fy-13,1,7,'#3a3a42');R(lx+2,fy-17,22,2,'#6a5e5c');R(lx+5,fy-18,6,2,'#7a6e6a');
   for(const wx of [lx+5,lx+19]){R(wx-2,fy-5,5,5,'#2a2a30');R(wx-1,fy-4,3,3,'#5a5a62');R(wx,fy-3,1,1,'#1a1a1e')}}
  for(const [cx,w,h] of [[500,12,10],[352,10,8]]){const fy=GG.flr(cx);R(cx,fy-h,w,h,'#6a4428');R(cx,fy-h,w,1,'#8a5a34');R(cx,fy-h+Math.floor(h/2),w,1,'#4a2e1a');R(cx+2,fy-h,1,h,'#4a2e1a');R(cx+w-3,fy-h,1,h,'#4a2e1a')}
  R(438,140,12,12,'#4a2e1a');R(438,140,12,1,'#6a4428');R(440,138,3,3,'#4a2e1a');R(447,142,4,2,'#2a1a0e');for(let k=0;k<4;k++)R(435+k*5,151,3,1,'#5a3a22');
  G=keep;return c}
let gangBG=null;
const GL={r:0,t0:0,on:false,mask:null,mr:-1,px:40,py:152,cam:0,camY:0,hs:[]};
function gangMaske(r,lx,ly,lichtTreppe){const c=GL.mask||(GL.mask=document.createElement('canvas'));c.width=320;c.height=180;const q=c.getContext('2d'),im=q.createImageData(320,180),D=im.data;
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){const d=Math.hypot(x-lx,(y-ly)*1.1);let a=r<=0?1:Math.min(1,Math.max(0,(d-r*.45)/(r*.7)));
    const back=Math.max(0,1-Math.hypot(x-lichtTreppe,y-10)/60)*.6;a=Math.max(0,a-back);// schwaches Licht von der Zelle oben
    a=a+zdth(x,y)*.22-.11;const i=(y*320+x)*4;D[i]=D[i+1]=D[i+2]=0;D[i+3]=a>.66?255:a>.4?205:a>.18?125:0}
  q.putImageData(im,0,0);return c}
const gScreenX=wx=>wx-GL.cam;
// Vordergrund mit Parallaxe: dunkle Felsnasen, Stempel und Tropfsteine ziehen schneller vorbei als der Hintergrund
const GARK={x0:GSX+6,x1:GHOLE.x0-10,P:64,R:21,RING:7};const GPR=new Int16Array(400),GPRS=new Uint8Array(400);{let y=0,r=0;while(y<400){const h=7+Math.floor(hsh(r,88)*4);GPRS[y]=1;for(let k=0;k<h&&y<400;k++,y++)GPR[y]=r;r++}}let GFGI=null;
// Arkade im Vordergrund: gleichmässige Steinbögen auf vollen Pfeilern, darüber und darunter schwarz
function gVorne(t){const c=$('gFG');if(!c)return;const q=c.getContext('2d'),im=GFGI||(GFGI=q.createImageData(320,180)),D=im.data;D.fill(0);
  const lp=latPos(),lx=lp?lp[0]:-999,ly=lp?lp[1]:-999,cy=Math.round(GL.camY||0),cam=GL.cam,on=GL.on,K=1.14;
  const lit=(x,y)=>on?Math.max(0,1-Math.hypot(x-lx,(y-ly)*1.1)/105):0;
  let FA=255;const px=(x,y,rgb,f)=>{if(y<0||y>=180)return;const i=(y*320+x)*4,d=zdth(x,y)*.06;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,rgb[k]*(f+d)));D[i+3]=FA};
  const blk=(x,y0,y1)=>{for(let y=Math.max(0,y0);y<Math.min(180,y1);y++){const i=(y*320+x)*4;D[i]=D[i+1]=D[i+2]=0;D[i+3]=FA}};
  const {x0,x1,P,R:R0,RING}=GARK,SPR=106-cy,FLOOR=160-cy,TOPB=SPR-R0-RING;
  for(let x=0;x<320;x++){const u=(x-160)/K+160+cam;if(u<x0-26||u>x1+10)continue;{const e=Math.min(1,(u-x0+26)/34,(x1+10-u)/18);FA=Math.round(255*e*e*(3-2*e));if(FA<=0)continue}
    const m=((u-x0)%P+P)%P,dx=(m-P/2)*K,ad=Math.abs(dx),RK=R0*K,PW=(P/2)*K;
    blk(x,0,TOPB);blk(x,FLOOR,180);FA=255;if(u<x0||u>x1)continue;// ausserhalb der Arkade nur weich auslaufendes Schwarz
    if(ad>RK){// Pfeiler aus Quadern bis zum Boden
      const e=PW-ad,pi=Math.floor((u-x0+P/2)/P);for(let y=TOPB;y<FLOOR;y++){const wy=y+cy,row=GPR[wy]|0,off=Math.floor(hsh(row,pi*7)*9),bx=Math.floor((u+off)/(9+Math.floor(hsh(row,pi)*5))),mort=GPRS[wy]||(Math.floor(u+off)%(9+Math.floor(hsh(row,pi)*5))===0),st=hsh(bx,row+pi*31);
        let f=(.16+.75*lit(x,y))*(mort?.5:1)*(ad<RK+1.5?1.25:1)*(.88+st*.24)*(1+(hsh(Math.floor(u),y)-.5)*.16);if(dx<0&&ad<RK+1.5)f*=.75;
        if(ad<RK+3&&hsh(pi*5+(dx<0?1:0),wy>>2)>.86)f*=.5;// abgeschlagene Kante
        if(hsh(pi,3)>.5&&Math.abs(u-(x0+pi*P+P/2+(hsh(pi,4)-.5)*10)-Math.round(Math.sin(wy/4)*1.4+(wy-110)*.12))<.7&&wy>100&&wy<140)f*=.4;// Riss
        let rgb=[104,94,90];if(wy>FLOOR+cy-9&&hsh(Math.floor(u)>>1,wy>>1)*(1-(FLOOR+cy-wy)/9)>.35)rgb=[74,92,60];// Moos am Fuss
        if(y<SPR-R0){const yi=SPR-Math.sqrt(Math.max(0,(RK+RING)**2-(PW-e)**2));if(y<yi)f*=.75}px(x,y,rgb,f)}}
    else{// Öffnung: Bogenring aus Keilsteinen, darüber schwarz
      const yi=Math.round(SPR-Math.sqrt(RK*RK-dx*dx)*(R0/RK));
      for(let y=TOPB;y<yi;y++){const rr=Math.hypot(dx/K,SPR-y);if(rr>R0+RING)continue;const ang=Math.atan2(SPR-y,dx/K),seg=Math.floor(ang/(Math.PI/9)),fr=ang/(Math.PI/9)-seg;
        const ai=Math.floor((u-x0)/P),gone=hsh(seg,ai*11)>.88&&rr>R0+1.5,worn=hsh(seg,ai*13)>.7;if(gone&&rr>R0+RING-3)continue;// ausgebrochener Keilstein
        const f=(.2+.8*lit(x,y))*(fr<.1?.5:1)*(gone?.45:1)*(rr>R0+RING-1?.6:rr<R0+1?(worn?1.05:1.3):1)*(.9+hsh(seg,ai)*.2)*(1+(hsh(Math.floor(u),y)-.5)*.16);px(x,y,[112,102,96],f)}}}
  q.putImageData(im,0,0);
  // Gegenstände hinter der Arkade, aber vor der Figur, im selben Laternenlicht
  if(!gangOB)gangOB=gangObjMalen();const O=GL.oc||(GL.oc=document.createElement('canvas'));O.width=320;O.height=180;const o=O.getContext('2d');o.drawImage(gangOB,cam,cy,320,180-cy,0,0,320,180-cy);
  if(GL.mc){o.globalCompositeOperation='source-atop';o.drawImage(GL.mc,0,0);o.globalCompositeOperation='source-over'}
  q.globalCompositeOperation='destination-over';q.drawImage(O,0,0);q.globalCompositeOperation='source-over'}
function gKamera(){GL.cam=Math.max(0,Math.min(GW-320,Math.round(GL.px-130)));if(PL)PL.style.left=(gScreenX(GL.px)/3.2)+'%';for(const h of GL.hs)h.el.style.left=(gScreenX(h.x)/3.2)+'%';const l=$('gLat');if(l){l.style.left=((gScreenX(GL.px)+(GL.dir<0?-11:11))/3.2)+'%';l.style.top=((GL.py-26)/1.8)+'%'}}
SCN.geheimgang=function(t){const first=t===undefined;t=t||0;if(!gangBG)gangBG=gangMalen();const cam=GL.cam,cy=Math.round(GL.camY||0);g.drawImage(gangBG,cam,cy,320,180-cy,0,0,320,180-cy);
  if(cy>0){// Schacht unter dem Loch: Fels, enger Schacht mit Leiter, nach unten immer dunkler
    for(let y=180-cy;y<180;y++){const wy=y+cy;for(let x=0;x<320;x++){const wx=x+cam,inS=wx>=GHOLE.x0&&wx<GHOLE.x1;const dk=Math.max(.15,1-(wy-178)/140);
      if(inS)R(x,y,1,1,`rgb(${Math.round(12*dk)},${Math.round(10*dk)},${Math.round(10*dk)})`);else{const n=hsh(Math.floor(wx/7)+Math.floor(wy/5)*13,Math.floor(wy/5)),f=(.85+.18*Math.sin(wy/5.3))*(n<.4?.85:1)*dk;R(x,y,1,1,`rgb(${Math.round(52*f)},${Math.round(46*f)},${Math.round(48*f)})`)}}}
    const lx=GHOLE.x0+7-cam;for(let y=180-cy;y<180;y++){R(lx,y,2,1,'#6a4a2a');R(lx+14,y,2,1,'#6a4a2a');if((y+cy)%4===0)R(lx+1,y,14,1,'#5a3a22')}}
  const W=x=>x-cam;
  {const per=48,k=t%per,px=W(286);if(k<12){const y=Math.round(GG.ceil(286)+14+k*k*.6);if(y<GG.flr(286))R(px,y,1,2,'#9ab0c8')}else if(k<18){const r=(k-12)*1.3;g.strokeStyle=`rgba(170,195,220,${.45-(k-12)*.07})`;g.beginPath();g.ellipse(px,GG.flr(286)+1,r*2,r*.45,0,0,7);g.stroke()}}
  {const ph=(t%140)/140,dl=ph<.5?ph*2:2-ph*2,sx=W(238),sy=GG.ceil(238)+2+Math.round(30*dl*dl);R(sx,GG.ceil(238)+1,1,sy-GG.ceil(238)-1,'rgba(200,200,210,.35)');R(sx-1,sy,3,2,'#1a1414');R(sx-2,sy,1,1,'#1a1414');R(sx+2,sy,1,1,'#1a1414');R(sx-2,sy+2,1,1,'#1a1414');R(sx+2,sy+2,1,1,'#1a1414')}
  {const per=220,k=t%per;if(k<50){const bx=W(GSTURZ-6-k*13),by=GG.ceil(330)+10+Math.round(Math.sin(k/2)*5),w=k%4<2;R(bx,by,3,2,'#141012');R(bx-4,by+(w?-2:1),4,1,'#141012');R(bx+3,by+(w?-2:1),4,1,'#141012')}}
  const lp=latPos()||[gScreenX(GL.px)+(GL.dir<0?-11:11),GL.py-26-(GL.camY||0)],lx=lp[0],ly=lp[1];let r=0;if(GL.on){const k=Math.min(1,(performance.now()-GL.t0)/2600);r=(k<1?92*(1-Math.pow(1-k,3)):92)+Math.sin(t/2.3)*2.5+Math.sin(t*1.3)*1.5}
  if(GL.on){const gr=g.createRadialGradient(lx,ly,4,lx,ly,r*.9);gr.addColorStop(0,'rgba(255,190,100,.22)');gr.addColorStop(1,'rgba(255,190,100,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,320,180);g.restore()}
  const rr=Math.round(r),key=rr+'|'+Math.round(lx)+'|'+Math.round(ly)+'|'+cam+'|'+cy;if(key!==GL.mk||t%3===0){GL.mc=gangMaske(rr,Math.round(lx),Math.round(ly),W(10));GL.mk=key}g.drawImage(GL.mc,0,0);
  // glühende Augen in der Dunkelheit: blinzeln und verschwinden, wenn das Licht näher kommt
  for(const [ex,ey,ph] of [[GHOLE.x0+15,170,113],[GSTURZ-10,106,30]]){const sx=W(ex),k=(t+ph)%170,far=!GL.on||Math.hypot(sx-lx,ey-ly)>r*.75;if(sx>-5&&sx<325&&far&&k>20&&k<90&&!(k>48&&k<52)){R(sx-3,ey,2,1,'#ff3a2a');R(sx+2,ey,2,1,'#ff3a2a');R(sx-3,ey,1,1,'#ffb0a0');R(sx+2,ey,1,1,'#ffb0a0')}}
  // nasse Stellen glitzern im Laternenlicht
  if(GL.on)for(let i=0;i<34;i++){const wx=GSX+10+hsh(i,201)*(GSTURZ-GSX-20),wy=GG.ceil(wx)+8+hsh(201,i)*60,sx=Math.round(W(wx)),sy=Math.round(wy-cy);if(sx<0||sx>319)continue;const d=Math.hypot(sx-lx,sy-ly);if(d<r*.8&&(t+i*7)%23<5)R(sx,sy,1,1,(t+i)%2?'#e8f0ff':'#a8c0e0')}
  gVorne(t);
  // Glitzern am Kopf der Spitzhacke, sobald Licht da ist
  if(GL.on&&!S().spitzhacke){const c=$('gFG'),q=c&&c.getContext('2d');if(q){const fy=GG.flr(408),k=t%16,sx=W([424,433][(t>>4)%2]),sy=fy-32-cy;if(sx>-6&&sx<326&&k<9){const a=k<5?k:9-k;q.fillStyle='#fffbe8';q.fillRect(sx,sy-a,1,2*a+1);q.fillRect(sx-a,sy,2*a+1,1);q.fillStyle='#ffffff';q.fillRect(sx,sy,1,1);if(a>2){q.fillStyle='rgba(255,250,220,.6)';q.fillRect(sx-1,sy-1,3,3)}}}}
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
  gStollenFunde();
  gHot(GSTURZ-6,74,GW-GSTURZ+6,80,'Ende des Stollens',()=>gGehe(GSTURZ-14,()=>say(me_(),_`Hier endet der Stollen. Nur nackter Fels. Bleibt nur die Leiter.`))).style.zIndex=4}
// Spitzhacke in der Lore und Seil am Boden aufheben
function gStollenFunde(){const s=S(),fy=GG.flr(408);
  const nimm=(key,k,icon,txt,hs)=>gGehe(key==='spitzhacke'?400:376,()=>{s[key]=true;save();try{hud()}catch(e){}gangOB=null;const i=GL.hs.findIndex(h=>h.el===hs);if(i>=0)GL.hs.splice(i,1);hs.remove();if(typeof toast==='function'&&ICON[icon])toast(ICON[icon],_`Gefunden`,k);say(me_(),txt)});
  if(!s.spitzhacke){const h=gHot(408,fy-40,36,26,'Spitzhacke',()=>{if(!busy)nimm('spitzhacke',_`Spitzhacke`,'spitzhacke',_`Eine Spitzhacke! Der Stiel ist alt, aber der Kopf ist noch scharf. Die nehme ich mit.`,h)});h.style.zIndex=5}
  if(!s.seil&&!s.seilWeg){const h=gHot(369,fy-16,38,18,'Seil',()=>{if(!busy)nimm('seil',_`Seil`,'seil',_`Ein aufgerolltes Seil, dick und noch fest. Das kann ich bestimmt brauchen.`,h)});h.style.zIndex=5}}
function gangLaterne(){zLatHand();return;const l=document.createElement('img');l.id='gLat';l.src=ICON.laterne;l.alt='';l.style.cssText=`position:absolute;width:3.6%;image-rendering:pixelated;z-index:5;pointer-events:none;top:${(GL.py-26)/1.8}%;transform:translate(-50%,-50%)`;layer.appendChild(l);gKamera();
  l.animate([{transform:'translate(-50%,-50%) rotate(-6deg)'},{transform:'translate(-50%,-50%) rotate(6deg)'}],{duration:1400,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})}
ENTER.geheimgang=function(){const s=S();GL.on=!!s.gangLicht;GL.t0=performance.now()-9999;GL.mk='';GL.hs=[];GL.dir=1;layer.classList.add('night');
  const vonOben=!GL.unten;GL.unten=false;GL.px=vonOben?2:GSX+4;GL.py=vonOben?GST(0)[1]:152;gKamera();
  PL=sprite(P()?P().eq:{},GL.px,GL.py,'big');layer.appendChild(PL);{const c=document.createElement('canvas');c.id='gFG';c.width=320;c.height=180;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:6';layer.appendChild(c)}{const sh=document.createElement('i');sh.className='zSch';PL.appendChild(sh)}gKamera();
  // Boden anklicken = dorthin gehen
  {const b=document.createElement('button');b.className='hs gGo';b.dataset.k='Gehen';b.style.cssText='left:0;top:40%;width:100%;height:56%;z-index:1';b.setAttribute('aria-label',_`Gehen`);
   b.onclick=e=>{if(busy)return;if(!S().gangLicht){say(me_(),pick([_`Ohne Licht stolpere ich hier nur herum.`,_`Stockdunkel. Ich brauche Licht, bevor ich weitergehe.`]));return}const st=$('stage').getBoundingClientRect(),wx=(e.clientX-st.left)/st.width*320+GL.cam;gGehe(Math.max(GSX+4,Math.min(GSTURZ-6,wx)))};layer.appendChild(b)}
  gHot(0,0,GSX,150,'Treppe nach oben',()=>{if(busy)return;busy=true;const d=Math.abs(GL.px-2)*30;treppenTon(d);gGehe(2,()=>{busy=false;GL.hoch=true;go('zelle')})}).style.zIndex=4;
  if(typeof splay==='function')setTimeout(()=>splay('tropfen',.35),1200);
  const weiter=()=>{if(scene!=='geheimgang')return;if(GL.on)gangHots();
    if(!S().gangLicht)say(me_(),_`Stockdunkel. Ich sehe nicht einmal meine eigene Hand. Kalte Luft weht mir ins Gesicht.`);else if(S().gangDrin)say(me_(),_`Die Leiter führt hinab in den Stollen.`);else if(!S().gangHi){S().gangHi=true;save();quest();say(me_(),_`Ein enger Gang, tief im Fels. Er führt weiter nach rechts ins Dunkle. Von irgendwo weht ein eisiger Luftzug...`)}};
  if(GL.on)gangLaterne();if(vonOben){busy=true;setTimeout(()=>{treppenTon(5800);gGehe(GSX+10,()=>{busy=false;weiter()})},300)}else setTimeout(weiter,300)};
function gangLicht(){const s=S();if(GL.on)return;busy=true;s.gangLicht=true;save();quest();GL.on=true;GL.t0=performance.now();gangLaterne();
  setTimeout(()=>{busy=false;gangHots();say(me_(),_`Ein enger Gang, tief im Fels. Er führt weiter nach rechts ins Dunkle. Von irgendwo weht ein eisiger Luftzug...`)},2700)}
// Rückenansicht: aus dem Frontbild wird das Gesicht mit Haar übermalt (es gibt keine Rückenbilder der Figuren)
const RUECK=new Map();
function rueckBild(cb){const p=P();if(!p||!LPC.ok){cb(null);return}const e=Object.assign({},DEF,p.eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];const key=JSON.stringify(e);if(RUECK.has(key)){cb(RUECK.get(key));return}
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=48;c.height=60;const q=c.getContext('2d');q.drawImage(im,0,0,48,60,0,0,48,60);const d=q.getImageData(0,0,48,60),D=d.data,px=(x,y)=>(y*48+x)*4;
    let top=60;for(let y=0;y<60&&top===60;y++)for(let x=0;x<48;x++)if(D[px(x,y)+3]>0){top=y;break}
    const cnt=new Map();for(let y=top;y<top+5;y++)for(let x=12;x<36;x++){const i=px(x,y);if(D[i+3]<200)continue;const l=D[i]+D[i+1]+D[i+2];if(l<90)continue;const k=D[i]+','+D[i+1]+','+D[i+2];cnt.set(k,(cnt.get(k)||0)+1)}
    let hair=[60,40,30],best=0;for(const [k,v] of cnt)if(v>best){best=v;hair=k.split(',').map(Number)}
    const op=(x,y)=>x>=0&&x<48&&y>=0&&y<60&&D[px(x,y)+3]>=200,O=D.slice();let H=Math.min(60,top+19);
    // Gesicht über die Hautfarben finden: die erste zusammenhängende Reihe von Zeilen mit Haut in der Mitte, bis zum Kinn
    {const pal=(LPC.pal.body||{})[e.haut]||[],SK=new Set(pal.map(h=>h.toLowerCase())),hx2=(i)=>'#'+[D[i],D[i+1],D[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');let mx=0,last=-1,low=0;
     for(let y=top;y<Math.min(58,top+44);y++){let n=0;for(let x=14;x<34;x++){const i=px(x,y);if(D[i+3]>=200&&SK.has(hx2(i)))n++}if(n>mx)mx=n;if(n>=3&&n>=mx*.62){last=y;low=0}else if(last>0&&++low>=3)break}if(last>0)H=last+1}
    for(let y=top;y<H;y++)for(let x=8;x<40;x++){const i=px(x,y);if(D[i+3]<200)continue;const rand=!op(x-1,y)||!op(x+1,y)||!op(x,y-1);
      if(rand&&O[i]+O[i+1]+O[i+2]<120)continue;const f=(.8+.3*(1-(y-top)/Math.max(1,H-top)))*((x%3===0&&y>top+2)?.86:1)+(hsh(x,y)-.5)*.1,dn=y>H-4?.85:1;D[i]=hair[0]*f*dn;D[i+1]=hair[1]*f*dn;D[i+2]=hair[2]*f*dn}
    q.putImageData(d,0,0);const u=c.toDataURL();RUECK.set(key,u);cb(u)};
  const e2=Object.assign({},DEF,p.eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e2[cat]))e2[cat]=DEF[cat];im.src=strip(e2)}
function labyrinthRein(){if(busy||!PL)return;if(K7_ON&&typeof igAufgabe==='function'&&!S().zettelRueck){S().ohnePlan=true;save();say(me_(),_`Unten zweigen die Stollen in alle Richtungen ab. Ohne Plan verirre ich mich hier unten.`);return}busy=true;const lx=GHOLE.x0+15;
  gGehe(lx,()=>rueckBild(rb=>{say(me_(),_`Also los. Die Leiter knarrt... hoffentlich hält sie.`);PL.style.transform='translateX(-50%)';PL.dataset.noanim=1;PL.classList.remove('walk');if(rb){PL.style.backgroundImage=`url(${rb})`;PL.style.backgroundSize='100% 100%';PL.style.backgroundPosition='0 0'}const l=$('gLat'),y0=GL.py,T0=performance.now(),D=4200;
    if(typeof splay==='function')splay('leiter',.38);
    // Sprosse für Sprosse hinab, die Kamera schwenkt mit nach unten in den Schacht
    const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),step=Math.floor(u*14),yy=y0+step*7+Math.min(7,(u*14-step)*12);GL.py=yy;GL.camY=Math.min(110,Math.max(0,(yy-y0)*.85));
      PL.style.bottom=((180-(yy-GL.camY))/1.8)+'%';PL.style.left=((gScreenX(GL.px)+(step%2?-1:1))/3.2)+'%';PL.style.transform=`translateX(-50%)${step%2?' scaleX(-1)':''}`;PL.style.filter=`brightness(${1-.35*u})`;if(l){l.style.top=((yy-GL.camY-26)/1.8)+'%'}
      
      if(u<1)requestAnimationFrame(st);else{const d=$('dark');d.style.transition='background 1.4s';d.style.background='#000';setTimeout(()=>{d.style.transition='';busy=false;GL.camY=0;const s=S();s.gangDrin=true;save();quest();if(K7_ON&&typeof igAufgabe==='function'){go('irrgang')}else{GL.unten=true;go('geheimgang');fluchtEnde()}},1500)}};requestAnimationFrame(st)}))}
function fluchtEnde(){const ki=scene==='kirche';['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});let o=$('endOv');if(!o){o=document.createElement('div');o.id='endOv';o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  o.innerHTML=`<div class="dlg" style="max-width:480px;text-align:center"><h2 style="margin-top:0">${_`Fortsetzung folgt!`}</h2>
   <p>${ki?_`Hier endet das Abenteuer vorläufig. <b>Neue Kapitel kommen bald.</b>`:_`Unter dir liegt ein dunkler <b>Stollen</b>. Hier endet das Abenteuer vorläufig. <b>Neue Kapitel kommen bald.</b>`}</p>
   <p>${ki?_`Bis dahin kannst du im <b>Logbuch</b> weiter üben.`:_`Bis dahin kannst du im <b>Logbuch</b> alle gelösten Kapitel wieder öffnen und weiter üben. An der Wand deiner Zelle warten weitere Inschriften. Jede richtige Aufgabe bringt eine Dublone.`}</p>
   <div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button class="main" id="endLog">${_`Logbuch öffnen`}</button><button id="endOk">${ki?_`In der Kirche bleiben`:_`Im Gang bleiben`}</button></div></div>`;
  o.classList.add('show');const close=()=>o.classList.remove('show');$('endOk').onclick=close;$('endLog').onclick=()=>{close();openLog()};$('endOk').focus()}

// Musik im Geheimgang: tiefer Bordun, Tropfen mit Echo, ab und zu ein paar schiefe Spieldosen-Töne
if(typeof TRACKS!=='undefined'){TRACKS.geheimgang={bpm:40,spb:2,echo:true,parts:[
  {inst:'drone',vol:.16,...parse(['38 - - - - - - -','- - - - - - - -','- - - - - - - -','- - - - - - - .','34 - - - - - - -','- - - - - - - .','33 - - - - - - -','- - - - - - - .'])},
  {inst:'drone',vol:.06,...parse(['. . . . 45 - - -','- - - - - - - -','- - - - - - - -','- - - - - - . .','. . . . 41 - - -','- - - - - - . .','. . . . 40 - - -','- - - - - - . .'])},
  {inst:'musicbox',vol:.11,drips:true,...parse(['. . . . . . . .','. . 81 . 77 . 76 .','73 - - . . . . .','. . . . . . . .','. . . . . . . .','. . 74 . 77 . 82 .','81 - - . . . . .','. . . . . . . .'])},
  {kicks:[0],bar:16,vol:.05,len:64}]}}

