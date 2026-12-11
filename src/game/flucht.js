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
// ---- Nahansicht: die Mauer in der Zelle mit 6×6 Steinen, die man wirklich drückt ----
const FWL={x0:166,y0:30,w:22,h:20,g:2};
(function(){const st=document.createElement('style');st.textContent=`
#fWall{position:absolute;inset:0;z-index:8;container-type:size;opacity:0;transition:opacity .3s;background:#120c0c}
#fWall.on{opacity:1}#fWall canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.fwZ{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:9;opacity:0;transition:opacity .2s;pointer-events:none}
.fwIns{position:absolute;left:5.5%;top:17%;width:40%;color:#eadfc4;font:400 4.6cqh/1.35 'STIX Two Text',serif;text-shadow:0 1px 0 #0009,0 0 6px #0006;letter-spacing:.02em}
.fwIns .gls{gap:1.2cqh}.fwHead{position:absolute;left:5.5%;top:5%;font:400 2.6cqh/1.3 var(--px);color:#d8b860;text-shadow:0 1px 0 #000}
.fwHint{position:absolute;left:5.5%;top:63%;width:40%;font:400 3.2cqh/1.3 'STIX Two Text',serif;color:#c8b898;font-style:italic}
.fwL{position:absolute;font:400 3.6cqh/1 'STIX Two Text',serif;color:#c8b898;transform:translate(-50%,-50%);pointer-events:none;text-shadow:0 1px 0 #000}
.fwSt{position:absolute;background:transparent;border:2px solid transparent;border-radius:3px;min-height:0;padding:0;box-shadow:none;cursor:pointer}
.fwSt:hover,.fwSt:focus-visible{border-color:#ffe9a0aa;background:#ffe9a014}.fwSt.dis{cursor:default;border-color:transparent!important;background:transparent!important}
.fwCnt{position:absolute;transform:translate(-50%,-50%);font:400 3cqh/1 var(--px);color:#ffe9a0;text-shadow:0 1px 0 #000;pointer-events:none}
.fwBtn,#fWall button.fwBtn{position:absolute;font:400 2.4cqh/1.2 var(--px)!important;width:auto;height:auto;margin:0;min-height:0;padding:1.4cqh 2cqh;color:#fff3d6;background:#140a04e0;border:2px solid var(--gold);border-radius:4px;box-shadow:none;cursor:pointer}
#fWall button.fwBtn:hover{background:#3a2414}#fWall button.fwBtn.main{background:#d8a840;color:#2a1408}#fWall button.fwBtn.main:hover{background:#e8bc58}
.fwRes{position:absolute;left:3%;right:52%;bottom:3%;background:#fbf1d8f2;color:#2a1a10;border:2px solid #8a6a30;border-radius:5px;padding:1.6cqh 2cqh;font:400 3cqh/1.35 'STIX Two Text',serif}
.fwRes .verdict{margin:0 0 .6em;font-size:2.4cqh}.fwRes p{margin:.3em 0}#fWall .fwRes button.fwBtn{position:static;margin:.6em .6em 0 0;height:auto;line-height:1.3;padding:1.2cqh 2.4cqh;display:inline-block}
@keyframes fwDust{from{opacity:1;transform:translate(0,0)}to{opacity:0;transform:translate(var(--dx),var(--dy))}}.fwDust{position:absolute;width:.6%;aspect-ratio:1;background:#c8b890;pointer-events:none;animation:fwDust .8s ease-out forwards}`;document.head.appendChild(st)})();
const fwRect=(r,c)=>[FWL.x0+(c-1)*(FWL.w+FWL.g),FWL.y0+(r-1)*(FWL.h+FWL.g),FWL.w,FWL.h];
function fwRnd(i){let a=(i*2654435761)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function fwDrawBG(x){const R=fwRnd(7),F=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
  F(0,0,320,180,'#1c1416');
  for(let row=0,y=0;y<180;row++,y+=11){let xx=-((row*13)%27);while(xx<320){const w=18+Math.floor(R()*16),v=Math.floor(R()*4);F(xx+1,y+1,w-1,10,['#3a3034','#423638','#362c30','#3e3236'][v]);F(xx+1,y+1,w-1,1,'#4c4044');if(R()<.25)F(xx+3+Math.floor(R()*(w-6)),y+4+Math.floor(R()*4),2,1,'#2a2024');xx+=w}}
  // Steinplatte mit der Inschrift
  F(10,22,146,112,'#5a4c48');F(12,24,142,108,'#66585a');for(let i=0;i<260;i++)F(12+Math.floor(R()*141),24+Math.floor(R()*107),1,1,R()<.5?'#5c4e50':'#706264');
  F(10,22,146,1,'#7a6c6c');F(10,133,146,1,'#3a2e30');x.fillStyle='#4a3c3e';[[30,24,2,18],[31,41,3,1],[120,110,1,22],[121,118,6,1]].forEach(a=>x.fillRect(...a));
  // Nische für die Steine
  F(FWL.x0-6,FWL.y0-6,6*(FWL.w+FWL.g)+10,6*(FWL.h+FWL.g)+10,'#140e10');
  // Licht der Fackel von links, Schatten rechts unten
  const g=x.createRadialGradient(40,10,10,40,10,260);g.addColorStop(0,'rgba(255,190,110,.22)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(0,0,320,180)}
function fwDrawStone(x,r,c,d,gold){const [a,b,w,h]=fwRect(r,c),R=fwRnd(r*11+c*7),F=(p,q,ww,hh,col)=>{x.fillStyle=col;x.fillRect(p,q,ww,hh)};
  F(a-1,b-1,w+2,h+2,'#0c0808');const base=['#6e6260','#766a66','#685c5a','#72645e'][Math.floor(R()*4)];
  if(d>0){F(a,b,w,h,'#0a0606');F(a+d,b+d,w-d*2,h-d*2,gold?'#5a4a2a':'#3a302e');if(gold){F(a+d,b+d,w-d*2,1,'#a8883a');F(a+d,b+d,1,h-d*2,'#8a6a2a')}return}
  F(a,b,w,h,base);F(a,b,w,2,'#8c807a');F(a,b,2,h,'#82766e');F(a,b+h-2,w,2,'#4a3e3c');F(a+w-2,b,2,h,'#52464a');
  for(let i=0;i<10;i++)F(a+2+Math.floor(R()*(w-4)),b+2+Math.floor(R()*(h-4)),1,1,R()<.5?'#5e5250':'#887c76')}
let FWS=null; // Zustand der Nahansicht
function fwRender(){const c=$('fwC');if(!c)return;const x=c.getContext('2d');fwDrawBG(x);const done=(S().fluchtSteine)||[];
  for(let r=1;r<=6;r++)for(let cc=1;cc<=6;cc++){const isDone=done.some(([u,v])=>u===r&&v===cc),cur=FWS&&FWS.sel&&FWS.sel[0]===r&&FWS.sel[1]===cc;fwDrawStone(x,r,cc,isDone?3:cur?FWS.d:0,isDone)}}
function fwDust(r,c){const [a,b,w,h]=fwRect(r,c);for(let i=0;i<10;i++){const d=document.createElement('i');d.className='fwDust';d.style.left=((a+Math.random()*w)/3.2)+'%';d.style.top=((b+h*(Math.random()<.5?0:1))/1.8)+'%';d.style.setProperty('--dx',((Math.random()-.5)*30)+'px');d.style.setProperty('--dy',(10+Math.random()*30)+'px');$('fWall').appendChild(d);setTimeout(()=>d.remove(),900)}}
// Kamerafahrt: von der Zelle auf die Mauer zoomen (oder zurück)
function fwZoom(inv,cb){const st=$('stage'),c=document.createElement('canvas');c.width=320;c.height=180;c.className='fwZ';st.appendChild(c);const x=c.getContext('2d');x.imageSmoothingEnabled=false;const bg=$('bg'),T0=performance.now(),D=750,Z=[2,50,96,54];
  const fr=()=>{let t=Math.min(1,(performance.now()-T0)/D),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;if(inv)e=1-e;x.drawImage(bg,Z[0]*e,Z[1]*e,320+(Z[2]-320)*e,180+(Z[3]-180)*e,0,0,320,180);if(t<1)requestAnimationFrame(fr);else cb(c)};
  requestAnimationFrame(()=>{c.style.opacity=1;fr()})}
function fluchtOpen(){if($('fWall'))return;busy=true;fwZoom(false,z=>{const w=document.createElement('div');w.id='fWall';$('stage').appendChild(w);startFlucht();requestAnimationFrame(()=>w.classList.add('on'));setTimeout(()=>{z.remove();busy=false},350)})}
function fluchtClose(cb){const w=$('fWall');if(!w){cb&&cb();return}busy=true;const st=$('stage'),c=document.createElement('canvas');w.classList.remove('on');
  setTimeout(()=>{w.remove();fwZoom(true,z=>{z.style.opacity=0;setTimeout(()=>{z.remove();busy=false;cb&&cb()},220)})},300)}
function startFlucht(keep){keep=keep===true;const s=S(),n=s.flucht||0;if(n>=FLUCHT_ZIEL)return;if(!$('fWall')){fluchtOpen();return}
  const seed=newSeed(keep);FQ=seeded(seed,()=>genFlucht(n));CUR={f:startFlucht,seed};FWS={sel:null,d:0,cnt:0};
  const w=$('fWall'),L=(x,y,t)=>`<span class="fwL" style="left:${x/3.2}%;top:${y/1.8}%">${t}</span>`;
  let h=`<canvas id="fwC" width="320" height="180"></canvas><div class="fwHead">${_`STEIN ${n+1} VON ${FLUCHT_ZIEL}`} · ${_`Knochen-Bens Inschrift`}</div><div class="fwIns">${FQ.t}</div>
    <div class="fwHint">${n===2?_`(<i>x</i>; <i>y</i>) = Zeile; Spalte. <i>z</i> = wie oft drücken.`:_`(<i>x</i>; <i>y</i>) = Zeile; Spalte.`}</div>`;
  for(let i=1;i<=6;i++){const [a,b,ww,hh]=fwRect(1,i);h+=L(a+ww/2,FWL.y0-11,i);const [a2,b2,w2,h2]=fwRect(i,1);h+=L(FWL.x0-12,b2+h2/2,i)}
  for(let r=1;r<=6;r++)for(let c=1;c<=6;c++){const [a,b,ww,hh]=fwRect(r,c),dn=(s.fluchtSteine||[]).some(([u,v])=>u===r&&v===c);
    h+=`<button class="fwSt${dn?' dis':''}" data-r="${r}" data-c="${c}" aria-label="${_`Zeile`} ${r}, ${_`Spalte`} ${c}" style="left:${a/3.2}%;top:${b/1.8}%;width:${ww/3.2}%;height:${hh/1.8}%"></button>`}
  h+=`<span class="fwCnt" id="fwCnt"></span><button class="fwBtn" id="fwBack" style="left:3%;bottom:4%">← ${_`Zurück`}</button>${n===2?`<button class="fwBtn main" id="fwOk" style="left:22%;bottom:4%">${_`Fertig gedrückt`}</button>`:''}<div id="fwRes" aria-live="polite"></div>`;
  w.innerHTML=h;fwRender();
  w.querySelectorAll('.fwSt').forEach(b=>b.onclick=()=>{if(!b.classList.contains('dis'))fwPress(+b.dataset.r,+b.dataset.c)});
  $('fwBack').onclick=()=>{if(!busy)fluchtClose()};if($('fwOk'))$('fwOk').onclick=()=>{if(FQ.done||!FWS.sel||FWS.anim)return;fwCheck()};
  say(_`Knochen-Bens Inschrift`,[_`In die Mauer ist eine Gleichung geritzt. Die Lösung (<i>x</i>; <i>y</i>) nennt den Stein, den du drücken musst: <b>Zeile <i>x</i>, Spalte <i>y</i></b>.`,
    _`Die zweite Inschrift ist schwerer zu lesen. Tipp: Multipliziere die erste Gleichung zuerst mit dem Hauptnenner.`,
    _`Die letzte Inschrift hat drei Unbekannte. <i>x</i> und <i>y</i> nennen den Stein, <i>z</i> sagt, <b>wie oft</b> du ihn drücken musst.`][n])}
function fwAnim(seq,cb){FWS.anim=true;let i=0;const f=()=>{if(i>=seq.length){FWS.anim=false;cb&&cb();return}FWS.d=seq[i++];fwRender();setTimeout(f,55)};f()}
function fwPress(r,c){if(!FQ||FQ.done||FWS.anim)return;const n=S().flucht||0;
  if(!FWS.sel||FWS.sel[0]!==r||FWS.sel[1]!==c){FWS.sel=[r,c];FWS.cnt=0}
  if(typeof splay==='function')splay('kerkertuer',.12,2.8);
  if(n<2){FQ.done=true;fwAnim([1,2,3],()=>{const ok=r===FQ.x&&c===FQ.y;if(ok){fwDust(r,c);fluchtDone(true)}else setTimeout(()=>fwAnim([2,1,0],()=>fluchtDone(false)),350)});return}
  FWS.cnt++;const [a,b,w,h]=fwRect(r,c),k=$('fwCnt');k.style.left=((a+w/2)/3.2)+'%';k.style.top=((b+h/2)/1.8)+'%';k.textContent=FWS.cnt+'×';fwAnim([1,2,3,2,1,0])}
function fwCheck(){FQ.done=true;const [r,c]=FWS.sel,ok=r===FQ.x&&c===FQ.y&&FWS.cnt===FQ.z;$('fwCnt').textContent='';
  if(ok)fwAnim([1,2,3],()=>{fwDust(r,c);fluchtDone(true)});else fluchtDone(false)}
// Testlauf: richtige Lösung drücken
function fluchtSolve(){if(!$('fWall')||!FQ||FQ.done)return;const n=S().flucht||0;if(n<2){fwPress(FQ.x,FQ.y);return}let k=0;const f=()=>{if(k<FQ.z){k++;fwPress(FQ.x,FQ.y);setTimeout(f,400)}else fwCheck()};f()}
function fluchtDone(ok){const s=S(),p=P(),n=s.flucht||0;stat('flucht',ok);const R=$('fwRes');R.className='fwRes';$('fWall').querySelectorAll('.fwSt').forEach(b=>b.classList.add('dis'));if($('fwOk'))$('fwOk').remove();
  if(ok){if(typeof splay==='function')splay('kerkertuer',.35,1.8);p.t+=1;p.score=(p.score||0)+1;s.fluchtSteine=(s.fluchtSteine||[]).concat([[FQ.x,FQ.y]]);s.flucht=n+1;save();hud();quest();fwRender();
    const pr=FQ.probe.map(r=>r.slice(0,-1).map((a,i)=>a*[FQ.x,FQ.y,FQ.z||0][i]).reduce((u,v)=>u+v,0)).map((v,i)=>`${_`Probe`} ${['I','II','III'][i]}: ${bnum(Math.round(v*1e6)/1e6)} = ${bnum(Math.round(FQ.probe[i][FQ.probe[i].length-1]*1e6)/1e6)} ✓`).join('<br>');
    const last=s.flucht>=FLUCHT_ZIEL;
    R.innerHTML=`<p class="verdict ok">${_`Klack! Der Stein gibt nach. +1 Dublone.`}</p><p><i>x</i> = ${FQ.x}, <i>y</i> = ${FQ.y}${FQ.z?`, <i>z</i> = ${FQ.z}`:''}<br>${pr}</p><button class="fwBtn main" id="fNx">${last?_`Weiter`:_`Nächste Inschrift`}</button>`;
    $('fNx').onclick=()=>last?fluchtClose(fluchtFinale):startFlucht();
    say(NPC.silas.name,last?_`Hörst du das? Da knirscht etwas hinter der Wand!`:pick([_`Er bewegt sich! Weiter so.`,_`Klack! Ben, du alter Fuchs.`,_`Noch ${FLUCHT_ZIEL-s.flucht}, dann sind wir hier raus.`]))}
  else{R.innerHTML=`<p class="verdict no">${_`Der Stein bewegt sich nicht. Prüfe deine Rechnung und versuche es nochmals.`}</p><button class="fwBtn main" id="fRt">${_`Nochmals versuchen`}</button><button class="fwBtn" id="fNx">${_`Neue Inschrift`}</button>`;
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
