// ---- Kapitel 6: Flucht aus dem Kerker (vorerst nur im Testlauf sichtbar) ----
// Knochen-Ben hat Gleichungssysteme in die Zellenwand geritzt. Jede Lösung (x; y) nennt einen Stein: Zeile x, Spalte y.
// Drei Steine in der richtigen Reihenfolge öffnen einen geheimen Gang.
const FLUCHT_ON=typeof TESTLAUF!=='undefined'&&!!TESTLAUF;
const FLUCHT_ZIEL=4;window.FLUCHT_N=FLUCHT_ZIEL;
const FLUCHT_TYP=[0,1,3,2];// Reihenfolge der Platten: ganzzahlig, Bruchkoeffizienten, Substitution, 3×3
NPC.ben={name:'Knochen-Ben',eq:{}};
let FQ=null;
const fFr=(n,d)=>{if(d<0){n=-n;d=-d}const g=(function gg(a,b){return b?gg(b,a%b):Math.abs(a)})(n,d)||1;n/=g;d/=g;return d===1?bnum(n):`${n<0?'−':''}<span class="fr"><span>${Math.abs(n)}</span><span>${d}</span></span>`};
// Term mit Bruch-Koeffizienten: [[zähler,nenner],...]
function fTerm(cs,vs){let o='';cs.forEach(([p,q],i)=>{if(!p)return;const a=Math.abs(p),sg=p<0?(o?' − ':'−'):(o?' + ':''),v=`<i>${vs[i]}</i>`;
  o+=sg+(q===1?(a===1?'':a)+v:`<span class="fr"><span>${a===1?'':a}${v}</span><span>${q}</span></span>`)});return o||'0'}
function genFlucht(k,frei){const used=frei?[]:(S()&&S().fluchtSteine)||[];
  for(let tries=0;tries<400;tries++){
    if(k===0){const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const a1=nz(-3,3),b1=nz(-3,3),a2=nz(-3,3),b2=nz(-3,3);if(a1*b2-a2*b1===0)continue;
      const c1=a1*x+b1*y,c2=a2*x+b2*y;return{k,x,y,t:sys([leq(a1,b1,0,c1),leq(a2,b2,0,c2)]),probe:[[a1,b1,c1],[a2,b2,c2]]}}
    if(k===1){const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const q1=pick([2,3,4]),q2=pick([2,3,5]),p1=pick([1,1,2,3]),p2=pick([1,-1,2,-2]),a2=nz(-3,3),b2=nz(-2,2);
      const A=[p1/q1,p2/q2],det=A[0]*b2-A[1]*a2;if(Math.abs(det)<1e-9||(p1%q1===0)||(Math.abs(p2)%q2===0))continue;
      const L=q1*q2/(function g(a,b){return b?g(b,a%b):a})(q1,q2),num=p1*(L/q1)*x+p2*(L/q2)*y,c2=a2*x+b2*y;
      return{k,x,y,frac:true,t:sys([`${fTerm([[p1,q1],[p2,q2]],['x','y'])} = ${fFr(num,L)}`,leq(a2,b2,0,c2)]),L,probe:[[A[0],A[1],num/L],[a2,b2,c2]]}}
    if(k===3){// Substitution: das System wird erst nach einem Variablenwechsel linear
      const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const art=pick(['misch','versch','sumdiff','komb']);
      const sg=(v,first)=>v<0?(first?'−':' − '):(first?'':' + '),bruch=(a,den,first)=>`${sg(a,first)}<span class="fr"><span>${Math.abs(a)}</span><span>${den}</span></span>`;
      const lin=(m,n)=>{let o='';if(m)o+=(m<0?'−':'')+(Math.abs(m)===1?'':Math.abs(m))+'<i>x</i>';if(n)o+=(n<0?(o?' − ':'−'):(o?' + ':''))+(Math.abs(n)===1?'':Math.abs(n))+'<i>y</i>';return o};
      const shift=(v,p)=>`<i>${v}</i> ${p<0?'−':'+'} ${Math.abs(p)}`;
      let D1,D2,den1,den2,cond='';
      if(art==='misch'){// x² und 1/y (oder umgekehrt)
        const sw=Math.random()<.5,sq=sw?y:x,fr=sw?x:y,vs=sw?'y':'x',vf=sw?'x':'y';const a1=nz(-3,3),a2=nz(-3,3),b1=nz(-4,4)*(Math.random()<.6?fr:1),b2=nz(-4,4)*(Math.random()<.6?fr:1);if(a1*b2-a2*b1===0)continue;
        const c1=[a1*sq*sq*fr+b1,fr],c2=[a2*sq*sq*fr+b2,fr];if(Math.abs(c1[0]/c1[1])>80||Math.abs(c2[0]/c2[1])>80)continue;
        const sqT=a=>`${a<0?'−':''}${Math.abs(a)===1?'':Math.abs(a)}<i>${vs}</i><sup>2</sup>`;
        const t=sys([`${sqT(a1)}${bruch(b1,`<i>${vf}</i>`,false)} = ${fFr(c1[0],c1[1])}`,`${sqT(a2)}${bruch(b2,`<i>${vf}</i>`,false)} = ${fFr(c2[0],c2[1])}`]);
        return{k,x,y,art:'misch',t:t+`<div class="fwCond">${_`mit`} <i>x</i>, <i>y</i> > 0</div>`}}
      if(art==='versch'){const p=pick([-2,-1,1,2,3]),q=pick([-2,-1,1,2,3]);D1=x+p;D2=y+q;if(!D1||!D2)continue;den1=shift('x',p);den2=shift('y',q);cond=`<i>x</i> ≠ ${-p}, <i>y</i> ≠ ${-q}`}
      if(art==='sumdiff'){D1=x+y;D2=x-y;if(!D2)continue;den1='<i>x</i> + <i>y</i>';den2='<i>x</i> − <i>y</i>';cond='<i>x</i> ≠ <i>y</i>'}
      if(art==='komb'){const [m1,n1]=pick([[2,-1],[2,1],[1,2],[1,-2],[3,-1]]),[m2,n2]=pick([[1,1],[1,-1],[1,3],[2,3],[3,1]]);if(m1*n2-m2*n1===0)continue;D1=m1*x+n1*y;D2=m2*x+n2*y;if(!D1||!D2)continue;den1=lin(m1,n1);den2=lin(m2,n2);cond=''}
      // Zähler: oft Vielfache des Nenners, damit die rechten Seiten freundlich bleiben
      const num=D=>nz(-4,4)*(Math.random()<.65?Math.abs(D):1);const a1=num(D1),b1=num(D2),a2=num(D1),b2=num(D2);if(a1*b2-a2*b1===0)continue;
      const r1=[a1*D2+b1*D1,D1*D2],r2=[a2*D2+b2*D1,D1*D2];if(Math.abs(r1[0]/r1[1])>40||Math.abs(r2[0]/r2[1])>40)continue;
      const t=sys([`${bruch(a1,den1,true)}${bruch(b1,den2,false)} = ${fFr(r1[0],r1[1])}`,`${bruch(a2,den1,true)}${bruch(b2,den2,false)} = ${fFr(r2[0],r2[1])}`]);
      return{k,x,y,art,t:t+(cond?`<div class="fwCond">${_`mit`} ${cond}</div>`:'')}}
    if(k===2){const x=ri(1,6),y=ri(1,6);if(used.some(([a,b])=>a===x&&b===y))continue;const z=ri(2,4),M=[[1,nz(-2,2),nz(-2,2)],[nz(-3,3),nz(-3,3),nz(-3,3)],[nz(-3,3),nz(-3,3),nz(-3,3)]];
      const det=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);if(!det)continue;
      const c=M.map(r=>r[0]*x+r[1]*y+r[2]*z);return{k,x,y,z,t:sys(M.map((r,i)=>`${lt(r,['x','y','z'])} = ${bnum(c[i])}`)),probe:M.map((r,i)=>[...r,c[i]])}}
  }
}
// ---- Nahansicht: Inschrift an der Wand, 6×6 Bodenplatten in Perspektive, auf die man tritt (Pixelgrafik) ----
(function(){const st=document.createElement('style');st.textContent=`
#fWall{position:absolute;inset:0;z-index:8;container-type:size;opacity:0;transition:opacity .3s;background:#120c0c}
#fWall.on{opacity:1}#fWall canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.fwZ{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:9;opacity:0;transition:opacity .2s;pointer-events:none}
.fwIns{position:absolute;left:5%;top:10%;width:50%;color:#e4d6b8;font:400 4.8cqh/1.4 'STIX Two Text',serif;text-shadow:0 -1px 0 #120a08,0 1px 0 #ffffff26,1px 0 0 #120a0899,0 0 5px #0009;letter-spacing:.03em}.fwIns .gls{border-left-color:#d8ccb0aa!important}
.fwIns .gls{gap:1.2cqh}.fwCond{font-size:.62em;font-style:italic;margin-top:.6em;opacity:.9}.fwIns sup{font-size:.6em}.fwHead{position:absolute;left:2%;top:2%;font:400 2.4cqh/1.3 var(--px);color:#e8c870;text-shadow:0 1px 0 #000;background:#140a04c8;border:1px solid #8a6a30;border-radius:3px;padding:.8cqh 1.6cqh}
.fwHint{position:absolute;left:4%;top:34%;width:50%;font:400 3.2cqh/1.3 'STIX Two Text',serif;color:#d8c8a8;font-style:italic;text-shadow:0 1px 0 #000}
.fwL{position:absolute;font:400 3.6cqh/1 'STIX Two Text',serif;color:#e0d0b0;transform:translate(-50%,-50%);pointer-events:none;text-shadow:0 1px 0 #000,0 0 4px #000}
.fwSvg{position:absolute;inset:0;width:100%;height:100%}.fwP{fill:transparent;stroke:transparent;stroke-width:1.2;cursor:pointer;outline:none}
.fwP:hover,.fwP:focus-visible{stroke:#ffe9a0;fill:#ffe9a020}.fwP.dis{pointer-events:none}
.fwCnt{position:absolute;transform:translate(-50%,-50%);font:400 3cqh/1 var(--px);color:#ffe9a0;text-shadow:0 1px 0 #000,0 0 3px #000;pointer-events:none}
.fwBtn,#fWall button.fwBtn{position:absolute;font:400 2.4cqh/1.2 var(--px)!important;width:auto;height:auto;margin:0;min-height:0;padding:1.4cqh 2cqh;color:#fff3d6;background:#140a04e0;border:2px solid var(--gold);border-radius:4px;box-shadow:none;cursor:pointer}
#fWall button.fwBtn:hover{background:#3a2414}#fWall button.fwBtn.main{background:#d8a840;color:#2a1408}#fWall button.fwBtn.main:hover{background:#e8bc58}
.fwRes{position:absolute;right:2%;top:20%;width:40%;background:#fbf1d8f2;color:#2a1a10;border:2px solid #8a6a30;border-radius:5px;padding:1.6cqh 2cqh;font:400 3cqh/1.35 'STIX Two Text',serif}
.fwRes .verdict{margin:0 0 .6em;font-size:2.4cqh}.fwRes p{margin:.3em 0}#fWall .fwRes button.fwBtn{position:static;margin:.6em .6em 0 0;height:auto;line-height:1.3;padding:1.2cqh 2.4cqh;display:inline-block}`;document.head.appendChild(st)})();
let FWS=null,FWBG=null;
const fwCtr=(r,c)=>{const q=tileQ(PC,r,c);return[(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4]};
const fwRowH=r=>{const [z0,z1]=rowZ(PC,r);return PC.F/z1-PC.F/z0};
function fwLight(x,y){return Math.min(1.25,.44+.62*Math.exp(-Math.hypot(x-340,y-30)/200)+.16*Math.exp(-Math.hypot(x-190,(y-120)*1.3)/70))*(.78+.22*Math.min(1,y/100))}
const fwWarm=(x,y)=>Math.exp(-Math.hypot(x-340,y-30)/170);
function fwMalBG(){const c=document.createElement('canvas');c.width=320;c.height=180;const keep=G;G=c.getContext('2d');const im=G.createImageData(320,180),D=im.data;
  const put=(x,y,rgb)=>{const i=(y*320+x)*4;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,Math.floor(rgb[k]/7+zdth(x,y))*7));D[i+3]=255};
  for(let row=0;row<9;row++){const y0=row*10-6;let x=-((row*13)%27),k=0;while(x<320){const w=18+Math.floor(hsh(row,k+5)*16),n=hsh(k,row+7),base=n<.3?[90,80,86]:n<.6?[98,86,90]:n<.85?[82,74,82]:[104,94,92];
    for(let y=Math.max(0,y0);y<Math.min(84,y0+10);y++)for(let xx=Math.max(0,x);xx<Math.min(320,x+w);xx++){let f=fwLight(xx,y)*(1+(hsh(xx,y)-.5)*.14);if(xx===x||y===y0+9)f*=.35;else if(y===y0)f*=1.2;else if(y===y0+8||xx===x+w-1)f*=.8;if(hsh(Math.floor(xx/2)+k*7,Math.floor(y/2))>.93)f*=.82;if(y>74&&hsh(Math.floor(xx/3),9)>.55)f*=.84;const wm=fwWarm(xx,y);put(xx,y,[base[0]*f*(1+.14*wm),base[1]*f*(1+.03*wm),base[2]*f*(1-.06*wm)])}x+=w;k++}}
  for(let y=84;y<180;y++)for(let x=0;x<320;x++)put(x,y,bodenPix(PC,x,y,fwLight(x,y)));
  G.putImageData(im,0,0);
  // Fuge zwischen Wand und Boden mit Schatten, Moos und Wasserflecken am Sockel
  G.fillStyle='#120c0e';G.fillRect(0,82,320,2);G.fillStyle='rgba(0,0,0,.25)';G.fillRect(0,84,320,3);
  for(let k=0;k<60;k++){const x=Math.floor(hsh(k,21)*320),w=2+Math.floor(hsh(21,k)*5);R(x,80-Math.floor(hsh(k,k)*3),w,1,k%2?'#3e5a34':'#2e4626')}
  for(const [x,y,l] of [[34,52,18],[230,30,26],[288,8,20],[140,60,14]]){for(let k=0;k<l;k++)R(x+Math.round(Math.sin(k/3)*2+k*.25),y+k,1,1,'#2a2024');R(x+1,y+2,1,1,'#7a6e6c')}// Risse
  // Kritzeleien um die Inschrift: Strichlisten, Kratzer früherer Gefangener
  for(let k=0;k<7;k++)R(200+k*3,16,1,9,'#b8ac98');R(198,20,22,1,'#b8ac98');for(let k=0;k<4;k++)R(228+k*3,18,1,8,'#a89c88');
  for(let k=0;k<40;k++){const x=8+Math.floor(hsh(k,31)*150),y=14+Math.floor(hsh(31,k)*56),l=2+Math.floor(hsh(k,3)*4);for(let i=0;i<l;i++)R(x+i,y+(k%2?i:-i)*.5|0,1,1,'rgba(200,188,168,.28)')}
  // Reihen- und Spaltennummern in Wandsockel und Plattenrahmen geritzt
  for(let i=1;i<=6;i++){const q=tileQ(PC,1,i);zKratz(String(i),Math.round((q[0][0]+q[1][0])/2-3),73,10,'#d8ccb0','#1a1012');const r=tileQ(PC,i,1),yy=(r[0][1]+r[3][1])/2,xx=(r[0][0]+r[3][0])/2-10;zKratz(String(i),Math.round(xx-3),Math.round(yy-6),10,'#d8ccb0','#1a1012')}
  G=keep;return c}
function fwRender(){const c=$('fwC');if(!c||!FWS)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;if(!FWBG)FWBG=fwMalBG();
  const sh=FWS.shake>0?[Math.round((Math.random()-.5)*2*Math.min(2,FWS.shake)),Math.round((Math.random()-.5)*2*Math.min(2,FWS.shake))]:[0,0];
  x.save();x.translate(sh[0],sh[1]);x.drawImage(FWBG,0,0);
  if(FWS.stairs>0){const t=FWS.stairs;treppeMalen(x,PC,FWBG,r=>{const k=Math.max(0,Math.min(1,(t-(6-r)*.09)/.55));return k*k*(3-2*k)*(7-r)*9.5},r=>{const k=Math.max(0,Math.min(1,(t-(6-r)*.09)/.55));return k*(.2+(6-r)*.155)})}
  else for(let r=1;r<=6;r++)for(let cc=1;cc<=6;cc++){const d=FWS.dep[r][cc],jt=FWS.jit[r][cc];if(d<=0&&!jt)continue;const q=tileQ(PC,r,cc),dp=Math.round(d*Math.max(.7,fwRowH(r)/9));
    x.save();qPath(x,q);x.clip();if(d>0){x.fillStyle='#050303';x.fill()}x.drawImage(FWBG,jt,dp);if(d>0){x.fillStyle=`rgba(0,0,0,${.1*d})`;x.fillRect(0,0,320,180)}
    if(FWS.gold[r][cc]){x.fillStyle='rgba(220,170,60,.3)';x.fillRect(0,0,320,180)}x.restore()}
  for(const p of FWS.parts){x.fillStyle=p.c;x.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}
  x.restore()}
function fwTick(){if(!$('fWall')||!FWS){FWS&&(FWS.raf=0);return}let busyAnim=false;
  for(const p of FWS.parts){p.vy+=.12;p.x+=p.vx;p.y+=p.vy;if(p.y>=p.floor){p.y=p.floor;p.vy*=-.3;p.vx*=.5;p.life-=6}p.life--}
  FWS.parts=FWS.parts.filter(p=>p.life>0&&p.y<182);if(FWS.shake>0){FWS.shake-=.06;busyAnim=true}
  fwRender();FWS.raf=(FWS.parts.length||busyAnim||FWS.anim)?requestAnimationFrame(fwTick):0}
function fwGo(){if(FWS&&!FWS.raf)FWS.raf=requestAnimationFrame(fwTick)}
function fwStaub(x0,y0,w,n,grob,fl){for(let i=0;i<n;i++)FWS.parts.push({x:x0+Math.random()*w,y:y0+Math.random()*2,vx:(Math.random()-.5)*.9,vy:-.4-Math.random()*.9,c:['#8a7e70','#6a5e56','#a89c88','#4e4440'][i%4],s:grob&&i%4===0?2:1,life:50+Math.random()*40,floor:(fl||y0)+2+Math.random()*4})}
const fwTileStaub=(r,c,n,grob)=>{const q=tileQ(PC,r,c);fwStaub(q[3][0],q[3][1]-2,q[2][0]-q[3][0],n,grob,q[3][1])};
// Bildfolge abspielen: jede Stufe setzt Tiefe/Wackeln einer Platte, dann folgt die nächste nach ms
function fwSeq(r,c,steps,cb){FWS.anim=true;fwGo();let i=0;const f=()=>{if(!FWS||!$('fWall'))return;if(i>=steps.length){FWS.anim=false;FWS.jit[r][c]=0;fwRender();cb&&cb();return}
  const [d,j,ms,fx]=steps[i++];FWS.dep[r][c]=d;FWS.jit[r][c]=j||0;if(fx)fx();setTimeout(f,ms||70)};f()}
// kurzes Steinknirschen (Ausschnitt aus «steine»), die volle Länge beim Öffnen
function steinKnirsch(vol,ms,rate){if(typeof splay!=='function'||!splay('steine',vol,rate||1.1))return;const {s:src,g:gn}=splay.last,c=MUS.ctx;try{gn.gain.setTargetAtTime(0,c.currentTime+ms/1000,.07);src.stop(c.currentTime+ms/1000+.5)}catch(e){}}
function fwDrueck(r,c,ok,cb){const dust=n=>fwTileStaub(r,c,n),klack=(v,rt)=>{if(typeof splay==='function')splay('kerkertuer',v,rt)};
  // erst wackeln, dann ruckweise hinein; falsch: Platte klemmt und kommt wieder hoch
  if(ok)fwSeq(r,c,[[0,1,60],[0,-1,60,()=>klack(.14,2.9)],[0,1,60],[1,0,110,()=>dust(5)],[2,0,110],[3,0,140,()=>{dust(6);klack(.3,1.9);steinKnirsch(.55,600,1.2)}],[4,0,120,()=>fwTileStaub(r,c,9,true)]],cb);
  else fwSeq(r,c,[[0,1,60],[0,-1,60,()=>klack(.14,2.9)],[1,0,110,()=>{dust(5);steinKnirsch(.35,260,1.35)}],[2,0,160,()=>klack(.2,3.4)],[2,1,60],[2,-1,60],[1,0,90],[0,0,120,()=>dust(3)]],cb)}
// Kamerafahrt: von der Szene auf die Inschrift und die Platten zoomen (oder zurück)
const FW_ZIEL={zelle:[40,18,240,135],geheimgang:[72,64,124,70],gefaengnis:[2,50,96,54]};
function fwZoom(inv,cb){const st=$('stage'),c=document.createElement('canvas');c.width=320;c.height=180;c.className='fwZ';st.appendChild(c);const x=c.getContext('2d');x.imageSmoothingEnabled=false;const bg=$('bg'),T0=performance.now(),D=750,Z=FW_ZIEL[scene]||FW_ZIEL.zelle;
  const fr=()=>{let t=Math.min(1,(performance.now()-T0)/D),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;if(inv)e=1-e;x.drawImage(bg,Z[0]*e,Z[1]*e,320+(Z[2]-320)*e,180+(Z[3]-180)*e,0,0,320,180);if(t<1)requestAnimationFrame(fr);else cb(c)};
  requestAnimationFrame(()=>{c.style.opacity=1;fr()})}
let FW_MODE='flucht';
function fluchtOpen(mode){if($('fWall'))return;FW_MODE=mode||'flucht';busy=true;fwZoom(false,z=>{const w=document.createElement('div');w.id='fWall';$('stage').appendChild(w);startFlucht();requestAnimationFrame(()=>w.classList.add('on'));setTimeout(()=>{z.remove();busy=false},350)})}
function fluchtClose(cb){const w=$('fWall');if(!w){cb&&cb();return}busy=true;w.classList.remove('on');
  setTimeout(()=>{w.remove();FWS=null;fwZoom(true,z=>{z.style.opacity=0;setTimeout(()=>{z.remove();busy=false;cb&&cb()},220)})},300)}
function fluchtUeben(){if(busy)return;if(!$('fWall'))fluchtOpen('uebung')}
function startFlucht(keep){keep=keep===true;const s=S(),U=FW_MODE==='uebung',n=U?ri(0,3):(s.flucht||0);if(!U&&n>=FLUCHT_ZIEL)return;if(!$('fWall')){fluchtOpen(FW_MODE);return}
  const seed=newSeed(keep);if(!(keep&&FQ&&U))FQ=seeded(seed,()=>genFlucht(FLUCHT_TYP[n],U));else FQ.done=false;CUR={f:startFlucht,seed};
  const A=()=>Array.from({length:7},()=>Array(7).fill(0)),done=U?[]:(s.fluchtSteine||[]);
  FWS={sel:null,cnt:0,dep:A(),jit:A(),gold:A(),parts:[],shake:0,stairs:0,anim:false,raf:0};for(const [u,v] of done){FWS.dep[u][v]=3;FWS.gold[u][v]=1}
  const w=$('fWall'),L=(x,y,t)=>`<span class="fwL" style="left:${x/3.2}%;top:${y/1.8}%">${t}</span>`,k3=FQ.k===2;
  let h=`<canvas id="fwC" width="320" height="180"></canvas><div class="fwHead">${U?_`Knochen-Bens Übungsfeld`:_`PLATTE ${n+1} VON ${FLUCHT_ZIEL}`+' · '+_`Knochen-Bens Inschrift`}</div><div class="fwIns">${FQ.t}</div>`;
  h+=`<svg class="fwSvg" viewBox="0 0 320 180" preserveAspectRatio="none">`;
  for(let r=1;r<=6;r++)for(let c=1;c<=6;c++){const dn=done.some(([u,v])=>u===r&&v===c);h+=`<polygon class="fwP${dn?' dis':''}" tabindex="${dn?-1:0}" role="button" data-r="${r}" data-c="${c}" aria-label="${_`Reihe`} ${r}, ${_`Spalte`} ${c}" points="${tileQ(PC,r,c).map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}"/>`}
  h+=`</svg><span class="fwCnt" id="fwCnt"></span><button class="fwBtn" id="fwBack" style="right:3%;top:3%">← ${_`Zurück`}</button>${k3?`<button class="fwBtn main" id="fwOk" style="right:3%;top:13%">${_`Fertig`}</button>`:''}<div id="fwRes" aria-live="polite"></div>`;
  w.innerHTML=h;fwRender();
  w.querySelectorAll('.fwP').forEach(b=>{const go_=()=>{if(!b.classList.contains('dis'))fwPress(+b.dataset.r,+b.dataset.c)};b.onclick=go_;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go_()}}});
  $('fwBack').onclick=()=>{if(!busy&&!FWS.anim)fluchtClose()};if($('fwOk'))$('fwOk').onclick=()=>{if(FQ.done||!FWS.sel||FWS.anim)return;fwCheck()};
  if(!U)say(_`Knochen-Bens Inschrift`,[_`In die Wand ist ein Gleichungssystem geritzt. Die Lösung (<i>x</i>; <i>y</i>) nennt die Bodenplatte, auf die du treten musst: <b>Reihe <i>x</i>, Spalte <i>y</i></b>. Reihe 1 liegt an der Wand.`,
    _`Die zweite Inschrift ist schwerer zu lesen. Tipp: Multipliziere die erste Gleichung zuerst mit dem Hauptnenner.`,
    _`Eine verzwickte Inschrift. Tipp: Ersetze die Ausdrücke mit <i>x</i> und <i>y</i> durch neue Unbekannte. Dann wird das System linear.`,
    _`Die letzte Inschrift hat drei Unbekannte.`][n])}
function fwPress(r,c){if(!FQ||FQ.done||!FWS||FWS.anim)return;
  if(!FWS.sel||FWS.sel[0]!==r||FWS.sel[1]!==c){FWS.sel=[r,c];FWS.cnt=0}
  if(FQ.k!==2){FQ.done=true;const ok=r===FQ.x&&c===FQ.y;fwDrueck(r,c,ok,()=>fluchtDone(ok));return}
  // 3×3: z-mal treten, die Platte federt jedes Mal zurück
  FWS.cnt++;const [cx,cy]=fwCtr(r,c),k=$('fwCnt');k.style.left=(cx/3.2)+'%';k.style.top=(cy/1.8)+'%';k.textContent=FWS.cnt+'×';
  if(typeof splay==='function')splay('kerkertuer',.14,2.9);fwSeq(r,c,[[1,0,60],[2,0,70,()=>fwTileStaub(r,c,2)],[1,0,60],[0,0,60]])}
function fwCheck(){FQ.done=true;const [r,c]=FWS.sel,ok=r===FQ.x&&c===FQ.y&&FWS.cnt===FQ.z;$('fwCnt').textContent='';fwDrueck(r,c,ok,()=>fluchtDone(ok))}
// Testlauf: richtige Lösung treten
function fluchtSolve(){if(!$('fWall')||!FQ||FQ.done||FWS.anim)return;if(FQ.k!==2){fwPress(FQ.x,FQ.y);return}let k=0;const f=()=>{if(k<FQ.z){k++;fwPress(FQ.x,FQ.y);setTimeout(f,420)}else fwCheck()};f()}
function fluchtDone(ok){const s=S(),p=P(),U=FW_MODE==='uebung',n=s.flucht||0;stat('flucht',ok);const R2=$('fwRes');if(!R2)return;R2.className='fwRes';$('fWall').querySelectorAll('.fwP').forEach(b=>b.classList.add('dis'));if($('fwOk'))$('fwOk').remove();
  if(ok){p.t+=1;p.score=(p.score||0)+1;const [r,c]=FWS.sel;
    const last=!U&&n+1>=FLUCHT_ZIEL,res=`<p><i>x</i> = ${FQ.x}, <i>y</i> = ${FQ.y}${FQ.z?`, <i>z</i> = ${FQ.z}`:''}</p>`;
    if(U){save();hud();setTimeout(()=>{if(FWS)fwSeq(r,c,[[3,0,90],[2,0,90],[1,0,90],[0,0,90,()=>fwTileStaub(r,c,4)]])},700);
      R2.innerHTML=`<p class="verdict ok">${_`Klack! Die Platte springt wieder hoch. +1 Dublone.`}</p>${res}<button class="fwBtn main" id="fNx">${_`Nächste Inschrift`}</button>`;$('fNx').onclick=()=>{if(!FWS.anim)startFlucht()};return}
    s.fluchtSteine=(s.fluchtSteine||[]).concat([[FQ.x,FQ.y]]);s.flucht=n+1;FWS.dep[r][c]=3;FWS.gold[r][c]=1;save();hud();quest();fwRender();
    R2.innerHTML=`<p class="verdict ok">${_`Klack! Die Platte sinkt ein Stück ein. +1 Dublone.`}</p>${res}<button class="fwBtn main" id="fNx">${last?_`Weiter`:_`Nächste Inschrift`}</button>`;
    $('fNx').onclick=()=>last?fluchtOeffnen():startFlucht();
    say(me_(),last?_`Hörst du das? Da rumpelt etwas unter dem Boden!`:pick([_`Sie bewegt sich! Weiter so.`,_`Klack! Knochen-Ben, du alter Fuchs.`,_`Noch ${FLUCHT_ZIEL-s.flucht}, dann weiss ich, was unter diesem Boden ist.`]))}
  else{R2.innerHTML=`<p class="verdict no">${_`Die Platte bewegt sich nicht. Prüfe deine Rechnung und versuche es nochmals.`}</p><button class="fwBtn main" id="fRt">${_`Nochmals versuchen`}</button><button class="fwBtn" id="fNx">${_`Neue Inschrift`}</button>`;
    $('fRt').onclick=()=>startFlucht(true);$('fNx').onclick=()=>startFlucht();say(me_(),_`Nichts. Ich rechne lieber nochmals nach.`)}}
// Drei Platten getroffen: der Boden rumpelt, die Reihen sinken nacheinander ab und bilden eine Treppe in die Tiefe
function fluchtOeffnen(){if(!FWS)return;const R2=$('fwRes');if(R2){R2.className='';R2.innerHTML=''}busy=true;FWS.anim=true;fwGo();
  const w=$('fWall');w.querySelectorAll('.fwL,.fwIns,.fwHint,.fwSvg,#fwBack').forEach(e=>e.style.visibility=e.classList.contains('fwIns')||e.classList.contains('fwHint')?'':'hidden');
  if(typeof splay==='function'){splay('kerkertuer',.7,.45);setTimeout(()=>splay('steine',.9,.85),700);setTimeout(()=>splay('steine',.6,.7),2300)}
  FWS.shake=2.2;const q0=tileQ(PC,6,1),q1=tileQ(PC,1,1);const dust=setInterval(()=>{if(!FWS){clearInterval(dust);return}for(let r=1;r<=6;r++)if(Math.random()<.5){const q=tileQ(PC,r,1+Math.floor(Math.random()*6));fwStaub(q[0][0],q[0][1],q[1][0]-q[0][0],2,true,q[0][1]+Math.max(2,FWS.stairs*(7-r)*4))}},90);
  setTimeout(()=>{const T0=performance.now(),D=2800;const st=()=>{if(!FWS)return;const k=Math.min(1,(performance.now()-T0)/D);FWS.stairs=k*1.0+.001;FWS.shake=Math.max(FWS.shake,.7);if(k<1)requestAnimationFrame(st);else{clearInterval(dust);FWS.anim=false;
    const s=S();s.gangOffen=true;save();quest();setTimeout(()=>{busy=false;fluchtClose(()=>{go('zelle');setTimeout(()=>say(_`Erzähler`,_`Mit einem dumpfen Grollen sinken die Steinplatten Reihe für Reihe in die Tiefe. Eine <b>Treppe</b> führt hinab ins Dunkle. Kalte, feuchte Luft steigt herauf.`),1700)})},1000)}};st()},900)}
// Brutus verschwindet: der Spieler kommt selbst darauf, Figaros Läusekamm zu benutzen (Beutel → Benutzen → Brutus)
function figStop(f){clearTimeout(f._fw);const st=$('stage').getBoundingClientRect(),r=f.getBoundingClientRect();if(st.width){f.style.transition='none';f.style.left=((r.left+r.width/2-st.left)/st.width*100)+'%'}f.classList.remove('walk');delete f.dataset.noanim}
function headPos(el,fy){const st=$('stage'),L=st.getBoundingClientRect(),cs=getComputedStyle(st),bl=parseFloat(cs.borderLeftWidth)||0,bt=parseFloat(cs.borderTopWidth)||0;L.x0=L.left+bl;L.y0=L.top+bt;L.w=st.clientWidth;L.h=st.clientHeight;const r=el.getBoundingClientRect();return[(r.left+r.width/2-L.x0)/L.w*100,(r.top+r.height*fy-L.y0)/L.h*100]}
function laeuseRueber(from,to,n,cb){const [x0,y0]=from,[x1,y1]=to;let k=0;
  for(let i=0;i<n;i++)setTimeout(()=>{const l=document.createElement('i');l.className='plFly';$('layer').appendChild(l);const H=3+Math.floor(Math.random()*2),fr=[];
    for(let j=0;j<=H*2;j++){const t=j/(H*2),up=j%2?-(5+Math.random()*4):0;fr.push({left:(x0+(x1-x0)*t+(Math.random()-.5)*1.2)+'%',top:(y0+(y1-y0)*t+up)+'%',transform:`rotate(${(Math.random()-.5)*120}deg)`})}
    const an=l.animate(fr,{duration:1100+Math.random()*400,easing:'linear',fill:'forwards'});an.onfinish=()=>{l.remove();if(++k===n)cb&&cb()}},i*110)}
function laeuseAuf(f,n){for(let k=0;k<n;k++){const l=document.createElement('i');l.className='plaus plB';l.style.setProperty('--a',(k*360/n)+'deg');l.style.setProperty('--r',(380+Math.random()*260)+'%');l.style.top=(20+Math.random()*12)+'%';l.style.animationDelay=(-k*.29)+'s,'+(-k*.17)+'s';l.style.animationDuration=(1.4+Math.random()*.8)+'s,.25s';f.appendChild(l)}}
// Spielfigur wirft den Läusekamm aus der Zelle auf den Boden; Brutus nimmt ihn, kämmt sich, bekommt Läuse und rennt rechts hinaus
function brBlase(br,txt){const [x,y]=headPos(br,.05),b=document.createElement('span');b.className='brAu';b.textContent=txt;b.style.left=(x+(Math.random()-.5)*6)+'%';b.style.top=y+'%';$('layer').appendChild(b);
  b.animate([{opacity:0,transform:'translate(-50%,0) scale(.6)'},{opacity:1,transform:'translate(-50%,-60%) scale(1.1)',offset:.2},{opacity:0,transform:'translate(-50%,-260%) scale(1)'}],{duration:1100,easing:'ease-out',fill:'forwards'}).onfinish=()=>b.remove()}
function kammWerfen(tx){const s=S(),br=$('brutus'),pl=(PL&&PL.isConnected)?PL:document.querySelector('#layer .spr.big'),W=NPC.brutus.name;if(!br||!pl||s.brutusWeg)return;
  busy=true;br.dataset.talk='1';figStop(br);tx=Math.max(112,Math.min(210,tx));const ty=170,T=(ms,f)=>setTimeout(f,ms);
  const ST=NPCST.brutus,SP=NPCA.brutus.idx.spell[0],frame=i=>{br.dataset.noanim=1;if(ST&&ST.show){br.style.transform='';ST.show(i)}};
  say(me_(),_`Mal sehen, ob Brutus neugierig ist...`);
  // Ausholen und Werfen: Spielfigur lehnt sich zurück, dann schwungvoll nach vorn
  T(1300,()=>{pl.style.transformOrigin='50% 100%';pl.animate([{rotate:'0deg'},{rotate:'-11deg',translate:'-2% 0'},{rotate:'-11deg',translate:'-2% 0',offset:.55},{rotate:'13deg',translate:'3% 0',offset:.75},{rotate:'0deg'}],{duration:1100,easing:'ease-in-out'});
    say(me_(),_`Hopp!`)});
  const k=document.createElement('img');k.src=ICON.kamm;k.alt='';k.id='kammBoden';k.style.cssText='position:absolute;width:3.6%;image-rendering:pixelated;z-index:4;pointer-events:none;transform:translate(-50%,-50%);opacity:0';$('layer').appendChild(k);
  T(2100,()=>{const A=headPos(pl,.12),X=tx/3.2,Y=ty/1.8,fr=[];for(let i=0;i<=12;i++){const u=i/12;fr.push({opacity:1,left:(A[0]+(X-A[0])*u)+'%',top:(A[1]+(Y-A[1])*u-30*4*u*(1-u))+'%',transform:`translate(-50%,-50%) rotate(${u*1080}deg)`})}
    k.animate(fr,{duration:950,easing:'linear',fill:'forwards'}).onfinish=()=>{if(typeof splay==='function')splay('ketten',.3,2.2);
      k.animate([{opacity:1,left:X+'%',top:Y+'%',transform:'translate(-50%,-50%) rotate(1080deg)'},{opacity:1,left:(X+1.5)+'%',top:(Y-3)+'%',transform:'translate(-50%,-50%) rotate(1170deg)',offset:.45},{opacity:1,left:(X+2.2)+'%',top:Y+'%',transform:'translate(-50%,-50%) rotate(1260deg)'}],{duration:420,fill:'forwards'})}});
  // Brutus hört das Klirren
  T(4200,()=>{frame(SP+1);say(W,_`He! Was treibst du da drin?!`)});
  T(6400,()=>{const x0=parseFloat(br.style.left)*3.2,goal=tx+(x0>tx?13:-13);delete br.dataset.noanim;
    figWalk(br,goal,Math.max(700,Math.abs(x0-goal)*13),()=>{frame(NPCA.brutus.idx.emote[0]+1);say(W,_`Was ist denn das? Ein Kamm? Ein feiner Kamm aus Stahl!`);
      // bückt sich (Arme nach vorn, Körper gestaucht), hebt ihn auf
      T(2600,()=>{frame(SP+1);br.style.transformOrigin='50% 100%';br.animate([{scale:'1 1'},{scale:'1.04 .84'},{scale:'1.04 .84',offset:.6},{scale:'1 1'}],{duration:1300,easing:'ease-in-out'});T(650,()=>k.remove());
        T(1400,()=>{frame(NPCA.brutus.idx.emote[0]+2);say(W,_`Hehehe, jetzt gehört er mir! Mal sehen, wie er sich in meinem Bart macht...`)})});
      // kämmt sich: Hände am Kopf (echte LPC-Bilder), Kamm fährt durch die Haare, die Läuse springen über
      T(6000,()=>{const h=document.createElement('img');h.src=ICON.kamm;h.alt='';h.style.cssText='position:absolute;width:3%;image-rendering:pixelated;z-index:7;pointer-events:none';$('layer').appendChild(h);
        const H=headPos(br,.27),kf=[];for(let i=0;i<9;i++)kf.push({left:(H[0]+(i%2?2:-2))+'%',top:(H[1]+(i%2?7:-1))+'%',transform:`translate(-50%,-50%) rotate(${i%2?25:-15}deg)`});
        h.animate(kf,{duration:2600,fill:'forwards'});let f=0;const ci=setInterval(()=>frame(SP+2+(f++%2)),320);
        T(900,()=>laeuseRueber([H[0],H[1]+3],headPos(br,.27),6,()=>laeuseAuf(br,6)));
        T(2700,()=>{clearInterval(ci);h.remove();frame(NPCA.brutus.idx.idle[0]);s.kammLeer=true;s.kammWeg=true;save()});
        T(3200,()=>{say(W,_`Hm? Was kribbelt da so?`);let g2=0;const si=setInterval(()=>frame(SP+2+(g2++%2)),200);
          T(2200,()=>{clearInterval(si);say(W,_`Es juckt! Es JUCKT! LÄUSE!!!`);br.classList.add('zappel','irr');delete br.dataset.noanim;
            brutusIrr(br,()=>{frame(SP+2);say(W,_`Ich muss sofort zum Barbier! Und wehe, ihr rührt euch vom Fleck!`);
              T(1500,()=>{delete br.dataset.noanim;figWalk(br,370,1200,()=>{br.remove();s.brutusWeg=true;save();document.querySelectorAll('[data-k="Rede mit dem Kerkermeister Brutus"]').forEach(h=>h.remove());busy=false;
                quest();T(600,()=>{say(me_(),_`Weg ist er! Jetzt kann ich mir die Kritzeleien beim Skelett endlich genauer ansehen.`);zelleHot()})})})})})})})})})}
// völlig verrückt hin und her rennen, springen, sich kratzen
function brutusIrr(br,cb){const W=['AAAH!',_`Es juckt!`,'IIIH!',_`Weg da!`,'ARGH!',_`Läuse!`],SP=NPCA.brutus.idx.spell[0],ST=NPCST.brutus;let i=0;const N=11;
  const step=()=>{if(!br.isConnected)return;if(i>=N){br.classList.remove('irr');cb();return}const x0=parseFloat(br.style.left)*3.2;let x=i%2?ri(100,150):ri(190,280);
    if(i%3===2)br.animate([{translate:'0 0'},{translate:'0 -14%'},{translate:'0 0'},{translate:'0 -6%'},{translate:'0 0'}],{duration:420});
    if(i%2===0)brBlase(br,W[(i/2)%W.length]);i++;
    // ab und zu stehen bleiben und wild am Kopf kratzen
    if(i%4===0&&ST&&ST.show){br.dataset.noanim=1;br.style.transform='';let f=0;const ki=setInterval(()=>ST.show(SP+2+(f++%2)),110);setTimeout(()=>{clearInterval(ki);delete br.dataset.noanim;figWalk(br,x,Math.max(220,Math.abs(x-x0)*4.2),step)},700);return}
    figWalk(br,x,Math.max(220,Math.abs(x-x0)*4.2),step)};step()}
if(FLUCHT_ON){USE_HOTS.kamm=()=>{if(scene!=='gefaengnis'||S().brutusWeg)return[];const h=hot(100,150,200,30,'Auf den Boden werfen',()=>{});h.style.zIndex=4;return[h]};
  USE_LBL.kamm=k=>k==='Rede mit dem Kerkermeister Brutus'?_`Läusekamm zu Brutus werfen`:k==='Auf den Boden werfen'?_`Läusekamm auf den Boden werfen`:k?_`Läusekamm benutzen: ${tr(k)}`:''}
if(FLUCHT_ON)USE_ON.kamm=(k,e)=>{const s=S();{const br=$('brutus');if(br&&e){const r=br.getBoundingClientRect();if(e.clientX>r.left+r.width*.3&&e.clientX<r.right-r.width*.3&&e.clientY>r.top+r.height*.15&&e.clientY<r.bottom)k='Rede mit dem Kerkermeister Brutus'}}if(scene!=='gefaengnis'||!s.verhaftet||s.fluchtFertig)return false;
  if(s.kammLeer)return false;
  if(k==='Rede mit dem Kerkermeister Brutus'){kammWerfen(parseFloat($('brutus').style.left)*3.2-10);return true}
  {const st=$('stage').getBoundingClientRect(),sx=(e.clientX-st.left)/st.width*320,sy=(e.clientY-st.top)/st.height*180;if(k==='Auf den Boden werfen'||(!k&&sy>145&&sx>100&&sx<300)){kammWerfen(sx);return true}}
  if(k==='Untersuche das Schloss'){say(me_(),_`Ich stochere mit dem Kamm im Schloss herum... Nichts. Die feinen Zähne sind viel zu kurz für dieses dicke Schloss.`);return true}
  if(k==='Rede mit dem Gefangenen Silas'){say(NPC.silas.name,_`Bleib mir mit dem Ding vom Leib! Ich habe hier drin schon genug Probleme.`);return true}
  if(k==='Ein Skelett mit Piratenhut'){say(me_(),_`Der arme Kerl hat keine Haare mehr. Und auch keine Läuse.`);return true}
  return false};
function zelleHot(){if(document.querySelector('[data-k="Zelle genauer ansehen"]'))return;
  hot(0,60,58,92,'Zelle genauer ansehen',()=>{if(!busy)go('zelle')});tag(30,58,_`Zelle ansehen`)}
if(FLUCHT_ON)USE_ON.laterne=k=>{const s=S();if(scene==='geheimgang'){if(s.gangLicht&&GL.on){say(me_(),_`Die Laterne brennt schon.`);return true}gangLicht();return true}
  if(scene==='zelle'||scene==='gefaengnis'){say(me_(),s.gangOffen&&scene==='zelle'?_`Hier sehe ich genug. Aber unten an der Treppe könnte ich Licht gebrauchen.`:_`Hier ist es hell genug. Die Fackeln im Gang brennen ja.`);return true}
  say(me_(),_`Es ist hell genug. Die Laterne brauche ich hier nicht.`);return true};
// Logbuch: eigenes Kapitel für die Inschriften
const LOG_EXTRA=()=>{const s=S();if(!FLUCHT_ON||!(s.verhaftet||s.flucht))return[];
  return[{k:'flucht',t:_`Kapitel 6 · Kerker: Knochen-Bens Inschriften`,topic:_`Lineare Gleichungssysteme`,open:!!s.verhaftet,done:!!s.gangOffen,n:Math.min(s.flucht||0,FLUCHT_ZIEL),z:FLUCHT_ZIEL,rew:_`Geheimgang`,go:s.gangOffen?'geheimgang':s.brutusWeg?'zelle':'gefaengnis',hk:''}]};
// Kerker erweitern (nur Testlauf): Silas hat keine Rolle, das Skelett zeigt auf die Kritzeleien, nach Brutus' Flucht kann man die Zelle erkunden
if(FLUCHT_ON){
  const enterK=ENTER.gefaengnis;ENTER.gefaengnis=function(){enterK();const s=S();if(!s)return;
    document.querySelectorAll('[data-k="Rede mit dem Gefangenen Silas"],[data-k="Ein Skelett mit Piratenhut"]').forEach(h=>h.remove());
    hot(140,50,46,62,'Rede mit dem Gefangenen Silas',()=>{if(typeof npcGeste==='function')npcGeste('silas');say(NPC.silas.name,pick([_`Was willst du? Ich bin zu beschäftigt, einen <b>Fluchtplan</b> auszuhecken, um mit dir zu reden.`,_`Lass mich in Ruhe. Ich denke nach.`,_`Pssst! Ich zähle die Schritte von Brutus.`]))});
    hot(12,106,26,40,'Ein Skelett mit Piratenhut',()=>{const s=S();if(s.brutusWeg){go('zelle');return}
      say(me_(),_`Ein Skelett mit einem alten <b>Piratenhut</b>. Seine Knochenhand zeigt auf seltsame <b>Kritzeleien</b> an der Wand... Ich würde sie mir gern genauer ansehen, aber Brutus lässt mich nicht aus den Augen.`)});
    if(s.brutusWeg){const br=$('brutus');if(br)br.remove();document.querySelectorAll('[data-k="Rede mit dem Kerkermeister Brutus"]').forEach(h=>h.remove());zelleHot()}};
  const drawK=SCN.gefaengnis;SCN.gefaengnis=function(t){drawK(t);const s=S();if(!s)return;
    // eingeritzte Zeichen: helle Kratzer über dem Skelett
    const sc=[[6,64,'x+y'],[6,74,'2x−y'],[6,84,'x/2'],[24,64,'='],[24,74,'='],[24,84,'=']];g.save();g.globalAlpha=.45+.12*Math.sin(t/6);g.fillStyle='#d8ccb0';g.font='7px "STIX Two Text",serif';for(const [x,y,w] of sc)g.fillText(w,x,y);g.restore()};
  // Intro endet nicht mehr mit «Fortsetzung folgt», sondern mit einem Hinweis auf das Skelett
  {const ke=kerkerEnde;kerkerEnde=function(){const s=S();if(s&&s.gangDrin){fluchtEnde();return}say(me_(),_`Hmm. Und dieses Skelett da in der Ecke... zeigt seine Hand nicht auf irgendetwas?`)}}
}
