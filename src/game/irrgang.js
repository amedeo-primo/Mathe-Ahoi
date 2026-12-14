// Kapitel 7 (vorerst nur im Testlauf): Der Irrgang der Vektoren.
// Isometrisches Stollennetz auf zwei Ebenen, der Weg hinaus führt über Vektoren (grafisch und in Komponenten).
const IG={W:20,H:10,Z:38,ox:160,oy:46};
const igP=(x,y,z)=>[IG.ox+(x-y)*IG.W,IG.oy+(x+y)*IG.H-z*IG.Z];
const IG_N={S:[0,0,0],A:[3,1,0],B:[2,4,0],X1:[5,2,0],X2:[6,0,0],C:[5,5,0],E:[5,3,1],F:[2,2,1],G:[1,0,1]};
const IG_SEG=[['S','A'],['A','B'],['A','X1'],['A','X2'],['B','C'],['C','E'],['E','F'],['F','G']];
const igV=(a,b)=>IG_N[b].map((v,i)=>v-IG_N[a][i]);
const igFmt=v=>'('+v.map(x=>String(x).replace('-','−')).join('; ')+')';
// Schritte: wo man steht, was sichtbar ist, welche Art Aufgabe
const IG_STEPS=[
 {at:'S',to:'A',art:'lesen',show:[[0,'voll']],dim:2},
 {at:'A',to:'B',art:'zeichnen',show:[[1,'stumpf'],[2,'stumpf'],[3,'stumpf']],dim:2,v:[-1,3]},
 {at:'B',to:'C',art:'kombi',show:[[4,'stumpf']],dim:2},
 {at:'C',to:'E',art:'schacht',show:[[5,'voll']],dim:3},
 {at:'E',to:'F',art:'lesen',show:[[6,'voll']],dim:3},
 {at:'F',to:'G',art:'gegen',show:[[7,'stumpf']],dim:3}];
const IG_OEL=6;
const GI={pos:[0,0,0],known:new Set(),anim:null,hover:null,arrow:null,wackel:0};
function igS(){const s=S();if(s.irr==null)s.irr=0;if(s.irrOel==null)s.irrOel=IG_OEL;return s}

SCN.irrgang=function(t){const first=t===undefined;t=t||0;const s=igS(),st=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];
  const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a|0,b|0,w|0,h|0)};
  g.fillStyle='#0b0908';g.fillRect(0,0,320,180);
  // Spielerposition (während der Bewegung interpoliert)
  let pos=GI.pos;if(GI.anim){const u=Math.max(0,Math.min(1,(performance.now()-GI.anim.t0)/GI.anim.d));pos=GI.anim.a.map((v,i)=>v+(GI.anim.b[i]-v)*(u<.5?2*u*u:1-2*(1-u)*(1-u)));if(u>=1){const cb=GI.anim.cb;GI.anim=null;GI.pos=GI.anim?GI.pos:pos.map(Math.round);cb&&cb()}}
  const [px,py]=igP(...pos),lit=(x,y)=>Math.max(0,1-Math.hypot(x-px,(y-py)*1.4)/95);
  // ferne Ebene gedämpft, wenn man oben ist
  const ebene=Math.round(pos[2]);
  // Kreidepunkte des Gitters auf der aktuellen Ebene
  for(let gx=0;gx<=7;gx++)for(let gy=0;gy<=6;gy++){const [sx,sy]=igP(gx,gy,ebene),l=lit(sx,sy);if(l<.08)continue;const a=(.25+.75*l).toFixed(2);g.fillStyle=`rgba(236,228,206,${a})`;g.fillRect(Math.round(sx)-1,Math.round(sy),3,1);g.fillRect(Math.round(sx),Math.round(sy)-1,1,3)}
  // Gänge: zuerst alles Bekannte, Tiefe nach x+y sortiert
  const drawSeg=(i,frac,boost)=>{const [a,b]=IG_SEG[i],A=IG_N[a],B=IG_N[b],n=Math.ceil(Math.hypot(...igV(a,b))*9);
    for(let k=0;k<=n*frac;k++){const u=k/n,p=A.map((v,j)=>v+(B[j]-v)*u),[sx,sy]=igP(...p),l=Math.max(boost||0,lit(sx,sy))*(frac<1?Math.max(0,1-u/frac*.9):1);if(l<.03)continue;
      const fade=p[2]<ebene-.2?.45:1,L=l*fade;
      g.fillStyle=`rgb(${30+40*L|0},${24+30*L|0},${22+26*L|0})`;g.fillRect(Math.round(sx-11),Math.round(sy-12),22,9);
      g.fillStyle=`rgb(${60+110*L|0},${48+86*L|0},${40+64*L|0})`;for(let r=-5;r<=5;r++){const w=Math.round(11*(1-Math.abs(r)/6));g.fillRect(Math.round(sx-w),Math.round(sy+r*.5-1),2*w,1)}
      if(A[2]!==B[2]&&k%4===0){g.fillStyle=`rgba(150,100,50,${L.toFixed(2)})`;g.fillRect(Math.round(sx-5),Math.round(sy-2),10,1)}}};
  const order=[...Array(IG_SEG.length).keys()].sort((i,j)=>{const m=k=>{const [a,b]=IG_SEG[k];return IG_N[a][0]+IG_N[a][1]+IG_N[b][0]+IG_N[b][1]-(IG_N[a][2]+IG_N[b][2])*3};return m(i)-m(j)});
  const showMap=new Map((st&&s.irr<IG_STEPS.length?st.show:[]).map(([i,m])=>[i,m]));
  for(const i of order){if(GI.known.has(i))drawSeg(i,1,.22);else if(showMap.has(i))drawSeg(i,showMap.get(i)==='voll'?1:.38,showMap.get(i)==='voll'?.35:0)}
  // Kammern
  const room=(k,boost)=>{const [x,y,z]=IG_N[k],[sx,sy]=igP(x,y,z),l=Math.max(boost,lit(sx,sy))*(z<ebene?.45:1);if(l<.05)return;
    for(let r=-6;r<=6;r++){const w=Math.round(15*(1-Math.abs(r)/7));g.fillStyle=`rgb(${70+120*l|0},${56+96*l|0},${46+72*l|0})`;g.fillRect(Math.round(sx-w),Math.round(sy+r*.8),2*w,1)}
    if(k==='G'){g.fillStyle='rgba(255,240,190,.55)';g.beginPath();g.ellipse(sx,sy-10,10,14,0,0,7);g.fill()}
    if(k!=='X1'&&k!=='X2'&&l>.3){g.fillStyle=`rgba(236,230,210,${(l*.9).toFixed(2)})`;g.font='8px "Pixelify Sans",sans-serif';g.fillText(k,Math.round(sx+12),Math.round(sy-4))}};
  const rooms=new Set(['S']);for(const i of GI.known){rooms.add(IG_SEG[i][0]);rooms.add(IG_SEG[i][1])}for(const [i,m] of showMap)if(m==='voll')rooms.add(IG_SEG[i][1]);
  for(const k of rooms)room(k,.25);
  // Pfeil (Vorschau beim Zeigen oder während der Bewegung)
  const arrow=(a,b,col)=>{const [x0,y0]=igP(...a),[x1,y1]=igP(...b);if(a[2]!==b[2]){const [fx,fy]=igP(b[0],b[1],a[2]);g.strokeStyle='rgba(255,211,77,.45)';g.setLineDash([2,2]);g.beginPath();g.moveTo(x0,y0);g.lineTo(fx,fy);g.lineTo(x1,y1);g.stroke();g.setLineDash([])}
    g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.lineWidth=1;const an=Math.atan2(y1-y0,x1-x0);g.fillStyle=col;g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-7*Math.cos(an-.45),y1-7*Math.sin(an-.45));g.lineTo(x1-7*Math.cos(an+.45),y1-7*Math.sin(an+.45));g.fill()};
  if(GI.arrow)arrow(GI.arrow[0],GI.arrow[1],'#ffd34d');
  if(GI.hover&&!GI.anim){arrow(GI.pos,GI.hover,'rgba(255,211,77,.8)');const v=GI.hover.map((q,i)=>q-GI.pos[i]).slice(0,st.dim||2),[hx,hy]=igP(...GI.hover);g.font='8px "Pixelify Sans",sans-serif';g.fillStyle='#140a04';g.fillRect(hx+6,hy-16,v.length*16+14,10);g.fillStyle='#ffd34d';g.fillText(igFmt(v),hx+8,hy-8)}
  // Figur mit Laterne
  {const wob=GI.wackel>0?Math.round(Math.sin(t*2)*1):0,bx=Math.round(px)+wob,by=Math.round(py),step=GI.anim?(t>>1)%2:0;
   const gl=g.createRadialGradient(bx+4,by-9,1,bx+4,by-9,26);gl.addColorStop(0,'rgba(255,200,110,.45)');gl.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gl;g.fillRect(bx-24,by-36,56,56);
   P(bx-2,by-1,2,2,'#2a1a10');P(bx+1,by-1,2,2,'#2a1a10');if(step)P(bx-2,by-2,2,1,'#2a1a10');
   P(bx-2,by-7,5,6,'#e8e2d0');P(bx-2,by-7,1,6,'#b8b0a0');P(bx-2,by-3,5,2,'#5e3a1a');P(bx-2,by-11,5,4,'#e8b890');P(bx-2,by-12,5,2,'#6b3a1a');P(bx+3,by-6,1,3,'#e8b890');
   P(bx+3,by-6,2,1,'#3a3a44');P(bx+3,by-5,2,3,'#ffd34d');P(bx+3,by-5,1,1,'#fff6c0')}
  // Dunkelheit
  {const d=g.createRadialGradient(px,py-6,20,px,py-6,150);d.addColorStop(0,'rgba(8,6,6,0)');d.addColorStop(1,'rgba(8,6,6,.78)');g.fillStyle=d;g.fillRect(0,0,320,180)}
  // Achsen unten links und Öl der Laterne oben rechts
  {const o=[36,158],ax=[[IG.W*1.2,IG.H*1.2,'x'],[-IG.W*1.2,IG.H*1.2,'y'],[0,-IG.Z*.7,'z']];g.font='8px "Pixelify Sans",sans-serif';for(const [dx,dy,lb] of ax){g.strokeStyle='#c8bca0';g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(o[0]+dx,o[1]+dy);g.stroke();g.fillStyle='#e8dcc0';g.fillText(lb,o[0]+dx*1.15-2,o[1]+dy*1.15+3)}}
  {const n=s.irrOel;for(let k=0;k<IG_OEL;k++){const x=300-k*8,on=k<n;P(x,8,5,7,on?'#ffd34d':'#3a3024');P(x+1,7,3,1,on?'#c8a050':'#2a2018');P(x+1,9,1,3,on?'#fff6c0':'#3a3024')}}
  if(GI.wackel>0)GI.wackel--;
  if(first&&!RM){clearInterval(SCN.irrgang.tm);let k=0;SCN.irrgang.tm=setInterval(()=>{if(scene!=='irrgang'){clearInterval(SCN.irrgang.tm);return}SCN.irrgang(++k)},70)}};

ENTER.irrgang=function(){const s=igS();layer.classList.add('night');try{quest()}catch(e){}GI.known=new Set();for(let i=0;i<Math.min(s.irr,IG_STEPS.length);i++){const st=IG_STEPS[i],k=IG_SEG.findIndex(([a,b])=>a===st.at&&b===st.to);GI.known.add(k)}
  const cur=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];GI.pos=s.irr>=IG_STEPS.length?IG_N.G.slice():IG_N[cur.at].slice();GI.anim=null;GI.arrow=null;GI.hover=null;
  // Klickfläche fürs Zeigen eines Vektors
  const hz=document.createElement('div');hz.className='igKlick';hz.style.cssText='position:absolute;inset:0;z-index:2';layer.appendChild(hz);
  const toGrid=e=>{const r=$('stage').getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*320,sy=(e.clientY-r.top)/r.height*180,z=GI.pos[2],a=(sx-IG.ox)/IG.W,b=(sy-IG.oy+z*IG.Z)/IG.H;return[Math.round((a+b)/2),Math.round((b-a)/2),z]};
  hz.addEventListener('mousemove',e=>{const st=IG_STEPS[igS().irr];if(!st||st.art!=='zeichnen'||GI.anim){GI.hover=null;return}const q=toGrid(e);GI.hover=(q[0]===GI.pos[0]&&q[1]===GI.pos[1])?null:q});
  hz.addEventListener('mouseleave',()=>GI.hover=null);
  hz.addEventListener('click',e=>{const st=IG_STEPS[igS().irr];if(!st||st.art!=='zeichnen'||GI.anim)return;const q=toGrid(e);igPruefen(q.map((v,i)=>v-GI.pos[i]))});
  if(s.irr>=IG_STEPS.length){say(_`Erzähler`,_`Hier fällt Tageslicht in den Stollen. Der Ausgang!`,[[_`Hinaus`,igEnde]]);return}
  if(s.irr===0)say(_`Erzähler`,_`Unten an der Leiter: ein Netz aus niedrigen Stollen, auf zwei Ebenen übereinander. An den Wänden stehen Kreidezeichen. Elias Rook hat hier Vektoren notiert. Mit ihnen findest du den Weg hinaus. Aber das Öl der Laterne reicht nur für wenige Fehler.`,[[_`Los geht's`,igAufgabe]]);
  else igAufgabe()};

function igAufgabe(){const s=igS(),st=IG_STEPS[s.irr];if(!st)return;['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});
  const at=st.at,von=IG_N[at],t=$('task');t.classList.add('show');let txt='';
  if(st.art==='lesen')txt=st.dim===3?_`Du bist jetzt auf der oberen Ebene (z = 1). Ein Gang führt von <b>${at}</b> zur nächsten Kammer. Lies den Vektor mit drei Komponenten ab.`:_`Ein Gang führt von <b>${at}</b> zur nächsten Kammer. Lies den Vektor ab, der dorthin führt. Zähle die Kreidepunkte in x- und y-Richtung.`;
  if(st.art==='zeichnen')txt=_`Drei Gänge verschwinden im Dunkeln. An der Wand steht mit Kreide: <b>v = ${igFmt(st.v)}</b>. Klicke auf den Punkt, zu dem dich v von <b>${at}</b> aus führt.`;
  if(st.art==='kombi')txt=_`In den Fels geritzt: <b>a = (1; 1)</b>, <b>b = (1; −1)</b>. Darunter: «Weiter mit <b>2·a + b</b>». Welcher Vektor ist das?`;
  if(st.art==='schacht')txt=_`Eine Leiter führt durch einen schrägen Schacht hinauf zur Kammer <b>E(5; 3; 1)</b>. Du stehst in <b>C(5; 5; 0)</b>. Welcher Vektor führt von C nach E?`;
  if(st.art==='gegen')txt=_`Auf dem Boden steht: «Der Ausgang liegt bei <b>−a</b>, mit <b>a = (1; 2; 0)</b>.» Welcher Vektor führt zum Ausgang?`;
  const inp=st.art==='zeichnen'?'':`<form class="ans" id="igF"><span class="unit">v = (</span>${['x','y','z'].slice(0,st.dim).map((c,i)=>`<input id="ig${c}" inputmode="numeric" autocomplete="off" aria-label="${c}" style="width:3.2em">${i<st.dim-1?'<span class="unit">;</span>':''}`).join('')}<span class="unit">)</span><button class="main">${_`Gehen`}</button></form>`;
  t.innerHTML=`<div class="panel order"><p class="goal">${_`KAPITEL 7 · IRRGANG`} · ${_`Schritt ${s.irr+1} von ${IG_STEPS.length}`}</p><p>${txt}</p>${inp}<div id="igRes"></div></div>`;
  const f=$('igF');if(f){f.onsubmit=e=>{e.preventDefault();const v=['x','y','z'].slice(0,st.dim).map(c=>parseNum($('ig'+c).value));if(v.some(x=>!isFinite(x))){$('igRes').innerHTML=_`<p class="verdict no">Gib alle Komponenten ein.</p>`;return}igPruefen(st.dim===2?[...v,0]:v)};$('igx').focus({preventScroll:true})}
  t.scrollIntoView({behavior:'smooth',block:'nearest'})}

function igPruefen(v){const s=igS(),st=IG_STEPS[s.irr];if(!st||GI.anim)return;const soll=igV(st.at,st.to),ok=v.length===3&&v.every((x,i)=>Math.abs(x-soll[i])<1e-9);
  const ziel=GI.pos.map((p,i)=>p+(v[i]||0));
  if(ok){$('igRes')&&($('igRes').innerHTML=_`<p class="verdict ok">Richtig! Der Gang führt dich weiter.</p>`);GI.arrow=[GI.pos.slice(),ziel];
    const k=IG_SEG.findIndex(([a,b])=>a===st.at&&b===st.to);GI.known.add(k);if(soll[2]&&typeof splay==='function')splay('leiter',.3);
    GI.anim={a:GI.pos.slice(),b:ziel,t0:performance.now()+500,d:900+Math.hypot(...soll)*260,cb:()=>{GI.pos=ziel;GI.arrow=null;s.irr++;save();quest&&quest();if(s.irr>=IG_STEPS.length){$('task').classList.remove('show');say(_`Erzähler`,_`Ein kühler Luftzug... und dort vorne: Tageslicht! Du hast den Weg durch den Irrgang gefunden.`,[[_`Hinaus`,igEnde]])}else igAufgabe()}};
    GI.anim.t0=performance.now()+500}
  else{s.irrOel=Math.max(0,s.irrOel-1);save();GI.wackel=8;GI.arrow=[GI.pos.slice(),ziel];setTimeout(()=>{GI.arrow=null},1200);
    const t=v.slice(0,st.dim||2);
    if(s.irrOel>0)$('igRes')&&($('igRes').innerHTML=_`<p class="verdict no">${igFmt(t)} führt in den Fels. Die Laterne flackert, das Öl wird knapp. Versuch es nochmals.</p>`);
    else{$('task').classList.remove('show');say(_`Erzähler`,_`Die Laterne geht aus. Im Dunkeln tastest du dich zurück zur Leiter und füllst Öl nach. Noch einmal von vorn.`,[[_`Neu beginnen`,()=>{s.irr=0;s.irrOel=IG_OEL;save();go('irrgang')}]])}}}

function igEnde(){if(typeof fluchtEnde==='function')fluchtEnde()}
if(typeof TRACKS!=='undefined'&&TRACKS.geheimgang)TRACKS.irrgang=TRACKS.geheimgang;
