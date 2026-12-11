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
SCN.gefaengnis=function(t){const first=t===undefined;t=t||0;sd=71;
  const ell=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,col)}};
  const ARCH=[[64,96],[160,96],[256,96]],AW=30,AT=70,AB=140;
  if(!kerkerBG){const c=document.createElement('canvas');c.width=320;c.height=180;kerkerBG=c;G=c.getContext('2d');
    // Quadermauer: jeder Stein eigener Ton, oben links Licht, unten rechts Schatten, Risse, Moos, Wasserflecken
    const blk=(x,y,w,h,k)=>{const base=[[96,86,92],[104,92,96],[88,80,88],[110,100,98],[92,88,96]][Math.floor(k*5)];
      for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const n=hsh(x+xx,y+yy),f=1+(n-.5)*.12-(yy/h)*.08,[r,g2,b2]=base.map(v=>Math.round(v*f));R(x+xx,y+yy,1,1,`rgb(${r},${g2},${b2})`)}
      R(x,y,w,1,'#9a8e92');R(x,y,1,h,'#8e8288');R(x,y+h-1,w,1,'#3a3036');R(x+w-1,y,1,h,'#3a3036');
      if(k>.82){let cx=x+2+Math.floor(k*97)%Math.max(1,w-4),cy=y+1;for(let i=0;i<h-2;i++){R(cx,cy+i,1,1,'#2a2228');cx+=hsh(i,x)<.5?0:(hsh(x,i)<.5?-1:1)}}};
    R(0,0,320,142,'#2a2228');
    for(let row=0;row*10<142;row++){const off=row%2?13:0;for(let x=-off;x<320;){const w=18+Math.floor(hsh(row,x)*10);blk(x+1,row*10+1,w-1,9,hsh(x,row));x+=w}}
    for(let i=0;i<26;i++){const mx=Math.round(hsh(i,7)*316),my=134+Math.round(hsh(7,i)*6),r=2+Math.round(hsh(i,i)*4);for(let yy=-r;yy<=r;yy++)for(let xx=-r*2;xx<=r*2;xx++){if(xx*xx/4+yy*yy>r*r||hsh(mx+xx,my+yy)<.35)continue;const y=my+yy;if(y>141)continue;R(mx+xx,y,1,1,hsh(xx,yy)<.5?'#4a6234':'#3a5230')}}
    for(const sx of [118,232])for(let y=34;y<120;y++)if(hsh(sx,y)<.7)R(sx+Math.round(Math.sin(y*.2)*1.5),y,2,1,'#3a343c');
    // hohes vergittertes Fenster mit Mondlicht
    R(146,14,28,18,'#1a1a2a');for(let y=15;y<31;y++)for(let x=147;x<173;x++)R(x,y,1,1,y<22?'#3a4a7a':'#2a3a62');ell(166,19,2,2,'#e8eef8');
    for(let x=150;x<172;x+=5)R(x,14,2,18,'#2a2a34');R(146,22,28,2,'#2a2a34');R(144,12,32,2,'#4a4048');R(144,32,32,3,'#4a4048');
    // Deckenbalken mit Holzmaserung und Eisenbeschlägen
    for(let y=0;y<9;y++)R(0,y,320,1,y%3===0?'#3a2414':'#4a2e18');
    for(const [x0,x1] of [[-30,46],[78,152],[188,262],[296,370]])for(let y=0;y<30;y++){const xx=Math.round(x0+(x1-x0)*y/30);for(let w=0;w<14;w++)R(xx+w,y,1,1,w<2?'#8a5a32':w>11?'#2a180c':(hsh(w,y>>2)<.3?'#5a3820':'#6a4226'));if(y%9===4){R(xx,y,14,2,'#3a3a44');R(xx+3,y,1,1,'#9a9aa8')}}
    R(0,9,320,2,'#2a180c');
    // Zellenbögen: Keilsteine, Schlussstein, Inneres mit Rückwand, Stroh und Schatten
    for(const [cx] of ARCH){
      for(let y=AT-AW;y<AB;y++)for(let x=cx-AW;x<cx+AW;x++){if(y<AT&&Math.hypot(x-cx,y-AT)>AW)continue;const dark=y>AB-12?(hsh(x,y)<.5?'#6a5a2a':'#5e4e24'):((Math.floor(y/8)+Math.floor((x+(Math.floor(y/8)%2)*6)/12))%2?'#221c26':'#1e1822');R(x,y,1,1,dark);if(y%8===0&&y<AB-12)R(x,y,1,1,'#161218')}
      for(let i=0;i<9;i++){const a0=Math.PI+i*Math.PI/9,a1=a0+Math.PI/9;for(let rr=AW;rr<AW+7;rr++)for(let a=a0;a<a1;a+=.01){const x=Math.round(cx+Math.cos(a)*rr),y=Math.round(AT+Math.sin(a)*rr);R(x,y,1,1,(rr===AW||rr===AW+6||a-a0<.02)?'#2a2228':(i===4?(rr<AW+2?'#b0a4a8':'#a0949a'):(hsh(i,rr)<.5?'#8e8288':'#857a80')))}}
      for(let y=AT,k2=0;y<AB;y+=10,k2++){for(const [sx,w] of [[cx-AW-7,7],[cx+AW,7]]){R(sx,y,w,10,'#2a2228');R(sx+1,y+1,w-2,8,k2%2?'#857a80':'#8e8288');R(sx+1,y+1,w-2,1,'#a89ca2')}}
      for(let k2=0;k2<14;k2++){const x=cx-AW+3+Math.round(hsh(k2,cx)*54),y=AB-11+Math.round(hsh(cx,k2)*9);R(x,y,3,1,hsh(x,y)<.5?'#c8b060':'#a89040');R(x+1,y-1,1,1,'#d8c070')}
      for(let x=cx-AW;x<cx+AW;x++)R(x,AT-AW+Math.max(0,Math.round(AW-Math.sqrt(Math.max(0,AW*AW-(x-cx)*(x-cx))))),1,4,'#00000055')}
    // Gegenstände in den Zellen
    for(let k2=0;k2<6;k2++)R(88,84+k2*3,2,2,'#8a8a96');R(86,102,6,3,'#5a5a66');R(36,128,8,7,'#5a3a22');R(36,128,8,1,'#7a5030');R(37,130,6,1,'#3a2414');
    R(184,128,6,6,'#8a5a30');R(185,126,4,2,'#a8703a');R(186,129,1,3,'#c8904a');
    R(240,100,30,3,'#5a3a22');for(let k2=0;k2<4;k2++)R(242+k2*7,103,2,8,'#3a2414');
    // Boden: unregelmässige Steinplatten mit Lichtkanten, nasse Stellen
    // Seitenwände in Zentralperspektive (Fluchtpunkt in Augenhöhe), Steinlagen laufen in die Tiefe
    const VX=160,VY=96,CL=26,CR=294,FB=140;
    const side=(cxx,dir)=>{const ext=x=>(x-cxx)/(VX-cxx);for(let x=dir<0?0:CR+1;dir<0?x<cxx:x<320;x++){const u=dir<0?(cxx-x)/cxx:(x-cxx)/(320-cxx),yt=Math.round(-u*30),yb2=Math.round(FB+(FB-VY)*u*1.1);
        for(let y=Math.max(0,yt);y<Math.min(180,yb2);y++){const yc=VY+(y-VY)/(1+u*1.1),course=Math.floor(yc/10),jx=Math.floor((u*u*8+course%2*.5)),n=hsh(course,jx);
          const mort=Math.abs(yc-course*10)<.55/(1+u*.4)||Math.abs((u*u*8+course%2*.5)%1)<.05;R(x,y,1,1,mort?'#2a2228':n<.33?'#5a5058':n<.66?'#625860':'#6a6066')}
        R(x,Math.max(0,yb2-1),1,2,'#1e181e')}
      for(let y=0;y<FB;y++)R(cxx+(dir<0?-1:0),y,1,1,'#1e181e')};
    side(CL,-1);side(CR,1);
    // Boden: Steinplatten laufen auf den Fluchtpunkt zu, Fugen, Lichtkanten
    {const rows=[140,145,151,158,166,175,186];for(let y=140;y<180;y++){const r=rows.findIndex((v,k)=>y>=v&&y<rows[k+1]),s=(y-VY)/(FB-VY),fy=(y-rows[r])/(rows[r+1]-rows[r]);
      for(let x=0;x<320;x++){const xb=VX+(x-VX)/s,col=Math.floor((xb+(r%2)*13)/26),fx=((xb+(r%2)*13)/26)-col,k=hsh(col,r*3),base=k<.33?[94,84,88]:k<.66?[86,78,84]:[100,90,92],n=hsh(x,y),f=1+(n-.5)*.14;
        if(fx<.04/s||fy<.12){R(x,y,1,1,fy<.12&&fx>=.04/s?'#a89aa0':'#2a2228');continue}R(x,y,1,1,`rgb(${base.map(v=>Math.round(v*f)).join(',')})`)}}}
    ell(212,168,24,4,'#2a3644');ell(212,168,20,3,'#3a4a5a');R(198,167,10,1,'#9aaabb');R(214,169,6,1,'#6a7a8a');
    for(let k2=0;k2<10;k2++){const x=Math.round(hsh(k2,91)*260)+30,y=150+Math.round(hsh(91,k2)*26);R(x,y,3,1,'#a89040')}
    R(CL,140,CR-CL,1,'#1e181e');
    // Tisch des Kerkermeisters mit Schlüsselbund, Krug und Kerze
    R(284,149,32,4,'#7a5030');R(284,149,32,1,'#a8703a');R(286,153,3,15,'#5a3a1e');R(311,153,3,13,'#5a3a1e');ell(296,147,4,2,'#c8a050');R(294,146,1,4,'#c8a050');R(302,143,6,6,'#8a8a96');R(303,141,4,2,'#a8a8b4');R(310,144,2,5,'#f0e8d0');
    // Licht: weiche Lichtkegel der Fackeln, kühles Mondlicht, feine Rasterung
    const im=G.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SRC=[[112,58,.6,95],[208,58,.6,95],[16,58,.4,70],[304,58,.4,70],[296,140,.18,30]];
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let L=.5,M=0;for(const [sx,sy,I,Rr] of SRC){const d=Math.hypot(x-sx,(y-sy)*1.15);if(d<Rr)L+=I*(1-d/Rr)*(1-d/Rr)}
      const bx=160+(y-32)*.55;if(y>32&&Math.abs(x-bx)<10+(y-32)*.06)M=.14*(1-Math.abs(x-bx)/(10+(y-32)*.06));
      L=Math.min(1.12,L);const q=.06,lv=Math.floor(L/q+B4[(y&3)*4+(x&3)]/16)*q,i=(y*320+x)*4;
      D[i]=Math.min(255,D[i]*lv*1.08+M*90);D[i+1]=Math.min(255,D[i+1]*lv*.95+M*110);D[i+2]=Math.min(255,D[i+2]*lv*.82+M*160)}
    G.putImageData(im,0,0);G=g}
  g.drawImage(kerkerBG,0,0);
  // Fackeln mit flackernder Flamme
  for(const fx of [112,208,16,304]){R(fx-1,76,2,4,'#3a3a44');R(fx-3,74,6,2,'#3a3a44');R(fx-2,64,4,11,'#5a3a1e');R(fx-1,64,1,11,'#7a5030');R(fx-4,62,8,3,'#3a2a1a');const f=(t+fx)%4,h=6+(f%2)*2;R(fx-2,62-h,4,h,'#ff9a30');R(fx-1,62-h-2+(f>1?1:0),2,h-1,'#ffe080');R(fx,60-h-1,1,2,'#fff4c0');if(f===1)R(fx+(t%2?2:-3),52-h,1,1,'#ffb040')}
  // Tropfen fällt von der Decke in die Pfütze, Ringe breiten sich aus
  {const per=34,ph=t%per;if(ph<10){const y=12+Math.round(ph*ph*1.55);if(y<166)R(212,y,1,2,'#9ab0c8')}else if(ph<22){const r=(ph-10)*1.6,a=1-(ph-10)/12;g.strokeStyle=`rgba(170,190,210,${a.toFixed(2)})`;g.lineWidth=1;g.beginPath();g.ellipse(212.5,167.5,r,r*.25,0,0,7);g.stroke()}if(ph===10&&Math.random()<.5)sfx('tick')}
  // Staub tanzt im Mondlicht unter dem Fenster
  for(let i=0;i<10;i++){const u=((i*.173+t*.004*(1+i%3*.3))%1),x=Math.round(152+u*28*.55+hsh(i,4)*14+Math.sin(t/15+i)*2),y=Math.round(34+u*100);if(((t>>1)+i)%4)R(x,y,1,1,i%2?'#a8b8d8':'#c8d4ec')}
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
  const x=c.getContext('2d'),keep=G;G=x;x.clearRect(0,0,320,180);const AW=30,AT=70,AB=140;
  for(const cx of [64,160,256]){for(let bx=cx-AW+4;bx<cx+AW;bx+=7){const top=AT-Math.round(Math.sqrt(Math.max(0,AW*AW-(bx-cx)*(bx-cx))))+2;R(bx,top,2,AB-top,'#3a3a44');R(bx,top,1,AB-top,'#6a6a78')}
    R(cx-AW,AT+14,AW*2,3,'#3a3a44');R(cx-AW,AT+14,AW*2,1,'#6a6a78');R(cx-AW,AB-30,AW*2,3,'#3a3a44');R(cx-AW,AB-30,AW*2,1,'#6a6a78')}
  R(84,98,8,10,'#5a4a3a');R(85,99,6,8,'#8a7a4a');R(87,102,2,3,'#1a1a1a');
  G=keep}
ENTER.gefaengnis=function(){const s=S(),me=()=>P()?esc(db.cur):_`Du`;layer.classList.add('night');
  const pl=player(64,140);
  const si=sprite(NPC.silas.eq,160,140,'silas');si.id='silas';layer.appendChild(si);
  const br=sprite(NPC.brutus.eq,120,176,'brutus');br.id='brutus';br._eq=NPC.brutus.eq;br.style.zIndex=5;br.style.width='18%';layer.appendChild(br);if(typeof npcAnim==='function'){npcAnim(si,'silas',{scene:'gefaengnis'});npcAnim(br,'brutus',{scene:'gefaengnis'})}
  kerkerGitter();
  // der Kerkermeister geht vor den Zellen auf und ab
  if(!RM){let dir=1;const step=()=>{if(scene!=='gefaengnis'||!br.isConnected)return;if(br.dataset.talk){setTimeout(step,1500);return}const x1=dir>0?256:100;dir=-dir;figWalk(br,x1,3600,()=>setTimeout(step,1600+Math.random()*1800))};setTimeout(step,1200)}
  const silas=()=>{if(typeof npcGeste==='function')npcGeste('silas');const n=s.silasTalk||0;s.silasTalk=n+1;save();
    if(n===0)say(NPC.silas.name,_`Psst! Neu hier? Ich bin <b>Silas</b>. Ich sitze schon seit Monaten in diesem Loch. Und weisst du, warum? Weil ich als Einziger weiss, wo <b>Knochen-Bens Schatz</b> liegt. Der Gouverneur will es aus mir herausquetschen.`,[[_`Weiter`,silas]]);
    else if(n===1)say(NPC.silas.name,_`Wenn wir hier rauskommen, zeige ich dir den Weg. Aber das Schloss ist stark. Dafür bräuchte man etwas Dünnes aus <b>Stahl</b>, das sich nicht verbiegt...`,[[_`Weiter`,()=>{say(me(),s.kamm?_`Etwas Dünnes aus Stahl, das sich nicht verbiegt... Figaros <b>Läusekamm</b>! Den habe ich noch. Aber Brutus schaut gerade her. Ich muss auf den richtigen Moment warten.`:_`Etwas Dünnes aus Stahl... Hätte ich bloss bei Figaro besser aufgepasst!`,[[_`Weiter`,ende]])}]]);
    else ende()};
  const ende=()=>{say(_`Erzähler`,_`<b>Fortsetzung folgt!</b> Hier endet das Abenteuer vorläufig. Bald geht es weiter: Kannst du mit Silas aus dem Kerker fliehen?`);toast(ICON.kamm,_`Fortsetzung folgt`,_`Neue Kapitel kommen bald`)};
  const BR=[_`Ruhe da drin! Noch ein Wort und es gibt nur Wasser und altes Brot!`,_`Glotz nicht so! Aus diesem Kerker ist noch keiner entkommen.`,_`Der Gouverneur entscheidet morgen, was mit dir passiert. Hehehe.`,_`Was ist? Willst du Ärger?`];
  hot(126,74,68,66,'Rede mit dem Gefangenen Silas',silas);
  hot(84,96,10,14,'Untersuche das Schloss',()=>say(me(),s.kamm?_`Ein dickes, rostiges Schloss. Die Zähne von Figaros Läusekamm verbiegen sich nie... Ob man damit das Schloss knacken könnte? Aber nicht, solange Brutus hier herumläuft.`:_`Ein dickes, rostiges Schloss. Mit blossen Händen geht da gar nichts.`));
  const bh=hot(100,110,40,66,'Rede mit dem Kerkermeister Brutus',()=>{if(typeof npcGeste==='function')npcGeste('brutus');say(NPC.brutus.name,pick(BR))});bh.style.zIndex=6;
  const follow=setInterval(()=>{if(scene!=='gefaengnis'||!br.isConnected){clearInterval(follow);return}const r=br.getBoundingClientRect(),st=$('stage').getBoundingClientRect();if(!st.width)return;bh.style.left=((r.left-st.left+r.width*.25)/st.width*100)+'%'},150);
  if(!s.kerkerHi){s.kerkerHi=true;save();setTimeout(()=>say(_`Erzähler`,_`Die Wachen werfen dich in eine Zelle im <b>Kerker des Gouverneurs</b>. Krachend fällt die Gittertür ins Schloss.`,[[_`Weiter`,()=>say(me(),_`Na toll. Und jetzt? In der Zelle nebenan sitzt jemand...`)]]),400)}
};
