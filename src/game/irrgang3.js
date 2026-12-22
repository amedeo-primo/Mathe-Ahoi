// Irrgang, Ebene 3: Schächte in drei Dimensionen. Ich-Perspektive mit Höhe, Karte in Kavalierperspektive.
function igGen3(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
  const nz3=(lo,hi,zlo,zhi)=>{let v;do v=[ri(lo,hi),ri(lo,hi),ri(zlo,zhi)];while(!v[0]||!v[1]||!v[2]);return v};
  const inB=p=>Math.abs(p[0])<=6&&Math.abs(p[1])<=6&&p[2]>=0&&p[2]<=6,add=(p,v,k)=>[p[0]+(k||1)*v[0],p[1]+(k||1)*v[1],p[2]+(k||1)*v[2]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],len=v=>Math.hypot(v[0],v[1],v[2]),d2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;
  const ok3=v=>v[0]&&v[1]&&v[2]&&Math.hypot(v[0],v[1])>=2.2&&Math.abs(v[2])<=3&&Math.abs(v[0])<=5&&Math.abs(v[1])<=5;
  const ang=(u,w)=>Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/len(u)/len(w))));
  const segD=(p,q,r,t)=>{let m=1e9;for(let k=0;k<=12;k++){const u=k/12,a=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u];for(let j=0;j<=12;j++){const w=j/12;m=Math.min(m,Math.hypot(r[0]+(t[0]-r[0])*w-a[0],r[1]+(t[1]-r[1])*w-a[1],(r[2]+(t[2]-r[2])*w-a[2])*1.6))}}return m};
  const try_=(n,f)=>{for(let i=0;i<n;i++){const r=f();if(r)return r}return null};
  for(let tries=0;tries<3000;tries++){const N={S:[ri(-4,4),ri(-4,4),0]};if(!N.S[0]||!N.S[1])continue;
    const far=q=>Object.values(N).every(pp=>len(sub(pp,q))>=2.4&&Math.hypot(pp[0]-q[0],pp[1]-q[1])>=1.6);
    // 1: Pfeil auf der Karte ablesen
    // Pfeil darf in der Kavalierperspektive nicht parallel zu einer Achse aussehen (sonst wirkt er wie nur x, nur y oder nur z)
    const schraeg=v=>{const k=.5*Math.SQRT1_2,w=Math.atan2(v[2]-v[0]*k,v[1]-v[0]*k)*180/Math.PI;return[0,90,45].every(a=>{const d=(((w-a)%180)+180)%180;return Math.min(d,180-d)>=14})&&Math.hypot(v[1]-v[0]*k,v[2]-v[0]*k)>=1.4};
    const v0=try_(60,()=>{const v=nz3(-3,3,1,2);return ok3(v)&&schraeg(v)&&inB(add(N.S,v))?v:null});if(!v0)continue;N.A=add(N.S,v0);
    // 2: Spat aus Gängen mit den Kammern A bis H, Ziel K in der Mitte eines Gangs: AK = ±Kante ± Kante ± halbe Kante
    const SP=igSpat(N,R,ri,pick,try_,add,sub,len,inB,ang,segD);if(!SP)continue;
    // 3: Seil der Länge 3 hinab nach L: z = −2, y = x ± 1, Vorzeichen von x gegeben
    const v1=try_(16,()=>{const x=pick([1,2,-1,-2]),y=x+pick([1,-1]),v=[x,y,-2];if(x*x+y*y!==5||!y||x*(y-x)<0&&Math.abs(x)===1)return null;const L=add(N.K,v);if(!inB(L)||!Object.entries(N).every(([k,p])=>k==='K'||len(sub(p,L))>=2))return null;
      if(SP.seg.some(([a,b])=>a==='K'||b==='K'?ang(v,sub(N[a==='K'?b:a],N.K))<.6:segD(N[a],N[b],N.K,L)<1.15)||segD(N.S,N.A,N.K,L)<1.15)return null;return v});if(!v1)continue;N.L=add(N.K,v1);
    // 4: Teilung: Loch nach zwei Dritteln von U nach W
    const tl=try_(120,()=>{const v=nz3(-3,3,-1,2);if(!ok3(v))return null;const C=add(N.L,v);if(!inB(C)||!far(C))return null;const d=[3*pick([1,-1,2,-2]),3*pick([1,-1,2,-2]),3*pick([1,-1])],U=sub(C,[2*d[0]/3,2*d[1]/3,2*d[2]/3]),W=add(U,d);if(!inB(U)||!inB(W))return null;return{v,C,U,W}});if(!tl)continue;N.M=tl.C;
    // 5: Kollinear: Lichtstrahl durch K und L bis zur Wand x = c bzw. y = c
    const kl=try_(160,()=>{const v=nz3(-3,3,-1,2);if(!ok3(v))return null;const D=add(N.M,v);if(!inB(D)||!far(D))return null;const ax=ri(0,1),w=nz3(-2,2,-1,1),t1=pick([2,3]),K=sub(D,[w[0]*t1,w[1]*t1,w[2]*t1]),L=add(K,w);if(!inB(K)||!inB(L))return null;if(Math.min(ang(w,v),Math.PI-ang(w,v))<.5)return null;return{v,D,ax,K,L,c:D[ax]}});if(!kl)continue;N.N=kl.D;
    // 6: Ausgang T unter der Grabplatte, mit Bedingung
    const bd=try_(200,()=>{const v=nz3(-3,3,1,2);if(!ok3(v))return null;const T=add(N.N,v);if(!inB(T)||!far(T))return null;
      for(let k=0;k<40;k++){const F=[ri(-6,6),ri(-6,6),ri(0,6)];if(d2(F,T)<4)continue;const Gs=[];for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)for(let z=0;z<=6;z++){const G=[x,y,z];if(x!==F[0]&&d2(G,T)===d2(F,T)&&d2(G,F)>=9)Gs.push(G)}if(Gs.length)return{v,T,F,G:pick(Gs)}}return null});if(!bd)continue;N.T=bd.T;
    const spk=k=>'ABCDEFGHK'.includes(k),keys=Object.keys(N);let ok=true;for(let i=0;i<keys.length&&ok;i++)for(let j=i+1;j<keys.length;j++){if(spk(keys[i])&&spk(keys[j])||keys[i]+keys[j]==='KL')continue;const d=sub(N[keys[i]],N[keys[j]]);if(len(d)<2||Math.hypot(d[0],d[1])<1.5&&Math.abs(d[2])<2){ok=false;break}}if(!ok)continue;
    const SEG=[['S','A'],...SP.seg,['K','L'],['L','M'],['M','N'],['N','T']],spk2=sg=>spk(sg[0])&&spk(sg[1]);
    for(let i=0;i<SEG.length&&ok;i++)for(let j=i+1;j<SEG.length;j++){const [p,q]=SEG[i],[r,t]=SEG[j];if(p===r||p===t||q===r||q===t||spk2(SEG[i])&&spk2(SEG[j]))continue;if(segD(N[p],N[q],N[r],N[t])<1.15){ok=false;break}}if(!ok)continue;
    let nd=0;for(const von of ['S','L','M','N']){let got=false;for(let t2=0;t2<40&&!got;t2++){const d=nz3(-3,3,-1,1);if(!ok3(d))continue;const e=add(N[von],d);if(!inB(e))continue;if(Object.values(N).some(pp=>len(sub(pp,e))<2.4))continue;
        let ok2=true;for(const sg of SEG){if(sg[0]===von||sg[1]===von){const o=sg[0]===von?N[sg[1]]:N[sg[0]],w=sub(o,N[von]);if(ang(d,w)<.6){ok2=false;break}continue}if(segD(N[sg[0]],N[sg[1]],N[von],e)<1.15){ok2=false;break}}
        if(!ok2)continue;const nm='X'+(nd++);N[nm]=e;SEG.push([von,nm]);got=true}}
    const show=von=>SEG.map((sg,i)=>[i,sg]).filter(([i,sg])=>sg[0]===von).map(([i])=>[i,'stumpf']);
    IG_N=N;IG_SEG=SEG;IG_SEE=null;igFrei3.k=null;
    IG_STEPS=[{at:'S',to:'A',art:'ablesen3',show:show('S'),dim:3},
      {at:'A',to:'K',art:'spat3',show:show('A'),dim:3,...SP},
      {at:'K',to:'L',art:'seil3',show:show('K'),dim:3,v:v1},
      {at:'L',to:'M',art:'teilung3',show:show('L'),dim:3,U:tl.U,W:tl.W},
      {at:'M',to:'N',art:'kolli3',show:show('M'),dim:3,K:kl.K,L:kl.L,ax:kl.ax,c:kl.c},
      {at:'N',to:'T',art:'bedingung3',show:show('N'),dim:3,bd}];
    return true}
  return false}
// Spat: A ist die erreichte Kammer, ABCD unten, EFGH oben (E über A). Die Pfeile a, b, c liegen auf Kanten, die nicht bei A beginnen.
const IG_SPE=[['A','B',0],['D','C',0],['E','F',0],['H','G',0],['A','D',1],['B','C',1],['E','H',1],['F','G',1],['A','E',2],['B','F',2],['C','G',2],['D','H',2]];
function igSpat(N,R,ri,pick,try_,add,sub,len,inB,ang,segD){const kp=.5*Math.SQRT1_2,pr=p=>[p[1]-p[0]*kp,p[2]-p[0]*kp],sg=()=>pick([1,-1]);
  return try_(60,()=>{const h=ri(0,2),e=[[ri(-1,1),sg()*ri(3,4),0],[sg()*ri(3,5),ri(-1,1),0],[ri(-2,2),ri(-2,2),2]];if(e[h].some(x=>x%2)||Math.hypot(e[2][0],e[2][1])<1.4)return null;
    const A=N.A,P={A,B:add(A,e[0]),D:add(A,e[1]),E:add(A,e[2])};P.C=add(P.B,e[1]);P.F=add(P.B,e[2]);P.H=add(P.D,e[2]);P.G=add(P.C,e[2]);
    const o=[0,1,2].filter(i=>i!==h);if(R()<.5)o.reverse();const p1='BDE'[o[0]],p2=h===2?'C':h===1?'F':'H',K=add(P[p2],e[h].map(x=>x/2));if(!Object.values(P).every(inB)||K[2]<2)return null;
    // gut lesbar: Ecken und K liegen im Bild nicht aufeinander, keine Fläche erscheint als Strich
    const q=Object.values(P).concat([K]).map(pr);for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)if(Math.hypot(q[i][0]-q[j][0],q[i][1]-q[j][1])<(j===8?.95:1.35))return null;
    const w=e.map(pr);for(const [i,j] of [[0,1],[0,2],[1,2]])if(Math.abs(w[i][0]*w[j][1]-w[i][1]*w[j][0])/Math.hypot(...w[i])/Math.hypot(...w[j])<.34)return null;
    if(e.some(x=>ang(x,sub(N.S,A))<.6)||Object.entries(P).some(([k,p])=>k!=='A'&&len(sub(p,N.S))<2)||IG_SPE.some(([a,b])=>a!=='A'&&segD(P[a],P[b],N.S,A)<1.15))return null;
    // Zwei der Pfeile a, b, c liegen auf Kanten, der dritte (Nummer di) auf der Diagonale einer Fläche: V_di = ±(e_di + qd·e_dj)
    const vz=[sg(),sg(),sg()],di=ri(0,2),dj=(di+ri(1,2))%3,dk=3-di-dj,qd=sg(),tw=[0,1,2].map(i=>i===h?.5:1);if(tw[dj]===qd*tw[di])return null;
    const koef=[0,0,0];koef[di]=tw[di]*vz[di];koef[dj]=(tw[dj]-qd*tw[di])*vz[dj];koef[dk]=tw[dk]*vz[dk];if(koef.every(x=>x>0)||koef.every(x=>x<0))return null;
    const d=[1,kp,kp],cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
    // sichtbare Seite je Richtung: +1, wenn die von A entfernte Fläche zum Betrachter zeigt
    const vis=[0,1,2].map(i=>{const [j,k]=[0,1,2].filter(x=>x!==i);let n=cr(e[j],e[k]);if(dot(n,e[i])<0)n=n.map(x=>-x);return dot(n,d)>0});
    const bit={A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0],E:[0,0,1],F:[1,0,1],G:[1,1,1],H:[0,1,1]},hid=([a,,i])=>[0,1,2].every(j=>j===i||!!bit[a][j]!==vis[j]);
    const weg=['A',p1,p2,'K'],wk=[[0,'A',p1],[1,p1,p2]].map(x=>x[1]+x[2]).concat([p2+'G',p2+'K']);
    const PF=[0,1,2].map(i=>{if(i===di){const ecke=(x,y)=>{const t=[0,0,0];t[di]=x;t[dj]=y;t[dk]=vis[dk]?1:0;return Object.keys(bit).find(k=>bit[k].every((w,m)=>w===t[m]))},p=ecke(0,qd>0?0:1),q=ecke(1,qd>0?1:0);return vz[i]>0?[p,q]:[q,p]}const c=IG_SPE.filter(k=>k[2]===i&&k[0]!=='A'&&!hid(k)&&!(k[0]===p2&&k[1]==='G'));if(!c.length)return null;const k=pick(c);return vz[i]>0?[k[0],k[1]]:[k[1],k[0]]});if(PF.some(x=>!x))return null;
    Object.assign(N,P);N.K=K;
    const seg=[['A',p1],[p1,p2],[p2,'K'],['K','G']];for(const [a,b] of IG_SPE)if(!wk.includes(a+b)&&!wk.includes(b+a))seg.push([a,b]);
    return{e,PF,koef,diag:di,weg,mitte:[p2,'G'],hid:IG_SPE.filter(hid).map(k=>k[0]+k[1]),seg}})}
function igSegVon(st){const w=st.weg||[st.at,st.to],r=[];for(let i=1;i<w.length;i++)r.push(IG_SEG.findIndex(([a,b])=>a===w[i-1]&&b===w[i]));return r}
function igText3(st){const P3=(n,p)=>`<b>${n}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})</b>`,von=P3(igLbl(st.at),IG_N[st.at]);
  if(st.art==='ablesen3')return _`Der Staub zieht durch einen schrägen Schacht ab, vom Start bis zur Kammer A. Dort oben muss es frische Luft geben. Lies die drei Komponenten des Vektors ${igVn('v')} ab.`;
  if(st.art==='spat3')return _`Hier liegen acht Kammern, A bis H. Gegenüberliegende Gänge sind parallel und gleich lang. Du stehst in A. Weiter geht es bei K, genau in der Mitte des Gangs von ${st.mitte[0]} nach ${st.mitte[1]}. Der Vektor ${igVn('abc'[st.diag])} zeigt schräg über eine Fläche, von ${st.PF[st.diag][0]} nach ${st.PF[st.diag][1]}. Drücke den Vektor ${igVn('AK')} durch ${igVn('a')}, ${igVn('b')} und ${igVn('c')} aus.`;
  if(st.art==='seil3'){if(igSeilFehlt())return _`Hinter K fällt der Schacht steil ab. Ohne Sicherung ist der Abstieg zu gefährlich.`;const gr=st.v[1]>st.v[0],pos=st.v[0]>0;
    return _`Das Seil ist 3 Einheiten lang und reicht genau bis zur nächsten Kammer L, die 2 Einheiten tiefer liegt als K.`+' '+(gr?_`Die y-Komponente des Schachts ist um 1 grösser als die x-Komponente.`:_`Die y-Komponente des Schachts ist um 1 kleiner als die x-Komponente.`)+' '+(pos?_`Die x-Komponente ist positiv.`:_`Die x-Komponente ist negativ.`)+' '+_`Bestimme den Vektor ${igVn('v')} von K nach L.`}
  if(st.art==='teilung3')return _`Der Gang von ${P3('U',st.U)} nach ${P3('W',st.W)} ist eingestürzt. Nach zwei Dritteln des Weges von U nach W weht frische Luft durch einen schmalen Spalt im Fels. Dieser Punkt heisst ${igLbl(st.to)}. Berechne die Koordinaten von ${igLbl(st.to)}.`;
  if(st.art==='kolli3')return _`Ein dünner Lichtstrahl fällt durch eine Ritze. Er streift die Punkte ${P3('P',st.K)} und ${P3('Q',st.L)} und läuft geradeaus weiter, bis er die Wand ${st.ax===0?'x':'y'} = ${igN(st.c)} trifft. Dort ist der nächste Durchgang. Mit welchem Vektor gelangst du von ${von} dorthin?`;
  if(st.art==='bedingung3'){const b=st.bd,T=b.T;return _`Vor dir fällt Licht durch feine Risse in der Decke. Sie liegen beim Punkt ${`<b>T(x; ${igN(T[1])}; ${igN(T[2])})</b>`}.`+' '+_`T ist von ${P3('V',b.F)} und ${P3('W',b.G)} gleich weit entfernt.`+' '+_`Mit welchem Vektor gelangst du von ${von} zu T?`}
  return ''}
// Schritt 3 geht erst, wenn das Seil aus dem Beutel benutzt wurde (wer es nie mitgenommen hat, kommt trotzdem weiter)
function igSeilFehlt(){const s=igS(),st=IG_STEPS[s.irr];return s.irrEb===3&&!!st&&st.art==='seil3'&&!!s.seil&&!GI.seil}
// Feine Risse in der Decke über T: kleine, getrennte Haarrisse; mit jedem Schlag kommen Verbindungen dazu. Je Stufe eine Abstandskarte (120 × 120 auf ±0.5)
const IG_STRAHL=[[.02,-.01,.42],[.16,.1,.3],[-.13,.12,.34],[-.19,-.1,.24],[.09,-.17,.28],[.25,-.04,.2],[-.02,.24,.22]];
function igRiss(x,y){if(!igRiss.D){const L=[[],[],[],[]],zug=(st,px,py,w,l,n,z)=>{for(let k=0;k<n;k++){w+=(hsh(k*7+L[st].length,Math.round(px*90)+Math.round(py*50)+z)-.5)*1.7;const qx=px+Math.cos(w)*l,qy=py+Math.sin(w)*l;L[st].push([px,py,qx,qy]);px=qx;py=qy}};
    IG_STRAHL.forEach(([a,b],i)=>{const w=hsh(i,31)*6.28;zug(0,a,b,w,.028,2,1);zug(0,a,b,w+3.1,.026,i%2?2:1,3);zug(1,a,b,w+1.4,.04,3,5);zug(2,a,b,w-1.5,.045,4,7);zug(3,a,b,w+.6,.055,5,9)});
    igRiss.D=L.map((_,st)=>{const Z=[].concat(...L.slice(0,st+1)),D=new Float32Array(14400);for(let j=0;j<120;j++)for(let i=0;i<120;i++){const X=(i+.5)/120-.5,Y=(j+.5)/120-.5;let m=9;for(const [a,b,c,d] of Z){const dx=c-a,dy=d-b,u=Math.max(0,Math.min(1,((X-a)*dx+(Y-b)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(a+u*dx-X,b+u*dy-Y))}D[j*120+i]=m}return D})}
  const i=Math.floor((x+.5)*120),j=Math.floor((y+.5)*120);return i<0||j<0||i>119||j>119?9:igRiss.D[Math.min(3,IGDIG.lv)][j*120+i]}
// Schläge gegen die Decke: Splitter und Brocken fallen, Staub quillt aus den Rissen und verschluckt zuletzt die Sicht
function igHackDecke(el,cx,cy){g.setTransform(1,0,0,1,0,0);
  for(const h0 of IGDIG.hits){const a=el-h0;if(a<0)continue;
    if(a<1.3)for(let i=0;i<34;i++){const an=hsh(i,h0*7)*Math.PI*2,v0=40+hsh(i,h0*9)*190,x=cx+Math.cos(an)*(10+v0*a),y=cy+Math.sin(an)*v0*.35*a+(60+hsh(i,h0*5)*80)*a+430*a*a,sz=3+Math.floor(hsh(i,h0*3)*(6+h0*3));if(x>598||y>540)continue;g.fillStyle=i%3?'#8a7c68':'#b0a088';g.fillRect(x|0,y|0,sz,sz);g.fillStyle='rgba(30,24,20,.6)';g.fillRect(x|0,(y|0)+sz-1,sz,1)}
    if(a>3.2)continue;for(let i=0;i<22;i++){const ang=i*2.4+h0,rr=16+a*120*(.6+.4*hsh(i,h0*10)),x=Math.min(600,cx+Math.cos(ang)*rr*1.5),y=cy+a*90+Math.sin(ang)*rr*.55,R0=30+a*80,al=Math.max(0,.4*(1-a/3.2));const gr=g.createRadialGradient(x,y,0,x,y,R0);gr.addColorStop(0,`rgba(176,164,146,${al.toFixed(3)})`);gr.addColorStop(1,'rgba(176,164,146,0)');g.fillStyle=gr;g.fillRect(x-R0,y-R0,Math.min(2*R0,600-x+R0),2*R0)}}
  if(el>IGDIG.hits[2]+.2)igStaubDecke(Math.min(1,(el-IGDIG.hits[2]-.2)/1.1),el);g.setTransform(3,0,0,3,0,0)}
// Freiraum in 3D: Kammern und geneigte Gänge, als Gitter vorberechnet (6 je Einheit)
function igFrei3A(x,y,z,ohne){const ends=new Set();for(const [a,b] of IG_SEG){ends.add(a);ends.add(b)}
  for(const n of ends){const p=IG_N[n],dz=z-p[2];if(dz>=-.02&&dz<=1&&(x-p[0])**2+(y-p[1])**2<.5)return true}
  for(let si=0;si<IG_SEG.length;si++){if(si===ohne)continue;const [a,b]=IG_SEG[si],A=IG_N[a],B=IG_N[b],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy,u=((x-A[0])*dx+(y-A[1])*dy)/L;if(u<0||u>1)continue;const qx=A[0]+u*dx,qy=A[1]+u*dy,qz=A[2]+u*(B[2]-A[2]);if((x-qx)**2+(y-qy)**2>=.17)continue;
    const st=igStufen(A,B);if(st){const f=st.boden(u);if(z>=f-.02&&z<=Math.max(qz,f)+.9)return true;continue}const dz=z-qz;if(dz>=-.02&&dz<=.9)return true}
  return false}
// Treppe in einem schrägen Gang: gleich hohe Stufen, Kanten quer zum Gang (nicht dem Raster folgend); steile Schächte bleiben ohne Stufen
function igStufen(A,B){const W=igStufen.W||(igStufen.W=new WeakMap());let m=W.get(A);if(!m){m=new Map();W.set(A,m)}if(m.has(B))return m.get(B);const r=igStufen0(A,B);m.set(B,r);return r}
function igStufen0(A,B){if(IG_N.K&&IG_N.L&&(A===IG_N.K&&B===IG_N.L||A===IG_N.L&&B===IG_N.K))return null;const Lh=Math.hypot(B[0]-A[0],B[1]-A[1]),Dz=B[2]-A[2];if(Math.abs(Dz)<.05||Lh<1.3||Math.abs(Dz)/Lh>.9)return null;const n=Math.max(2,Math.round(Math.abs(Dz)/.17)),hs=Dz/n,a0=.6/Lh,a1=1-.6/Lh;
  return{n,hs,A,B,boden:u=>{const t=Math.max(0,Math.min(1,(u-a0)/(a1-a0)));return A[2]+hs*Math.min(n,Math.floor(t*(n+1)))},stufe:(z)=>((z-A[2])/Math.abs(hs)%1+1)%1}}
function igFrei3(x,y,z){if(igFrei3.k!==IG_N){const G=new Uint8Array(84*84*54),ZS=new Int8Array(84*84*54).fill(-1),ST=[];IG_SEG.forEach(([a,b],si)=>{const A=IG_N[a],B=IG_N[b],st=igStufen(A,B);if(st)ST.push([A,B,si,st])});
    for(let k=0;k<54;k++)for(let j=0;j<84;j++)for(let i=0;i<84;i++){const x=(i+.5)/6-7,y=(j+.5)/6-7,z=(k+.5)/6-1,id=(k*84+j)*84+i;let zs=-1;for(const [A,B,si] of ST){const dx=B[0]-A[0],dy=B[1]-A[1],u=((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy);if(u<-.05||u>1.05)continue;const qz=A[2]+u*(B[2]-A[2]);if(Math.hypot(A[0]+u*dx-x,A[1]+u*dy-y)<.62&&z>qz-.45&&z<qz+1.15){zs=si;break}}
      if(zs>=0){if(igFrei3A(x,y,z,zs)){G[id]=1;continue}const [A,B,,st]=ST.find(q=>q[2]===zs),sf=(x,y,z)=>{const dx=B[0]-A[0],dy=B[1]-A[1],u=((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy);if(u<0||u>1)return false;const qx=A[0]+u*dx-x,qy=A[1]+u*dy-y;if(qx*qx+qy*qy>=.17)return false;const f=st.boden(u),qz=A[2]+u*(B[2]-A[2]);return z>=f-.02&&z<=Math.max(qz,f)+.9};
        let nf=0;const h=1/12;for(const ax of [-h,h])for(const ay of [-h,h])for(const az of [-h,h])if(sf(x+ax,y+ay,z+az))nf++;if(nf===8)G[id]=1;else if(nf===0)G[id]=0;else ZS[id]=zs}else G[id]=igFrei3A(x,y,z)?1:0}
    igFrei3.G=G;igFrei3.ZS=ZS;igFrei3.ST=ST.reduce((o,q)=>(o[q[2]]=q,o),{});igFrei3.k=IG_N}
  const i=Math.floor((x+7)*6),j=Math.floor((y+7)*6),k=Math.floor((z+1)*6);if(!(i>=0&&j>=0&&k>=0&&i<84&&j<84&&k<54))return false;const id=(k*84+j)*84+i;if(igFrei3.G[id]===1)return true;const zs=igFrei3.ZS[id];if(zs<0)return false;
  const [A,B,,st]=igFrei3.ST[zs],dx=B[0]-A[0],dy=B[1]-A[1],u=((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy);if(u<0||u>1)return false;const qx=A[0]+u*dx-x,qy=A[1]+u*dy-y;if(qx*qx+qy*qy>=.17)return false;const f=st.boden(u),qz=A[2]+u*(B[2]-A[2]);return z>=f-.02&&z<=Math.max(qz,f)+.9}
function igStufeBei(x,y,z){for(const [a,b] of IG_SEG){const A=IG_N[a],B=IG_N[b],st=igStufen(A,B);if(!st)continue;const dx=B[0]-A[0],dy=B[1]-A[1],u=((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy);if(u<0||u>1||Math.hypot(A[0]+u*dx-x,A[1]+u*dy-y)>.5)continue;return st}return null}
// Ich-Perspektive in 3D
function igEP3(t,s,st,pos,besucht){if(bg.width!==960){bg.width=960;bg.height=540}
  const VW=210,VH=189,tf=Math.tan(.6);igFrei3(0,0,0);if(GI.yaw===undefined)GI.yaw=0;
  // Ankunft in Schritt 2: zu den Gängen drehen; Schritt 4: zum Einsturz, wo Licht durch das Loch fällt
  if(!GI.anim&&!GI.arrow&&!busy&&st&&(st.art==='spat3'||st.art==='teilung3')&&GI.blickFuer!==s.irr+'/3/'+s.irrSeed){GI.blickFuer=s.irr+'/3/'+s.irrSeed;const v=igV(st.at,st.to);GI.blick=st.art==='teilung3'?Math.atan2(v[1],v[0]):igBlickGaenge(st,'S',2*Math.atan(tf))}
  igEPdreh();
  let pz=0;if(!GI.anim&&GI.blick!=null&&st){const v=igV(st.at,st.to),hl=Math.hypot(v[0],v[1]);pz=st.art==='seil3'?-.32:st.art==='spat3'?0:Math.atan2(v[2],hl)*.6}if(GI.anim){const a=GI.anim.a,b=GI.anim.b,hl=Math.hypot(b[0]-a[0],b[1]-a[1]);if(hl>.01)pz=Math.atan2(b[2]-a[2],hl)*.7;if(GI.anim.seil&&performance.now()>GI.anim.t0-900)pz=-pz*.95}if(GI.hoch)pz=.5;GI.pitch=(GI.pitch||0)+(pz-(GI.pitch||0))*.15;
  const yaw=GI.yaw,pit=GI.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),fw=[cy*cp,sy*cp,sp],rt=[sy,-cy,0],up=[-cy*sp,-sy*sp,cp];
  const eye=[pos[0],pos[1],pos[2]+.5-(igTakt()||0)*.022],tm=performance.now()/1000,flk=.88+.08*Math.sin(tm*7.3)+.05*Math.sin(tm*13.1),LAV=!!s.irrNachgef,vio=LAV?.35:0;
  const iBd=IG_STEPS.findIndex(q=>q.art==='bedingung3'),LT=((s.irrLicht||st&&st.art==='bedingung3'||iBd>=0&&s.irr>=iBd)&&IG_N.T)?IG_N.T:null;  // Lichtstrahl bleibt auch auf dem Weg von N nach T
  // Schritt 5: der Lichtstrahl durch P und Q quert die Kammer N und trifft dort auf die Wand
  const RY=st&&st.art==='kolli3'?(()=>{const N=IG_N[st.to],w=st.L.map((q,i)=>q-st.K[i]),l=Math.hypot(...w),u=w.map(q=>q/l),A=N.map((q,i)=>q-u[i]*.8+(i===2?.45:0)),V=u.map(q=>q*1.35);return{N,A,V,vv:1.35*1.35,B:A.map((q,i)=>q+V[i])}})():null;
  const OB=igObjNah(eye,fw),lq=[eye[0]+rt[0]*.22-up[0]*.12,eye[1]+rt[1]*.22-up[1]*.12,eye[2]+rt[2]*.22-up[2]*.12],EL=s.irr>=3&&s.irr<=5?igObjekte3().find(o=>o.loch):null,LM=EL?[...EL.loch,IG_N.M[2]]:null;
  const licht=(x,y,z,d)=>{let l=Math.max(0,1-d/(3.9*flk));l=l*l*(3-2*l)*flk*.82;if(LT){const e=Math.hypot(x-LT[0],y-LT[1]);if(e<1.6)l=Math.max(l,(.62+.09*IGDIG.lv)*(1-e/1.6)**2)}if(RY){const e=Math.hypot(x-RY.N[0],y-RY.N[1],(z-RY.N[2]-.4)*.8);if(e<1.2)l=Math.max(l,.5*(1-e/1.2)**2)}if(LM){const e=Math.hypot(x-LM[0],y-LM[1]),h=z-LM[2];if(e<1.7&&h>-1.2&&h<1.8)l=Math.max(l,.78*(1-e/1.7)**1.5)}return Math.max(.012,l)};
  const c=SCN.irrgang.ep3||(SCN.irrgang.ep3=document.createElement('canvas'));if(c.width!==VW||c.height!==VH){c.width=VW;c.height=VH}const x2=c.getContext('2d'),im=SCN.irrgang.ep3i||(SCN.irrgang.ep3i=x2.createImageData(VW,VH)),D=im.data;
  // Schacht K–L: roher Fels statt Stufen (dort kommt man nur am Seil hinab)
  const sK=IG_N.K,sL=IG_N.L,sd=sK&&sL?[sL[0]-sK[0],sL[1]-sK[1]]:null,roh=(x,y,z)=>{if(!sd)return false;const u=((x-sK[0])*sd[0]+(y-sK[1])*sd[1])/5;if(u<.2||u>.8)return false;return Math.hypot(sK[0]+u*sd[0]-x,sK[1]+u*sd[1]-y)<.6&&Math.abs(z-(sK[2]-2*u))<1.1};
  for(let py=0;py<VH;py++)for(let px=0;px<VW;px++){const ox=(px/VW-.5)*2*tf,oy=(.5-py/VH)*2*tf*VH/VW;let dx=fw[0]+rt[0]*ox+up[0]*oy,dy=fw[1]+rt[1]*ox+up[1]*oy,dz=fw[2]+rt[2]*ox+up[2]*oy;const n=Math.hypot(dx,dy,dz);dx/=n;dy/=n;dz/=n;
    let tt=.05,hit=false;for(;tt<7.5;tt+=.045){if(!igFrei3(eye[0]+dx*tt,eye[1]+dy*tt,eye[2]+dz*tt)){hit=true;break}}
    const i=(py*VW+px)*4;if(!hit){D[i]=4;D[i+1]=3;D[i+2]=3;D[i+3]=255;continue}
    let lo=tt-.045,hi=tt;for(let k=0;k<5;k++){const m=(lo+hi)/2;if(igFrei3(eye[0]+dx*m,eye[1]+dy*m,eye[2]+dz*m))lo=m;else hi=m}
    const hx=eye[0]+dx*hi,hy=eye[1]+dy*hi,hz=eye[2]+dz*hi,fx0=eye[0]+dx*lo,fy0=eye[1]+dy*lo,horiz=!igFrei3(fx0,fy0,hz),L=licht(hx,hy,hz,hi);let col,hell1=0;
    if(sd&&(horiz?dz<0:true)&&roh(hx,hy,hz)&&(horiz||igFrei3(hx+dx*.04,hy+dy*.04,hz+.17))){const k=igKorn(hx*1.7+hz,hy*1.7-hz),n=igTexAt(igTexBoden(),hi<1.6?1:hi<3?2:3,hx/3+hz*.4,hy/3+hz*.3);col=[(n[0]*.5+46)*k,(n[1]*.48+40)*k,(n[2]*.46+34)*k];if(!horiz)col=col.map(v=>v*.8)}
    else if(horiz&&dz<0){col=igBoden(hx,hy,hi,1,false,t);const nose=[[.17,0],[-.17,0],[0,.17],[0,-.17]].some(([a,b])=>igFrei3(hx+a,hy+b,hz-.08));if(nose){const k=igKorn(hx,hy);col=[150*k,138*k,118*k];const ex=Math.min(((hx*6)%1+1)%1,1-((hx*6)%1+1)%1,((hy*6)%1+1)%1,1-((hy*6)%1+1)%1);if(ex<.12)col=[176,164,140]}}
    else if(horiz){const n=igTexAt(igTexWand(),hi<1.4?0:hi<2.8?1:hi<4.5?2:3,(hx*.93+hy*.37)/2,.1+.6*Math.abs((((hy*.93-hx*.37)*.8%2)+2)%2-1));col=[n[0]*.92,n[1]*.88,n[2]*.82]}
    else{const lv=hi<1.4?0:hi<2.8?1:hi<4.5?2:3,stufe=igFrei3(hx+dx*.04,hy+dy*.04,hz+.17)&&!igFrei3(hx+dx*.04,hy+dy*.04,hz);
      if(stufe){const sb=igStufeBei(hx,hy,hz),fv=sb?sb.stufe(hz+.001):((hz*6)%1+1)%1,k=igKorn((hx*1.31+hy*1.73)*.9,hz*1.7);col=[124*k,112*k,94*k];if(fv>.86)col=[170*k,158*k,134*k];else if(fv<.16)col=[62*k,55*k,46*k];else col=col.map(v=>v*(.9+.18*fv))}
      else{col=igTexAt(igTexWand(),lv,(hx*1.31+hy*1.73)/2,((hz%1)+1)%1*.999);col=[col[0]*1.04+4,col[1]*1.0+1,col[2]*.92];if(lv<3)col=igLoculi((hx*1.31+hy*1.73)/1.1,((hz%1)+1)%1,col,hi)}}
    // Schatten der Gegenstände auf dem Boden
    if(horiz&&dz<0)for(const o of OB){if(Math.abs(hz-IG_N[o.n][2])>.1&&o.art)continue;const e=Math.hypot(hx-o.c[0],hy-o.c[1]);if(e<o.sr&&Math.abs(hz-o.c[2])<.6){const q=.42+.58*(e/o.sr)**2;col=[col[0]*q,col[1]*q,col[2]*q]}}
    if(LM&&horiz&&dz>0){const a=Math.atan2(hy-LM[1],hx-LM[0]),e=Math.hypot(hx-LM[0],hy-LM[1])/(1+.22*Math.sin(a*3+1)+.14*Math.sin(a*7));if(e<.13)hell1=2;else if(e<.17)col=[col[0]*.45,col[1]*.45,col[2]*.45];else if(e<.4){const h=(1-(e-.17)/.23)*.35;col=[col[0]+(210-col[0])*h,col[1]+(206-col[1])*h,col[2]+(190-col[2])*h]}}
    if(LT&&horiz&&dz>0&&Math.hypot(hx-LT[0],hy-LT[1])<.55){const q=igRiss(hx-LT[0],hy-LT[1]),br=.0035+.0025*IGDIG.lv+hi*.0018;if(q<br)hell1=1;else{const h=Math.exp(-(q-br)/.022)*.5;col=[col[0]+(255-col[0])*h,col[1]+(226-col[1])*h,col[2]+(176-col[2])*h]}}
    let o=hell1===2?[226,226,208]:hell1?[255,246,220]:igTon(col,L,px,py),sicht=hi;
    if(OB.length){const T=igObjStrahl(OB,eye,[dx,dy,dz],hi);if(T){const t0=T[0][0],p=[eye[0]+dx*t0,eye[1]+dy*t0,eye[2]+dz*t0],n=T[0][1],a=[lq[0]-p[0],lq[1]-p[1],lq[2]-p[2]],l=Math.hypot(...a);let la=.3+.7*Math.max(0,(n[0]*a[0]+n[1]*a[1]+n[2]*a[2])/l);if(LM&&Math.hypot(p[0]-LM[0],p[1]-LM[1])<.8)la=Math.max(la,.35+.65*Math.max(0,n[2]));o=igTon(igObjFarbe(T[1],T[0],p),Math.min(1,licht(p[0],p[1],p[2],t0)*la*1.12),px,py);sicht=t0}}
    if(LM){const wx=LM[0]-eye[0],wy=LM[1]-eye[1],d2=dx*dx+dy*dy;if(d2>1e-6){const ts=(wx*dx+wy*dy)/d2,e=Math.hypot(wx-dx*ts,wy-dy*ts),z=eye[2]+dz*ts-LM[2];if(ts>0&&ts<sicht+.1&&e<.2&&z>-.05&&z<1.05){const kk=(1-(e/.2)**2)*(.1+.16*z);o=[o[0]+(226-o[0])*kk,o[1]+(226-o[1])*kk,o[2]+(208-o[2])*kk]}}}if(RY){const m=[eye[0]-RY.A[0],eye[1]-RY.A[1],eye[2]-RY.A[2]],V=RY.V,b0=dx*V[0]+dy*V[1]+dz*V[2],d0=dx*m[0]+dy*m[1]+dz*m[2],e0=V[0]*m[0]+V[1]*m[1]+V[2]*m[2],q=RY.vv-b0*b0,sg=Math.max(0,Math.min(1,q>1e-6?(e0-b0*d0)/q:0)),tq=Math.max(0,b0*sg-d0);
      if(tq<hi+.12){const e=Math.hypot(m[0]+dx*tq-V[0]*sg,m[1]+dy*tq-V[1]*sg,m[2]+dz*tq-V[2]*sg);let kk=(e<.05?.5*(1-e/.05):0)+Math.max(0,1-e/.2)*.12;const f=Math.hypot(hx-RY.B[0],hy-RY.B[1],hz-RY.B[2]);if(f<.22)kk+=.55*(1-f/.22);kk=Math.min(.8,kk);o=[o[0]+(255-o[0])*kk,o[1]+(242-o[1])*kk,o[2]+(208-o[2])*kk]}}if(LT){const wx=LT[0]-eye[0],wy=LT[1]-eye[1],d2=dx*dx+dy*dy;if(d2>1e-6){const ts=(wx*dx+wy*dy)/d2;if(ts>0&&ts<hi+.5){const ds=Math.hypot(wx-dx*ts,wy-dy*ts);if(ds<.5){let kk=ds<.42?(1-ds/.42)*.1:0;for(const [bx,by,bs] of IG_STRAHL){const ax=wx+bx,ay=wy+by,ta=(ax*dx+ay*dy)/d2;if(ta<=0||ta>=hi)continue;const e=Math.hypot(ax-dx*ta,ay-dy*ta),r=.024+IGDIG.lv*.01;if(e<r)kk+=(1-e/r)*bs*Math.min(1,Math.max(0,(eye[2]+dz*ta-LT[2]+.6)/1.2))}kk=Math.min(.75,kk);o=[o[0]+(255-o[0])*kk,o[1]+(240-o[1])*kk,o[2]+(205-o[2])*kk]}}}}if(vio){const w=vio*.55;o=[o[0]*(1-.1*w)+30*w*L,o[1]*(1-.16*w)+18*w*L,o[2]*(1+.2*w)+40*w*L]}D[i]=o[0];D[i+1]=o[1];D[i+2]=o[2];D[i+3]=255}
  x2.putImageData(im,0,0);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120e0c';g.fillRect(0,0,960,540);const del=IGDIG.t0?(performance.now()-IGDIG.t0)/1000:-1,hk=del>=0&&IGDIG.hits.some(h=>del>h&&del<h+.3)?1:0;g.drawImage(c,0,0,VW,VH,(GI.wackel>0?Math.sin(t*3)*6:0)+(hk?Math.sin(performance.now()/30)*6*hk:0),hk?Math.cos(performance.now()/27)*4*hk:0,600,540);
  {const gx=236*2.1,gy=200*2.1,gr=g.createRadialGradient(gx,gy,10,gx,gy,330),c1=LAV?'200,160,255':'255,190,100';gr.addColorStop(0,`rgba(${c1},${(.13*flk).toFixed(3)})`);gr.addColorStop(1,`rgba(${c1},0)`);g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,600,540);g.globalCompositeOperation='source-over'}
  if(st&&st.art==='seil3'||GI.anim&&GI.anim.seil)igSeilBild(eye,fw,rt,up,tf,VW,VH,flk);
  igArmLaterne(t,GI.anim&&performance.now()>GI.anim.t0,flk,1);g.setTransform(3,0,0,3,0,0);
  igDrehPfeile();
  if(del>=0){igArmHacke(1,flk);if(LT){const d=[LT[0]-eye[0],LT[1]-eye[1],LT[2]+.98-eye[2]],dt=q=>d[0]*q[0]+d[1]*q[1]+d[2]*q[2],z=Math.max(.2,dt(fw));igHackDecke(del,(dt(rt)/z/(2*tf)+.5)*600,(.5-dt(up)/z/(2*tf*VH/VW))*540)}}
  // Staub löst sich langsam auf; die Uhr läuft erst ab dem ersten gezeichneten Bild und überspringt Ladepausen
  if(IGSTAUB){const n=performance.now();if(IGSTAUBL)IGSTAUBT+=Math.min(.1,(n-IGSTAUBL)/1000);IGSTAUBL=n;const u=Math.max(0,(IGSTAUBT-.4)/(IGSTAUBD-.4)),a=1-u*u*(3-2*u);if(u>=1)IGSTAUB=0;else igStaubDecke(a,4.3+IGSTAUBT);g.setTransform(3,0,0,3,0,0)}
  igEP3karte(t,s,st,pos,besucht,yaw);igKartenRahmen()}
// Abstieg am Seil: man dreht sich um und steigt rückwärts hinab, das Seil läuft hinauf zum Haken
function igSeilStrang(x0,y0,w0,x1,y1,w1,ph,hell){const dx=x1-x0,dy=y1-y0,quer=Math.abs(dy)>=Math.abs(dx),n=Math.max(1,Math.round(quer?Math.abs(dy):Math.abs(dx)));let lauf=ph;
  const F=c=>`rgb(${c.map(v=>Math.round(v*hell)).join(',')})`,rand=F([44,30,16]),C=[F([112,84,46]),F([150,116,66]),F([186,150,92]),F([214,182,122])];
  for(let k=0;k<=n;k++){const u=k/n,w=Math.max(1.6,w0+(w1-w0)*u),x=x0+dx*u,y=y0+dy*u,h=Math.max(1,Math.round(w));lauf+=1/w;
    for(let o=-1;o<=h;o++){const v=(o+.5)/h,z=((lauf*1.5+v*1.1)%1+1)%1,c=o<0||o>=h?rand:z<.16?rand:C[Math.max(0,Math.min(3,Math.round((1-Math.abs(v-.38)*2)*2.4+(z<.5?.6:0))))];g.fillStyle=c;quer?g.fillRect(Math.round(x-h/2+o),Math.round(y),1,1):g.fillRect(Math.round(x),Math.round(y-h/2+o),1,1)}}}
// Linker Arm mit durchgehendem Ärmel: das Ende des gezeichneten Ärmels wird spaltenweise fortgesetzt (Faust bei (330; 40))
function igArmLangSpr(){if(igArmLangSpr.c)return igArmLangSpr.c;const W=420,H=330,FX=330,FY=40,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});q.save();q.translate(FX,FY);q.scale(-1,1);q.drawImage(igHandSpr(),-IGH.ox,-IGH.oy);q.restore();
  const im=q.getImageData(0,0,W,H),D=im.data,sp=x=>{let a=-1,b=-1;for(let y=0;y<H;y++)if(D[(y*W+x)*4+3]>128){if(a<0)a=y;b=y}return a<0?null:[a,b]};let e=0;while(e<W&&!sp(e))e++;e+=2;const n=16,A=sp(e),B=sp(e+n),m=((B[0]+B[1])-(A[0]+A[1]))/2/n;
  // Ärmel neu gezeichnet: zur Schulter hin breiter (Perspektive), runde Schattierung, unregelmässige Falten, Farben vom Ärmel am Handgelenk
  const px=(x,y)=>{const i=(y*W+x)*4;return[D[i],D[i+1],D[i+2]]},lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,SA=sp(e+4),col=[];for(let y=SA[0]+2;y<=SA[1]-2;y++)col.push(px(e+4,y));col.sort((u,v)=>lum(u)-lum(v));
  const OL=px(e+4,SA[0]),PAL=[col[0].map(v=>v*.72),col[0],col[Math.floor(col.length*.35)],col[Math.floor(col.length*.7)],col[col.length-1]].map(c=>c.map(Math.round)),
    cE=(A[0]+A[1])/2,hE=(A[1]-A[0]+1)/2,BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],FA=[];
  let r=7.3,pp=6;while(pp<e){const z=hsh(r|0,3),z2=hsh(r|0,11),z3=hsh(r|0,17);FA.push({p:pp,c:.1+.45*z,s:-.7+1.1*hsh(r|0,31),w:4+6*z2,a:-1+.7*z3,b:.3+.7*hsh(r|0,23),k:.6+.4*z2});pp+=14+30*hsh(r|0,29);r+=1.7}
  for(let x=e-1;x>=0;x--){const d=e-1-x,f=1+1.25*Math.pow(d/e,.85),cy=cE+(e-x)*-m,h=hE*f,t0=Math.max(0,Math.round(cy-h)),t1=Math.min(H-1,Math.round(cy+h));
    for(let t=t0;t<=t1;t++){const v=(t-cy)/h,i=(t*W+x)*4;let c;
      if(t===t0||t===t1)c=OL;else{let L=.42+.5*Math.cos((v+.35)*Math.PI*.55)-.4*Math.max(0,v-.3);
        for(const F of FA){if(v<F.a||v>F.b)continue;const vm=v-(F.a+F.b)/2,dd=d-(F.p*f+F.s*h*v+F.c*h*vm*vm),g=Math.exp(-dd*dd/(F.w*F.w)),edge=Math.min(1,(v-F.a)*2.5,(F.b-v)*2.5);L+=(dd<0?-.5:.25)*g*F.k*edge}
        L=Math.max(0,Math.min(.999,L))*4+(BY[(t&3)*4+(x&3)]/16-.5)*.6;c=PAL[Math.max(0,Math.min(4,Math.round(L)))]}
      D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255}}
  q.putImageData(im,0,0);return igArmLangSpr.c=c}
// Eisenhaken in der Felswand von K, neben der Öffnung des Schachts nach L
function igHaken(){if(igHaken.N===IG_N)return igHaken.p;const K=IG_N.K,L=IG_N.L,th=Math.atan2(L[1]-K[1],L[0]-K[0]);let best=null;
  for(const o of [-.75,-.9,-.62,-1.05,.75,.9,.62,1.05]){let r=.3;while(r<1&&igFrei3(K[0]+Math.cos(th+o)*r,K[1]+Math.sin(th+o)*r,K[2]+.48))r+=.02;if(r<.8){best=[o,r-.03];break}}
  if(!best)best=[-.75,.66];const [o,r]=best;igHaken.N=IG_N;return igHaken.p={p:[K[0]+Math.cos(th+o)*r,K[1]+Math.sin(th+o)*r,K[2]+.48],blick:th+o-Math.sign(o)*.3,th}}
// Seil am Haken festmachen: Hand führt es hin, schlingt es um den Haken, dann fällt es in den Schacht; danach erscheint die Aufgabe
function igSeilFest(){if(GI.seilT||busy||GI.anim)return;busy=true;GI.blick=igHaken().blick;GI.seilT=performance.now()+500;const w=(ms,f)=>setTimeout(()=>{if(scene==='irrgang')f()},ms);
  if(typeof splay==='function'){w(1350,()=>igSeilTon(3,0,.3));w(1900,()=>igSeilTon(5,0,.35))};
  setTimeout(()=>{busy=false;if(scene!=='irrgang')return;GI.seil=true;hud();igAufgabe()},3500)}
function igSeilHot(){let h=layer.querySelector('.igHk');if(!h){h=hot(0,0,24,26,'Eisenhaken',()=>{if(GI.anim||busy)return;say(me_(),GI.seil?_`Das Seil sitzt fest.`:_`Ein alter Eisenhaken. Er sitzt bombenfest im Fels. Daran könnte ich mich sichern.`)});h.classList.add('igHk');h.style.zIndex=6;if(!h.isConnected)layer.appendChild(h)}return h}
function igSeilBild(eye,fw,rt,up,tf,VW,VH,flk){const A=GI.anim&&GI.anim.seil?GI.anim:null,now=performance.now(),el=A?(now-A.t0)/1000:-9,B=600/2.1,H=540/2.1,hell=Math.min(1,.72+.3*flk),K=IG_N.K,L=IG_N.L,hk=igHaken();
  const pr=p=>{const d=p.map((v,i)=>v-eye[i]),dot=q=>d[0]*q[0]+d[1]*q[1]+d[2]*q[2],z0=dot(fw),z=Math.max(.12,z0);return[(dot(rt)/z/(2*tf)+.5)*B,(.5-dot(up)/z/(2*tf*VH/VW))*H,z,z0]};
  g.setTransform(2.1,0,0,2.1,0,0);g.imageSmoothingEnabled=false;
  const [hx0,hy0,hz,hz0]=pr(hk.p),sc=Math.min(1.9,1/hz),da=hz0>.2,F=c=>`rgb(${c.map(v=>Math.round(v*hell)).join(',')})`,R=(x,y,w,h,c)=>{g.fillStyle=F(c);g.fillRect(Math.round(hx0+x*sc),Math.round(hy0+y*sc),Math.max(1,Math.round(w*sc)),Math.max(1,Math.round(h*sc)))};
  // Platte mit Nieten, daraus der Haken
  // Haken selbst ist ein 3D-Körper (igObjekte3); hier nur noch der Punkt, an dem das Seil hängt

  const hak=(()=>{const w=Math.atan2(K[1]-hk.p[1],K[0]-hk.p[0]),b=pr([hk.p[0]+Math.cos(w)*.097,hk.p[1]+Math.sin(w)*.097,hk.p[2]-.07]);return[b[0],b[1]]})(),arm=(x,y,rot)=>{const S=igArmLangSpr(),q=igSeilBild.c||(igSeilBild.c=document.createElement('canvas'));q.width=S.width;q.height=S.height;const qx=q.getContext('2d');qx.drawImage(S,0,0);qx.globalCompositeOperation='source-atop';qx.fillStyle=`rgba(8,5,4,${Math.max(0,1-hell).toFixed(3)})`;qx.fillRect(0,0,q.width,q.height);g.save();g.translate(Math.round(x),Math.round(y));if(rot)g.rotate(rot);g.drawImage(q,-330,-40);g.restore()},
    schling=n=>{for(let i=0;i<n;i++)igSeilStrang(hak[0]-5*sc,hak[1]+(i*2.6-3.4)*sc,3*sc,hak[0]+5*sc,hak[1]+(i*2.6-1.8)*sc,3*sc,i*.4,hell)},
    // hängendes Seil: vom Haken über die Kante in den Schacht, f = wie weit es schon gefallen ist
    faellt=f=>{const c=Math.cos(hk.th),z=Math.sin(hk.th),kante=pr([K[0]+c*.62,K[1]+z*.62,K[2]-.12]),w=pr([K[0]+(L[0]-K[0])*(.28+.68*f),K[1]+(L[1]-K[1])*(.28+.68*f),K[2]-2*(.28+.68*f)+.1]),f1=Math.min(1,f*3);if(!da)return;const x1=hak[0]+(kante[0]-hak[0])*f1,y1=hak[1]+(kante[1]-hak[1])*f1;igSeilStrang(hak[0],hak[1],3.4*sc,x1,y1,Math.max(2,3.4/kante[2]),0,hell);if(f>1/3)igSeilStrang(x1,y1,Math.max(2,3.4/kante[2]),w[0],w[1],Math.max(1.6,3.4/w[2]),2,hell)};
  if(!A){const h=igSeilHot(),sicht=da&&hx0>8&&hx0<B-8&&hy0>4;h.style.display=sicht?'':'none';if(sicht){const w=26*sc,x=(hx0-w*.42)*.7,y=(hy0-w*.42)*.7;h.style.left=x/3.2+'%';h.style.top=y/1.8+'%';h.style.width=w*.7/3.2+'%';h.style.height=w*.8/1.8+'%'}}
  else layer.querySelector('.igHk')?.remove();
  if(!A&&!GI.seil&&GI.seilT){const t=(now-GI.seilT)/1000,ez=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},hin=ez(t/.8),weg=ez((t-1.6)/.6),bei=t>.8&&t<1.6;
    const x=60+(hak[0]-4-60)*hin-(hak[0]+60)*weg+(bei?Math.sin(t*15)*5:0),y=300+(hak[1]+10-300)*hin+190*weg+(bei?Math.cos(t*15)*4:0);
    if(t>.8)schling(Math.min(3,1+Math.floor((t-.8)/.27)));if(t>1.5)faellt(ez((t-1.5)/.9));
    if(t<1.6&&t>0)igSeilStrang(x-2,y,11,x-34,H+30,13,0,hell);if(t>0&&weg<1)arm(x,y,-.5*hin)}
  else if(!A||el<-.9){if(GI.seil||A||!igS().seil){schling(3);faellt(1)}}
  else{const weg=Math.max(0,Math.min(1,el/(A.d/1000))),s=Math.max(0,el),takt=(s*1.25)%1,griff=weg<1&&s>0?Math.sin(Math.min(1,takt*2.2)*Math.PI)*9:0,ein=Math.max(0,Math.min(1,(el+.9)/.6)),hx=112+Math.sin(s*3.9)*3,hy=168+(1-ein)*110,ax=hak[0]-hx,ay=hak[1]-hy,l2=Math.hypot(ax,ay)||1,ph=-weg*16;
    igSeilStrang(hx-2,hy,12,hak[0],hak[1],Math.max(1.6,Math.min(9,4/hz)),ph,hell);if(da)schling(3);igSeilStrang(hx-2,hy,12,hx-12+Math.sin(s*2.6)*3,H+4,13,ph+3,hell);arm(hx+ax/l2*griff,hy+ay/l2*griff)}
  g.setTransform(1,0,0,1,0,0)}
// Karte in Kavalierperspektive: x schräg nach vorne, y nach rechts, z nach oben
function igEP3karte(t,s,st,pos,besucht,yaw){let AXL=null;IGLB=[];IGLBX=[];g.setTransform(1,0,0,1,0,0);const X0=600,BW=360;g.fillStyle='#ead9b0';g.fillRect(X0,0,BW,540);g.fillStyle='#6a4424';g.fillRect(X0,0,6,540);
  g.fillStyle='#4a3018';g.font='bold 26px "STIX Two Text",serif';g.fillText(_`Katakomben`,X0+24,40);
  const k=.5*Math.SQRT1_2,pr=(x,y,z)=>[y-x*k,-z+x*k],pts=[[0,0,0],pos];for(const kk of besucht)if(IG_N[kk])pts.push(IG_N[kk]);
  const SPAT=!!st&&st.art==='spat3';if(SPAT)pts.length=0;
  if(st){pts.push(IG_N[st.at]);if(st.art==='spat3')for(const q of 'BCDEFGHK')pts.push(IG_N[q]);for(const q of [st.U,st.W,st.K,st.L,st.bd&&st.bd.F,st.bd&&st.bd.G])if(q)pts.push(q,[q[0],q[1],0]);if(st.art==='ablesen3')pts.push(IG_N[st.to])}
  const P2=pts.map(q=>pr(...q)),bx0=Math.min(...P2.map(q=>q[0]))-1.2,bx1=Math.max(...P2.map(q=>q[0]))+2.6,by0=Math.min(...P2.map(q=>q[1]))-1.4,by1=Math.max(...P2.map(q=>q[1]))+1,
    sc=Math.max(14,Math.min(SPAT?52:36,300/(bx1-bx0),390/(by1-by0))),ox=X0+180-(bx0+bx1)/2*sc,oy=290-(by0+by1)/2*sc,M=(x,y,z)=>[ox+y*sc-x*sc*k,oy-z*sc+x*sc*k];
  g.save();g.beginPath();g.rect(X0+8,60,BW-14,440);g.clip();
  if(!SPAT){g.strokeStyle='rgba(150,120,80,.35)';g.lineWidth=1;g.beginPath();for(let v=-6;v<=6;v++){g.moveTo(...M(v,-6,0));g.lineTo(...M(v,6,0));g.moveTo(...M(-6,v,0));g.lineTo(...M(6,v,0))}g.stroke();}
  const pfeil=(a,b,col,w,dash)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<2)return;if(w>=3)for(let f=0;f<=1;f+=Math.min(1,8/L))IGLBX.push([x0+(x1-x0)*f,y0+(y1-y0)*f]);g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-Math.cos(an)*w*2.5,y1-Math.sin(an)*w*2.5);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(an-.42)*w*4.5,y1-Math.sin(an-.42)*w*4.5);g.lineTo(x1-Math.cos(an+.42)*w*4.5,y1-Math.sin(an+.42)*w*4.5);g.fill()};
  if(!SPAT){pfeil([0,0,0],[7.5,0,0],'#b0402e',2);pfeil([0,0,0],[0,7,0],'#3d8a44',2);pfeil([0,0,0],[0,0,7],'#2f5aa8',2);  // Achsen mit Strichen und Zahlen; Achsennamen bleiben auf der Karte, auch wenn die Achse über den Rand läuft
  {const cl=(p,lo,hi)=>Math.max(lo,Math.min(hi,p)),edge=(a,b)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b);let f=1;for(let i=0;i<40;i++){const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(x>X0+24&&x<X0+334&&y>76&&y<486)break;f-=.025}return[x0+(x1-x0)*f,y0+(y1-y0)*f]};
   g.font='13px "STIX Two Text",serif';g.lineWidth=1.5;
   for(let v=-6;v<=6;v++){if(!v)continue;for(const [ax,col] of [[0,'#b0402e'],[1,'#3d8a44']]){const p=[0,0,0];p[ax]=v;const [qx,qy]=M(...p);g.strokeStyle=col;g.beginPath();g.moveTo(qx,qy-4);g.lineTo(qx,qy+4);g.stroke();if(v%2===0){g.fillStyle=col;const tx=igN(v),w=g.measureText(tx).width;ax===0?g.fillText(tx,qx+6,qy+14):g.fillText(tx,qx-w/2,qy+17)}}}
   for(let v=1;v<=6;v++){const [qx,qy]=M(0,0,v);g.strokeStyle='#2f5aa8';g.beginPath();g.moveTo(qx-4,qy);g.lineTo(qx+4,qy);g.stroke();g.fillStyle='#2f5aa8';g.fillText(igN(v),qx-16,qy+4)}
   // Achsennamen: immer sichtbar, zuletzt gezeichnet (über allem), neben der Achse und innerhalb der Karte
   AXL=()=>{const bx0=X0+26,bx1=X0+336,by0=86,by1=488,inn=(x,y)=>x>bx0&&x<bx1&&y>by0&&y<by1,mx=(bx0+bx1)/2,my=(by0+by1)/2;g.font='italic 22px "STIX Two Text",serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
     for(const [n,e,col] of [['x',[7.8,0,0],'#b0402e'],['y',[0,7.4,0],'#3d8a44'],['z',[0,0,7.2],'#2f5aa8']]){const [x0,y0]=M(0,0,0),[x1,y1]=M(...e);let p=null;for(let f=1;f>=0;f-=.01){const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(inn(x,y)){p=[x,y];break}}
       if(!p)p=[cl(x1,bx0,bx1),cl(y1,by0,by1)];const L=Math.hypot(x1-x0,y1-y0)||1;let nx=-(y1-y0)/L,ny=(x1-x0)/L;if(nx*(p[0]-mx)+ny*(p[1]-my)<0){nx=-nx;ny=-ny}if(n==='z'){nx=1;ny=0}
       const q=[cl(p[0]+nx*14,bx0+4,bx1-4),cl(p[1]+ny*14,by0+4,by1-4)];g.strokeStyle='#ead9b0';g.lineWidth=5;g.strokeText(n,q[0],q[1]);g.fillStyle=col;g.fillText(n,q[0],q[1])}
     g.textAlign='left';g.textBaseline='alphabetic'}}}
  // Gänge, Lote, Kammern
  const fern=k=>!!st&&k!==st.at&&!GI.arrow&&!GI.anim;
  if(!SPAT){g.globalAlpha=st&&!GI.anim?.45:1;igPfad(M);g.globalAlpha=1}g.lineCap='round';g.lineWidth=2.5;
  if(s.irr<IG_STEPS.length&&!SPAT){g.setLineDash([3,4]);g.strokeStyle='rgba(122,82,48,.45)';g.beginPath();for(const [i] of st.show){if(GI.known.has(i))continue;const [a,b]=IG_SEG[i],A=IG_N[a],B=IG_N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),e=A.map((v,j)=>v+(B[j]-v)/L*1.1);g.moveTo(...M(...A));g.lineTo(...M(...e))}g.stroke()}g.setLineDash([]);g.lineCap='butt';
  if(!SPAT)for(const kk of besucht){const p=IG_N[kk];if(!p)continue;const [qx,qy]=M(...p),[bx,by]=M(p[0],p[1],0);if(fern(kk)){g.globalAlpha=.4;igKnoten(qx,qy);g.globalAlpha=1;continue}g.strokeStyle='rgba(90,60,30,.6)';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(qx,qy);g.lineTo(bx,by);g.stroke();g.setLineDash([]);g.beginPath();g.ellipse(bx,by,5,2.5,0,0,Math.PI*2);g.stroke();igKnoten(qx,qy)}
  // Hilfen je Aufgabe: Lote, Schatten, Punkte
  const lot=(p,col)=>{const [qx,qy]=M(...p),[bx,by]=M(p[0],p[1],0);g.strokeStyle=col||'rgba(90,60,30,.6)';g.lineWidth=1.3;g.setLineDash([4,4]);g.beginPath();g.moveTo(qx,qy);g.lineTo(bx,by);g.stroke();g.setLineDash([]);{const n=Math.round(Math.abs(p[2])),sg=Math.sign(p[2]);g.strokeStyle='rgba(47,90,168,.85)';g.lineWidth=1.6;g.beginPath();for(let k=1;k<=n;k++){const [tx,ty]=M(p[0],p[1],sg*k);g.moveTo(tx-5,ty);g.lineTo(tx+5,ty)}g.stroke();g.strokeStyle=col||'rgba(90,60,30,.6)';g.lineWidth=1.3}g.beginPath();g.ellipse(bx,by,4,2,0,0,Math.PI*2);g.stroke()};
  const pfeil3=(a,b,col)=>{pfeil([a[0],a[1],0],[b[0],b[1],0],'rgba(90,70,50,.35)',2);lot(a,col);lot(b,col);pfeil(a,b,col,3)};
  const punkt3=(n,p,col)=>{lot(p);const [qx,qy]=M(...p);g.fillStyle=col;g.beginPath();g.arc(qx,qy,5,0,Math.PI*2);g.fill();g.font='italic 15px "STIX Two Text",serif';igLabel(`${n}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})`,qx,qy,col,'italic 15px "STIX Two Text",serif')};
  const KF3=['#c0392b','#2e7d3a','#2a5aa8'],ruhig=st&&!GI.arrow&&!GI.anim;
  if(ruhig&&st.art==='ablesen3'&&s.irr===0)pfeil3(IG_N[st.at],IG_N[st.to],'#2b2b2b');
  // Spat wie im Unterricht: verdeckte Kanten gestrichelt, a, b, c als Pfeile auf Kanten, K in der Kantenmitte
  if(st&&st.art==='spat3'){const li=(a,b,v)=>{g.strokeStyle=v?'rgba(58,36,16,.6)':'#3a2410';g.lineWidth=v?1.4:2.2;g.setLineDash(v?[6,5]:[]);g.beginPath();g.moveTo(...M(...IG_N[a]));g.lineTo(...M(...IG_N[b]));g.stroke();g.setLineDash([])};
    for(const v of [true,false])for(const [a,b] of IG_SPE)if(st.hid.includes(a+b)===v)li(a,b,v);
    const KT=[...IG_SPE,st.PF[st.diag]].map(([a,b])=>[M(...IG_N[a]),M(...IG_N[b])]),belegt=[];
    const frei=(x,y)=>{let m=99;for(const [p,q] of KT){const dx=q[0]-p[0],dy=q[1]-p[1],u=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(p[0]+u*dx-x,p[1]+u*dy-y))}for(const [bx,by] of belegt)m=Math.min(m,Math.hypot(bx-x,by-y)-8);if(x<X0+26||x>X0+334)m=-9;return m};
    const platz=(x,y,r,w)=>{let best=null;for(const u of w)for(const rr of r){const p=[x+Math.cos(u)*rr,y+Math.sin(u)*rr],f=Math.min(17,frei(...p))-rr*.05;if(!best||f>best[0])best=[f,p]}belegt.push(best[1]);return best[1]},rund=[...Array(16)].map((_,i)=>i*Math.PI/8);
    const [kx,ky]=M(...IG_N.K);belegt.push([kx,ky]);
    if(!GI.arrow&&!GI.anim)st.PF.forEach(([p,q],i)=>{const A=M(...IG_N[p]),B=M(...IG_N[q]);pfeil(IG_N[p],IG_N[q],KF3[i],3.6);const an=Math.atan2(B[1]-A[1],B[0]-A[0]),[cx,cy]=platz((A[0]+B[0])/2,(A[1]+B[1])/2,[18],[an+Math.PI/2,an-Math.PI/2]),lx=cx-5,ly=cy+7;g.font='bold italic 22px "STIX Two Text",serif';igHalo('abc'[i],lx,ly,KF3[i]);g.fillRect(lx,ly-17,10,1.5);g.beginPath();g.moveTo(lx+13,ly-16.3);g.lineTo(lx+8,ly-19.5);g.lineTo(lx+8,ly-13);g.fill()});
    g.fillStyle='#c99a1e';g.strokeStyle='#3a2410';g.lineWidth=1.5;g.beginPath();g.arc(kx,ky,6,0,Math.PI*2);g.fill();g.stroke();
    g.font='italic 18px "STIX Two Text",serif';for(const k of 'ABCDEFGHK'){const [x,y]=M(...IG_N[k]),[cx,cy]=platz(x,y,[15,19],rund);if(k==='K')g.font='bold italic 19px "STIX Two Text",serif';igHalo(k,cx-6,cy+6,k==='K'?'#8a5a08':'#3a2410')}}
  if(ruhig&&st.art==='teilung3'){const [a1,b1]=[M(...st.U),M(...st.W)];g.strokeStyle='rgba(120,80,40,.7)';g.lineWidth=5;g.setLineDash([3,5]);g.beginPath();g.moveTo(...a1);g.lineTo(...b1);g.stroke();g.setLineDash([]);punkt3('U',st.U,'#6a3a20');punkt3('W',st.W,'#6a3a20')}
  if(ruhig&&st.art==='kolli3'){const K=st.K,L=st.L,e=[L[0]+(L[0]-K[0])*.6,L[1]+(L[1]-K[1])*.6,L[2]+(L[2]-K[2])*.6];g.strokeStyle='rgba(200,150,40,.8)';g.lineWidth=2;g.setLineDash([6,4]);g.beginPath();g.moveTo(...M(...K));g.lineTo(...M(...e));g.stroke();g.setLineDash([]);punkt3('P',K,'#9a6a10');punkt3('Q',L,'#9a6a10')}
  if(ruhig&&st.art==='bedingung3'){const b=st.bd;{g.strokeStyle='rgba(60,60,120,.55)';g.lineWidth=2;g.setLineDash([8,5]);g.beginPath();g.moveTo(...M(-6,b.T[1],b.T[2]));g.lineTo(...M(6,b.T[1],b.T[2]));g.stroke();g.setLineDash([])}punkt3('V',b.F,'#7a3a8a');if(b.G)punkt3('W',b.G,'#7a3a8a')}
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600;if(GI.arrow.zer&&GI.arrow.weg){GI.arrow.weg.slice(1).forEach((q,i)=>{const p=GI.arrow.weg[i],f=Math.min(1,el-i);if(f>0)pfeil(IG_N[p],IG_N[p].map((x,j)=>x+(IG_N[q][j]-x)*f),GI.arrow.nr[i]===st.diag?'#7a5a34':KF3[GI.arrow.nr[i]],4)})}else if(GI.arrow.zer){const p1=[b[0],a[1],a[2]],p2=[b[0],b[1],a[2]],gl=(u,v,f)=>u.map((q,j)=>q+(v[j]-q)*f);if(el>0)pfeil(a,gl(a,p1,Math.min(1,el)),'#d0503c',3,[7,6]);if(el>1)pfeil(p1,gl(p1,p2,Math.min(1,el-1)),'#3d8a44',3,[7,6]);if(el>2)pfeil(p2,gl(p2,b,Math.min(1,el-2)),'#2f5aa8',3,[7,6]);if(el>3)pfeil(a,b,'#c99a1e',4)}else pfeil(a,b,'#c0392b',4)}
  for(const kk of besucht){const p=IG_N[kk];if(!p||SPAT)continue;const [qx,qy]=M(...p),nm=igLbl(kk),tx=st&&kk===st.at?`${nm}${kk==='S'?' ':''}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})`:nm;igLabel(tx,qx,qy,fern(kk)?'#a48c66':'#3a2410',(fern(kk)?'italic 13px':'italic 15px')+' "STIX Two Text",serif')}igLabelsDraw(X0+18,X0+342,60,520,[M(...pos)]);
  {const [qx,qy]=M(...pos);g.fillStyle='#c0392b';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.strokeStyle='#fff3dc';g.lineWidth=2;g.stroke()}
  if(AXL)AXL();g.restore();}
// Spat: Koeffizienten von a, b, c prüfen
function igPruefenC(r){const st=IG_STEPS[igS().irr];if(!st||GI.anim)return;if(r.every((x,i)=>Math.abs(x-st.koef[i])<1e-9)){igPruefen(igV(st.at,st.to));return}
  const V=st.PF.map(([p,q])=>igV(p,q)),w=[0,1,2].map(j=>r.reduce((t,x,i)=>t+x*V[i][j],0));$('igRes').innerHTML=_`<p class="verdict no">Dieser Vektor führt nicht nach K.</p>`;igPruefen(w.some(x=>x)?w:[1,1,0],true)}
// Loculi wie in den Katakomben: zwei Reihen Grabnischen in der Tuffwand, manche offen mit Knochen, manche verschlossen
function igLoculi(u,v,base,d){const cell=Math.floor(u),fu=u-cell,row=v<.47?0:1,v0=row?.58:.2,v1=row?.76:.38;if(v<v0-.03||v>v1+.03)return base;const id=hsh(cell*3+row,Math.floor(u*.13)+17),w0=.22,w1=.78;
  if(fu<w0-.04||fu>w1+.04)return base;const inn=fu>w0&&fu<w1&&v>v0&&v<v1;
  if(!inn){const top=v>v1;return top?[base[0]*.55,base[1]*.55,base[2]*.55]:[base[0]*1.18,base[1]*1.16,base[2]*1.12]}
  const nu=(fu-w0)/(w1-w0),nv=(v-v0)/(v1-v0);
  if(id<.15){let c=[118,110,94];if(Math.abs(nv-.45)<.06&&nu>.3&&nu<.7)c=[96,66,54];if(nu<.05||nu>.95||nv<.08||nv>.92)c=[92,84,70];return c}
  const dep=Math.min(nu,1-nu,nv)*2.2;let c=[38+dep*30,30+dep*24,24+dep*18];if(nv>.92)c=[c[0]*.6,c[1]*.6,c[2]*.6];
  if(id>.72&&nv<.45){const sk=Math.hypot((nu-.3)*2.2,(nv-.25)*3)<.28;if(sk)c=nv>.2&&Math.abs(nu-.26)<.03?[40,32,26]:[200,188,160];else if(nv<.14&&nu>.4&&nu<.85)c=[184,172,146]}
  return c}
