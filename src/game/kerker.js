// ---- Verhaftung in der Taverne und Kerker des Gouverneurs (vorläufiges Ende des Spiels) ----
NPC.silas={name:'Silas',eq:{figur:'A',haut:'light',frisur:'long',haar:'white',bart:'beard',shirt:'hemd',farbe:'white',hose:'leinen',schuhe:'none'}};
NPC.brutus={name:'Kerkermeister Brutus',eq:{figur:'A',haut:'bronze',frisur:'none',haar:'black',bart:'walrus',shirt:'weste',farbe:'black',guertel:'doppel',hose:'dunkel',schuhe:'stiefel',schultern:'none'}};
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
    // Steinwand aus Quadern
    for(let y=0;y<142;y++)for(let x=0;x<320;x++){const row=Math.floor(y/9),off=row%2?11:0,bx=Math.floor((x+off)/22),fx=(x+off)%22,fy=y%9,n=hsh(x,y),k=hsh(bx,row);
      R(x,y,1,1,fx===0||fy===0?'#2a2228':k<.3?(n<.5?'#5e5258':'#564a50'):k<.7?(n<.5?'#6a5e62':'#62565a'):(n<.5?'#74666a':'#6c5e62'))}
    // Deckenbalken schräg
    R(0,0,320,8,'#2a1a10');for(const [x0,x1] of [[-20,60],[90,170],[200,280],[300,380]])for(let y=0;y<26;y++){const xx=Math.round(x0+(x1-x0)*y/26);R(xx,y,12,1,y===25?'#1a100a':'#5a3a22');R(xx,y,2,1,'#7a5030')}
    R(0,8,320,3,'#3a2414');
    // Zellenbögen mit dunklem Inneren und Stroh
    for(const [cx] of ARCH){for(let y=AT-AW;y<AB;y++)for(let x=cx-AW;x<cx+AW;x++){if(y<AT&&Math.hypot(x-cx,y-AT)>AW)continue;const d=(y-(AT-AW))/(AB-(AT-AW));R(x,y,1,1,y>AB-12?(hsh(x,y)<.5?'#8a7a3a':'#7a6a2a'):d<.2?'#120e14':'#1c1620')}
      for(let a=Math.PI;a<2*Math.PI;a+=.012)for(let rr=AW;rr<AW+6;rr++)R(Math.round(cx+Math.cos(a)*rr),Math.round(AT+Math.sin(a)*rr),1,1,rr===AW+5||rr===AW?'#2a2228':'#8a7e86');
      for(let y=AT;y<AB;y+=10){R(cx-AW-6,y,6,10,'#2a2228');R(cx-AW-5,y+1,4,8,'#8a7e86');R(cx+AW,y,6,10,'#2a2228');R(cx+AW+1,y+1,4,8,'#8a7e86')}
      for(let k=0;k<8;k++)R(cx-AW+4+Math.round(hsh(k,cx)*50),AB-12+Math.round(hsh(cx,k)*10),3,1,'#c8b060')}
    // Ketten, Eimer, Wasserkrug in den Zellen
    for(let k=0;k<6;k++)R(88,84+k*3,2,2,'#8a8a96');R(86,102,6,3,'#5a5a66');R(36,128,8,7,'#5a3a22');R(36,128,8,1,'#7a5030');
    R(184,128,6,6,'#8a5a30');R(185,126,4,2,'#a8703a');
    // Boden: Steinplatten in Perspektive, Pfütze
    for(let y=140;y<180;y++){const sc=(y-90)/90;for(let x=0;x<320;x++){const xb=(x-160)/sc,zb=60/sc,cx=Math.floor((xb+900)/26+(Math.floor(zb/9)%2)*.5),cz=Math.floor(zb/9),n=hsh(x,y),fx=((xb+900)/26+(cz%2)*.5)%1,fz=(zb/9)%1;
      R(x,y,1,1,fx<.05||fz<.08?'#2a2228':((cx*7+cz*3)%5<2?(n<.5?'#5a4e52':'#52464a'):(n<.5?'#665a5c':'#5e5254')))}}
    ell(210,168,22,4,'#3a4a5a');ell(210,168,18,3,'#4a5a6a');R(200,167,8,1,'#8a9aaa');
    R(0,140,320,2,'#2a2228');
    // Tisch des Kerkermeisters vor der dritten Zelle mit Schlüsselbund
    R(286,150,30,4,'#7a5030');R(288,154,3,14,'#5a3a1e');R(311,154,3,12,'#5a3a1e');ell(300,148,4,2,'#c8a050');R(304,146,6,4,'#8a5a30');
    // Licht: Fackeln, sonst dunkel, gerastert
    const im=G.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SRC=[[112,72,.75,80],[208,72,.75,80],[16,72,.4,50],[304,72,.4,50]];
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let L=.22;for(const [sx,sy,I,Rr] of SRC){const d=Math.hypot(x-sx,(y-sy)*1.2);if(d<Rr)L+=I*Math.pow(1-d/Rr,1.6)}
      const lv=Math.floor(Math.min(1.1,L)/.1+B4[(y&3)*4+(x&3)]/16)*.1,i=(y*320+x)*4;D[i]=Math.min(255,D[i]*lv*1.1);D[i+1]=Math.min(255,D[i+1]*lv*.92);D[i+2]=Math.min(255,D[i+2]*lv*.78)}
    G.putImageData(im,0,0);G=g}
  g.drawImage(kerkerBG,0,0);
  // Fackeln mit flackernder Flamme
  for(const fx of [112,208,16,304]){R(fx-2,64,4,12,'#5a3a1e');R(fx-4,62,8,3,'#3a2a1a');const f=(t+fx)%4,h=6+(f%2)*2;R(fx-2,62-h,4,h,'#ff9a30');R(fx-1,62-h-2+(f>1?1:0),2,h-1,'#ffe080');R(fx,60-h-1,1,2,'#fff4c0')}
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
    if(n===0)say(NPC.silas.name,_`Psst! Neu hier? Ich bin <b>Silas</b>. Ich sitze schon seit Jahren in diesem Loch. Und weisst du, warum? Weil ich als Einziger weiss, wo <b>Knochen-Bens Schatz</b> liegt. Der Gouverneur will es aus mir herausquetschen.`,[[_`Weiter`,silas]]);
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
