// Prototypen (nur Testlauf): «Grubenbahn» und «Unterirdischer Fluss» zur Vektorgeometrie.
// Draufsicht mit mathematischer Orientierung (y nach oben), eine Einheit = VP.U Pixel.
const VP={U:17,ox:18,oy:164};
const vpS=(x,y)=>[VP.ox+x*VP.U,VP.oy-y*VP.U];
const vpAdd=(p,v,k)=>[p[0]+(k||1)*v[0],p[1]+(k||1)*v[1]];
const vpSub=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const vpPt=(n,p)=>`<b>${n}(${p.map(igN).join('; ')})</b>`;

// Gemeinsames Aufgabenfeld: Vektor als Spalte oder Punkt in einer Zeile
function vpPanel(goal,txt,kind,name,onOk){igCss();const t=$('task');t.classList.add('show');['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});
  const inp=kind==='vec'?`<span class="unit">${igVn(name)} =</span><span class="vcol vin"><input id="vpx" inputmode="numeric" autocomplete="off" aria-label="x"><input id="vpy" inputmode="numeric" autocomplete="off" aria-label="y"></span>`
    :`<span class="unit"><b>${name}</b>(</span><input id="vpx" inputmode="numeric" autocomplete="off" aria-label="x" style="width:3.2em;text-align:center"><span class="unit">;</span><input id="vpy" inputmode="numeric" autocomplete="off" aria-label="y" style="width:3.2em;text-align:center"><span class="unit">)</span>`;
  t.innerHTML=`<div class="panel order"><p class="goal">${goal}</p><p>${txt}</p><form class="ans igAns" id="vpF">${inp}<button class="main">${_`Prüfen`}</button></form><div id="vpRes"></div></div>`;
  VP_ON=onOk;$('vpF').onsubmit=e=>{e.preventDefault();const v=[parseNum($('vpx').value),parseNum($('vpy').value)];if(v.some(x=>!isFinite(x))){$('vpRes').innerHTML=_`<p class="verdict no">Gib beide Werte ein.</p>`;return}onOk(v)};
  $('vpx').focus({preventScroll:true});t.scrollIntoView({behavior:'smooth',block:'nearest'})}
let VP_PROBE=null,VP_ON=null;
const vpGleich=(a,b)=>{if(VP_PROBE){VP_PROBE.b=b;throw VP_PROBE}return Math.abs(a[0]-b[0])<1e-9&&Math.abs(a[1]-b[1])<1e-9};
// Testlauf: richtige Antwort der offenen Prototyp-Aufgabe
function vpLoesung(){if(!VP_ON)return null;VP_PROBE={};try{VP_ON([0,0])}catch(e){}const b=VP_PROBE.b;VP_PROBE=null;return b||null}
function vpPfeil(a,b,col,w){const [x0,y0]=vpS(...a),[x1,y1]=vpS(...b);if(Math.hypot(x1-x0,y1-y0)<2)return;g.strokeStyle=col;g.lineWidth=w||2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.lineWidth=1;const an=Math.atan2(y1-y0,x1-x0);g.fillStyle=col;g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-7*Math.cos(an-.45),y1-7*Math.sin(an-.45));g.lineTo(x1-7*Math.cos(an+.45),y1-7*Math.sin(an+.45));g.fill()}
// scharfe Beschriftungen als HTML über dem Bild
function vpLabels(list){let box=document.getElementById('vpLbl');if(!box){box=document.createElement('div');box.id='vpLbl';box.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3';layer.appendChild(box)}
  const key=list.map(l=>l.join('|')).join(';');if(box._k===key)return;box._k=key;box.innerHTML=list.map(([txt,x,y,col])=>{const [sx,sy]=vpS(x,y);return`<span class="igLb" style="left:${(sx+6)/3.2}%;top:${(sy-16)/1.8}%;${col?'color:'+col:''}">${txt}</span>`}).join('')}
function vpGitter(alpha){g.fillStyle=`rgba(230,220,190,${alpha})`;for(let x=0;x<=17;x++){const [sx]=vpS(x,0);for(let y=0;y<=9;y++){const [,sy]=vpS(0,y);g.fillRect(sx-1,sy,3,1);g.fillRect(sx,sy-1,1,3)}}
  const [ox,oy]=vpS(0,0);g.strokeStyle='rgba(230,220,190,.55)';g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+17*VP.U+6,oy);g.moveTo(ox,oy);g.lineTo(ox,oy-9*VP.U-6);g.stroke();
  g.fillStyle='rgba(230,220,190,.8)';g.font='7px "Pixelify Sans",sans-serif';g.fillText('x',ox+17*VP.U+4,oy+8);g.fillText('y',ox-7,oy-9*VP.U-4)}

/* ---------------- Grubenbahn ---------------- */
function bahnGen(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),inB=p=>p[0]>=1&&p[0]<=16&&p[1]>=1&&p[1]<=8;
  for(let t=0;t<5000;t++){const S0=[ri(1,3),ri(1,3)],A=vpAdd(S0,[ri(3,5),ri(-1,4)]),B=vpAdd(A,[ri(2,5),ri(-3,3)]),C=vpAdd(B,[2*ri(1,3),2*ri(-2,2)]),D=vpAdd(C,[3*ri(-2,0),3*ri(-1,1)]);
    if(![S0,A,B,C,D].every(inB))continue;const P=[S0,A,B,C,D];let ok=true;for(let i=0;i<5&&ok;i++)for(let j=i+1;j<5;j++)if(Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])<2.5){ok=false;break}
    if(!ok||vpGleich(vpSub(C,B),[0,0])||vpGleich(vpSub(D,C),[0,0]))continue;
    const M=[(B[0]+C[0])/2,(B[1]+C[1])/2],T=vpAdd(C,vpSub(D,C),1/3);return{S:S0,A,B,C,D,M,T}}}
const BAHN_STEPS=5;
function bahnS(){const s=S();if(!s.bahn||!s.bahn.seed)s.bahn={seed:1+Math.floor(Math.random()*1e9),step:0,fehler:0};return s.bahn}
let BAHH=null,BAHN_A={pos:null,anim:null,pfeile:[]};
function bahnBereit(){const b=bahnS();if(!BAHH||BAHH.seed!==b.seed){BAHH=bahnGen(b.seed);BAHH.seed=b.seed}return b}
SCN.bahn=function(t){const first=t===undefined;t=t||0;const b=bahnBereit(),H=BAHH;const P=(a,c,w,h,col)=>{g.fillStyle=col;g.fillRect(a|0,c|0,w|0,h|0)};
  // Fels mit Lampenschein
  for(let y=0;y<180;y+=4)for(let x=0;x<320;x+=4){const n=hsh(x>>2,y>>2);g.fillStyle=n<.3?'#1e1612':n<.8?'#241a14':'#2c2018';g.fillRect(x,y,4,4)}
  vpGitter(.35);
  const route=[['S','A'],['A','B'],['B','C'],['C','D'],['D','S']];
  const sicht=b.step>=5?5:b.step+1;
  const schiene=(p,q,ghost)=>{const [x0,y0]=vpS(...p),[x1,y1]=vpS(...q),L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,nx=-uy*3,ny=ux*3;
    for(let d=0;d<L;d+=5){const x=x0+ux*d,y=y0+uy*d;g.fillStyle=ghost?'rgba(150,110,70,.25)':'#5e3a1a';g.fillRect(x-nx*1.4-1,y-ny*1.4-1,2,2);g.fillRect(x+nx*1.4-1,y+ny*1.4-1,2,2);g.fillRect(x-1,y-1,2,2)}
    g.strokeStyle=ghost?'rgba(180,180,200,.25)':'#a8a8b8';g.setLineDash(ghost?[3,3]:[]);for(const s of [-1,1]){g.beginPath();g.moveTo(x0+nx*s,y0+ny*s);g.lineTo(x1+nx*s,y1+ny*s);g.stroke()}g.setLineDash([])};
  route.slice(0,sicht).forEach(([a,c],i)=>schiene(H[a],H[c],i===4&&b.step<5));
  // Bahnhöfe
  for(const k of ['S','A','B','C','D']){const [sx,sy]=vpS(...H[k]);P(sx-6,sy-6,12,12,'#6b4220');P(sx-6,sy-6,12,2,'#a8703a');P(sx-5,sy+4,10,2,'#3a2414');P(sx+4,sy-12,2,6,'#3a2414');P(sx+3,sy-14,4,3,(t>>2)%2?'#ffd34d':'#ffe48a')}
  if(b.step>=3){const [sx,sy]=vpS(...H.M);P(sx-3,sy-8,6,6,'#3a6a9a');P(sx-2,sy-7,4,2,'#8ac0e0')}
  if(b.step>=4){const [sx,sy]=vpS(...H.T);P(sx-1,sy-12,2,10,'#3a3a44');P(sx-2,sy-14,4,3,(t>>3)%2?'#e0343c':'#5a1a1a')}
  // Pfeile (zuletzt gefahrene Vektoren)
  for(const [a,c,col] of BAHN_A.pfeile)vpPfeil(a,c,col,2);
  // Lore
  let pos=BAHN_A.pos||H.S;if(BAHN_A.anim){const u=Math.max(0,Math.min(1,(performance.now()-BAHN_A.anim.t0)/BAHN_A.anim.d)),e=u<.5?2*u*u:1-2*(1-u)*(1-u),w=BAHN_A.anim.weg,seg=Math.min(w.length-2,Math.floor(e*(w.length-1))),f=e*(w.length-1)-seg;pos=[w[seg][0]+(w[seg+1][0]-w[seg][0])*f,w[seg][1]+(w[seg+1][1]-w[seg][1])*f];if(u>=1){const cb=BAHN_A.anim.cb;BAHN_A.anim=null;BAHN_A.pos=w[w.length-1];cb&&cb()}}
  {const [sx,sy]=vpS(...pos),bb=BAHN_A.anim?(t%2):0;P(sx-7,sy-7+bb,14,8,'#6a6a78');P(sx-7,sy-7+bb,14,2,'#9a9aa8');P(sx-5,sy-9+bb,10,2,'#c8a060');P(sx-6,sy+1,3,3,'#2a2a34');P(sx+3,sy+1,3,3,'#2a2a34');P(sx-2,sy-14+bb,4,5,'#e8e2d0');P(sx-2,sy-17+bb,4,3,'#e8b890');P(sx+2,sy-13+bb,2,3,'#ffd34d')}
  // Beschriftungen
  const lb=[];for(const k of ['S','A','B','C','D']){if(k==='B'&&b.step===1){lb.push(['B(?; ?)',...H.B]);continue}lb.push([`${k}(${H[k].map(igN).join('; ')})`,...H[k]])}
  if(b.step>3)lb.push([`M(${H.M.map(igN).join('; ')})`,...H.M,'#8ac0e0']);if(b.step>4)lb.push([`T(${H.T.map(igN).join('; ')})`,...H.T,'#ff8a7a']);vpLabels(lb);
  if(first&&!RM){clearInterval(SCN.bahn.tm);let k=0;SCN.bahn.tm=setInterval(()=>{if(scene!=='bahn'){clearInterval(SCN.bahn.tm);return}SCN.bahn(++k)},70)}};
ENTER.bahn=function(){try{quest()}catch(e){}const b=bahnBereit();layer.classList.add('night');const H=BAHH;BAHN_A.pfeile=[];BAHN_A.anim=null;BAHN_A.pos=[H.S,H.A,H.B,H.C,H.D,H.S][Math.min(b.step,5)];
  if(b.step===0)say(_`Erzähler`,_`Hinter einer Tür: eine alte Grubenbahn mit einer Lore. An jeder Station steht eine Kurbel für die Weiche. Man stellt sie, indem man den Fahrvektor einstellt.`,[[_`Einsteigen`,bahnAufgabe]]);else bahnAufgabe()};
function bahnFahrt(weg,pf,cb){BAHN_A.pfeile=pf;BAHN_A.anim={weg,t0:performance.now()+700,d:900+weg.length*500,cb}}
function bahnAufgabe(){const b=bahnS(),H=BAHH,goal=_`PROTOTYP · GRUBENBAHN`+' · '+_`Schritt ${b.step+1} von ${BAHN_STEPS}`;
  const falsch=()=>{b.fehler++;save();$('vpRes').innerHTML=_`<p class="verdict no">Die Lore ruckelt und bleibt stehen. Das stimmt noch nicht.</p>`};
  const weiter=()=>{b.step++;save();if(b.step>=BAHN_STEPS){$('task').classList.remove('show');say(_`Erzähler`,_`Die Lore ist wieder am Start. Alle Fahrvektoren zusammen ergeben den Nullvektor: Der Weg ist geschlossen.`,[[_`Nochmals mit neuen Zahlen`,()=>{const s=S();s.bahn=null;save();go('bahn')}]])}else bahnAufgabe()};
  if(b.step===0)vpPanel(goal,_`Die Lore steht in ${vpPt('S',H.S)}. Die nächste Station ist ${vpPt('A',H.A)}. Welchen Fahrvektor ${igVn('SA')} stellst du ein?`,'vec','SA',v=>{if(vpGleich(v,vpSub(H.A,H.S))){$('vpRes').innerHTML='';bahnFahrt([H.S,H.A],[[H.S,H.A,'#ffd34d']],weiter)}else falsch()});
  if(b.step===1)vpPanel(goal,_`Das Schild der nächsten Station B ist verrostet. Die Schienen führen aber sichtbar hin. Lies den Fahrvektor ${igVn('AB')} am Gitter ab.`,'vec','AB',v=>{if(vpGleich(v,vpSub(H.B,H.A))){bahnFahrt([H.A,H.B],[[H.A,H.B,'#ffd34d']],weiter)}else falsch()});
  if(b.step===2)vpPanel(goal,_`Zwischen ${vpPt('B',H.B)} und ${vpPt('C',H.C)} muss die Lore genau in der Mitte M an der Wasserstation halten. Wo liegt M?`,'pt','M',v=>{if(vpGleich(v,H.M)){bahnFahrt([H.B,H.M,H.C],[[H.B,H.M,'#8ac0e0'],[H.M,H.C,'#8ac0e0']],weiter)}else falsch()});
  if(b.step===3)vpPanel(goal,_`Auf der Strecke von ${vpPt('C',H.C)} nach ${vpPt('D',H.D)} steht ein Signal T, nach einem Drittel des Weges. Wo steht T?`,'pt','T',v=>{if(vpGleich(v,H.T)){bahnFahrt([H.C,H.T,H.D],[[H.C,H.T,'#ff8a7a'],[H.T,H.D,'#ff8a7a']],weiter)}else falsch()});
  if(b.step===4)vpPanel(goal,_`Für die Rückfahrt von ${vpPt('D',H.D)} zum Start ${vpPt('S',H.S)} fehlt die Einstellung. Welcher Vektor ${igVn('DS')} schliesst den Kreis?`,'vec','DS',v=>{if(vpGleich(v,vpSub(H.S,H.D))){bahnFahrt([H.D,H.S],[[H.S,H.A,'#ffd34d'],[H.A,H.B,'#ffd34d'],[H.B,H.C,'#ffd34d'],[H.C,H.D,'#ffd34d'],[H.D,H.S,'#ffd34d']],weiter)}else falsch()})}

/* ---------------- Unterirdischer Fluss ---------------- */
function flussGen(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  for(let t=0;t<5000;t++){const s=[ri(1,3),0],L=[ri(1,3),1],r1=[ri(0,2),ri(2,3)],P1=vpAdd(vpAdd(L,r1),s);if(P1[1]>8||P1[0]>16)continue;
    const Q=[P1[0]+ri(2,4),8];const r2=vpSub(vpSub(Q,P1),s);if(Q[0]>16||Q[1]-P1[1]<1)continue;
    const r3=[ri(-2,-1),-ri(1,2)];const P3=vpAdd(Q,vpAdd(r3,s),2);if(P3[0]<0||P3[0]>16||P3[1]<1||P3[1]>8)continue;
    const w=[ri(-1,1),ri(-1,1)];if(!w[0]&&!w[1])continue;const X=[Math.min(16,P3[0]+ri(2,4)),1];const r4=vpSub(vpSub(vpSub(X,P3),s),w);if(X[0]-P3[0]<2)continue;
    return{s,L,r1,P1,Q,r2,r3,P3,w,X,r4}}}
const FLUSS_STEPS=4;
function flussS(){const s=S();if(!s.fluss||!s.fluss.seed)s.fluss={seed:1+Math.floor(Math.random()*1e9),step:0};return s.fluss}
let FLH=null,FLAN={pos:null,anim:null,pfeile:[]};
function flussBereit(){const f=flussS();if(!FLH||FLH.seed!==f.seed){FLH=flussGen(f.seed);FLH.seed=f.seed}return f}
SCN.fluss=function(t){const first=t===undefined;t=t||0;const f=flussBereit(),H=FLH;const P=(a,c,w,h,col)=>{g.fillStyle=col;g.fillRect(a|0,c|0,w|0,h|0)};
  const [,yTop]=vpS(0,8.5),[,yBot]=vpS(0,.5);
  for(let y=0;y<180;y+=4)for(let x=0;x<320;x+=4){const n=hsh(x>>2,y>>2);let c=n<.3?'#1e1612':n<.8?'#241a14':'#2c2018';if(y>=yTop-4&&y<yTop||y>=yBot&&y<yBot+4)c=n<.5?'#5e4a34':'#6a5640';g.fillStyle=c;g.fillRect(x,y,4,4)}
  // Wasser mit Strömungslinien in Richtung s
  for(let y=Math.round(yTop);y<yBot;y++){const u=(y-yTop)/(yBot-yTop),d=Math.sin(u*Math.PI);g.fillStyle=`rgb(${30+10*d|0},${70+30*d|0},${96+40*d|0})`;g.fillRect(0,y,320,1)}
  for(let i=0;i<70;i++){const y=yTop+3+((i*37)%Math.round(yBot-yTop-6)),x=((i*53+t*H.s[0]*1.6)%340)-10;P(x,y,6+(i%3)*2,1,'rgba(200,230,240,.35)')}
  vpGitter(.4);
  // Stege
  for(const [k,p] of [['L',H.L],['Q',H.Q],['X',H.X]]){const [sx,sy]=vpS(...p),up=p[1]>4;P(sx-8,sy+(up?-2:-2),16,5,'#8a5a2b');P(sx-8,sy-2,16,1,'#c08a50');for(const dx of [-7,6])P(sx+dx,sy-2,2,up?-10:10,'#5e3a1a')}
  for(const [a,c,col] of FLAN.pfeile)vpPfeil(a,c,col,2);
  let pos=FLAN.pos||H.L;if(FLAN.anim){const u=Math.max(0,Math.min(1,(performance.now()-FLAN.anim.t0)/FLAN.anim.d)),e=u<.5?2*u*u:1-2*(1-u)*(1-u),w=FLAN.anim.weg,seg=Math.min(w.length-2,Math.floor(e*(w.length-1))),fr=e*(w.length-1)-seg;pos=[w[seg][0]+(w[seg+1][0]-w[seg][0])*fr,w[seg][1]+(w[seg+1][1]-w[seg][1])*fr];if(u>=1){const cb=FLAN.anim.cb;FLAN.anim=null;FLAN.pos=w[w.length-1];cb&&cb()}}
  {const [sx,sy]=vpS(...pos),bb=Math.round(Math.sin(t/4));P(sx-9,sy-3+bb,18,7,'#8a5a2b');for(let k=0;k<4;k++)P(sx-9,sy-3+bb+k*2,18,1,k%2?'#6b4220':'#a8703a');P(sx-11,sy+3+bb,22,1,'rgba(220,240,250,.6)');P(sx-2,sy-10+bb,4,6,'#e8e2d0');P(sx-2,sy-13+bb,4,3,'#e8b890');P(sx+2,sy-12+bb,1,9,'#6b4220');P(sx+2,sy-3+bb,3,2,'#8a5a2b')}
  // Strömungspfeil als Legende
  {const a=[13.2,.15],c=vpAdd(a,H.s);vpPfeil(a,c,'#5ab0e0',2)}
  if(f.step===3){const a=[14,7],c=vpAdd(a,H.w);vpPfeil(a,c,'#e0e0e0',2)}
  const lb=[[`L(${H.L.map(igN).join('; ')})`,...H.L],[`Q(${H.Q.map(igN).join('; ')})`,...H.Q],[`X(${H.X.map(igN).join('; ')})`,...H.X],[igVn('s'),13.2+H.s[0]/2-.3,1.25,'#8ad0f0']];if(f.step===3)lb.push([igVn('w')+' Wind',14.3,7.9,'#e8e8e8']);vpLabels(lb);
  if(first&&!RM){clearInterval(SCN.fluss.tm);let k=0;SCN.fluss.tm=setInterval(()=>{if(scene!=='fluss'){clearInterval(SCN.fluss.tm);return}SCN.fluss(++k)},70)}};
ENTER.fluss=function(){try{quest()}catch(e){}const f=flussBereit(),H=FLH;layer.classList.add('night');FLAN.pfeile=[];FLAN.anim=null;FLAN.pos=[H.L,H.P1,H.Q,H.P3,H.X][Math.min(f.step,4)];
  if(f.step===0)say(_`Erzähler`,_`Ein unterirdischer Fluss! Am Steg liegt ein Floss. Die Strömung treibt alles nach rechts: Jede Zeiteinheit verschiebt sie das Floss um den Vektor s. Dazu kommt, was ihr rudert.`,[[_`Ablegen`,flussAufgabe]]);else flussAufgabe()};
function flussFahrt(a,r,s,extra,k,cb){k=k||1;const pf=[],weg=[a];let p=a;for(let i=0;i<k;i++){const q=vpAdd(p,r);pf.push([p,q,'#e05a4a']);let q2=vpAdd(q,s);pf.push([q,q2,'#5ab0e0']);if(extra){const q3=vpAdd(q2,extra);pf.push([q2,q3,'#e0e0e0']);q2=q3}pf.push([p,q2,'#ffd34d']);p=q2;weg.push(p)}FLAN.pfeile=pf;FLAN.anim={weg,t0:performance.now()+1400,d:1200*k+800,cb}}
function flussAufgabe(){const f=flussS(),H=FLH,goal=_`PROTOTYP · UNTERIRDISCHER FLUSS`+' · '+_`Schritt ${f.step+1} von ${FLUSS_STEPS}`,sv=igVec('s',H.s);
  const falsch=()=>{$('vpRes').innerHTML=_`<p class="verdict no">Das Floss würde gegen die Felsen treiben. Rechne nochmals.</p>`};
  const weiter=()=>{f.step++;save();if(f.step>=FLUSS_STEPS){$('task').classList.remove('show');say(_`Erzähler`,_`Ihr legt am Ausgang an. Tageslicht fällt durch eine Felsspalte.`,[[_`Nochmals mit neuen Zahlen`,()=>{const s=S();s.fluss=null;save();go('fluss')}]])}else flussAufgabe()};
  if(f.step===0)vpPanel(goal,_`Strömung: ${sv}. Ihr rudert vom Steg ${vpPt('L',H.L)} eine Zeiteinheit lang mit ${igVec('r',H.r1)}. Wo kommt das Floss an?`,'pt','P',v=>{if(vpGleich(v,H.P1)){flussFahrt(H.L,H.r1,H.s,null,1,weiter)}else falsch()});
  if(f.step===1)vpPanel(goal,_`Ihr seid bei ${vpPt('P',H.P1)}. Der Steg ${vpPt('Q',H.Q)} soll in einer Zeiteinheit erreicht werden. Strömung: ${sv}. Mit welchem Ruder-Vektor ${igVn('r')}?`,'vec','r',v=>{if(vpGleich(v,H.r2)){flussFahrt(H.P1,H.r2,H.s,null,1,weiter)}else falsch()});
  if(f.step===2)vpPanel(goal,_`Ihr legt bei ${vpPt('Q',H.Q)} ab und rudert zwei Zeiteinheiten lang mit ${igVec('r',H.r3)}. Strömung: ${sv}. Wo seid ihr danach?`,'pt','R',v=>{if(vpGleich(v,H.P3)){flussFahrt(H.Q,H.r3,H.s,null,2,weiter)}else falsch()});
  if(f.step===3)vpPanel(goal,_`In der Grotte bläst zusätzlich Wind: ${igVec('w',H.w)}. Strömung: ${sv}. Der Ausgang ${vpPt('X',H.X)} soll in einer Zeiteinheit erreicht werden. Mit welchem ${igVn('r')}?`,'vec','r',v=>{if(vpGleich(v,H.r4)){flussFahrt(H.P3,H.r4,H.s,H.w,1,weiter)}else falsch()})}
if(typeof TRACKS!=='undefined'&&TRACKS.geheimgang){TRACKS.bahn=TRACKS.geheimgang;TRACKS.fluss=TRACKS.geheimgang}
