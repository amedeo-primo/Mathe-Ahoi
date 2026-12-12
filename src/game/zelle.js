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
  const g=Math.abs(X)<=1.07&&z>=.96&&z<=P.zB+.04;if(g)return[30,24,22].map(k=>k*L);
  const sx=X/.42+(Math.floor(z/.2)%2)*.5,sz=z/.2,fu=sx-Math.floor(sx),fv=sz-Math.floor(sz),n=hsh(Math.floor(sx)+50,Math.floor(sz)),base=n<.5?[68,58,52]:[76,64,56];
  let f=L*(1+tex);if(fu<.04||fv<.07)f*=.45;return base.map(k=>k*f)}
// Treppe: die Reihen sinken verschieden tief ein (Reihe 1 an der Wand am tiefsten)
function treppeMalen(x,P,base,drop,dark){for(let r=1;r<=6;r++){const d=drop(r);if(d<=0)continue;x.save();qPath(x,rowQ(P,r));x.clip();x.fillStyle='#030202';x.fill();
    const dk=Math.min(.94,dark(r));x.drawImage(base,0,Math.round(d));x.fillStyle=`rgba(0,0,0,${dk})`;x.fillRect(0,0,320,180);
    // Stufenkante: helle Linie an der Vorderkante jeder Stufe
    const [z0]=rowZ(P,r),a=prj(P,-1,z0),b=prj(P,1,z0),yy=Math.round(a[1]+d);x.fillStyle=`rgba(220,205,180,${.55*(1-dk)})`;x.fillRect(Math.round(a[0]),yy,Math.round(b[0]-a[0]),1);x.restore()}}
function zelleMalen(open){const c=document.createElement('canvas');c.width=320;c.height=180;const keep=G;G=c.getContext('2d');
  const im=G.createImageData(320,180),D=im.data,put=(x,y,rgb)=>{const i=(y*320+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.floor(rgb[k]/7+zdth(x,y))*7));D[i+3]=255};
  // Rückwand aus Quadern bis y=112
  for(let row=0;row<12;row++){const y0=row*10-8;let x=-((row*11)%23),k=0;
    while(x<320){const w=16+Math.floor(hsh(row,k)*12),n=hsh(k,row+50),base=n<.3?[96,86,92]:n<.6?[104,92,96]:n<.85?[88,80,88]:[110,100,98];
      for(let y=Math.max(0,y0);y<Math.min(112,y0+10);y++)for(let xx=Math.max(0,x);xx<Math.min(320,x+w);xx++){const L=zLicht(xx,y);let f=L*(1+(hsh(xx,y)-.5)*.14);
        if(xx===x||y===y0+9)f*=.38;else if(y===y0)f*=1.18;else if(y===y0+8||xx===x+w-1)f*=.82;put(xx,y,[base[0]*f*(1+.12*Math.exp(-Math.hypot(xx-300,y-90)/80)),base[1]*f,base[2]*f])}
      x+=w;k++}}
  for(let y=112;y<180;y++)for(let x=0;x<320;x++)put(x,y,bodenPix(PZ,x,y,zLicht(x,y)));
  G.putImageData(im,0,0);R(0,110,276,2,'#140e10');R(0,112,276,1,'#2a2022');
  // Gittertür in der rechten Seitenwand, dahinter Fackelschein im Gang
  for(let y=22;y<150;y++)for(let x=280;x<318;x++){const d=Math.hypot(x-300,y-80)/70,v=Math.max(0,1-d);R(x,y,1,1,v+zdth(x,y)*.3>.75?'#a85a24':v+zdth(x,y)*.3>.5?'#7a3e1a':v+zdth(x,y)*.3>.28?'#4a2614':'#24140e')}
  R(276,18,4,132,'#2a2226');R(318,18,2,132,'#2a2226');R(276,18,44,4,'#2a2226');
  for(let x=282;x<318;x+=6){R(x,22,2,128,'#2e2e38');R(x,22,1,128,'#5a5a68')}for(const y of [40,118]){R(280,y,38,3,'#2e2e38');R(280,y,38,1,'#5a5a68')}R(281,82,7,9,'#4a3a2a');R(282,83,5,7,'#7a6a3a');R(284,85,1,3,'#1a1a1a');
  // Fenster hoch oben mit Gitter und Sternen
  R(192,8,28,20,'#241c20');R(195,11,22,14,'#152040');for(const [a,b] of [[198,14],[209,18],[204,22],[214,13]])R(a,b,1,1,'#c8d4f0');for(let x=199;x<217;x+=5){R(x,11,2,14,'#2e2e38');R(x,11,1,14,'#5a5a68')}R(192,27,28,2,'#4a3e42');
  // Knochen-Ben sitzt an der Wand und zeigt auf die Kritzeleien
  knochenBen(18,72,true);
  // Inschrift direkt in die Quader geritzt
  zKratz('x + y = …',58,40,10,'#e0d4bc','#2a2024');zKratz('2x − y = …',58,54,10,'#e0d4bc','#2a2024');zKratz('x/2 … z',58,68,10,'#d0c4ac','#2a2024');
  zKratz('→ (x; y)',122,84,9,'#e8d8b0','#2a2024');for(let k=0;k<6;k++)R(126+k*3,42,1,8,'#d8ccb4');R(124,46,20,1,'#d8ccb4');
  // kleiner Plan: 6×6 Punkte und ein Pfeil zum Boden
  for(let r=0;r<6;r++)for(let k=0;k<6;k++)R(160+k*4,46+r*4,2,2,'#c8bca4');R(172,72,1,10,'#d8ccb4');R(170,80,5,1,'#d8ccb4');R(171,81,3,1,'#d8ccb4');
  // Treppe, wenn offen
  if(open){const base=document.createElement('canvas');base.width=320;base.height=180;base.getContext('2d').drawImage(c,0,0);treppeMalen(G,PZ,base,r=>(7-r)*2.6,r=>.18+(6-r)*.155)}
  // Strohlager vorn links, Eimer an der Wand
  for(let k=0;k<70;k++){const x=12+Math.round(hsh(k,7)*60),y=150+Math.round(hsh(7,k)*16);R(x,y,2+Math.round(hsh(k,k)*3),1,['#a89040','#8a7030','#c8b060'][k%3])}
  R(244,100,12,12,'#4a2e1a');R(244,100,12,1,'#7a5030');R(245,103,10,1,'#2a1a0e');R(245,108,10,1,'#2a1a0e');R(246,101,8,1,'#1a120c');
  G=keep;return c}
let zelleBG=null,zelleBGk='';
SCN.zelle=function(t){const first=t===undefined;t=t||0;const s=S(),key=(s.gangOffen?'o':'z')+JSON.stringify(s.fluchtSteine||[]);if(!zelleBG||zelleBGk!==key){zelleBG=zelleMalen(!!s.gangOffen);zelleBGk=key}
  g.drawImage(zelleBG,0,0);
  // gelöste Platten: leicht abgesenkt, goldener Schimmer
  if(!s.gangOffen)for(const [r,c] of (s.fluchtSteine||[])){g.save();qPath(g,tileQ(PZ,r,c));g.fillStyle='rgba(210,160,60,.28)';g.fill();g.restore()}
  // Mondstrahl mit Staub, flackernder Fackelschein an der Tür
  g.save();g.globalAlpha=.1+.02*Math.sin(t/9);g.fillStyle='#a8c0f0';g.beginPath();g.moveTo(196,26);g.lineTo(216,26);g.lineTo(196,150);g.lineTo(146,150);g.closePath();g.fill();g.restore();
  for(let k=0;k<6;k++){const u=((t*.6+k*37)%118)/118;R(Math.round(206-35*u+Math.sin(t/7+k)*3),Math.round(28+120*u),1,1,'rgba(220,230,255,.5)')}
  g.fillStyle=`rgba(255,140,60,${.05+.04*Math.sin(t/3)+.02*Math.sin(t*1.7)})`;g.fillRect(270,18,50,132);
  if(first&&!RM){clearInterval(SCN.zelle.tm);let k=0;SCN.zelle.tm=setInterval(()=>{if(scene!=='zelle'){clearInterval(SCN.zelle.tm);return}SCN.zelle(++k)},110)}};
ENTER.zelle=function(){const s=S();layer.classList.add('night');PL=player(262,178);
  if(typeof splay==='function'&&Math.random()<.5)setTimeout(()=>splay('tropfen',.3),900);
  hot(14,62,44,52,'Knochen-Ben',()=>say(me_(),s.gangOffen?_`Danke, alter Knochen. Ohne dich hätte ich die Treppe nie gefunden.`:_`Das muss <b>Knochen-Ben</b> sein. Seine Hand zeigt genau auf die Kritzeleien an der Wand. Als ob er mir etwas sagen wollte...`));
  hot(54,34,134,64,'Kritzeleien an der Wand',()=>{if(S().gangOffen){say(me_(),_`Knochen-Bens Inschriften. Die Treppe führt hinab ins Dunkle. Dort unten hat er noch mehr davon hinterlassen.`);return}startFlucht()});tag(110,32,_`Kritzeleien`);
  if(s.gangOffen){hot(86,114,148,56,'Treppe nach unten',()=>{if(busy)return;busy=true;figWalk(PL,160,1200,()=>{PL.style.transform='';PL.dataset.noanim=1;PL.style.transition='bottom 1.8s linear, width 1.8s linear, opacity 1.8s ease-in, filter 1.8s linear';requestAnimationFrame(()=>{PL.style.bottom=((180-128)/1.8)+'%';PL.style.width='11%';PL.style.opacity=0;PL.style.filter='brightness(.3)'});setTimeout(()=>{busy=false;go('geheimgang')},1800)})});tag(160,170,_`Treppe ↓`)}
  else hot(86,114,148,56,'Steinplatten am Boden',()=>startFlucht());
  hot(190,6,32,24,'Fenster',()=>say(me_(),_`Viel zu hoch, und vergittert. Draussen rauscht das Meer.`));
  hot(240,96,20,18,'Eimer',()=>say(me_(),_`Igitt. Darüber denke ich lieber nicht nach.`));
  hot(10,148,66,20,'Stroh',()=>say(me_(),_`Mein Bett für heute Nacht. Es piekst.`));
  hot(276,18,44,132,'Zurück zum Gitter',()=>{if(!busy)go('gefaengnis')});tag(296,16,_`Gitter →`);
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
