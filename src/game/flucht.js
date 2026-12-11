// ---- Kapitel 6: Flucht aus dem Kerker (vorerst nur im Testlauf sichtbar) ----
// Knochen-Ben hat Gleichungssysteme in die Zellenwand geritzt. Jede Lösung (x; y) nennt einen Stein: Zeile x, Spalte y.
// Drei Steine in der richtigen Reihenfolge öffnen einen geheimen Gang.
const FLUCHT_ON=typeof TESTLAUF!=='undefined'&&!!TESTLAUF;
const FLUCHT_ZIEL=3;
NPC.ben={name:'Knochen-Ben',eq:{}};
let FQ=null;
const fFr=(n,d)=>{if(d<0){n=-n;d=-d}const g=(function gg(a,b){return b?gg(b,a%b):Math.abs(a)})(n,d)||1;n/=g;d/=g;return d===1?bnum(n):`${n<0?'−':''}<span class="fr"><span>${Math.abs(n)}</span><span>${d}</span></span>`};
// Term mit Bruch-Koeffizienten: [[zähler,nenner],...]
function fTerm(cs,vs){let o='';cs.forEach(([p,q],i)=>{if(!p)return;const a=Math.abs(p),sg=p<0?(o?' − ':'−'):(o?' + ':''),v=`<i>${vs[i]}</i>`;
  o+=sg+(q===1?(a===1?'':a)+v:`<span class="fr"><span>${a===1?'':a}${v}</span><span>${q}</span></span>`)});return o||'0'}
function genFlucht(k){const used=(S()&&S().fluchtSteine)||[];
  for(let tries=0;tries<400;tries++){
    if(k===0){const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const a1=nz(-3,3),b1=nz(-3,3),a2=nz(-3,3),b2=nz(-3,3);if(a1*b2-a2*b1===0)continue;
      const c1=a1*x+b1*y,c2=a2*x+b2*y;return{k,x,y,t:sys([leq(a1,b1,0,c1),leq(a2,b2,0,c2)]),probe:[[a1,b1,c1],[a2,b2,c2]]}}
    if(k===1){const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const q1=pick([2,3,4]),q2=pick([2,3,5]),p1=pick([1,1,2,3]),p2=pick([1,-1,2,-2]),a2=nz(-3,3),b2=nz(-2,2);
      const A=[p1/q1,p2/q2],det=A[0]*b2-A[1]*a2;if(Math.abs(det)<1e-9||(p1%q1===0)||(Math.abs(p2)%q2===0))continue;
      const L=q1*q2/(function g(a,b){return b?g(b,a%b):a})(q1,q2),num=p1*(L/q1)*x+p2*(L/q2)*y,c2=a2*x+b2*y;
      return{k,x,y,frac:true,t:sys([`${fTerm([[p1,q1],[p2,q2]],['x','y'])} = ${fFr(num,L)}`,leq(a2,b2,0,c2)]),L,probe:[[A[0],A[1],num/L],[a2,b2,c2]]}}
    if(k===2){const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const z=ri(2,4),M=[[1,nz(-2,2),nz(-2,2)],[nz(-3,3),nz(-3,3),nz(-3,3)],[nz(-3,3),nz(-3,3),nz(-3,3)]];
      const det=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);if(!det)continue;
      const c=M.map(r=>r[0]*x+r[1]*y+r[2]*z);return{k,x,y,z,t:sys(M.map((r,i)=>`${lt(r,['x','y','z'])} = ${bnum(c[i])}`)),probe:M.map((r,i)=>[...r,c[i]])}}
  }
}
// Mauer mit 6×6 Steinen als SVG; gelöste Steine leuchten golden
function fluchtWand(hl){const s=S()||{},done=s.fluchtSteine||[];let o=`<svg viewBox="0 0 230 224" width="230" height="224" role="img" aria-label="${_`Mauer mit Steinen in 6 Zeilen und 6 Spalten`}" style="max-width:100%;height:auto;background:#2a2026;border-radius:6px">`;
  for(let c=1;c<=6;c++)o+=`<text x="${18+c*32}" y="16" fill="#e8d8b0" font-size="12" text-anchor="middle" font-family="STIX Two Text,serif">${c}</text>`;
  for(let r=1;r<=6;r++){o+=`<text x="16" y="${22+r*30}" fill="#e8d8b0" font-size="12" text-anchor="middle" font-family="STIX Two Text,serif">${r}</text>`;
    for(let c=1;c<=6;c++){const on=done.some(([a,b])=>a===r&&b===c),h=hl&&hl[0]===r&&hl[1]===c;
      o+=`<rect x="${4+c*32}" y="${4+r*30}" width="29" height="26" rx="3" fill="${on?'#d8a840':h?'#8a7a60':['#5e5450','#665a54','#58504c'][(r*7+c*3)%3]}" stroke="#1a1416" stroke-width="2"/>`}}
  o+=`<text x="36" y="218" fill="#b8a888" font-size="10" font-family="STIX Two Text,serif">${_`Zeile`} ↓ · ${_`Spalte`} →</text></svg>`;return o}
function startFlucht(keep){keep=keep===true;const s=S(),n=s.flucht||0;if(n>=FLUCHT_ZIEL)return;const seed=newSeed(keep);FQ=seeded(seed,()=>genFlucht(n));CUR={f:startFlucht,seed};
  const t=$('task');t.classList.add('show');
  const head=_`STEIN ${n+1} VON ${FLUCHT_ZIEL}`+' · '+_`Knochen-Bens Inschrift`;
  const prog=`<div class="prog">${Array.from({length:FLUCHT_ZIEL},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
  const inp=(id,lab)=>`<label style="display:flex;align-items:center;gap:8px"><span class="unit" style="min-width:2.2em">${lab}</span><input id="${id}" inputmode="numeric" autocomplete="off" aria-label="${lab.replace(/<[^>]+>/g,'')}" style="width:4.5em"></label>`;
  const txt=[_`In die Mauer ist eine Gleichung geritzt. Die Lösung (<i>x</i>; <i>y</i>) nennt den Stein, den du drücken musst: <b>Zeile <i>x</i>, Spalte <i>y</i></b>.`,
    _`Die zweite Inschrift ist schwerer zu lesen. Tipp: Multipliziere die erste Gleichung zuerst mit dem Hauptnenner.`,
    _`Die letzte Inschrift hat drei Unbekannte. <i>x</i> und <i>y</i> nennen den Stein, <i>z</i> sagt, <b>wie oft</b> du ihn drücken musst.`][n];
  t.innerHTML=`<div class="panel order"><p class="goal">${head}</p>${prog}<p>${txt}</p><div class="term" style="font-family:'STIX Two Text',serif">${FQ.t}</div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;margin-top:8px"><div id="fWand">${fluchtWand()}</div>
    <form id="fF" style="flex:1;min-width:200px"><div class="ans" style="flex-direction:column;align-items:flex-start;gap:8px">${inp('f1','<i>x</i> =')}${inp('f2','<i>y</i> =')}${n===2?inp('f3','<i>z</i> ='):''}</div><button class="main" style="margin-top:8px">${_`Stein drücken`}</button></form></div>
    <div id="fRes" aria-live="polite"></div></div>`;
  $('fF').onsubmit=e=>{e.preventDefault();if(FQ.done)return;const v=id=>{const e=$(id);return e?parseInt(String(e.value).replace('−','-'),10):NaN};
    const X=v('f1'),Y=v('f2'),Z=n===2?v('f3'):0;if(isNaN(X)||isNaN(Y)||(n===2&&isNaN(Z))){$('fRes').innerHTML=`<p class="verdict no">${_`Bitte ganze Zahlen eingeben.`}</p>`;return}
    FQ.done=true;const ok=X===FQ.x&&Y===FQ.y&&(n!==2||Z===FQ.z);fluchtDone(ok,X,Y)};
  t.scrollIntoView({behavior:'smooth',block:'start'})}
function fluchtDone(ok,X,Y){const s=S(),p=P(),n=s.flucht||0;stat('flucht',ok);
  if(ok){if(typeof splay==='function')splay('kerkertuer',.35,1.8);p.t+=1;p.score=(p.score||0)+1;s.fluchtSteine=(s.fluchtSteine||[]).concat([[FQ.x,FQ.y]]);s.flucht=n+1;save();hud();quest();
    $('fWand').innerHTML=fluchtWand();document.querySelectorAll('.prog i').forEach((b,i)=>b.classList.toggle('on',i<s.flucht));
    const pr=FQ.probe.map(r=>r.slice(0,-1).map((a,i)=>a*[FQ.x,FQ.y,FQ.z||0][i]).reduce((u,v)=>u+v,0)).map((v,i)=>`${_`Probe`} ${['I','II','III'][i]}: ${bnum(Math.round(v*1e6)/1e6)} = ${bnum(Math.round(FQ.probe[i][FQ.probe[i].length-1]*1e6)/1e6)} ✓`).join('<br>');
    const last=s.flucht>=FLUCHT_ZIEL;
    $('fRes').innerHTML=`<p class="verdict ok">${_`Klack! Der Stein gibt nach. +1 Dublone.`}</p><div class="sol"><i>x</i> = ${FQ.x}, <i>y</i> = ${FQ.y}${FQ.z?`, <i>z</i> = ${FQ.z}`:''}<br>${pr}</div>
      <p style="margin-top:12px">${last?`<button class="main" id="fNx">${_`Weiter`}</button>`:`<button class="main" id="fNx">${_`Nächste Inschrift`}</button>`}</p>`;
    $('fNx').onclick=()=>last?(closeTask(),fluchtFinale()):startFlucht();
    say(NPC.silas.name,last?_`Hörst du das? Da knirscht etwas hinter der Wand!`:pick([_`Er bewegt sich! Weiter so.`,_`Klack! Ben, du alter Fuchs.`,_`Noch ${FLUCHT_ZIEL-s.flucht}, dann sind wir hier raus.`]))}
  else{$('fRes').innerHTML=`<p class="verdict no">${_`Der Stein bewegt sich nicht. Prüfe deine Rechnung und versuche es nochmals.`}</p><p style="margin-top:12px"><button class="main" id="fRt">${_`Nochmals versuchen`}</button> <button id="fNx">${_`Neue Inschrift`}</button></p>`;
    $('fRt').onclick=()=>startFlucht(true);$('fNx').onclick=()=>startFlucht();say(NPC.silas.name,_`Nichts. Rechne nochmals nach, Ben hat sich sicher nicht verrechnet.`)}}
function closeTask(){const t=$('task');if(t){t.classList.remove('show');t.innerHTML=''}}
// Brutus verschwindet: der Spieler kommt selbst darauf, Figaros Läusekamm zu benutzen (Beutel → Benutzen → Brutus)
function figStop(f){clearTimeout(f._fw);const st=$('stage').getBoundingClientRect(),r=f.getBoundingClientRect();if(st.width){f.style.transition='none';f.style.left=((r.left+r.width/2-st.left)/st.width*100)+'%'}f.classList.remove('walk');delete f.dataset.noanim}
function headPos(el,fy){const st=$('stage'),L=st.getBoundingClientRect(),cs=getComputedStyle(st),bl=parseFloat(cs.borderLeftWidth)||0,bt=parseFloat(cs.borderTopWidth)||0;L.x0=L.left+bl;L.y0=L.top+bt;L.w=st.clientWidth;L.h=st.clientHeight;const r=el.getBoundingClientRect();return[(r.left+r.width/2-L.x0)/L.w*100,(r.top+r.height*fy-L.y0)/L.h*100]}
function laeuseRueber(from,to,n,cb){const [x0,y0]=from,[x1,y1]=to;let k=0;
  for(let i=0;i<n;i++)setTimeout(()=>{const l=document.createElement('i');l.className='plFly';$('layer').appendChild(l);const H=3+Math.floor(Math.random()*2),fr=[];
    for(let j=0;j<=H*2;j++){const t=j/(H*2),up=j%2?-(5+Math.random()*4):0;fr.push({left:(x0+(x1-x0)*t+(Math.random()-.5)*1.2)+'%',top:(y0+(y1-y0)*t+up)+'%',transform:`rotate(${(Math.random()-.5)*120}deg)`})}
    const an=l.animate(fr,{duration:1100+Math.random()*400,easing:'linear',fill:'forwards'});an.onfinish=()=>{l.remove();if(++k===n)cb&&cb()}},i*110)}
function laeuseAuf(f,n){for(let k=0;k<n;k++){const l=document.createElement('i');l.className='plaus plB';l.style.setProperty('--a',(k*360/n)+'deg');l.style.setProperty('--r',(380+Math.random()*260)+'%');l.style.top=(20+Math.random()*12)+'%';l.style.animationDelay=(-k*.29)+'s,'+(-k*.17)+'s';l.style.animationDuration=(1.4+Math.random()*.8)+'s,.25s';f.appendChild(l)}}
function brutusLaeuse(){const s=S(),br=$('brutus'),pl=(PL&&PL.isConnected)?PL:document.querySelector('#layer .spr.big'),W=NPC.brutus.name;if(!br||!pl||s.brutusWeg)return;busy=true;br.dataset.talk='1';figStop(br);
  const face=left=>{br.dataset.noanim=1;br.style.transform=left?'translateX(-50%) scaleX(-1)':''};
  const zick=(xs,i,cb)=>{if(i>=xs.length){cb();return}const x0=parseFloat(br.style.left)*3.2,x=xs[i];figWalk(br,x,Math.max(260,Math.abs(x-x0)*9),()=>zick(xs,i+1,cb))};
  say(me_(),_`He, Brutus! Komm mal her, das musst du dir ansehen!`);
  setTimeout(()=>{const x0=parseFloat(br.style.left)*3.2;figWalk(br,98,Math.max(600,Math.abs(x0-98)*14),()=>{face(true);
    say(W,_`Was ist? Wehe, das ist wieder ein Trick!`);
    setTimeout(()=>{face(true);say(me_(),_`Halt still, du hast da etwas im Bart. Ich kämme es dir schnell raus...`);
      // Kamm durch das Gitter strecken
      const k=document.createElement('img');k.src=ICON.kamm;k.alt='';k.style.cssText='position:absolute;width:4%;image-rendering:pixelated;z-index:7;pointer-events:none';$('layer').appendChild(k);
      const A=headPos(pl,.42),B=headPos(br,.3);k.animate([{left:A[0]+'%',top:A[1]+'%',transform:'translate(-50%,-50%) rotate(0deg)'},{left:(B[0]-3)+'%',top:(B[1]+2)+'%',transform:'translate(-50%,-50%) rotate(-20deg)'},{left:(B[0]-2)+'%',top:(B[1]+1)+'%',transform:'translate(-50%,-50%) rotate(15deg)'},{left:(B[0]-3)+'%',top:(B[1]+2)+'%',transform:'translate(-50%,-50%) rotate(-20deg)'}],{duration:1400,fill:'forwards'});
      setTimeout(()=>laeuseRueber([B[0]-3,B[1]+3],headPos(br,.27),12,()=>{laeuseAuf(br,12);s.kammLeer=true;save()}),900);
      setTimeout(()=>{k.animate([{opacity:1},{left:A[0]+'%',top:A[1]+'%',opacity:0}],{duration:700,fill:'forwards'}).onfinish=()=>k.remove()},1700);
      setTimeout(()=>{if(typeof npcGeste==='function')npcGeste('brutus');say(W,_`Was krabbelt da?! Aaargh, LÄUSE! Überall Läuse! Es juckt, es JUCKT!`);br.classList.add('zappel');
        zick([150,92,165,104,178,96,140],0,()=>{say(W,_`Ich muss sofort zum Barbier! Und wehe, ihr rührt euch vom Fleck!`);
          figWalk(br,266,1500,()=>{br.classList.remove('zappel');br.style.transition='bottom 1.6s linear, width 1.6s linear, opacity 1.6s ease-in';
            requestAnimationFrame(()=>{br.style.bottom=((180-104)/1.8)+'%';br.style.width='9%';br.style.opacity='0'});
            setTimeout(()=>{br.remove();s.brutusWeg=true;save();document.querySelectorAll('[data-k="Rede mit dem Kerkermeister Brutus"]').forEach(h=>h.remove());busy=false;
              say(NPC.silas.name,_`Hahaha! Genial! Der ist weg. Jetzt schnell: Knochen-Bens Inschrift an der Wand!`);fluchtHot()},1700)})})},3200)},1800)})},1300)}
// Notlösung ohne Kamm (sollte im normalen Spielverlauf nicht vorkommen)
function brutusRatte(){const s=S(),br=$('brutus'),W=NPC.brutus.name;busy=true;say(NPC.silas.name,_`Pass auf...`);
  setTimeout(()=>say(W,_`IIIH! Eine Ratte an meinem Bein! Ich hole den Kammerjäger!`),1400);
  setTimeout(()=>{s.brutusWeg=true;save();if(br){br.dataset.talk='1';figStop(br);figWalk(br,340,2600,()=>br.remove())}document.querySelectorAll('[data-k="Rede mit dem Kerkermeister Brutus"]').forEach(h=>h.remove());
    setTimeout(()=>{busy=false;say(NPC.silas.name,_`Ha! Der ist weg. Jetzt schnell: Knochen-Bens Inschrift an der Wand!`);fluchtHot()},2800)},3000)}
if(FLUCHT_ON)USE_ON.kamm=(k,e)=>{const s=S();{const br=$('brutus');if(br&&e){const r=br.getBoundingClientRect();if(e.clientX>r.left+r.width*.3&&e.clientX<r.right-r.width*.3&&e.clientY>r.top+r.height*.15&&e.clientY<r.bottom)k='Rede mit dem Kerkermeister Brutus'}}if(scene!=='gefaengnis'||!s.verhaftet||s.fluchtFertig)return false;
  if(s.kammLeer){say(me_(),_`Die Läuse sind schon bei Brutus. Der Kamm ist jetzt leer.`);return true}
  if(k==='Rede mit dem Kerkermeister Brutus'){brutusLaeuse();return true}
  if(k==='Untersuche das Schloss'){say(me_(),_`Ich stochere mit dem Kamm im Schloss herum... Nichts. Die feinen Zähne sind viel zu kurz für dieses dicke Schloss.`);return true}
  if(k==='Rede mit dem Gefangenen Silas'){say(NPC.silas.name,_`Bleib mir mit dem Ding vom Leib! Ich habe hier drin schon genug Probleme.`);return true}
  if(k==='Ein Skelett mit Piratenhut'){say(me_(),_`Der arme Kerl hat keine Haare mehr. Und auch keine Läuse.`);return true}
  return false};
function fluchtHot(){if(document.querySelector('[data-k="Knochen-Bens Inschrift"]'))return;
  hot(2,58,44,40,'Knochen-Bens Inschrift',()=>startFlucht());tag(24,60,_`Inschrift`)}
function fluchtFinale(){const s=S();s.fluchtFertig=true;s.verhaftet=false;s.frei=true;save();quest();hud();
  if(typeof splay==='function'){splay('kerkertuer',.8,.55);setTimeout(()=>splay('kerkertuer',.5,.7),900)}
  const st=$('stage');if(st){st.classList.add('shake');setTimeout(()=>st.classList.remove('shake'),1400)}
  say(_`Erzähler`,_`Die Steine sinken in die Mauer. Mit einem dumpfen Grollen dreht sich die Wand hinter Knochen-Bens Skelett und gibt einen engen <b>Gang</b> frei. Kühle Meeresluft weht herein.`,[[_`Weiter`,()=>{
    say(NPC.silas.name,_`Du hast es geschafft! Ich bin dabei: Ab heute gehöre ich zu deiner <b>Crew</b>. Und schau, in Bens Tasche steckt ein altes <b>Kartenstück</b>!`,[[_`Nichts wie raus!`,()=>{
      const d=$('dark');d.style.transition='background 1s';d.style.background='#000';setTimeout(()=>{d.style.transition='';go('strand');setTimeout(()=>say(_`Erzähler`,_`Der Gang endet in einer Höhle am Strand. Ihr seid frei! <b>Silas</b> gehört jetzt zu deiner Crew. <b>Fortsetzung folgt...</b>`),900)},1100)}]])}]])}
// Kerker erweitern: Silas erzählt von der Inschrift, Brutus kann vertrieben werden, gemalte Kritzeleien an der Wand
if(FLUCHT_ON){
  const enterK=ENTER.gefaengnis;ENTER.gefaengnis=function(){enterK();const s=S();if(!s||s.fluchtFertig)return;
    document.querySelectorAll('[data-k="Rede mit dem Gefangenen Silas"]').forEach(h=>h.remove());
    hot(140,50,46,62,'Rede mit dem Gefangenen Silas',()=>{if(typeof npcGeste==='function')npcGeste('silas');const S_=NPC.silas.name;const s=S();
      if(s.brutusWeg){say(S_,_`Los, die Inschrift an der Wand! Bevor Brutus zurückkommt.`,[[_`Zur Inschrift`,()=>startFlucht()]]);return}
      say(S_,_`Was willst du? Ich bin zu beschäftigt, einen <b>Fluchtplan</b> auszuhecken, um mit dir zu reden.`,[[_`Was für ein Fluchtplan?`,()=>
        say(S_,_`Siehst du die Kritzeleien an der Wand, gleich über dem Skelett? Das war <b>Knochen-Ben</b>. Er kannte einen <b>geheimen Gang</b>, aber er hat ihn nie öffnen können. Die Zeichen sind Gleichungen, ich werde nicht schlau daraus. Und solange Brutus hier herumläuft, können wir nichts ausprobieren. Wenn wir den nur irgendwie loswerden könnten...`,
          s.kamm?[]:[[_`Und wenn wir Brutus verjagen?`,brutusRatte]])]])});
    if(s.brutusWeg){const br=$('brutus');if(br)br.remove();document.querySelectorAll('[data-k="Rede mit dem Kerkermeister Brutus"]').forEach(h=>h.remove());fluchtHot()}};
  const drawK=SCN.gefaengnis;SCN.gefaengnis=function(t){drawK(t);const s=S();if(!s||s.fluchtFertig)return;
    // eingeritzte Zeichen: helle Kratzer über dem Skelett
    const sc=[[6,64,'x+y'],[6,74,'2x−y'],[6,84,'x/2'],[24,64,'='],[24,74,'='],[24,84,'=']];g.save();g.globalAlpha=.55+.15*Math.sin(t/6);g.fillStyle='#d8ccb0';g.font='7px "STIX Two Text",serif';for(const [x,y,w] of sc)g.fillText(w,x,y);g.restore()};
  // Intro endet nicht mehr mit «Fortsetzung folgt», sondern mit einem Hinweis auf Silas
  {const ke=kerkerEnde;kerkerEnde=function(){const s=S();if(s&&!s.fluchtFertig){say(me_(),_`Hmm. Vielleicht weiss der Gefangene nebenan, wie man hier rauskommt.`);return}ke()}}
  // nach der Flucht keine erneute Verhaftung
  if(typeof verhaftung==='function'){const vh=verhaftung;verhaftung=function(){const s=S();if(s&&s.frei)return;vh()}}
}
