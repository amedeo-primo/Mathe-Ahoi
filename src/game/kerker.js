// ---- Verhaftung in der Taverne und Kerker des Gouverneurs (vorläufiges Ende des Spiels) ----
NPC.silas={name:'Silas',eq:{figur:'A',haut:'olive',frisur:'unkempt',haar:'black',bart:'none',shirt:'weste',farbe:'gray',hose:'dunkel',schuhe:'none'}};
NPC.brutus={name:'Kerkermeister Brutus',eq:{figur:'A',haut:'bronze',frisur:'dreadlocks_long',haar:'black',bart:'walrus',shirt:'weste',farbe:'black',guertel:'doppel',hose:'dunkel',schuhe:'stiefel',schultern:'none'}};
function verhaftung(){const s=S();if(s.verhaftet||!$('stage'))return;busy=true;
  // Gäste verdrücken sich, die Spielfigur stellt sich vor die Theke
  say(_`Gast`,_`In Deckung! Die <b>Wachen des Gouverneurs</b>!`);
  document.querySelectorAll('.gast').forEach((f,i)=>{f.style.animation='none';const x0=parseFloat(f.style.left)*3.2;setTimeout(()=>figWalk(f,350,Math.round((350-x0)*4.5),()=>f.remove()),200+i*180)});
  document.querySelectorAll('.hs[data-k="Gast"]').forEach(h=>h.remove());
  if(typeof walkTo==='function')walkTo(165);
  const mk=(eq,i,x1)=>{const f=sprite(eq,-30,176,'wache');f.id='wache'+i;f._eq=eq;f.style.zIndex=3;const h=document.createElement('i');h.className='helm';h.style.backgroundImage=`url(${ICON.helm})`;f.appendChild(h);
    if(!i){const p=document.createElement('i');p.className='fed';p.style.backgroundImage=`url(${ICON.feder2})`;f.appendChild(p)}layer.appendChild(f);setTimeout(()=>figWalk(f,x1,x1*9,()=>{if(!i)f.style.transform='translateX(-50%) scaleX(-1)'}),300+i*500)};
  setTimeout(()=>{mk(WACHE[0],0,205);mk(WACHE[1],1,122)},1600);
  setTimeout(()=>{busy=false;const W=_`Sergeant der Wache`;
    say(W,_`Erwischt! Hast du das <b>Dekret des Gouverneurs</b> nicht gelesen? Es ist verboten, ohne Erlaubnis eine <b>Crew</b> zusammenzustellen. Du bist verhaftet!`,
      [[_`Aber ich...!`,()=>{s.verhaftet=true;save();quest();const d=$('dark');d.style.transition='background 1s';d.style.background='#000';setTimeout(()=>{d.style.transition='';go('gefaengnis')},1100)}]])},1600+500+205*9+400)}
// Skelett von Knochen-Ben (auch in der Innenansicht der Zelle, dort mit ausgestrecktem Arm)
function knochenBen(ox,oy,point){const Bl='#a89e88',Bm='#867c6a',Bs='#5c5448',O='#1a1416',P=(x,y,c)=>R(ox+x,oy+y,1,1,c);
     const bone=(x0,y0,x1,y1,w)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);for(let q=-1;q<=w;q++)P(x,y+q,q===-1||q===w?O:q===0?Bl:Bm)}P(Math.round(x0)-1,Math.round(y0),O);P(Math.round(x1)+1,Math.round(y1),O)};
     // Kette zum Wandring
     for(let k=0;k<8;k++)P(-2+(k%2),14+k,k%2?'#5a5a66':'#8a8a96');R(ox-4,oy+12,4,3,'#4a4a56');R(ox-3,oy+13,2,1,'#1a1a22');
     // Dreispitz
     const HAT=['K................K','KK.....KKKK.....KK','.KK..KKKKKKKK..KK.','.KKKKKKKWWKKKKKKK.','..KKKKKKWWKKKKKK..','..GKKKKKKKKKKKKG..','...GGGGGGGGGGGG...'];
     HAT.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=r[x];if(c==='.')continue;P(x-1,y-4,c==='K'?'#121016':c==='W'?'#9a9486':'#7a6232')}});
     // Schädel
     const SK=['...OOOOOO...','..OLLLLLLMO..','.OLLLLLLLMMO.','.OLLLLLLLMMO.','.OLOOLLLOOMO.','.OLOOLLLOOSO.','.OMLLLOLLLSO.','..OMLOOOLSO..','..OMWOWOWSO..','...OOOOOOO...'];
     SK.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=r[x];if(c==='.')continue;P(x+2,y+3,c==='O'?O:c==='L'?Bl:c==='M'?Bm:c==='S'?Bs:'#968e7c')}});
     // Wirbelsäule, Rippenbogen, Becken
     for(let y=13;y<29;y++){P(8,y,y%2?Bm:Bl);P(7,y,O);P(9,y,O)}
     for(let k=0;k<4;k++){const y=16+k*3,L2=5-Math.floor(k/2);for(let q=1;q<=L2;q++){const yy=y+Math.floor(q*q/9);P(8-q-1,yy,q===L2?Bm:Bl);P(8+q+1,yy,q===L2?Bs:Bm);P(8-q-1,yy+1,O);P(8+q+1,yy+1,O)}}
     R(ox+3,oy+28,11,2,Bm);R(ox+4,oy+28,9,1,Bl);R(ox+3,oy+30,11,1,O);P(6,29,O);P(10,29,O);
     // Arme: links hängt an der Kette, rechts liegt auf dem Knie
     bone(4,15,1,22,1);bone(1,22,-1,28,1);R(ox-2,oy+28,3,2,Bm);
     if(point){bone(13,15,21,13,1);R(ox+21,oy+12,2,2,Bm);bone(21,13,25,5,1);R(ox+24,oy+3,3,3,Bm);R(ox+26,oy+2,2,1,Bl)}else{bone(13,15,16,21,1);bone(16,21,20,23,1);R(ox+20,oy+22,3,2,Bm);}
     // Beine: eines angezogen, eines ausgestreckt
     bone(12,30,19,24,1);bone(19,24,22,34,1);R(ox+21,oy+35,4,2,Bm);
     bone(5,31,13,35,1);bone(13,35,24,37,1);R(ox+24,oy+36,4,2,Bm);
     for(let k=0;k<7;k++){P(-3+k,-3-Math.round(k*.4),'#5a5a5c');P(-3,-3+k,'#4a4a4c')}for(let k=1;k<5;k++)for(let q=0;q<=k;q++)P(-3+q,-3+k-q,(q+k)%2?'#505052':'#3e3e40');
     R(ox+27,oy+28,4,9,'#1c3426');R(ox+28,oy+25,2,3,'#1c3426');R(ox+28,oy+24,2,1,'#5a4628');R(ox+28,oy+29,1,6,'#3e6448');R(ox+26,oy+37,7,1,'rgba(0,0,0,.4)');
}
let kerkerBG=null,kerkerT=null;
const KERKER_P={VX:292,VY:74,FL:150,CH:170,XR:360,ZE:3.3,CELLS:[[1.0,1.62,92,30],[1.95,2.6,92,30]],TORCH:[[1.8,100],[2.8,100]]};
SCN.gefaengnis=function(t){const first=t===undefined;t=t||0;sd=71;
  const ell=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,col)}};
  // Kerkergang schräg gesehen: Fluchtpunkt rechts, Zellen in der linken Wand laufen in die Tiefe
  const KP=KERKER_P;
  if(!kerkerBG){const c=document.createElement('canvas');c.width=320;c.height=180;kerkerBG=c;G=c.getContext('2d');
    const {VX,VY,FL,CH,XR,ZE,CELLS}=KP,im=G.createImageData(320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const put=(x,y,r,g2,b)=>{const i=(y*320+x)*4;D[i]=r;D[i+1]=g2;D[i+2]=b;D[i+3]=255};
    const stoneC=(a,b,k)=>{const n=hsh(a,b);const base=n<.3?[96,86,92]:n<.6?[104,92,96]:n<.85?[88,80,88]:[110,100,98];return base.map(v=>v*(1+(hsh(a*7+k,b)-.5)*.1))};
    const cellAt=(z,h)=>{for(const [a,b,Hs,Ha] of CELLS){if(z<a||z>b)continue;const zc=(a+b)/2,w=(b-a)/2,top=Hs+Math.sqrt(Math.max(0,1-((z-zc)/w)**2))*Ha;if(h<=top)return {k:'in',a,b,h,top};if(h<=top+7)return {k:'ring',a,b,h,top}}return null};
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let col=null,z=1,light=0;
      const dpx=Math.max(1e-3,VX-x),zL=VX/dpx,hL=FL-VY-(y-VY)*zL;
      if(x<VX&&zL<ZE&&hL>=0&&hL<=CH){z=zL;// linke Wand mit Zellen
        const cl=cellAt(z,hL),pz=z*z/VX;
        if(cl&&cl.k==='in'){const dep=(cl.top-hL)/cl.top;col=hL<10?(hsh(x,y)<.5?[110,96,48]:[94,82,40]):[30+dep*4,24,34];if(hL>=10&&hL%8<z*1.1)col=[22,18,26]}
        else if(cl&&cl.k==='ring'){const sec=Math.floor(((z-cl.a)/(cl.b-cl.a))*9),edge=(hL-cl.top)<z*1||(hL-cl.top)>7-z*1;col=edge?[42,34,40]:sec===4?[176,164,168]:(sec%2?[142,130,136]:[133,122,128])}
        else{const course=Math.floor(hL/9),off=(course%2)*.04,u=(z+off)/.08,fy=hL%9,fu=u%1,mw=pz/.08*1.2,mort=fy<z*.9||fu<mw;col=mort?[34,28,32]:stoneC(Math.floor(u),course,1);if(!mort){if(fy>9-z*1.1)col=col.map(v=>v*1.32);else if(fy<z*1.9)col=col.map(v=>v*.68);else if(fu<mw*2.2)col=col.map(v=>v*1.15);else if(fu>1-mw*1.4)col=col.map(v=>v*.8);if(hsh(Math.floor(u)*3,course)<.12&&fy<4)col=[col[0]*.8,col[1]*1.02,col[2]*.78];const cr=hsh(Math.floor(u),course*7);if(cr<.1&&Math.abs(fu-.3-Math.sin(fy*.9)*.08)<mw*.8)col=col.map(v=>v*.55);const st=Math.sin(z*37)*.5+.5;if(st>.93&&hL<110&&hL>20)col=col.map(v=>v*(.78+.12*(hL%3===0)))}}}
      else{const zF=y>VY?(FL-VY)/(y-VY):1e9,xw=VX+(x-VX)*zF;
        if(zF<ZE&&xw>=0&&xw<=XR){z=zF;// Boden: Steinplatten
          const row=Math.floor(z/.16),off=(row%2)*15,cx=Math.floor((xw+off)/30),fz=(z/.16)%1,fx=((xw+off)/30)%1,pzz=z*z/(FL-VY)/.16,pxx=z/30;
          col=(fz<pzz*1.3||fx<pxx*1.2)?[34,28,32]:stoneC(cx,row,3);if(fz<pzz*2.6&&fz>=pzz*1.3)col=col.map(v=>v*1.3);else if(fz>1-pzz*1.5)col=col.map(v=>v*.7);else if(fx<pxx*2.6&&fx>=pxx*1.2)col=col.map(v=>v*1.12);if(hsh(cx,row*5)<.15&&Math.abs(fx-.5-Math.sin(fz*6+cx)*.15)<pxx)col=col.map(v=>v*.6);if(Math.hypot(x-212,(y-168)*3)<46&&hsh(x>>1,y)<.18)col=col.map(v=>v*1.35)}
        else{const zR=x>VX?(XR-VX)/(x-VX):1e9,hR=FL-VY-(y-VY)*zR;
          if(x>VX&&zR<ZE&&hR>=0&&hR<=CH){z=zR;const course=Math.floor(hR/9),u=(z+(course%2)*.04)/.08,pz=z*z/(XR-VX);col=((hR%9)<z*.9||(u%1)<pz/.08*1.2)?[42,34,40]:stoneC(Math.floor(u),course,5)}
          else{const zC=y<VY?(FL-VY-CH)/(y-VY):1e9,xc=VX+(x-VX)*zC;
            if(zC>0&&zC<ZE&&xc>=0&&xc<=XR){z=zC;const beam=(z%.5)<.09;col=beam?(((z%.5)<.02)?[120,80,44]:[74,46,26]):(hsh(Math.floor(xc/24),Math.floor(z/.2))<.5?[52,44,50]:[46,38,44])}
            else{z=ZE;// Stirnwand am Ende mit Tür
              const xe=VX+(x-VX)*ZE,he=FL-VY-(y-VY)*ZE,course=Math.floor(he/9),fy=he%9;col=(fy<ZE*.9||((xe+(course%2)*12)%24)<ZE*1.1)?[34,28,32]:stoneC(Math.floor((xe+(course%2)*12)/24),course,7);if(fy>9-ZE&&col[0]>40)col=col.map(v=>v*1.25)}}}}
      // Licht: Fackeln (Bildschirmraum, mit Tiefe kleiner), Nebel in der Tiefe
      let L=.42;for(const [tz,th] of KP.TORCH){const tx=VX-VX/tz,ty=VY+(FL-VY-th)/tz,rr=70/tz,d=Math.hypot(x-tx,(y-ty)*1.1);if(d<rr)L+=.75*(1-d/rr)**2}
      {const tx=300,ty=150,d=Math.hypot(x-tx,y-ty);if(d<30)L+=.25*(1-d/30)**2}
      // warme Lichtkegel der Fackeln auf dem Boden davor
      if(y>VY+4)for(const [tz,th] of KP.TORCH){const tx=VX-VX/tz+26/tz,ty=VY+(FL-VY)/tz+14/tz,d=Math.hypot((x-tx)/(1.9/Math.sqrt(tz)),(y-ty)*2.2);const rr=58/tz*1.4;if(d<rr)L+=.6*(1-d/rr)**1.6}
      L*=1/(1+.16*(z-1));const q=.06,lv=Math.floor(Math.min(1.15,L)/q+B4[(y&3)*4+(x&3)]/16)*q;
      put(x,y,Math.min(255,col[0]*lv*1.1),Math.min(255,col[1]*lv*.95),Math.min(255,col[2]*lv*.82))}
    G.putImageData(im,0,0);
    const sx=z=>VX-VX/z,sy=(z,h)=>VY+(FL-VY-h)/z,dim=(rgb,z,f=1)=>{const k=f*.62/(1+.16*(z-1));return `rgb(${rgb.map(v=>Math.round(v*k)).join(',')})`};
    // Mauerstärke: Laibung an der hinteren Bogenseite und Bogenunterseite (die Zellen liegen in einer dicken Mauer)
    for(const [a,b,Hs,Ha] of CELLS){const zc=(a+b)/2,w=(b-a)/2,top=z=>Hs+Math.sqrt(Math.max(0,1-((z-zc)/w)**2))*Ha,T=16;
      for(let h=0;h<top(b-.001);h+=.5){const y=Math.round(sy(b,h)),x1=Math.round(sx(b)),x0=Math.round(x1-T/b);for(let x=x0;x<x1;x++){const course=Math.floor(h/9),mort=(h%9)<b*.9||((x-x0)%Math.max(3,Math.round(9/b))===0);R(x,y,1,1,mort?dim([60,50,56],b):dim(stoneC(course,x-x0,9),b,1.25))}}
      for(let z=a;z<=b;z+=.002){const h=top(z),y=Math.round(sy(z,h)),x1=Math.round(sx(z)),x0=Math.round(x1-T/z);for(let x=x0;x<=x1;x++)R(x,y,1,Math.max(1,Math.round(1.2/z)),dim([84,74,80],z,.9))}
      // Sockel der Zelle: Schwelle aus Stein
      for(let z=a;z<=b;z+=.002){const y=Math.round(sy(z,0));R(Math.round(sx(z)),y-1,1,2,dim([120,108,112],z))}}
    // Ketten mit Fussfesseln an der Wand zwischen den Zellen
    for(const z of [1.83,2.77]){const x=Math.round(sx(z)),y=Math.round(sy(z,70)),s=1/z;for(let k=0;k<Math.round(22*s);k++)R(x+(k%2),y+k,1,1,k%3?'#4a4a56':'#7a7a88');R(x-Math.round(2*s),y+Math.round(22*s),Math.max(2,Math.round(5*s)),Math.max(1,Math.round(2*s)),'#5a5a66')}
    // Schlüsselbund am Haken über dem Tisch, Fass, Bank, Knochen, Spinnweben
    for(let k=0;k<10;k++){R(VX-40+k*3,Math.round(sy(5,CH))+k,1,1,'#8a8a8a66');R(VX-40+k*4,Math.round(sy(5,CH)),1,k,'#8a8a8a44')}

    // ---- Wendeltreppe aus Stein am Ende des Gangs: Rundbogen, gekrümmte Turmwand, Spindel, keilförmige Stufen, Fackel ----
    {const z=KP.ZE,mid=Math.round((sx(z)+VX+(XR-VX)/z)/2)+4,L=mid-19,Rt=mid+19,cx=mid,yb=Math.round(sy(z,0)),ys=Math.round(sy(z,74)),rx=(Rt-L)/2,top=y0=>ys-Math.round(Math.sqrt(Math.max(0,1-((y0-cx)/rx)**2))*rx*.55);
     const inOp=(x,y)=>x>=L&&x<=Rt&&y<=yb&&y>=top(x),Pp=(x,y,c)=>{if(inOp(x,y))R(x,y,1,1,c)};
     const NX=Rt-11,NW=7,TX=NX-1,TY=yb-21;
     const lit=(x,y)=>Math.max(0,1-Math.hypot(x-TX,(y-TY)*1.1)/30);
     const col=(c,f)=>`rgb(${Math.min(255,Math.round(c[0]*f))},${Math.min(255,Math.round(c[1]*f*.93))},${Math.min(255,Math.round(c[2]*f*.82))})`;
     // Treppenschacht: gekrümmte Aussenwand aus Steinlagen, dunkel, nur von der Fackel beleuchtet
     for(let y=top(cx)-1;y<=yb;y++)for(let x=L;x<=Rt;x++){if(!inOp(x,y))continue;const u=(x-L)/(Rt-L)*2-1,yy=y+Math.round(u*u*4),course=Math.floor(yy/5),off=(course%2)*5,mort=yy%5===0||(x+off)%9===0,n=hsh(Math.floor((x+off)/9),course),f=.16+lit(x,y)*.85;
       R(x,y,1,1,mort?col([40,30,30],.6+f*.6):col([[110,96,92],[120,104,98],[100,88,86]][Math.floor(n*3)],f))}
     // Stufen: steigen von vorne links nach hinten rechts um die Spindel, oben im Dunkeln
     const N=8;for(let k=N-1;k>=0;k--){const y=yb-k*4,xl=L+1+Math.round(k*1.6+k*k*.18),xr=NX;if(xl>=xr-1)continue;const fade=Math.max(.15,1-k/(N-.5));
       for(let x=xl;x<xr;x++){const lw=lit(x,y-2),e=(x===xl?.6:1);
         Pp(x,y-3,col([178,160,144],((.22+lw*.95)*fade+.04)*e));Pp(x,y-2,col([150,134,122],((.18+lw*.8)*fade+.03)*e));
         Pp(x,y-1,col([92,80,76],((.14+lw*.6)*fade+.02)*e));Pp(x,y,col([78,68,66],((.12+lw*.5)*fade+.02)*e))}
       for(let q=-3;q<=0;q++)Pp(xl-1,y+q,'#120c10');
       if(k<4)for(let x=xl+2;x<xr-1;x+=5+((x*7+k)%3))Pp(x,y-1,col([40,32,32],1))}
     // Spindel: runder Steinpfeiler, links von der Fackel beleuchtet
     for(let y=top(NX)-1;y<=yb;y++)for(let x=NX;x<NX+NW;x++){if(!inOp(x,y))continue;const u=(x-NX)/(NW-1),sh=.25+.75*Math.max(0,Math.cos((u+.15)*1.5)),f=sh*(.25+lit(x,y)*.95),seam=(yb-y)%6===0;
       R(x,y,1,1,seam?col([40,30,30],.5+f*.5):col([140,124,114],f))}
     for(let y=top(NX);y<=yb;y++)Pp(NX+NW,y,'#0e0a0c');
     // Hauch von Licht aus dem oberen Stockwerk
     {const gl=G.createLinearGradient(0,top(cx)-2,0,top(cx)+14);gl.addColorStop(0,'rgba(255,210,150,.22)');gl.addColorStop(1,'rgba(255,210,150,0)');G.save();G.beginPath();for(let x=L;x<=Rt;x++)G.lineTo(x,top(x));G.lineTo(Rt,top(cx)+14);G.lineTo(L,top(cx)+14);G.closePath();G.clip();G.fillStyle=gl;G.fillRect(L,top(cx)-2,Rt-L+1,16);G.restore()}
     // Fackelhalter: Eisenring um die Spindel, Fackel an ihrer beleuchteten Seite
     R(NX-1,TY+5,NW+2,1,'#2e2e36');R(NX-1,TY+6,NW+2,1,'#4a4a56');R(TX-1,TY+3,2,2,'#2e2e36');R(TX-1,TY,2,6,'#5a3a1e');R(TX-1,TY,1,6,'#7a5030');R(TX-2,TY-1,4,2,'#3a2a1a');
     // Rundbogen aus Keilsteinen mit Schlussstein, Gewände (gedämpft wie die Wände)
     for(let x=L-5;x<=Rt+5;x++)for(let y=top(cx)-6;y<=yb;y++){const inner=inOp(x,y)||(x>=L&&x<=Rt&&y>=ys);if(inner)continue;const dx=(x-cx)/(rx+5),dy=(ys-y)/((rx+5)*.55),r=Math.hypot(dx,Math.max(0,dy));if(y<ys&&r>1)continue;if(y>=ys&&(x<L-5||x>Rt+5))continue;
       const lw=Math.max(0,1-Math.hypot(x-TX,y-TY)/40)*.5;let c;if(y<ys){const a=Math.atan2(Math.max(0,dy),dx),sec=Math.floor(a/(Math.PI/9)),edge=Math.abs((a/(Math.PI/9))%1)<.12;c=edge?'#1c161a':col(sec===4?[118,106,100]:(sec%2?[100,90,86]:[92,82,78]),.72+lw)}else{const row=Math.floor((yb-y)/6),edge=(yb-y)%6===0;c=edge?'#1c161a':col(row%2?[100,90,86]:[92,82,78],.62+lw)}R(x,y,1,1,c)}
     KP.stair=[TX,TY-1]}
    // Lichtschacht in der Decke: vergittertes Loch, Nachthimmel, Mondfleck auf dem Boden
    {const z0=1.55,z1=1.95,xa=150,xb=205,P=(xw,z,h)=>[VX+(xw-VX)/z,VY+(FL-VY-h)/z];const q=[P(xa,z0,CH),P(xb,z0,CH),P(xb,z1,CH),P(xa,z1,CH)];
     G.fillStyle='#0c1230';G.beginPath();q.forEach(([a,b],i)=>i?G.lineTo(a,b):G.moveTo(a,b));G.closePath();G.fill();G.fillStyle='#1a2a5a';G.fillRect(Math.round((q[0][0]+q[1][0])/2),Math.round(q[0][1])+1,1,1);
     for(let k=0;k<=4;k++){const xw=xa+(xb-xa)*k/4,[a1,b1]=P(xw,z0,CH),[a2,b2]=P(xw,z1,CH);G.strokeStyle='#2a2a34';G.lineWidth=1;G.beginPath();G.moveTo(a1,b1);G.lineTo(a2,b2);G.stroke()}
     for(const zz of [z0,(z0+z1)/2,z1]){const [a1,b1]=P(xa,zz,CH),[a2,b2]=P(xb,zz,CH);G.strokeStyle='#3a3a44';G.beginPath();G.moveTo(a1,b1);G.lineTo(a2,b2);G.stroke()}
     const f=[P(xa+8,z0+.05,0),P(xb+8,z0+.05,0),P(xb+8,z1+.05,0),P(xa+8,z1+.05,0)];G.fillStyle='rgba(150,180,240,.16)';G.beginPath();f.forEach(([a,b],i)=>i?G.lineTo(a,b):G.moveTo(a,b));G.closePath();G.fill();
     KP.shaft={q,f}}
    // ---- Tisch des Kerkermeisters vorne rechts: schwere Bohlen, Zarge, Beine mit Querstrebe; Buch, Feder, Tintenfass, Kerze, Krug, Brot, Schlüsselbund ----
    kerkerTisch(R);KP.candle=[283,138];
    // ---- Skelett eines Piraten: an die Zellenwand gelehnt, ein Knie angezogen, Arm am Ring angekettet, Dreispitz mit Totenkopf ----
    knochenBen(10,103,false);
    // Eimer in der eigenen Zelle
    R(50,130,8,7,'#5a3a22');R(50,130,8,1,'#7a5030');R(51,132,6,1,'#3a2414');
    for(const [tz,th] of KP.TORCH){const s=1/tz,x=Math.round(VX-VX/tz),y=Math.round(VY+(FL-VY-th)/tz);R(x-Math.round(1*s*1.3),y,Math.max(1,Math.round(3*s)),Math.round(14*s),'#3a2414');R(x-Math.round(3*s),y+Math.round(12*s),Math.round(7*s),Math.max(1,Math.round(2*s)),'#3a3a44')}
    // Pfütze, Strohhalme, Tisch des Kerkermeisters vorne rechts
    ell(212,168,24,4,'#2a3644');ell(212,168,20,3,'#3a4a5a');R(198,167,10,1,'#9aaabb');R(214,169,6,1,'#6a7a8a');
    for(let k2=0;k2<10;k2++){const x=Math.round(hsh(k2,91)*200)+110,y=150+Math.round(hsh(91,k2)*26);R(x,y,3,1,'#a89040')}
    // Strohbüschel vor den Zellen, Eimer, Kette am Boden
    for(const [cx,cy2,n] of [[84,158,26],[150,140,14],[236,132,10]])for(let k2=0;k2<n;k2++){const a=hsh(k2,cx)*Math.PI,l=2+Math.round(hsh(cx,k2)*4),x=cx+Math.round((hsh(k2*3,cy2)-.5)*n*1.1),y=cy2+Math.round((hsh(cy2,k2*3)-.5)*5);for(let i=0;i<l;i++)R(Math.round(x+Math.cos(a)*i),Math.round(y-Math.sin(a)*i*.4),1,1,k2%3?'#a89040':'#c8b058')}
    {const bx=104,by=168;ell(bx+6,by+11,9,2,'rgba(10,6,6,.5)');R(bx,by,13,11,'#5a4028');R(bx-1,by,15,2,'#7a5a38');R(bx,by+4,13,1,'#3a3a44');R(bx,by+8,13,1,'#3a3a44');R(bx+1,by+2,1,8,'#7a5a38');R(bx+11,by+2,2,8,'#3a2414');R(bx+1,by+1,11,1,'#2a1a10');
     for(let k2=0;k2<6;k2++)R(bx+1+k2*2,by-3+Math.abs(k2-2.5)|0,1,1,'#6a6a74')}
    for(let k2=0;k2<15;k2++){const x=150+k2*3,y=174+Math.round(Math.sin(k2/2.2)*1.6);R(x,y,3,2,k2%2?'#4a4a56':'#6a6a78');R(x+(k2%2),y,1,1,'#8a8a96')}R(195,171,4,5,'#3a3a44');R(196,172,2,3,'#1a1a20')
    G=g}
  g.drawImage(kerkerBG,0,0);
  // Fackeln mit flackernder Flamme
  {const flame=(fx,fy,s,ph)=>{const f=ph%6,H=[7,9,8,10,7,9][f]*s*1.4,W=Math.max(2,Math.round(4.5*s*1.3)),sway=[0,1,0,-1,0,1][f];
     for(let k=0;k<H;k++){const u=k/H,w=Math.max(1,Math.round(W*(1-u*u)*(u<.25?.8+u:1))),x=Math.round(fx-w/2+sway*u*u*2),y=Math.round(fy-k);R(x,y,w,1,u<.35?'#ffe8a0':u<.7?'#ff9a30':'#d84a20');if(u<.5&&w>2)R(x+1,y,w-2,1,'#fff6d0')}
     for(let q=0;q<2;q++){const a=((ph*3+q*7)%14)/14,sx2=Math.round(fx+Math.sin(ph*.7+q*2)*3*s),sy2=Math.round(fy-H-a*14*s);if(a<.8)R(sx2,sy2,1,1,a<.4?'#ffd060':'#ff7a30')}};
   for(const [tz,th] of KERKER_P.TORCH){const s=1/tz,fx=Math.round(KERKER_P.VX-KERKER_P.VX/tz),fy=Math.round(KERKER_P.VY+(KERKER_P.FL-KERKER_P.VY-th)/tz);flame(fx,fy,s,t+fx)}}
  {const KP=KERKER_P,fl=.75+Math.sin(t/1.7)*.15+Math.sin(t*1.3)*.08+((t*7)%5)/30;
   const glow=(x,y,r,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(255,170,70,${(a*fl).toFixed(3)})`);gr.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
   for(const [tz,th] of KP.TORCH){const x=KP.VX-KP.VX/tz,y=KP.VY+(KP.FL-KP.VY-th)/tz;glow(x,y-6/tz,(40+Math.sin(t/2+tz)*4)/tz,.34);glow(x,y-6/tz,14/tz,.35)}
   if(KP.stair){const [x,y]=KP.stair,f=t%6,H=[4,5,4,6,4,5][f];glow(x,y-3,18,.4);for(let k=0;k<H;k++){const w=k<H*.6?2:1;R(x-(w>>1)+(k>H*.6&&f%2?1:0),y-k,w,1,k<2?'#ffe8a0':k<H-1?'#ff9a30':'#d84a20')}}
   if(KP.shaft){const {q,f}=KP.shaft,pts=[q[0],q[1],q[2],q[3],f[0],f[1],f[2],f[3]],hull=(P)=>{P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of P.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))};
     const HL=hull(pts),gr=g.createLinearGradient(0,q[0][1],0,f[0][1]);gr.addColorStop(0,'rgba(160,190,250,.20)');gr.addColorStop(1,'rgba(160,190,250,.06)');g.fillStyle=gr;g.beginPath();HL.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();
     for(let i=0;i<14;i++){const u=((i*.137+t*.003*(1+i%3*.3))%1),k=hsh(i,3),xa=q[0][0]+(q[1][0]-q[0][0])*k,xb=f[0][0]+(f[1][0]-f[0][0])*k,x=Math.round(xa+(xb-xa)*u+Math.sin(t/14+i)*2),y=Math.round(q[0][1]+(f[0][1]-q[0][1])*u);if(((t>>1)+i)%4)R(x,y,1,1,i%2?'#b8c8f0':'#dce4ff')}}
   if(KP.candle){const [x,y]=KP.candle,f=(t>>1)%3;glow(x,y-2,12,.3);R(x,y-3-(f>1?1:0),2,3,'#ffb040');R(x,y-4-f%2,1,2,'#fff0b0')}}
  // Fackelschein spiegelt sich zitternd in der Pfütze
  {const f=t%4;R(203+(f>>1),167,2,1,'rgba(255,170,80,.55)');R(206-(f&1),168,3,1,'rgba(255,200,110,.4)');R(220+(f&1),168,2,1,'rgba(255,170,80,.3)')}
  // Tropfen fällt von der Decke in die Pfütze, Ringe breiten sich aus
  {const per=34,ph=t%per;if(ph<10){const y=12+Math.round(ph*ph*1.55);if(y<166)R(212,y,1,2,'#9ab0c8')}else if(ph<22){const r=(ph-10)*1.6,a=1-(ph-10)/12;g.strokeStyle=`rgba(170,190,210,${a.toFixed(2)})`;g.lineWidth=1;g.beginPath();g.ellipse(212.5,167.5,r,r*.25,0,0,7);g.stroke()}if(ph===10&&scene==='gefaengnis'&&typeof splay==='function')splay('tropfen',.35,.9+Math.random()*.2)}
  // ab und zu rasseln irgendwo Ketten
  if(scene==='gefaengnis'&&typeof splay==='function'&&Math.random()<.004)splay(Math.random()<.5?'ketten':'ketten2',.3+Math.random()*.15,.9+Math.random()*.2);
  // mehrere Ratten huschen umher: rennen, halten an, schnuppern, laufen weiter (auch in den Zellen)
  {const rat=(x,y,dir,ph,run)=>{x=Math.round(x);const F=dir>0?(a,b,w,h,c)=>R(x+a,y+b,w,h,c):(a,b,w,h,c)=>R(x-a-w+1,y+b,w,h,c),leg=run?ph%2:0,sn=!run&&(ph>>1)%2;
     F(0,0,7,3,'#6a5e66');F(1,-1,5,1,'#8a7e86');F(0,2,7,1,'#4a4048');F(6,sn?-1:0,3,2,'#7a6e76');F(6,sn?-2:-1,1,1,'#9a8e96');F(8,sn?-1:0,1,1,'#ffb0b8');F(7,sn?-1:0,1,1,'#1a1a1a');
     F(-4,1+(ph%3===0?0:1),4,1,'#6a5a60');F(-6,2+(ph%2),2,1,'#6a5a60');F(1+leg,3,1,1,'#2a2228');F(4-leg,3,1,1,'#2a2228')};
   const R3=[[0,240,10,330,173,1.6],[57,190,300,-10,160,1.1],[121,260,40,100,131,.5]];
   R3.forEach(([o,per,x0,x1,y,sp],k)=>{const ph=(t+o)%per,dur=Math.abs(x1-x0)/(4*sp)*1.6;if(ph>=dur+30)return;const u=Math.min(1,ph/dur),stop=(ph>dur*.45&&ph<dur*.45+14),uu=u<.45?u:(stop?.45:Math.min(1,u)),x=x0+(x1-x0)*(ph<dur*.45?ph/dur:stop?.45:(ph-14)/dur);
     if(ph>dur+14)return;rat(x,y,x1>x0?1:-1,t+k,!stop)})}
  if(first&&!RM){clearInterval(kerkerT);let k=0;kerkerT=setInterval(()=>{if(scene!=='gefaengnis'){clearInterval(kerkerT);return}SCN.gefaengnis(++k)},140)}
};
// Tisch und Hocker des Kerkermeisters; wird im Hintergrund und auf einer Vordergrund-Ebene gezeichnet, damit Brutus dahinter gehen kann
function kerkerTisch(R){const x0=258,x1=318,yt=138,yf=147,ell2=(cx,cy,rx,ry,c)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,c)}};
     ell2(288,177,34,4,'rgba(10,6,8,.55)');
     for(const [lx,ly,h,c] of [[x0+8,yf,16,'#3e2614'],[x1-10,yf,16,'#3e2614']])R(lx,ly,4,h,c);
     for(let y=yt;y<yf;y++){const k=(y-yt)/(yf-yt),xa=Math.round(x0+6-k*6),xb=Math.round(x1-4+k*2);for(let x=xa;x<xb;x++){const pl=Math.floor((y-yt)/3),gap=(y-yt)%3===2,gr=Math.sin(x*.7+pl*3)>.82;R(x,y,1,1,gap?'#3a2212':gr?'#6a4224':pl%2?'#7e5232':'#8a5a36')}}
     R(x0+6,yt,x1-x0-10,1,'#b0804c');R(x0,yf,x1-x0+2,1,'#c08a52');R(x0,yf+1,x1-x0+2,5,'#5a3a1e');R(x0,yf+1,x1-x0+2,1,'#7a5030');R(x0,yf+5,x1-x0+2,1,'#2a180c');
     for(const lx of [x0+1,x1-4]){R(lx,yf+6,5,24,'#4a2e18');R(lx,yf+6,1,24,'#7a5030');R(lx+4,yf+6,1,24,'#2a180c')}R(x0+5,yf+22,x1-x0-8,3,'#4a2e18');R(x0+5,yf+22,x1-x0-8,1,'#6a4426');
     // aufgeschlagenes Buch mit Zeilen und Feder im Tintenfass
     R(266,139,22,6,'#e8dcc0');R(276,139,2,6,'#b8a888');R(266,145,22,1,'#6a5a40');for(let k=0;k<3;k++){R(268,140+k*2,7,1,'#8a7a60');R(279,140+k*2,7,1,'#8a7a60')}R(265,139,1,6,'#5a2a1a');R(288,139,1,6,'#5a2a1a');
     R(291,139,4,4,'#1a1a22');R(291,139,4,1,'#4a4a56');R(293,131,1,8,'#e8e4dc');R(292,131,2,3,'#ffffff');
     // Zinnkrug, Brotlaib, Kerze auf Teller
     R(298,134,7,8,'#7a7a88');R(298,134,7,1,'#b8b8c4');R(299,135,1,6,'#a8a8b4');R(305,136,2,4,'#7a7a88');R(298,141,7,1,'#4a4a56');
     ell2(311,142,5,2,'#a8743a');ell2(311,141,4,1,'#c8904e');R(309,141,1,1,'#e0b070');
     ell2(283,146,4,1,'#8a8a96');R(282,139,3,7,'#efe6d2');R(282,139,1,7,'#ffffff');R(284,142,1,3,'#d8ccb0');
     // Schlüsselbund hängt über die Tischkante
     for(let a=0;a<12;a++)R(272+Math.round(Math.cos(a*.52)*3),151+Math.round(Math.sin(a*.52)*3),1,1,'#c8a050');R(270,153,1,6,'#a88040');R(274,154,1,5,'#a88040');R(270,158,2,1,'#a88040');R(274,158,2,1,'#a88040');
     // Hocker
     R(236,156,16,3,'#6a4426');R(236,156,16,1,'#8a5a36');R(237,159,2,14,'#4a2e18');R(249,159,2,14,'#4a2e18');ell2(244,174,9,2,'rgba(10,6,8,.45)');
}
// Gitter über den Zellen, vor den Gefangenen und hinter dem Kerkermeister
function kerkerGitter(){let c=$('kerkerFG');if(!c){c=document.createElement('canvas');c.id='kerkerFG';c.width=320;c.height=180;c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:4';layer.appendChild(c)}
  const x=c.getContext('2d'),keep=G;G=x;x.clearRect(0,0,320,180);const {VX,VY,FL,CELLS}=KERKER_P,sx=z=>VX-VX/z,sy=(z,h)=>VY+(FL-VY-h)/z;
  for(const [a,b,Hs,Ha] of CELLS){const zc=(a+b)/2,w=(b-a)/2,top=z=>Hs+Math.sqrt(Math.max(0,1-((z-zc)/w)**2))*Ha;
    for(let z=a+.035;z<b-.02;z+=.065){const X=Math.round(sx(z)),y0=Math.round(sy(z,0)),y1=Math.round(sy(z,top(z)-2)),bw=Math.max(1,Math.round(2.4/z));R(X,y1,bw,y0-y1,'#3a3a44');R(X,y1,1,y0-y1,'#6a6a78')}
    for(const hh of [18,80]){for(let z=a;z<b;z+=.004){const X=Math.round(sx(z)),Y=Math.round(sy(z,hh));R(X,Y,1,Math.max(1,Math.round(3/z)),'#3a3a44');R(X,Y,1,1,'#6a6a78')}}}
  {const z=1.5,X=Math.round(sx(z)),Y=Math.round(sy(z,56));R(X-3,Y,7,9,'#5a4a3a');R(X-2,Y+1,5,7,'#8a7a4a');R(X,Y+3,1,3,'#1a1a1a')}
  G=keep}
ENTER.gefaengnis=function(){const s=S(),me=()=>P()?esc(db.cur):_`Du`;layer.classList.add('night');
  const pl=player(64,140);if(typeof splay==='function')setTimeout(()=>splay('kerkertuer',.7),150);
  // in der Zelle im Profil, Blick zum Gang: wirkt hinter dem Gitter natürlicher
  if(LPC.ok&&LPC.okR&&P()){const e=Object.assign({},DEF,P().eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];setTimeout(()=>{if(scene==='gefaengnis'&&pl.isConnected){pl.style.backgroundImage=`url(${stripR(e)})`;pl.style.backgroundPosition='0 0'}},1600)}
  const si=sprite(NPC.silas.eq,162,109,'silas');si.id='silas';si.style.width='8.5%';layer.appendChild(si);
  const br=sprite(NPC.brutus.eq,120,166,'brutus');br.id='brutus';br._eq=NPC.brutus.eq;br.style.zIndex=5;br.style.width='21%';layer.appendChild(br);if(typeof npcAnim==='function'){npcAnim(si,'silas',{scene:'gefaengnis'});npcAnim(br,'brutus',{scene:'gefaengnis'})}
  kerkerGitter();
  {let c=$('kerkerTi');if(!c){c=document.createElement('canvas');c.id='kerkerTi';c.width=320;c.height=180;c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:6'}layer.appendChild(c);
   const x=c.getContext('2d');x.clearRect(0,0,320,180);kerkerTisch((a,b,w,h,col)=>{if(col.startsWith('rgba'))return;x.fillStyle=col;x.fillRect(a,b,w,h)})}
  // der Kerkermeister geht vor den Zellen auf und ab
  if(!RM){let dir=1;const step=()=>{if(scene!=='gefaengnis'||!br.isConnected)return;if(br.dataset.talk){setTimeout(step,1500);return}const x1=dir>0?290:100;dir=-dir;figWalk(br,x1,4400,()=>setTimeout(step,1600+Math.random()*1800))};setTimeout(step,1200)}
  const silas=()=>{if(typeof npcGeste==='function')npcGeste('silas');const n=s.silasTalk||0;s.silasTalk=n+1;save();
    say(NPC.silas.name,_`Was willst du? Ich bin zu beschäftigt, einen <b>Fluchtplan</b> auszuhecken, um mit dir zu reden.`,n===0?[[_`Weiter`,ende]]:[])};
  const ende=()=>{say(_`Erzähler`,_`<b>Fortsetzung folgt!</b> Hier endet das Abenteuer vorläufig. Bald geht es weiter: Kannst du mit Silas aus dem Kerker fliehen?`,[[_`Weiter`,kerkerEnde]])};
  const BR=[_`Ruhe da drin! Noch ein Wort und es gibt nur Wasser und altes Brot!`,_`Glotz nicht so! Aus diesem Kerker ist noch keiner entkommen.`,_`Der Gouverneur entscheidet morgen, was mit dir passiert. Hehehe.`,_`Was ist? Willst du Ärger?`];
  hot(140,50,46,62,'Rede mit dem Gefangenen Silas',silas);
  hot(Math.round(KERKER_P.VX-KERKER_P.VX/1.5)-6,Math.round(KERKER_P.VY+(KERKER_P.FL-KERKER_P.VY-56)/1.5)-3,12,16,'Untersuche das Schloss',()=>say(me(),s.kamm?_`Ein dickes, rostiges Schloss. Die Zähne von Figaros Läusekamm verbiegen sich nie... Ob man damit das Schloss knacken könnte? Aber nicht, solange Brutus hier herumläuft.`:_`Ein dickes, rostiges Schloss. Mit blossen Händen geht da gar nichts.`));
  const bh=hot(100,110,40,66,'Rede mit dem Kerkermeister Brutus',()=>{if(typeof npcGeste==='function')npcGeste('brutus');say(NPC.brutus.name,pick(BR))});bh.style.zIndex=6;
  const follow=setInterval(()=>{if(scene!=='gefaengnis'||!br.isConnected){clearInterval(follow);return}const r=br.getBoundingClientRect(),st=$('stage').getBoundingClientRect();if(!st.width)return;bh.style.left=((r.left-st.left+r.width*.25)/st.width*100)+'%'},150);
  hot(12,106,26,40,'Ein Skelett mit Piratenhut',()=>say(me(),_`Ein Skelett mit einem alten <b>Piratenhut</b>... Wer hier wohl vor mir gesessen hat? Hoffentlich ende ich nicht genauso.`));
  if(!s.kerkerHi){s.kerkerHi=true;save();setTimeout(()=>say(_`Erzähler`,_`Die Wachen werfen dich in eine Zelle im <b>Kerker des Gouverneurs</b>. Krachend fällt die Gittertür ins Schloss.`,[[_`Weiter`,()=>say(me(),_`Na toll. Und jetzt? In der Zelle nebenan sitzt jemand... und in meiner Ecke liegt ein Skelett mit Piratenhut.`,[[_`Weiter`,kerkerEnde]])]]),400)}
};

// Bildschirm am vorläufigen Ende: neue Kapitel kommen bald, Logbuch zum Weiterüben
function kerkerEnde(){['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});let o=$('endOv');if(!o){o=document.createElement('div');o.id='endOv';o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  o.innerHTML=`<div class="dlg" style="max-width:480px;text-align:center"><h2 style="margin-top:0">${_`Fortsetzung folgt!`}</h2>
   <p>${_`Hier endet das Abenteuer vorläufig. <b>Neue Kapitel kommen bald:</b> Kannst du mit Silas aus dem Kerker fliehen?`}</p>
   <p>${_`Bis dahin kannst du im <b>Logbuch</b> alle Kapitel, die du schon gelöst hast, wieder öffnen und weiter üben. Jede richtige Aufgabe bringt eine Dublone.`}</p>
   <div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button class="main" id="endLog">${_`Logbuch öffnen`}</button><button id="endOk">${_`Im Kerker bleiben`}</button></div></div>`;
  o.classList.add('show');const close=()=>o.classList.remove('show');$('endOk').onclick=close;$('endLog').onclick=()=>{close();openLog()};$('endOk').focus()}
