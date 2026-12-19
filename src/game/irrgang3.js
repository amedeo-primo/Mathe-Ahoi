// Irrgang, Ebene 3: Schächte in drei Dimensionen. Ich-Perspektive mit Höhe, Karte in Kavalierperspektive.
function igGen3(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
  const nz3=(lo,hi,zlo,zhi)=>{let v;do v=[ri(lo,hi),ri(lo,hi),ri(zlo,zhi)];while(!v[0]||!v[1]||!v[2]);return v};
  const inB=p=>Math.abs(p[0])<=6&&Math.abs(p[1])<=6&&p[2]>=0&&p[2]<=6,add=(p,v,k)=>[p[0]+(k||1)*v[0],p[1]+(k||1)*v[1],p[2]+(k||1)*v[2]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],len=v=>Math.hypot(v[0],v[1],v[2]);
  const ok3=v=>v[0]&&v[1]&&v[2]&&Math.hypot(v[0],v[1])>=2.2&&Math.abs(v[2])<=2&&Math.abs(v[0])<=4&&Math.abs(v[1])<=4;
  const segD=(p,q,r,t)=>{let m=1e9;for(let k=0;k<=12;k++){const u=k/12,a=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u];for(let j=0;j<=12;j++){const w=j/12;m=Math.min(m,Math.hypot(r[0]+(t[0]-r[0])*w-a[0],r[1]+(t[1]-r[1])*w-a[1],(r[2]+(t[2]-r[2])*w-a[2])*1.6))}}return m};
  for(let tries=0;tries<8000;tries++){const N={S:[ri(-4,4),ri(-4,4),0]};if(!N.S[0]||!N.S[1])continue;
    // 1: Verbindung zu einem Punkt
    const v0=nz3(-4,4,1,2);if(!ok3(v0))continue;N.A=add(N.S,v0);if(!inB(N.A))continue;
    // 2: Länge, nur ein Gang kürzer als 5
    const v1=nz3(-3,3,-1,2);if(!ok3(v1)||len(v1)>=4.6)continue;N.B=add(N.A,v1);if(!inB(N.B))continue;
    const lg=[];for(let k=0;k<60&&lg.length<2;k++){const d=nz3(-4,4,-2,2);if(!ok3(d))continue;const L=len(d);if(L<5.4||L>6.6)continue;const e=add(N.A,d);if(!inB(e))continue;lg.push(d)}if(lg.length<2)continue;N.L1=add(N.A,lg[0]);N.L2=add(N.A,lg[1]);
    // 3: Linearkombination
    const a=nz3(-2,2,-1,1),b=nz3(-2,2,-1,1),k1=pick([2,-1,3,-2]),k2=pick([1,-1,2,-2]),v2=add(a.map(x=>x*k1),b,k2);if(!ok3(v2))continue;N.C=add(N.B,v2);if(!inB(N.C))continue;
    // 4: Zerlegung in eine Basis (Zahlenschloss r, s, t)
    const ba=nz3(-2,2,-1,1),bb=nz3(-2,2,-1,1),bc=nz3(-2,2,-1,1),det=ba[0]*(bb[1]*bc[2]-bb[2]*bc[1])-ba[1]*(bb[0]*bc[2]-bb[2]*bc[0])+ba[2]*(bb[0]*bc[1]-bb[1]*bc[0]);if(Math.abs(det)<2)continue;
    const rst=[pick([1,-1,2,-2]),pick([1,-1,2,-2]),pick([1,-1,2])],v3=[0,1,2].map(i=>rst[0]*ba[i]+rst[1]*bb[i]+rst[2]*bc[i]);if(!ok3(v3))continue;N.D=add(N.C,v3);if(!inB(N.D))continue;
    // 5: Spiegelung an einer Ebene z = c oder an einem Punkt M
    const v4=nz3(-4,4,-2,2);if(!ok3(v4))continue;N.E=add(N.D,v4);if(!inB(N.E))continue;const art5=ri(0,1);let sp;
    if(art5===0){const c=N.E[2]+pick([1,2]);sp={F:[N.E[0],N.E[1],2*c-N.E[2]],c}}else{const h=nz3(-2,2,-1,1),M=add(N.E,h);sp={M,F:add(N.E,h,2)}}
    const keys=Object.keys(N);let ok=true;for(let i=0;i<keys.length&&ok;i++)for(let j=i+1;j<keys.length;j++)if(len(sub(N[keys[i]],N[keys[j]]))<2.4||Math.hypot(N[keys[i]][0]-N[keys[j]][0],N[keys[i]][1]-N[keys[j]][1])<1.6){ok=false;break}if(!ok)continue;
    const route=[['S','A'],['A','B'],['B','C'],['C','D'],['D','E']],SEG=route.slice();SEG.push(['A','L1'],['A','L2']);
    for(let i=0;i<SEG.length&&ok;i++)for(let j=i+1;j<SEG.length;j++){const [p,q]=SEG[i],[r,t]=SEG[j];if(p===r||p===t||q===r||q===t)continue;if(segD(N[p],N[q],N[r],N[t])<1.5){ok=false;break}}if(!ok)continue;
    let nd=0;for(const von of ['S','B','C','D']){let got=false;for(let t2=0;t2<40&&!got;t2++){const d=nz3(-3,3,-1,1);if(!ok3(d))continue;const e=add(N[von],d);if(!inB(e))continue;if(Object.values(N).some(pp=>len(sub(pp,e))<2.4))continue;
        let ok2=true;for(const sg of SEG){if(sg[0]===von||sg[1]===von){const o=sg[0]===von?N[sg[1]]:N[sg[0]],w=sub(o,N[von]);if(Math.abs(Math.atan2(d[1],d[0])-Math.atan2(w[1],w[0]))<.7){ok2=false;break}continue}if(segD(N[sg[0]],N[sg[1]],N[von],e)<1.5){ok2=false;break}}
        if(!ok2)continue;const nm='X'+(nd++);N[nm]=e;SEG.push([von,nm]);got=true}}
    const show=von=>SEG.map((sg,i)=>[i,sg]).filter(([i,sg])=>sg[0]===von).map(([i])=>[i,'stumpf']);
    IG_N=N;IG_SEG=SEG;IG_SEE=null;igFrei3.k=null;
    IG_STEPS=[{at:'S',to:'A',art:'verbindung3',show:show('S'),dim:3},
      {at:'A',to:'B',art:'laenge3',show:show('A'),dim:3,vs:[v1,lg[0],lg[1]].map(v=>v.slice()).sort(()=>R()-.5)},
      {at:'B',to:'C',art:'kombi3',show:show('B'),dim:3,a,b,k:[k1,k2]},
      {at:'C',to:'D',art:'basis',show:show('C'),dim:3,ba,bb,bc,rst,v:v3},
      {at:'D',to:'E',art:'spiegel',show:show('D'),dim:3,sp,art5}];
    return true}
  return false}
function igText3(st){const P3=(n,p)=>`<b>${n}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})</b>`,von=P3(st.at,IG_N[st.at]);
  if(st.art==='verbindung3')return _`Der Schacht steigt an. Auf Elias' Karte ist die nächste Kammer bei ${P3(st.to,IG_N[st.to])} eingezeichnet. Mit welchem Vektor gelangst du von ${von} dorthin?`;
  if(st.art==='laenge3'){const nm=['u','v','w'];return _`Drei Schächte führen weiter: ${st.vs.map((v,i)=>igVec(nm[i],v)).join(', ')}. Elias: «Die Leiter, die ich hier versteckt habe, ist nur 5 lang. Nur einer der Schächte ist kürzer.» Wie lang ist dieser Schacht? (auf zwei Dezimalen)`}
  if(st.art==='kombi3'){const kf=(k,n,f)=>{const sg=k<0?' − ':(f?'':' + '),m=Math.abs(k);return (f&&k<0?'−':sg)+(m===1?'':m+'·')+igVn(n)};return _`In den Fels geritzt: ${igVec('a',st.a)}, ${igVec('b',st.b)}. Darunter: «Weiter mit ${kf(st.k[0],'a',true)+kf(st.k[1],'b')}.» Welcher Vektor ist das?`}
  if(st.art==='basis')return _`Eine Tür mit einem Zahlenschloss aus drei Rädern r, s, t. Elias: «Der Gang hinter der Tür ist ${igVec('v',st.v)}. Es gilt ${igVn('v')} = r·${igVn('a')} + s·${igVn('b')} + t·${igVn('c')} mit ${igVec('a',st.ba)}, ${igVec('b',st.bb)}, ${igVec('c',st.bc)}.» Stelle das Schloss ein.`;
  if(st.art==='spiegel'){const sp=st.sp;if(st.art5===0)return _`An der Wand der Kammer steht Elias' letzte Notiz: «Spiegle die Fackel ${P3('F',sp.F)} an der Ebene z = ${igN(sp.c)}. Das Spiegelbild ist der Ausgang T.» Mit welchem Vektor gelangst du von ${von} zum Ausgang T?`;
    return _`An der Wand der Kammer steht Elias' letzte Notiz: «Spiegle die Fackel ${P3('F',sp.F)} am Punkt ${P3('M',sp.M)}. Das Spiegelbild ist der Ausgang T.» Mit welchem Vektor gelangst du von ${von} zum Ausgang T?`}
  return ''}
// Freiraum in 3D: Kammern und geneigte Gänge, als Gitter vorberechnet (6 je Einheit)
function igFrei3A(x,y,z){const ends=new Set();for(const [a,b] of IG_SEG){ends.add(a);ends.add(b)}
  for(const n of ends){const p=IG_N[n],dz=z-p[2];if(dz>=-.02&&dz<=1&&(x-p[0])**2+(y-p[1])**2<.5)return true}
  for(const [a,b] of IG_SEG){const A=IG_N[a],B=IG_N[b],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy,u=((x-A[0])*dx+(y-A[1])*dy)/L;if(u<0||u>1)continue;const qx=A[0]+u*dx,qy=A[1]+u*dy,qz=A[2]+u*(B[2]-A[2]),dz=z-qz;if(dz>=-.02&&dz<=.9&&(x-qx)**2+(y-qy)**2<.17)return true}
  return false}
function igFrei3(x,y,z){if(igFrei3.k!==IG_N){const G=new Uint8Array(84*84*54);for(let k=0;k<54;k++)for(let j=0;j<84;j++)for(let i=0;i<84;i++)G[(k*84+j)*84+i]=igFrei3A((i+.5)/6-7,(j+.5)/6-7,(k+.5)/6-1)?1:0;igFrei3.G=G;igFrei3.k=IG_N}
  const i=Math.floor((x+7)*6),j=Math.floor((y+7)*6),k=Math.floor((z+1)*6);return i>=0&&j>=0&&k>=0&&i<84&&j<84&&k<54&&igFrei3.G[(k*84+j)*84+i]===1}
// Ich-Perspektive in 3D
function igEP3(t,s,st,pos,besucht){if(bg.width!==960){bg.width=960;bg.height=540}
  const VW=150,VH=135,tf=Math.tan(.6);igFrei3(0,0,0);if(GI.yaw===undefined)GI.yaw=0;igEPdreh();
  let pz=0;if(!GI.anim&&GI.blick!=null&&st){const v=igV(st.at,st.to),hl=Math.hypot(v[0],v[1]);pz=Math.atan2(v[2],hl)*.6}if(GI.anim){const a=GI.anim.a,b=GI.anim.b,hl=Math.hypot(b[0]-a[0],b[1]-a[1]);if(hl>.01)pz=Math.atan2(b[2]-a[2],hl)*.7}GI.pitch=(GI.pitch||0)+(pz-(GI.pitch||0))*.15;
  const yaw=GI.yaw,pit=GI.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),fw=[cy*cp,sy*cp,sp],rt=[sy,-cy,0],up=[-cy*sp,-sy*sp,cp];
  const eye=[pos[0],pos[1],pos[2]+.5],lam=[...besucht].filter(k=>IG_N[k]).map(k=>IG_N[k]),fl=Math.sin(t*.9)*.05;
  const licht=(x,y,z,d)=>{let l=Math.max(0,1-d/(4.8+fl*2));l=l*l*(3-2*l);for(const q of lam){const e=Math.hypot(x-q[0],y-q[1],(z-q[2]-.5)*1.3);if(e<2)l=Math.max(l,.65*(1-e/2))}return Math.max(.015,l)};
  const c=SCN.irrgang.ep3||(SCN.irrgang.ep3=document.createElement('canvas'));if(c.width!==VW){c.width=VW;c.height=VH}const x2=c.getContext('2d'),im=SCN.irrgang.ep3i||(SCN.irrgang.ep3i=x2.createImageData(VW,VH)),D=im.data;
  for(let py=0;py<VH;py++)for(let px=0;px<VW;px++){const ox=(px/VW-.5)*2*tf,oy=(.5-py/VH)*2*tf*VH/VW;let dx=fw[0]+rt[0]*ox+up[0]*oy,dy=fw[1]+rt[1]*ox+up[1]*oy,dz=fw[2]+rt[2]*ox+up[2]*oy;const n=Math.hypot(dx,dy,dz);dx/=n;dy/=n;dz/=n;
    let tt=.05,hit=false;for(;tt<7.5;tt+=.045){if(!igFrei3(eye[0]+dx*tt,eye[1]+dy*tt,eye[2]+dz*tt)){hit=true;break}}
    const i=(py*VW+px)*4;if(!hit){D[i]=4;D[i+1]=3;D[i+2]=3;D[i+3]=255;continue}
    let lo=tt-.045,hi=tt;for(let k=0;k<5;k++){const m=(lo+hi)/2;if(igFrei3(eye[0]+dx*m,eye[1]+dy*m,eye[2]+dz*m))lo=m;else hi=m}
    const hx=eye[0]+dx*hi,hy=eye[1]+dy*hi,hz=eye[2]+dz*hi,fx0=eye[0]+dx*lo,fy0=eye[1]+dy*lo,horiz=!igFrei3(fx0,fy0,hz),L=licht(hx,hy,hz,hi);let col;
    if(horiz&&dz<0){const gx=Math.round(hx),gy=Math.round(hy),fx=hx+.5-Math.floor(hx+.5),fy=hy+.5-Math.floor(hy+.5),hc=hsh(Math.floor(hx+.5)*13,Math.floor(hy+.5)*7);col=[170+hc*24,150+hc*20,122+hc*16];if(fx<.05||fy<.05)col=[col[0]*.55,col[1]*.55,col[2]*.55];
      if(Math.hypot(hx-gx,hy-gy)<.07+hi*.01&&Math.abs(hz-Math.round(hz))<.08){col=[255,240,190];D[i]=255;D[i+1]=240;D[i+2]=190;D[i+3]=255;continue}}
    else if(horiz){const nn=hsh(Math.floor(hx*4),Math.floor(hy*4));col=[60+nn*16,52+nn*14,46+nn*12]}
    else{const u=((hx*1.7+hy*1.3)%1+1)%1,v=((hz*2.2)%1+1)%1,bu=Math.floor(u*5),nn=hsh(bu*7+Math.floor(hx*2),Math.floor(hz*3)*5+Math.floor(hy*2)),n2=hsh(Math.floor(u*30),Math.floor(v*30));col=[104+nn*30,92+nn*24,80+nn*18];if((u*5)%1<.06||v<.06)col=[col[0]*.6,col[1]*.6,col[2]*.6];if(n2>.93)col=[64,88,52]}
    D[i]=col[0]*L;D[i+1]=col[1]*L;D[i+2]=col[2]*L;D[i+3]=255}
  x2.putImageData(im,0,0);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120e0c';g.fillRect(0,0,960,540);g.drawImage(c,0,0,VW,VH,(GI.wackel>0?Math.sin(t*3)*6:0),0,600,540);
  g.setTransform(3,0,0,3,0,0);{const bob=GI.anim&&performance.now()>GI.anim.t0?Math.sin(performance.now()/110)*1.5:0,lx=168,ly=150+(bob|0),P=(a,b,w,h,cc)=>{g.fillStyle=cc;g.fillRect(a,b,w,h)};P(lx-2,ly-6,14,3,'#2a1f16');P(lx,ly-3,10,14,'#3a2a1c');P(lx+2,ly-1,6,9,(t%4<2)?'#ffe08a':'#ffc860');P(lx+3,ly,2,6,'#fff3c4');P(lx-1,ly+11,12,3,'#2a1f16');P(lx+3,ly+14,4,20,'#c8a27c')}
  // Höhenanzeige
  g.fillStyle='rgba(18,14,12,.85)';g.fillRect(6,162,36,13);g.strokeStyle='#c8a46e';g.lineWidth=.6;g.strokeRect(6,162,36,13);g.fillStyle='#8ab0ff';g.font='7px "Pixelify Sans",monospace';g.fillText('z = '+igN(Math.round(pos[2]*10)/10),10,171);
  igEP3karte(t,s,st,pos,besucht,yaw)}
// Karte in Kavalierperspektive: x schräg nach vorne, y nach rechts, z nach oben
function igEP3karte(t,s,st,pos,besucht,yaw){g.setTransform(1,0,0,1,0,0);const X0=600,BW=360;g.fillStyle='#ead9b0';g.fillRect(X0,0,BW,540);g.fillStyle='#6a4424';g.fillRect(X0,0,6,540);
  g.fillStyle='#4a3018';g.font='26px "Pixelify Sans",monospace';g.fillText(_`Elias' Karte`+' · '+_`Ebene 3`,X0+24,40);
  const sc=22,k=.5*Math.SQRT1_2,ox=X0+170,oy=330,M=(x,y,z)=>[ox+y*sc-x*sc*k,oy-z*sc+x*sc*k];
  g.strokeStyle='rgba(150,120,80,.35)';g.lineWidth=1;g.beginPath();for(let v=-6;v<=6;v++){g.moveTo(...M(v,-6,0));g.lineTo(...M(v,6,0));g.moveTo(...M(-6,v,0));g.lineTo(...M(6,v,0))}g.stroke();
  const pfeil=(a,b,col,w,dash)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<2)return;g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-Math.cos(an)*w*2.5,y1-Math.sin(an)*w*2.5);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(an-.42)*w*4.5,y1-Math.sin(an-.42)*w*4.5);g.lineTo(x1-Math.cos(an+.42)*w*4.5,y1-Math.sin(an+.42)*w*4.5);g.fill()};
  pfeil([0,0,0],[7.5,0,0],'#b0402e',2);pfeil([0,0,0],[0,7,0],'#3d8a44',2);pfeil([0,0,0],[0,0,7],'#2f5aa8',2);g.font='20px "Pixelify Sans",monospace';g.fillStyle='#b0402e';g.fillText('x',...M(8,0,0));g.fillStyle='#3d8a44';g.fillText('y',...M(0,7.4,0));g.fillStyle='#2f5aa8';g.fillText('z',M(0,0,7.3)[0]+6,M(0,0,7.3)[1]);
  // Gänge, Lote, Kammern
  g.lineCap='round';g.strokeStyle='#7a5230';g.lineWidth=8;g.beginPath();for(const i of GI.known){const [a,b]=IG_SEG[i];g.moveTo(...M(...IG_N[a]));g.lineTo(...M(...IG_N[b]))}g.stroke();
  if(s.irr<IG_STEPS.length){g.strokeStyle='rgba(122,82,48,.45)';g.beginPath();for(const [i] of st.show){if(GI.known.has(i))continue;const [a,b]=IG_SEG[i],A=IG_N[a],B=IG_N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),e=A.map((v,j)=>v+(B[j]-v)/L*1.1);g.moveTo(...M(...A));g.lineTo(...M(...e))}g.stroke()}g.lineCap='butt';
  for(const kk of besucht){const p=IG_N[kk];if(!p)continue;const [qx,qy]=M(...p),[bx,by]=M(p[0],p[1],0);g.strokeStyle='rgba(90,60,30,.6)';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(qx,qy);g.lineTo(bx,by);g.stroke();g.setLineDash([]);g.beginPath();g.ellipse(bx,by,5,2.5,0,0,Math.PI*2);g.stroke();g.fillStyle='#7a5230';g.beginPath();g.arc(qx,qy,7,0,Math.PI*2);g.fill()}
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600;if(GI.arrow.zer){const p1=[b[0],a[1],a[2]],p2=[b[0],b[1],a[2]],gl=(u,v,f)=>u.map((q,j)=>q+(v[j]-q)*f);if(el>0)pfeil(a,gl(a,p1,Math.min(1,el)),'#d0503c',3,[7,6]);if(el>1)pfeil(p1,gl(p1,p2,Math.min(1,el-1)),'#3d8a44',3,[7,6]);if(el>2)pfeil(p2,gl(p2,b,Math.min(1,el-2)),'#2f5aa8',3,[7,6]);if(el>3)pfeil(a,b,'#c99a1e',4)}else pfeil(a,b,'#c0392b',4)}
  g.font='14px "Pixelify Sans",monospace';for(const kk of besucht){const p=IG_N[kk];if(!p)continue;const [qx,qy]=M(...p),tx=`${kk}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})`,w=g.measureText(tx).width;g.fillStyle='rgba(234,217,176,.85)';g.fillRect(qx+8,qy-24,w+6,18);g.fillStyle='#3a2410';g.fillText(tx,qx+11,qy-10)}
  {const [qx,qy]=M(...pos),[hx,hy]=M(pos[0]+Math.cos(yaw)*1.4,pos[1]+Math.sin(yaw)*1.4,pos[2]);g.strokeStyle='#c0392b';g.lineWidth=3;g.beginPath();g.moveTo(qx,qy);g.lineTo(hx,hy);g.stroke();g.fillStyle='#c0392b';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.strokeStyle='#fff3dc';g.lineWidth=2;g.stroke()}
  g.fillStyle='#6a4a28';g.font='14px "Pixelify Sans",monospace';g.fillText(_`Ziehen oder ← → : umschauen`,X0+24,518)}
// Zahlenschloss prüfen
function igPruefenB(r){const s=igS(),st=IG_STEPS[s.irr];if(!st||GI.anim)return;const ok=r.every((x,i)=>Math.abs(x-st.rst[i])<1e-9);
  if(ok){$('igRes').innerHTML=_`<p class="verdict ok">Klick! Das Schloss springt auf.</p>`;igPruefen(st.v.slice())}
  else{$('igRes').innerHTML=_`<p class="verdict no">Das Schloss klemmt.</p>`;const w=[0,1,2].map(i=>r[0]*st.ba[i]+r[1]*st.bb[i]+r[2]*st.bc[i]);igPruefen(w.every(isFinite)?w:[1,1,0],true)}}
