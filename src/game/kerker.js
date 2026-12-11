// ---- Verhaftung in der Taverne und Kerker des Gouverneurs (vorläufiges Ende des Spiels) ----
NPC.silas={name:'Silas',eq:{figur:'A',haut:'olive',frisur:'unkempt',haar:'black',bart:'none',shirt:'weste',farbe:'gray',hose:'dunkel',schuhe:'none'}};
NPC.brutus={name:'Kerkermeister Brutus',eq:{figur:'A',haut:'bronze',frisur:'dreadlocks_long',haar:'black',bart:'walrus',shirt:'weste',farbe:'black',guertel:'doppel',hose:'dunkel',schuhe:'stiefel',schultern:'none'}};
function verhaftung(){const s=S();if(s.verhaftet||!$('stage'))return;busy=true;
  wachenZeigen();const ws=[0,1,2].map(i=>document.getElementById('wache'+i)).filter(Boolean);
  ws.forEach((f,i)=>{const x1=parseFloat(f.style.left)*3.2;f.style.left=(-30/3.2)+'%';f.classList.remove('kratz','stampf');setTimeout(()=>figWalk(f,x1,1300),i*200)});
  setTimeout(()=>{busy=false;const W=_`Sergeant der Wache`;
    say(W,s.kamm?_`Halt! Im Namen des Gouverneurs! Aus Figaros Laden ist ein stählerner <b>Läusekamm</b> verschwunden, und du warst als Letzter dort. Abführen!`:_`Halt! Im Namen des Gouverneurs! Du stellst ohne Erlaubnis eine <b>Piratencrew</b> zusammen. Das ist verboten. Abführen!`,
      [[_`Aber ich...!`,()=>{s.verhaftet=true;save();quest();const d=$('dark');d.style.transition='background 1s';d.style.background='#000';setTimeout(()=>{d.style.transition='';go('gefaengnis')},1100)}]])},1900)}
let kerkerBG=null,kerkerT=null;
const KERKER_P={VX:292,VY:74,FL:150,CH:170,XR:360,ZE:7,CELLS:[[1.0,1.62,92,30],[1.95,2.55,92,30],[2.9,3.45,92,30]],TORCH:[[1.8,100],[2.73,100],[3.75,100]]};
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
        else{const course=Math.floor(hL/9),off=(course%2)*.04,u=(z+off)/.08,mort=(hL%9)<z*.9||((u%1)<pz/.08*1.2);col=mort?[42,34,40]:stoneC(Math.floor(u),course,1)}}
      else{const zF=y>VY?(FL-VY)/(y-VY):1e9,xw=VX+(x-VX)*zF;
        if(zF<ZE&&xw>=0&&xw<=XR){z=zF;// Boden: Steinplatten
          const row=Math.floor(z/.16),off=(row%2)*15,cx=Math.floor((xw+off)/30),fz=(z/.16)%1,fx=((xw+off)/30)%1,pzz=z*z/(FL-VY)/.16,pxx=z/30;
          col=(fz<pzz*1.3||fx<pxx*1.2)?[42,34,40]:stoneC(cx,row,3);if(fz<pzz*2.4&&fz>=pzz*1.3)col=col.map(v=>v*1.25)}
        else{const zR=x>VX?(XR-VX)/(x-VX):1e9,hR=FL-VY-(y-VY)*zR;
          if(x>VX&&zR<ZE&&hR>=0&&hR<=CH){z=zR;const course=Math.floor(hR/9),u=(z+(course%2)*.04)/.08,pz=z*z/(XR-VX);col=((hR%9)<z*.9||(u%1)<pz/.08*1.2)?[42,34,40]:stoneC(Math.floor(u),course,5)}
          else{const zC=y<VY?(FL-VY-CH)/(y-VY):1e9,xc=VX+(x-VX)*zC;
            if(zC>0&&zC<ZE&&xc>=0&&xc<=XR){z=zC;const beam=(z%.5)<.09;col=beam?(((z%.5)<.02)?[120,80,44]:[74,46,26]):(hsh(Math.floor(xc/24),Math.floor(z/.2))<.5?[52,44,50]:[46,38,44])}
            else{z=ZE;// Stirnwand am Ende mit Tür
              const xe=VX+(x-VX)*ZE,he=FL-VY-(y-VY)*ZE,door=xe>150&&xe<210&&he<80;col=door?((xe>156&&xe<204&&he<74)?[74,46,26]:[42,34,40]):stoneC(Math.floor(xe/24),Math.floor(he/9),7);if(door&&he<3)col=[255,200,110]}}}}
      // Licht: Fackeln (Bildschirmraum, mit Tiefe kleiner), Nebel in der Tiefe
      let L=.42;for(const [tz,th] of KP.TORCH){const tx=VX-VX/tz,ty=VY+(FL-VY-th)/tz,rr=70/tz,d=Math.hypot(x-tx,(y-ty)*1.1);if(d<rr)L+=.75*(1-d/rr)**2}
      {const tx=300,ty=150,d=Math.hypot(x-tx,y-ty);if(d<30)L+=.25*(1-d/30)**2}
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
    // Treppe am Ende des Gangs hinauf zum Ausgang, oben warmes Licht
    {const z=KP.ZE,x0=Math.round(sx(z))+12,x1=Math.round(VX+(XR-VX)/z)-4,yF=Math.round(sy(z,0)),yC=Math.round(sy(z,CH));
     R(x0,yC+3,x1-x0,yF-yC-3,'#120c10');for(let k=0;k<7;k++){const sxk=x0+2+k*Math.round((x1-x0-6)/7),syk=yF-1-k*3;R(sxk,syk,x1-sxk,3,k%2?'#3a3034':'#443a3e');R(sxk,syk,x1-sxk,1,'#6a5a5a')}
     const gr=G.createLinearGradient(0,yC,0,yC+14);gr.addColorStop(0,'rgba(255,200,110,.55)');gr.addColorStop(1,'rgba(255,200,110,0)');G.fillStyle=gr;G.fillRect(x1-14,yC+3,14,14);R(x1-10,yC+3,8,1,'#ffd890');
     R(x0-1,yC+2,1,yF-yC-2,'#2a2228');R(x0,yC+2,x1-x0,1,'#2a2228')}
    // Ketten mit Fussfesseln an der Wand zwischen den Zellen
    for(const z of [1.83,2.77]){const x=Math.round(sx(z)),y=Math.round(sy(z,70)),s=1/z;for(let k=0;k<Math.round(22*s);k++)R(x+(k%2),y+k,1,1,k%3?'#4a4a56':'#7a7a88');R(x-Math.round(2*s),y+Math.round(22*s),Math.max(2,Math.round(5*s)),Math.max(1,Math.round(2*s)),'#5a5a66')}
    // Schlüsselbund am Haken über dem Tisch, Fass, Bank, Knochen, Spinnweben
    R(300,118,1,6,'#3a3a44');for(let a2=0;a2<10;a2++)R(300+Math.round(Math.cos(a2*.63)*3),126+Math.round(Math.sin(a2*.63)*3),1,1,'#c8a050');R(298,128,1,5,'#a88040');R(302,129,1,5,'#a88040');
    {const bx=262,by=128;R(bx,by,14,18,'#4a2e18');R(bx+1,by-1,12,20,'#4a2e18');R(bx+2,by,2,18,'#6a4426');R(bx,by+4,14,1,'#3a3a44');R(bx,by+13,14,1,'#3a3a44');R(bx+1,by-1,12,1,'#7a5030')}
    R(228,140,30,3,'#5a3a20');R(228,140,30,1,'#7a5030');R(230,143,2,8,'#3a2414');R(254,143,2,8,'#3a2414');
    for(const [x,y] of [[150,166],[176,172],[96,176]]){R(x,y,6,1,'#c8c0a8');R(x-1,y-1,2,3,'#c8c0a8');R(x+5,y-1,2,3,'#c8c0a8')}
    for(let k=0;k<10;k++){R(VX-40+k*3,Math.round(sy(5,CH))+k,1,1,'#8a8a8a66');R(VX-40+k*4,Math.round(sy(5,CH)),1,k,'#8a8a8a44')}
    // Skelett eines früheren Gefangenen mit Piratenhut, an die Wand gelehnt in der eigenen Zelle
    {const x=16,y=112,B='#c8c0a8',S='#9a9280',K='#2a2228';
     R(x+3,y+2,8,7,B);R(x+4,y+4,2,2,K);R(x+8,y+4,2,2,K);R(x+6,y+7,2,1,K);R(x+4,y+9,6,2,S);for(let k=0;k<3;k++)R(x+5+k*2,y+9,1,1,K);
     R(x-2,y,18,2,'#1a1418');R(x-3,y-2,3,2,'#1a1418');R(x+14,y-2,3,2,'#1a1418');R(x+2,y-5,10,5,'#1a1418');R(x+1,y-1,12,1,'#c8a050');R(x+5,y-4,4,3,B);R(x+6,y-3,1,1,K);R(x+7,y-3,1,1,K);R(x-3,y-3,1,1,'#c8a050');R(x+16,y-3,1,1,'#c8a050')
     R(x+6,y+11,2,10,B);for(let k=0;k<4;k++)R(x+3,y+13+k*2,8,1,B);R(x+2,y+12,2,9,S);R(x+10,y+12,2,9,S);R(x+1,y+20,3,2,B);R(x+10,y+20,3,2,B);
     R(x+4,y+21,6,2,B);R(x+3,y+23,2,8,B);R(x+9,y+23,2,8,B);R(x+3,y+31,4,1,B);R(x+9,y+31,4,1,B);R(x-2,y+19,4,1,'#4a4a56');R(x-3,y+10,1,10,'#4a4a56')}
    // Eimer in der eigenen Zelle
    R(44,128,8,7,'#5a3a22');R(44,128,8,1,'#7a5030');R(45,130,6,1,'#3a2414');
    for(const [tz,th] of KP.TORCH){const s=1/tz,x=Math.round(VX-VX/tz),y=Math.round(VY+(FL-VY-th)/tz);R(x-Math.round(1*s*1.3),y,Math.max(1,Math.round(3*s)),Math.round(14*s),'#3a2414');R(x-Math.round(3*s),y+Math.round(12*s),Math.round(7*s),Math.max(1,Math.round(2*s)),'#3a3a44')}
    // Pfütze, Strohhalme, Tisch des Kerkermeisters vorne rechts
    ell(212,168,24,4,'#2a3644');ell(212,168,20,3,'#3a4a5a');R(198,167,10,1,'#9aaabb');R(214,169,6,1,'#6a7a8a');
    for(let k2=0;k2<10;k2++){const x=Math.round(hsh(k2,91)*200)+110,y=150+Math.round(hsh(91,k2)*26);R(x,y,3,1,'#a89040')}
    R(284,149,32,4,'#7a5030');R(284,149,32,1,'#a8703a');R(286,153,3,15,'#5a3a1e');R(311,153,3,13,'#5a3a1e');ell(296,147,4,2,'#c8a050');R(294,146,1,4,'#c8a050');R(302,143,6,6,'#8a8a96');R(303,141,4,2,'#a8a8b4');R(310,144,2,5,'#f0e8d0');
    G=g}
  g.drawImage(kerkerBG,0,0);
  // Fackeln mit flackernder Flamme
  for(const [tz,th] of KERKER_P.TORCH){const s=1/tz,fx=Math.round(KERKER_P.VX-KERKER_P.VX/tz),fy=Math.round(KERKER_P.VY+(KERKER_P.FL-KERKER_P.VY-th)/tz),f=(t+fx)%4,h=Math.max(2,Math.round((6+(f%2)*2)*s*1.3)),w=Math.max(2,Math.round(4*s*1.3));R(fx-(w>>1),fy-h,w,h,'#ff9a30');R(fx-(w>>2),fy-h-1+(f>1?1:0),Math.max(1,w>>1),h-1,'#ffe080');R(fx,fy-h-1,1,1,'#fff4c0');if(f===1&&s>.5)R(fx+(t%2?2:-3),fy-h-4,1,1,'#ffb040')}
  // Tropfen fällt von der Decke in die Pfütze, Ringe breiten sich aus
  {const per=34,ph=t%per;if(ph<10){const y=12+Math.round(ph*ph*1.55);if(y<166)R(212,y,1,2,'#9ab0c8')}else if(ph<22){const r=(ph-10)*1.6,a=1-(ph-10)/12;g.strokeStyle=`rgba(170,190,210,${a.toFixed(2)})`;g.lineWidth=1;g.beginPath();g.ellipse(212.5,167.5,r,r*.25,0,0,7);g.stroke()}if(ph===10&&Math.random()<.5)sfx('tick')}
  // mehrere Ratten huschen umher: rennen, halten an, schnuppern, laufen weiter (auch in den Zellen)
  {const rat=(x,y,dir,ph,run)=>{x=Math.round(x);const F=dir>0?(a,b,w,h,c)=>R(x+a,y+b,w,h,c):(a,b,w,h,c)=>R(x-a-w+1,y+b,w,h,c),leg=run?ph%2:0,sn=!run&&(ph>>1)%2;
     F(0,0,7,3,'#6a5e66');F(1,-1,5,1,'#8a7e86');F(0,2,7,1,'#4a4048');F(6,sn?-1:0,3,2,'#7a6e76');F(6,sn?-2:-1,1,1,'#9a8e96');F(8,sn?-1:0,1,1,'#ffb0b8');F(7,sn?-1:0,1,1,'#1a1a1a');
     F(-4,1+(ph%3===0?0:1),4,1,'#6a5a60');F(-6,2+(ph%2),2,1,'#6a5a60');F(1+leg,3,1,1,'#2a2228');F(4-leg,3,1,1,'#2a2228')};
   const R3=[[0,240,10,330,173,1.6],[57,190,300,-10,160,1.1],[121,260,40,100,131,.5]];
   R3.forEach(([o,per,x0,x1,y,sp],k)=>{const ph=(t+o)%per,dur=Math.abs(x1-x0)/(4*sp)*1.6;if(ph>=dur+30)return;const u=Math.min(1,ph/dur),stop=(ph>dur*.45&&ph<dur*.45+14),uu=u<.45?u:(stop?.45:Math.min(1,u)),x=x0+(x1-x0)*(ph<dur*.45?ph/dur:stop?.45:(ph-14)/dur);
     if(ph>dur+14)return;rat(x,y,x1>x0?1:-1,t+k,!stop)})}
  if(first&&!RM){clearInterval(kerkerT);let k=0;kerkerT=setInterval(()=>{if(scene!=='gefaengnis'){clearInterval(kerkerT);return}SCN.gefaengnis(++k)},140)}
};
// Gitter über den Zellen, vor den Gefangenen und hinter dem Kerkermeister
function kerkerGitter(){let c=$('kerkerFG');if(!c){c=document.createElement('canvas');c.id='kerkerFG';c.width=320;c.height=180;c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:4';layer.appendChild(c)}
  const x=c.getContext('2d'),keep=G;G=x;x.clearRect(0,0,320,180);const {VX,VY,FL,CELLS}=KERKER_P,sx=z=>VX-VX/z,sy=(z,h)=>VY+(FL-VY-h)/z;
  for(const [a,b,Hs,Ha] of CELLS){const zc=(a+b)/2,w=(b-a)/2,top=z=>Hs+Math.sqrt(Math.max(0,1-((z-zc)/w)**2))*Ha;
    for(let z=a+.035;z<b-.02;z+=.065){const X=Math.round(sx(z)),y0=Math.round(sy(z,0)),y1=Math.round(sy(z,top(z)-2)),bw=Math.max(1,Math.round(2.4/z));R(X,y1,bw,y0-y1,'#3a3a44');R(X,y1,1,y0-y1,'#6a6a78')}
    for(const hh of [36,74]){for(let z=a;z<b;z+=.004){const X=Math.round(sx(z)),Y=Math.round(sy(z,hh));R(X,Y,1,Math.max(1,Math.round(3/z)),'#3a3a44');R(X,Y,1,1,'#6a6a78')}}}
  {const z=1.5,X=Math.round(sx(z)),Y=Math.round(sy(z,56));R(X-3,Y,7,9,'#5a4a3a');R(X-2,Y+1,5,7,'#8a7a4a');R(X,Y+3,1,3,'#1a1a1a')}
  G=keep}
ENTER.gefaengnis=function(){const s=S(),me=()=>P()?esc(db.cur):_`Du`;layer.classList.add('night');
  const pl=player(64,140);
  const si=sprite(NPC.silas.eq,162,109,'silas');si.id='silas';si.style.width='8.5%';layer.appendChild(si);
  const br=sprite(NPC.brutus.eq,120,176,'brutus');br.id='brutus';br._eq=NPC.brutus.eq;br.style.zIndex=5;br.style.width='21%';layer.appendChild(br);if(typeof npcAnim==='function'){npcAnim(si,'silas',{scene:'gefaengnis'});npcAnim(br,'brutus',{scene:'gefaengnis'})}
  kerkerGitter();
  // der Kerkermeister geht vor den Zellen auf und ab
  if(!RM){let dir=1;const step=()=>{if(scene!=='gefaengnis'||!br.isConnected)return;if(br.dataset.talk){setTimeout(step,1500);return}const x1=dir>0?256:100;dir=-dir;figWalk(br,x1,3600,()=>setTimeout(step,1600+Math.random()*1800))};setTimeout(step,1200)}
  const silas=()=>{if(typeof npcGeste==='function')npcGeste('silas');const n=s.silasTalk||0;s.silasTalk=n+1;save();
    if(n===0)say(NPC.silas.name,_`Psst! Neu hier? Ich bin <b>Silas</b>. Ich sitze schon seit Monaten in diesem Loch. Und weisst du, warum? Weil ich als Einziger weiss, wo <b>Knochen-Bens Schatz</b> liegt. Der Gouverneur will es aus mir herausquetschen.`,[[_`Weiter`,silas]]);
    else if(n===1)say(NPC.silas.name,_`Wenn wir hier rauskommen, zeige ich dir den Weg. Aber das Schloss ist stark. Dafür bräuchte man etwas Dünnes aus <b>Stahl</b>, das sich nicht verbiegt...`,[[_`Weiter`,()=>{say(me(),s.kamm?_`Etwas Dünnes aus Stahl, das sich nicht verbiegt... Figaros <b>Läusekamm</b>! Den habe ich noch. Aber Brutus schaut gerade her. Ich muss auf den richtigen Moment warten.`:_`Etwas Dünnes aus Stahl... Hätte ich bloss bei Figaro besser aufgepasst!`,[[_`Weiter`,ende]])}]]);
    else ende()};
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
