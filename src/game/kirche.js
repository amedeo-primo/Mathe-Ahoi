// Finale von Kapitel 7: Die Grabplatte im Boden der Kirche bricht auf, die Spielfigur steigt heraus.
// Seitenansicht des Langhauses (wie eine Bühne): Arkaden, Triforium, Obergaden mit Glasfenstern, rechts die Apsis.
let KIRCHE_BG=null,KIRCHE_OV=null,KIRCHE_VON_DORF=false,KI={t0:0,parts:[],staub:[],pl:false,done:false};
const KPF=[54,109,164],KBAY=[[6,47],[61,102],[116,157],[171,212]],KSLAB=[[140,150],[180,150],[185,165],[135,165]];
const KFL=[[54,85,1],[109,85,1],[164,85,1],[258,88,1],[285,88,1],[236,77,2],[308,77,2]];
const KIB4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],kdth=(x,y)=>KIB4[(y&3)*4+(x&3)]/16;
const KGLAS=['#4a7ac8','#c04a40','#d8b048','#4a9a62','#8a5ac0','#d8843a'];
// Rauchwolke: weiche Bauschen, die aufsteigen, sich ausbreiten und verblassen
function kRauch(x,y,sp,st){return{x,y,vx:(Math.random()-.5)*sp,vy:-(.15+Math.random()*.45)*st-.1,r:3+Math.random()*4,gr:.06+Math.random()*.1,age:0,l:110+Math.random()*90,a:.16+Math.random()*.14,ph:Math.random()*6,c:['176,162,144','150,138,124','196,184,166'][Math.floor(Math.random()*3)]}}
// Staubkörnchen in den Lichtbahnen (fest verteilt, damit die Bahnen verschieden wirken)
const KMOTE=(()=>{const a=[],cnt=[7,3,11,5];let z=7;const rnd=()=>(z=(z*16807)%2147483647)/2147483647;cnt.forEach((n,b)=>{for(let i=0;i<n;i++)a.push({b,u0:rnd(),v:(.004+rnd()*.018)*(rnd()<.25?-1:1),o:rnd()*1.6-.8,amp:1+rnd()*4,f:.2+rnd()*.9,ph:rnd()*6.3,tw:.5+rnd()*2.5,s:rnd()<.2?2:1,al:.35+rnd()*.5})});return a})();
function kircheSlab(){return KSLAB.map(p=>p.slice())}
// Spitzbogen: füllt die Fläche über der Kämpferlinie yb mit der Höhe H
function kSpitz(x0,x1,yb,H,col){const w=x1-x0;for(let x=x0;x<x1;x++){const u=(x+.5-x0)/w,uu=Math.min(u,1-u),h=Math.sqrt(Math.max(0,1-(1-uu)*(1-uu)))/.866;const t=Math.round(yb-H*h);R(x,t,1,yb-t+1,col)}}
// Glasfenster mit Figuren: Heilige mit Nimbus (Obergaden), zwei Medaillons übereinander (Apsis); Bleiruten an den Farbgrenzen
const KGF=[['#2a4a9a','#c04a40','#4a9a62'],['#9a2a2a','#4a7ac8','#d8b048'],['#2a4a9a','#8a5ac0','#d8843a'],['#3a6a3a','#c04a40','#4a7ac8'],['#9a2a2a','#4a9a62','#8a5ac0'],['#2a4a9a','#d8b048','#c04a40']];
function kFenster(x0,y0,w,h,k,dunkel){const H=Math.round(w*.75),yb=y0+H,F=KGF[k%6],n=h>34?2:1;kSpitz(x0-2,x0+w+2,yb,H+2,'#2a2228');R(x0-2,yb,w+4,h-H+1,'#2a2228');
  const inn=(x,y)=>{if(x<x0||x>=x0+w||y<y0||y>=y0+h)return false;if(y<yb){const u=(x+.5-x0)/w,uu=Math.min(u,1-u),hh=Math.sqrt(Math.max(0,1-(1-uu)*(1-uu)))/.866;if(y<yb-H*hh)return false}return true};
  const cx=x0+w/2,reg=(x,y)=>{if(!inn(x,y))return 0;if(x===x0||x===x0+w-1||!inn(x-1,y-1)||!inn(x+1,y-1))return 1;if(y<yb+1){const d=Math.hypot(x+.5-cx,y+.5-(yb-H*.35));return d<w*.16?2:d<w*.26?3:4}
    const fh=(h-H)/n,t=Math.floor((y-yb)/fh),fy=yb+t*fh,v=(y-fy)/fh,dx=(x+.5-cx)/w;if(v>.92)return 5;
    const hy=fy+fh*(n>1?.32:.2),dh=Math.hypot(x+.5-cx,(y+.5-hy)*1.1);if(dh<w*.13)return 6;if(dh<w*.24&&y<hy+1)return 7;
    const rw=.14+.2*Math.max(0,(v-(n>1?.4:.3)))/(1-(n>1?.4:.3));if(v>(n>1?.4:.3)&&Math.abs(dx)<rw)return Math.abs(dx)<rw*.45?9:8;if(n>1&&Math.hypot(dx,(v-.55)*fh/w)>.46)return 10;return 4};
  const COL={1:'#d8b048',2:'#d8b048',3:F[1],4:F[0],5:'#4a9a62',6:'#e8c8a0',7:'#f0d070',8:F[1],9:F[2],10:'#c04a40'};
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const r=reg(x,y);if(!r)continue;let col=COL[r];if(r===1&&(y%4<2))col='#c04a40';if(r===4&&((x-x0+y)%6===0||(x-x0-y+60)%6===0))col='#1c1620';
    const r2=reg(x+1,y),r3=reg(x,y+1);if((r2&&r2!==r&&!(r===8&&r2===9||r===9&&r2===8))||(r3&&r3!==r&&r3!==1))col='#1c1620';if(r===6&&y===Math.round(y0)+0)col='#1c1620';R(x,y,1,1,col);
    if(dunkel){G.fillStyle='rgba(20,14,24,.55)';G.fillRect(x,y,1,1)}}}
function kircheMalen(){const c=document.createElement('canvas');c.width=320;c.height=180;c._frei=!!S().irrFrei;G=c.getContext('2d');
  // Mauerwerk: Quader 12×6 im Verband, Farbe je Stein leicht verschieden
  for(let y=0;y<128;y++)for(let x=0;x<320;x++){const row=Math.floor(y/6),bx=Math.floor((x+(row%2)*6)/12),n=hsh(bx,row),m=y%6===5||(x+(row%2)*6)%12===11;R(x,y,1,1,m?'#3a2e34':hsh(x,y)<.06?'#443840':n<.33?'#4a3c44':n<.66?'#4e4048':'#54464e')}
  // Gewölbe mit Rippen
  R(0,0,212,13,'#3a3038');for(const [a,b] of KBAY){const cx=(a+b)/2;for(let x=a-7;x<b+7;x++){const u=(x-(a-7))/(b-a+14),y=Math.round(13-11*Math.sin(u*Math.PI));R(x,y,1,2,'#6a5c64');R(x,y+2,1,1,'#2a2228')}R(cx-1,1,3,3,'#8a7c84')}
  R(0,13,212,2,'#62525a');R(0,15,212,1,'#2a2228');
  // Triforium: kleine Spitzbogen-Öffnungen
  R(0,41,212,2,'#76686e');R(0,43,212,1,'#2a2228');for(const [a,b] of KBAY){const w=b-a;for(let k=0;k<4;k++){const x0=Math.round(a+4+k*(w-8)/4),x1=x0+5;kSpitz(x0,x1,48,4,'#221b20');R(x0,48,5,6,'#221b20');R(x1,44,2,10,'#6a5c64')}}
  R(0,54,212,2,'#76686e');R(0,56,212,1,'#2a2228');
  // Arkaden: Profil, Bogenöffnung zum dunklen Seitenschiff
  for(const [a,b] of KBAY){kSpitz(a-3,b+3,80,25,'#8a7c84');kSpitz(a-1,b+1,80,23,'#5a4e56');kSpitz(a,b,80,21,'#2a2228');R(a,80,b-a,48,'#2a2228');
    for(let y=60;y<128;y++)for(let x=a;x<b;x++)if((x+y*3)%7===0&&hsh(x,y)<.3)R(x,y,1,1,'#30282e');
    const cx=Math.round((a+b)/2);R(a,120,b-a,8,'#231c20');R(cx-6,86,12,1,'#1c1620')}
  // Bündelpfeiler mit Sockel, Kapitell und Dienst bis ins Gewölbe
  const pfeiler=(c,x0,x1)=>{R(c-2,15,4,57,'#6a5c64');R(c-2,15,1,57,'#8a7c84');for(const y of [41,54])R(c-3,y,6,3,'#9a8c94');
    for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0);R(x,74,1,48,u<.18?'#948690':u<.62?'#76686e':'#5a4e56')}R(c-3,74,1,48,'#5a4e56');R(c+2,74,1,48,'#5a4e56');R(c-4,74,1,48,'#9a8c94');
    R(x0-2,69,x1-x0+4,5,'#9a8c94');R(x0-2,69,x1-x0+4,1,'#b4a6ae');R(x0-1,73,x1-x0+2,1,'#4a3e46');for(let x=x0-1;x<x1+1;x+=3)R(x,71,1,2,'#6a5c64');
    R(x0-2,120,x1-x0+4,8,'#76686e');R(x0-2,120,x1-x0+4,1,'#9a8c94');R(x0-3,125,x1-x0+6,3,'#5a4e56');
    R(c-3,93,6,2,'#a07424');R(c-1,95,2,2,'#a07424');R(c-1,86,2,7,'#ece2cc')};
  KPF.forEach(c=>pfeiler(c,c-7,c+7));pfeiler(1,-6,6);
  // Obergaden-Fenster (Glas wird nach dem Lichtdurchgang gemalt)
  KBAY.forEach(([a,b],k)=>{const cx=Math.round((a+b)/2);kFenster(cx-9,17,18,23,k*2,false)});
  // Seitenschiff-Fenster, gedämpft
  KBAY.forEach(([a,b],k)=>{if(k===0)return;const cx=Math.round((a+b)/2);kFenster(cx-4,90,8,16,k+3,true)});  // im ersten Joch ist hinten das Westportal
  // Apsis: Triumphbogen, Chorraum, drei Lanzetten
  {for(let x=212;x<226;x++){const u=(x-212)/14;R(x,0,1,128,u<.2?'#948690':u<.65?'#76686e':'#5a4e56')}R(210,120,18,8,'#76686e');R(210,120,18,1,'#9a8c94');R(210,69,18,5,'#9a8c94');
    kSpitz(226,320,52,48,'#9a8c94');kSpitz(229,317,52,45,'#6e6068');kSpitz(232,314,52,42,'#3a2e36');R(229,52,88,76,'#6e6068');R(232,52,82,76,'#3a2e36');
    for(let y=8;y<128;y++)for(let x=232;x<314;x++){const row=Math.floor(y/7),m=y%7===6||(x+(row%2)*7)%14===13;if(m&&hsh(x,y)<.9){G.fillStyle='rgba(20,14,22,.35)';G.fillRect(x,y,1,1)}}
    R(318,0,2,128,'#5a4e56')}
  // Boden: grosse Steinplatten in Perspektive, Fugen dunkel
  for(let y=128;y<180;y++){const sc=(y-80)/100;for(let x=0;x<320;x++){const xb=160+(x-160)/sc,zb=(y-128)/sc,rz=Math.floor(zb/13),cx=Math.floor((xb+900+(rz%2)*13)/26),fx=((xb+900+(rz%2)*13)%26)/26,fz=(zb%13)/13,n=hsh(cx,rz),j=fx<.06||fz<.1;
    R(x,y,1,1,j?'#463a36':hsh(x,y)<.05?'#52443e':n<.4?'#5a4c46':n<.75?'#5e5049':'#56483f')}}
  R(0,128,320,1,'#3a2e2c');
  // Chorstufen, Retabel, Altar, Kreuz, Leuchter
  R(224,120,96,8,'#6a5c56');R(224,120,96,1,'#8a7c74');R(224,127,96,1,'#3a2e2c');R(232,113,82,7,'#7a6c64');R(232,113,82,1,'#9a8c84');
  R(246,74,54,36,'#a07424');R(246,74,54,1,'#f0d070');R(247,75,52,1,'#d8b048');for(let k=0;k<3;k++){const x=249+k*17;R(x,77,15,30,['#6a2a30','#2a3a7a','#6a2a30'][k]);kSpitz(x,x+15,80,4,'#a07424');R(x+5,83,5,5,'#e8c8a0');R(x+4,82,7,2,'#d8b048');R(x+3,88,9,16,['#c04a40','#4a7ac8','#c04a40'][k]);R(x+3,88,1,16,'#f6eed8')}
  R(250,96,46,17,'#5e4e40');R(249,95,48,3,'#ece2cc');R(249,95,48,1,'#fff6e4');R(253,98,40,14,'#8a2228');R(253,98,40,1,'#d8b048');R(253,111,40,1,'#d8b048');for(let x=256;x<292;x+=6){R(x,102,3,1,'#d8b048');R(x+1,101,1,3,'#d8b048')}
  R(269,77,5,19,'#2e2010');R(270,78,3,18,'#d8b048');R(270,78,1,18,'#f0d070');R(264,81,15,5,'#2e2010');R(265,82,13,3,'#d8b048');R(265,82,13,1,'#f0d070');R(267,94,9,2,'#a07424');
  for(const x of [258,285]){R(x-2,94,5,1,'#a07424');R(x-1,89,2,5,'#ece2cc')}
  for(const x of [236,308]){R(x-1,84,3,36,'#a07424');R(x-1,84,1,36,'#f0d070');R(x-4,118,9,2,'#a07424');R(x-3,83,7,2,'#d8b048');R(x-1,78,3,5,'#ece2cc');for(const y of [94,104])R(x-2,y,5,2,'#d8b048')}
  // Grabplatte mit Inschrift in Perspektive (keine Kreuze)
  {const [A,B,C,D]=KSLAB;G.fillStyle='#2e2420';G.beginPath();G.moveTo(A[0]-1,A[1]-1);G.lineTo(B[0]+1,B[1]-1);G.lineTo(C[0]+2,C[1]+2);G.lineTo(D[0]-1,D[1]+2);G.closePath();G.fill();
    for(let y=A[1];y<D[1];y++){const v=(y-A[1])/(D[1]-A[1]),xl=Math.round(A[0]+(D[0]-A[0])*v),xr=Math.round(B[0]+(C[0]-B[0])*v);for(let x=xl;x<xr;x++)R(x,y,1,1,y===A[1]?'#b4a890':hsh(x,y)<.12?'#8e8270':'#9a8e7a')}
    const ins=(v,d)=>[Math.round(A[0]+(D[0]-A[0])*v+d*(1+v)),Math.round(B[0]+(C[0]-B[0])*v-d*(1+v))];
    for(const v of [.1,.95]){const y=Math.round(A[1]+(D[1]-A[1])*v),[l,r]=ins(v,2);R(l,y,r-l,1,'#6e624f')}for(let y=Math.round(A[1]+(D[1]-A[1])*.1);y<Math.round(A[1]+(D[1]-A[1])*.95);y++){const v=(y-A[1])/(D[1]-A[1]),[l,r]=ins(v,2);R(l,y,1,1,'#6e624f');R(r-1,y,1,1,'#6e624f')}
    // Zeilen: oben (weiter weg) klein und gedrängt, unten grösser
    [[.28,1,1.6,.22],[.47,2,1.9,.14],[.66,2,2.2,.1],[.84,2,2.4,.28]].forEach(([v,hh,st,mar],r)=>{const y=Math.round(A[1]+(D[1]-A[1])*v),[l,rr]=ins(v,2),w=rr-l,x0=l+w*mar,x1=rr-w*mar;let k=0;for(let x=x0;x<x1;x+=st,k++){if(hsh(k,r*13)<.16)continue;R(x,y-hh+1,1,hh,'#4a4034');if(hh>1&&hsh(k,r)<.35)R(x+1,y-hh+1,1,1,'#4a4034')}})}
  // Bänke in Perspektive wie der Boden (Fluchtpunkt 160|80): Wange vorne, Lehne und Sitz laufen in die Tiefe
  const KP3=(X,h,sv)=>[160+(X-160)*sv,80+(100-h)*sv],kPoly=(pts,col)=>{const ys=pts.map(p=>p[1]),y0=Math.max(0,Math.ceil(Math.min(...ys))),y1=Math.min(179,Math.floor(Math.max(...ys)));for(let y=y0;y<=y1;y++){const yc=y+.5,xs=[];for(let i=0;i<pts.length;i++){const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length];if((ay<=yc&&by>yc)||(by<=yc&&ay>yc))xs.push(ax+(yc-ay)/(by-ay)*(bx-ax))}xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2){const a=Math.round(xs[k]),b=Math.round(xs[k+1]);if(b>a)R(a,y,b-a,1,col)}}};
  const bank=(X,s0,s1)=>{const Hh=30,pw=4,bw=19,sh=Hh*.45,re=X<160;const q=(dx,h)=>[KP3(X+dx,h,s0),KP3(X+dx,h,s1)];
    // Lehne (Rückseite zum Eingang), dann Sitzfläche, Sitzkante, vordere Wange
    const [l0,l1]=q(re?pw:0,Hh),[l2,l3]=q(re?pw:0,sh*.9);kPoly([l0,l1,l3,l2],re?'#7a4a28':'#5e3820');const [t0,t1]=q(0,Hh),[t2,t3]=q(pw,Hh);kPoly([t0,t1,t3,t2],'#b07840');
    const [a0,a1]=q(0,sh),[b0,b1]=q(bw,sh);kPoly([a0,a1,b1,b0],'#a8703e');const [c0,c1]=q(re?bw:0,sh),[d0,d1]=q(re?bw:0,sh-3);kPoly([c0,c1,d1,d0],'#6a4024');
    const [e0,e1]=q(re?bw:0,sh-3),[f0,f1]=q(re?bw:0,2);kPoly([e0,e1,f1,f0],'#3a2214');
    const W=[KP3(X,Hh,s1),KP3(X+pw,Hh,s1),KP3(X+pw,sh,s1),KP3(X+bw,sh,s1),KP3(X+bw,0,s1),KP3(X,0,s1)];kPoly(W.map(([x,y])=>[x-1,y]),'#2e1a0e');kPoly(W.map(([x,y])=>[x+1,y+1]),'#2e1a0e');kPoly(W,'#8a5a34');
    const [w0]=[KP3(X,Hh,s1)];R(w0[0],w0[1],Math.max(1,pw*s1),1,'#c08048');const sm=KP3(X+pw,sh,s1),se=KP3(X+bw,sh,s1);R(sm[0],sm[1],se[0]-sm[0],1,'#c08048');
    const m0=KP3(X+pw+2,sh-4,s1),m1=KP3(X+bw-2,4,s1);R(m0[0],m0[1],1,m1[1]-m0[1],'#5e3820');R(m1[0],m0[1],1,m1[1]-m0[1],'#5e3820');R(m0[0],m0[1],m1[0]-m0[0],1,'#5e3820');R(m0[0],m1[1],m1[0]-m0[0]+1,1,'#5e3820')};
  const hinten=[-110,-80,-50,-20,10,40,70,100,130,160,190,220],vorne=[[-20,10,40,70,100],[320,290,260,230]];
  hinten.filter(X=>X<160).forEach(X=>bank(X,.52,.64));hinten.filter(X=>X>=160).reverse().forEach(X=>bank(X,.52,.64));
  vorne[0].forEach(X=>bank(X,.9,1.25));vorne[1].forEach(X=>bank(X,.9,1.25));
  // Masken der Bankreihen: damit die Figur beim Gehen korrekt hinter den Bänken verschwindet
  const mk=()=>{const o=document.createElement('canvas');o.width=320;o.height=180;return o},mb=mk(),mf=mk(),svG=G;
  G=mb.getContext('2d');hinten.filter(X=>X<160).forEach(X=>bank(X,.52,.64));hinten.filter(X=>X>=160).reverse().forEach(X=>bank(X,.52,.64));
  G=mf.getContext('2d');vorne[0].forEach(X=>bank(X,.9,1.25));vorne[1].forEach(X=>bank(X,.9,1.25));G=svG;
  // Lichtdurchgang wie in der Barbierstube: Punktquellen, gestufte Helligkeit, Bayer-Raster
  {const im=G.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SRC=[[26,30,.3,44],[81,30,.3,44],[136,30,.34,48],[191,30,.3,44],[50,157,.38,34],[105,157,.38,34],[160,157,.42,38],[215,157,.3,30],[272,92,.55,62],[54,88,.28,26],[109,88,.28,26],[164,88,.28,26],[236,80,.22,22],[308,80,.22,22]];
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let L=.4;for(const [sx,sy,I,Rr] of SRC){const d=Math.hypot(x-sx,(y-sy)*1.25);if(d<Rr)L+=I*Math.pow(1-d/Rr,1.5)}
      if(y<15)L*=.8;if(y>128)L-=(y-128)*.001;const vg=Math.hypot((x-160)/210,(y-95)/130);if(vg>.85)L-=(vg-.85)*.6;
      L=Math.max(.15,Math.min(1.2,L));const q=.12,lv=Math.floor(L/q+B4[(y&3)*4+(x&3)]/16)*q,i=(y*320+x)*4;D[i]=Math.min(255,D[i]*lv*1.03);D[i+1]=Math.min(255,D[i+1]*lv*.98);D[i+2]=Math.min(255,D[i+2]*lv*.95)}
    G.putImageData(im,0,0)}
  // Leuchtendes Glas über den Lichtdurchgang
  KBAY.forEach(([a,b],k)=>{const cx=Math.round((a+b)/2);kFenster(cx-9,17,18,23,k*2,false)});kFenster(266,20,14,50,1,false);kFenster(242,30,10,44,4,false);kFenster(294,30,10,44,0,false);
  // Westportal hinten im Seitenschiff: nach der Flucht offen (Mondnacht draussen, kühles Licht auf dem Boden), sonst geschlossen
  {const x0=19,x1=35,yb=99,yt=120;kSpitz(x0-2,x1+2,yb,8,'#6a5c64');R(x0-2,yb,x1-x0+4,yt-yb+1,'#6a5c64');kSpitz(x0,x1,yb,7,'#1a1418');R(x0,yb,x1-x0,yt-yb,'#1a1418');
    const inn=(x,y)=>{if(x<x0||x>=x1||y>=yt)return false;if(y>=yb)return true;const u=(x+.5-x0)/(x1-x0),uu=Math.min(u,1-u),h=Math.sqrt(Math.max(0,1-(1-uu)*(1-uu)))/.866;return y>=yb-7*h};
    if(c._frei){for(let y=yb-8;y<yt;y++)for(let x=x0;x<x1;x++){if(!inn(x,y))continue;const f=(y-(yb-8))/(yt-yb+8);let col=f<.62?(f<.3?'#16223e':'#1e2c4c'):(f<.72?'#2a3448':'#343c4e');if(f>.72&&(x+y)%5===0)col='#2a3242';if(f<.62&&hsh(x,y)<.03)col='#c8d4f0';R(x,y,1,1,col)}
      R(x0+5,yb+4,3,4,'#3a4256');R(x0+6,yb+2,1,2,'#3a4256');R(x0+9,yb+6,4,2,'#3a4256');  // ferne Dächer
      for(let y=yb-4;y<yt;y++)R(x0,y,2,1,y%5===0?'#2a160a':'#5e3a1a');R(x1-2,yb-2,2,yt-yb+2,'#4a2c14');  // Türflügel aufgeschwenkt
      G.fillStyle='rgba(150,180,255,.12)';G.beginPath();G.moveTo(x0+1,yt);G.lineTo(x1-1,yt);G.lineTo(x1+24,150);G.lineTo(x0-14,150);G.closePath();G.fill();
      G.fillStyle='rgba(150,180,255,.08)';G.beginPath();G.moveTo(x0+3,yt);G.lineTo(x1-3,yt);G.lineTo(x1+10,138);G.lineTo(x0-4,138);G.closePath();G.fill()}
    else{for(let y=yb-8;y<yt;y++)for(let x=x0;x<x1;x++){if(!inn(x,y))continue;R(x,y,1,1,(x-x0)%4===0?'#2a160a':y%9===0?'#3a2414':'#4a2c14')}R(x0,yb+4,x1-x0,1,'#1a1410');R(x0,yt-6,x1-x0,1,'#1a1410');R((x0+x1)/2-1,yb+9,1,2,'#a07424');R((x0+x1)/2+1,yb+9,1,2,'#a07424')}}
  {const ov=m=>{const o=mk(),x=o.getContext('2d');x.drawImage(m,0,0);x.globalCompositeOperation='source-in';x.drawImage(c,0,0);return o};KIRCHE_OV={b:ov(mb),f:ov(mf)}}
  G=g;return c}
// Grabplatte beim Beben: das beleuchtete Stück des Hintergrunds verschoben, mit Fuge und Rissen
function kirchePlatte(g2,ox,oy,crack){const P=KSLAB.map(([x,y])=>[x+ox,y+oy]);g2.fillStyle='#120c10';g2.beginPath();KSLAB.forEach((p,i)=>i?g2.lineTo(p[0],p[1]):g2.moveTo(p[0],p[1]));g2.closePath();g2.fill();
  g2.save();g2.beginPath();P.forEach((p,i)=>i?g2.lineTo(p[0],p[1]):g2.moveTo(p[0],p[1]));g2.closePath();g2.clip();g2.drawImage(KIRCHE_BG,ox,oy);g2.restore();
  if(crack>0){const [A,B,C,D]=P,pt=(u,v)=>[Math.round(A[0]+(B[0]-A[0])*u+(D[0]+(C[0]-D[0])*u-A[0]-(B[0]-A[0])*u)*v),Math.round(A[1]+(D[1]-A[1])*v)],L=[[[.2,0],[.28,.4],[.22,.7],[.3,1]],[[.78,0],[.7,.35],[.8,.6],[.72,1]],[[0,.5],[.16,.45],[.3,.55]],[[1,.4],[.86,.5],[.72,.45]],[[.5,0],[.56,.35],[.48,.7],[.55,1]]];
    g2.fillStyle='#1c1418';L.slice(0,Math.ceil(crack*L.length)).forEach(p=>{for(let i=1;i<p.length;i++){const a=pt(...p[i-1]),b=pt(...p[i]),n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let k=0;k<=n;k++)g2.fillRect(Math.round(a[0]+(b[0]-a[0])*k/n),Math.round(a[1]+(b[1]-a[1])*k/n),1,1)}})}}
SCN.kirche=function(t){const first=t===undefined;t=t||0;if(first)KI={t0:performance.now(),parts:[],staub:[],pl:false,done:false,bruch:false};  // sonst liefe das erste Bild mit alter Uhr und spielte alle Töne auf einmal
  if(bg.width!==320){bg.width=320;bg.height=180}if(!KIRCHE_BG||KIRCHE_BG._frei!==!!S().irrFrei)KIRCHE_BG=kircheMalen();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(KIRCHE_BG,0,0);
  const el=(performance.now()-KI.t0)/1000,tm=performance.now()/1000;
  // Lichtbahnen der Obergaden-Fenster als Lichtvolumen bis zur Grabplatte
  const BAHN=[[26,50,17,'255,225,205'],[81,105,17,'225,232,255'],[136,160,17,'255,240,200'],[191,215,17,'235,215,255']];
  for(const [wx,fx,fw,cl] of BAHN){const gr=g.createLinearGradient(0,40,0,165);gr.addColorStop(0,`rgba(${cl},.13)`);gr.addColorStop(1,`rgba(${cl},.05)`);g.fillStyle=gr;g.beginPath();g.moveTo(wx-8,40);g.lineTo(wx+8,40);g.lineTo(fx+fw,165);g.lineTo(fx-fw,165);g.closePath();g.fill()}
  // Flammen der Kerzen mit kleinem Schein
  for(const [x,y,s2] of KFL){const fl=.85+Math.sin(tm*6+x)*.1,gr=g.createRadialGradient(x,y,0,x,y,9*s2*fl);gr.addColorStop(0,'rgba(255,200,110,.28)');gr.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gr;g.fillRect(x-12*s2,y-12*s2,24*s2,24*s2);
    const f=Math.floor(tm*8+x)%3;g.fillStyle='#e8a040';g.fillRect(x-1,y-1,2,2+(s2>1?1:0));g.fillStyle='#ffe080';g.fillRect(x-1+(f%2),y-2-(f>>1),1,2);g.fillStyle='#fff6c8';g.fillRect(x,y,1,1)}
  // Staub in den Lichtbahnen: jedes Körnchen mit eigener Bahn, Geschwindigkeit und Drift, ungleich auf die Fenster verteilt
  for(const m of KMOTE){const B=BAHN[m.b],u=((m.u0+tm*m.v)%1+1)%1,y=Math.round(40+u*125),hw=8+(B[2]-8)*u,x=Math.round(B[0]+(B[1]-B[0])*u+m.o*hw+Math.sin(tm*m.f+m.ph)*m.amp),tw=.5+.5*Math.sin(tm*m.tw+m.ph);if(tw<.15)continue;g.fillStyle=`rgba(255,248,225,${(m.al*tw).toFixed(2)})`;g.fillRect(x,y,m.s,m.s)}

  // Grabplatte: Stösse, Risse, Bruch
  const stoss=[1.6,2.8,3.8].some(s=>el>s&&el<s+.28);[1.6,2.8,3.8].forEach((s0,i)=>{if(el>s0&&!KI['t'+i]){KI['t'+i]=1;if(typeof splay==='function')try{splay('steine',.3+.15*i,[1.35,1.15,.95][i])}catch(e){}}});const ox=stoss?(Math.sin(el*90)>0?1:-1):0,oy=stoss?-1:0;
  if(el<4.8){kirchePlatte(g,ox,oy,el<2.8?0:el<3.8?.4:1);const SP=kircheSlab();if(stoss&&Math.random()<.9)for(let i=0;i<3;i++)KI.parts.push({x:SP[0][0]+Math.random()*(SP[1][0]-SP[0][0]),y:SP[0][1],vx:(Math.random()-.5)*.4,vy:-Math.random()*.8,l:30,c:'#8a7c70',s:1})}
  else{const SP=kircheSlab();g.fillStyle='#0c080c';g.beginPath();SP.forEach((p,i)=>i?g.lineTo(Math.round(p[0]),Math.round(p[1])):g.moveTo(Math.round(p[0]),Math.round(p[1])));g.closePath();g.fill();
    g.fillStyle='#4e4038';for(const [x,y,w] of [[136,164,5],[150,165,4],[171,164,6],[181,163,3],[142,149,4],[166,149,5]])g.fillRect(x,y,w,2);g.fillStyle='#6e6050';for(const [x,y] of [[138,163],[152,164],[173,163],[144,148],[168,148]])g.fillRect(x,y,2,1);
    if(el<9.5&&Math.random()<.35)KI.staub.push(kRauch(138+Math.random()*44,158+Math.random()*6,.5,.35))
    if(!KI.bruch){KI.bruch=true;setTimeout(()=>{if(scene==='kirche'&&typeof musicPlay==='function')try{musicPlay('kircheOrgel')}catch(e){}},1200);if(typeof splay==='function'){try{splay('steine',.9,.85)}catch(e){}setTimeout(()=>{try{splay('steine',.6,.7)}catch(e){}},900)}for(let i=0;i<26;i++)KI.staub.push(kRauch(136+Math.random()*48,150+Math.random()*14,1.6,1));for(let i=0;i<42;i++)KI.parts.push({x:SP[0][0]+Math.random()*(SP[1][0]-SP[0][0]),y:SP[0][1]+Math.random()*(SP[3][1]-SP[0][1]),vx:(Math.random()-.5)*2.2,vy:-1.5-Math.random()*2.5,l:50+Math.random()*30,c:['#988266','#7c6854','#b49c7c','#625046'][i%4],s:1+(i%3===0)})}}
  for(const p of KI.parts){p.vy+=.12;p.x+=p.vx;p.y+=p.vy;if(p.y>170&&p.vy>0){p.vy*=-.25;p.vx*=.5;p.y=170}p.l--;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}KI.parts=KI.parts.filter(p=>p.l>0);
  for(const d of KI.staub){d.age++;d.x+=d.vx+Math.sin(d.age*.05+d.ph)*.12;d.y+=d.vy;d.vx*=.975;d.vy=d.vy*.985-.004;d.r+=d.gr;const u=d.age/d.l,a=d.a*Math.min(1,d.age/8)*Math.max(0,1-u)**1.4;if(a<.005)continue;const gr=g.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r);gr.addColorStop(0,`rgba(${d.c},${a.toFixed(3)})`);gr.addColorStop(.55,`rgba(${d.c},${(a*.55).toFixed(3)})`);gr.addColorStop(1,`rgba(${d.c},0)`);g.fillStyle=gr;g.fillRect(d.x-d.r,d.y-d.r,2*d.r,2*d.r)}KI.staub=KI.staub.filter(d=>d.age<d.l);
  if(el>6&&!KI.pl)kircheAufstieg();
  if(first&&!RM){clearInterval(SCN.kirche.tm);let k=0;SCN.kirche.tm=setInterval(()=>{if(scene!=='kirche'){clearInterval(SCN.kirche.tm);return}SCN.kirche(++k)},60)}};
function kircheAufstieg(){KI.pl=true;if(typeof splay==='function'&&MUS.on){try{if(splay('glocken',.75))setTimeout(()=>{if(MUS.master&&MUS.cur==='kircheOrgel'){const m=MUS.master,t=MUS.ctx.currentTime;m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(m.gain.value,t);m.gain.setTargetAtTime(.09,t,.3);m.gain.setTargetAtTime(.22,t+7.5,1.2)}},700)}catch(e){}}layer.querySelectorAll('.spr').forEach(e=>e.remove());PL=sprite(P()?P().eq:{},160,186,'big');PL.dataset.noanim=1;PL.style.clipPath='inset(0 0 100% 0)';layer.appendChild(PL);
  const T0=performance.now(),D=2600,y0=186,y1=160;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u),y=y0+(y1-y0)*e;PL.style.bottom=((180-y)/1.8)+'%';const r=PL.getBoundingClientRect(),stg=$('stage').getBoundingClientRect(),boden=stg.top+stg.height*(164/180),hid=Math.max(0,Math.min(1,(r.bottom-boden)/Math.max(1,r.height)));PL.style.clipPath=`inset(0 0 ${(hid*100).toFixed(1)}% 0)`;PL.style.filter=`brightness(${.5+.5*e})`;
    if(u<1)requestAnimationFrame(st);else{PL.style.clipPath='';PL.style.filter='';delete PL.dataset.noanim;setTimeout(()=>{if(typeof figWalk==='function'&&scene==='kirche')figWalk(PL,196,1100,()=>{PL.style.transform='';setTimeout(kircheEnde,400)});else kircheEnde()},700)}};requestAnimationFrame(st)}
function kircheEnde(){if(scene!=='kirche'||KI.done)return;KI.done=true;const s=S();s.irrFrei=true;save();try{quest()}catch(e){}
  say(me_(),_`Warte... aus dem Gefängnis direkt in die Kirche? Ach so! Das waren die alten Gräber der Mönche da unten. Nur meine Laterne ist beim Durchbruch zerbrochen.`,[[_`Weiter`,()=>{if(typeof igEnde==='function')igEnde()}]])}
// Durchbruch nur, wenn man wirklich von unten kommt; sonst steht die Figur schon in der Kirche
let KIRCHE_NEU=false,KIRCHE_SOFORT=false;  // SOFORT: direkt nach dem ersten Schlag von unten, die Stösse gehen in der Kirche weiter
ENTER.kirche=function(){const neu=KIRCHE_NEU||!S().irrFrei;KIRCHE_NEU=false;{const s=S();if(s.seil){s.seil=false;s.seilWeg=true}s.laterneKaputt=true;s.irrUeb=false;save();typeof hud==='function'&&hud()}  // das Seil hängt noch unten im Schacht, die Laterne ist beim Durchbruch zerbrochen (s.laterne bleibt, daran hängt der Fortschritt)
  layer.querySelectorAll('.spr').forEach(e=>e.style.display='none');layer.classList.remove('night');const vor=neu&&KIRCHE_SOFORT?1.25:0;KIRCHE_SOFORT=false;KI={t0:performance.now()-(neu?vor*1000:20000),parts:[],staub:[],pl:!neu,done:!neu,bruch:!neu};if(!neu){PL=sprite(P()?P().eq:{},196,160,'big');layer.appendChild(PL);kircheOV();if(KIRCHE_VON_DORF){KIRCHE_VON_DORF=false;kircheGang(false,()=>{})}if(typeof musicPlay==='function')setTimeout(()=>{if(scene==='kirche')try{musicPlay('kircheOrgel')}catch(e){}},400)}['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});try{quest()}catch(e){}
  hot(14,84,26,40,'Hinausgehen',()=>{if(!KI.done||busy||!S().irrFrei)return;kircheGang(true,()=>{DORF_VON_KIRCHE=true;go('dorf')})});if(S().irrFrei)tag(27,80,_`← Dorf`);
  hot(236,70,76,58,'Altar',()=>say(me_(),_`Ein Altar mit einem goldenen Kreuz. Die Kerzen brennen, also war vor kurzem jemand hier.`));
  hot(10,14,196,28,'Fenster',()=>say(me_(),_`Bunte Glasfenster. Sie erzählen die Geschichte von Anselm, einem Einsiedler, der als Erster auf dieser Insel lebte. Auf dem letzten Bild baut er mit eigenen Händen eine kleine Kapelle.`))};

// Bankreihen als Vordergrund über der Figur (vorne immer, hinten nur solange die Figur hinter der hinteren Reihe ist)
function kircheOV(){if(!KIRCHE_OV)return;layer.querySelectorAll('.kOV').forEach(e=>e.remove());for(const k of ['b','f']){const o=document.createElement('canvas');o.width=320;o.height=180;o.getContext('2d').drawImage(KIRCHE_OV[k],0,0);o.className='kOV';o.dataset.k=k;o.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated'+(k==='b'?';display:none':'');layer.appendChild(o)}}
// Weg zwischen Portal und Standplatz: aus dem Seitenschiff durch die hintere Bankreihe, im Gang zwischen den Reihen hinter der Grabplatte vorbei, dann nach vorn
const KGANG=[[27,121],[31,147],[196,147],[196,160]];
function kircheGang(raus,cb){if(!PL)return cb();busy=true;const W=raus?KGANG.slice().reverse():KGANG,sc=y=>Math.min(1,.36+Math.max(0,y-121)/39*.64),front=PL.style.backgroundImage;
  let L=[0];for(let i=1;i<W.length;i++)L.push(L[i-1]+Math.hypot(W[i][0]-W[i-1][0],(W[i][1]-W[i-1][1])*2.2));const tot=L[L.length-1],v=72;
  if(P()&&LPC.ok){const e=Object.assign({},DEF,P().eq);let u;if(LPC.okR){for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];u=stripR(e)}else u=strip(e);PL.style.backgroundImage=`url(${u})`}
  PL.dataset.noanim=1;PL.classList.add('walk');PL.style.transformOrigin='50% 100%';PL.style.transition='none';const ob=layer.querySelector('.kOV[data-k=b]');
  let d=0,t0=performance.now();const st=()=>{if(scene!=='kirche'){busy=false;return}const now=performance.now();d=Math.min(tot,d+(now-t0)/1000*v*sc(PL._y||W[0][1]));t0=now;
    let i=1;while(i<W.length-1&&L[i]<d)i++;const u=(d-L[i-1])/Math.max(1e-6,L[i]-L[i-1]),x=W[i-1][0]+(W[i][0]-W[i-1][0])*u,y=W[i-1][1]+(W[i][1]-W[i-1][1])*u,dx=W[i][0]-W[i-1][0];PL._y=y;
    PL.style.left=(x/3.2)+'%';PL.style.bottom=((180-y)/1.8)+'%';const k=sc(y).toFixed(3);PL.style.transform=`translateX(-50%) scale(${dx<-.5?'-':''}${k},${k})`;
    const hell=Math.min(1,.5+Math.max(0,y-121)/28);PL.style.filter=hell<1?`brightness(${hell.toFixed(2)})`:'';PL.style.opacity=raus&&d>tot-6?String(Math.max(0,(tot-d)/6)):!raus&&d<6?String(d/6):'1';
    if(ob)ob.style.display=y<145.5?'':'none';
    if(d<tot)requestAnimationFrame(st);else{PL.classList.remove('walk');PL.style.backgroundImage=front;PL.style.backgroundPosition='0 0';PL.style.transform='';PL.style.filter='';PL.style.opacity='';delete PL.dataset.noanim;PL._y=0;busy=false;cb&&cb()}};
  requestAnimationFrame(st)}
